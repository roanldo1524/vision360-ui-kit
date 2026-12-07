import fs from "node:fs";
import path from "node:path";
import { config, SITE_AUTH_DOMAIN } from "../config.ts";

export interface StoredToken {
  access_token: string;
  refresh_token: string;
  user_id: number;
  expires_at: number; // epoch ms
  scope?: string;
}

export class MeliError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
    readonly path: string,
  ) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Cliente HTTP de MercadoLibre:
 *  - OAuth 2.0 con refresh automático (token persistido en data/meli-token.json)
 *  - Reintentos con backoff en 429/5xx
 *  - Límite de concurrencia simple para no saturar la API
 */
export class MeliClient {
  private token: StoredToken | null = null;
  private inFlight = 0;
  private readonly maxConcurrent = 6;

  constructor(private readonly tokenFile = config.meli.tokenFile) {
    if (fs.existsSync(tokenFile)) {
      this.token = JSON.parse(fs.readFileSync(tokenFile, "utf8")) as StoredToken;
    }
  }

  get userId(): number | null {
    return this.token?.user_id ?? null;
  }

  get isAuthenticated(): boolean {
    return this.token !== null;
  }

  /** URL a la que el dueño de la cuenta entra para autorizar la app. */
  static authorizationUrl(state = "meli-agent"): string {
    const domain = SITE_AUTH_DOMAIN[config.siteId] ?? "auth.mercadolibre.com";
    const u = new URL(`https://${domain}/authorization`);
    u.searchParams.set("response_type", "code");
    u.searchParams.set("client_id", config.meli.clientId);
    u.searchParams.set("redirect_uri", config.meli.redirectUri);
    u.searchParams.set("state", state);
    return u.toString();
  }

  async exchangeCode(code: string): Promise<StoredToken> {
    return this.requestToken({
      grant_type: "authorization_code",
      client_id: config.meli.clientId,
      client_secret: config.meli.clientSecret,
      code,
      redirect_uri: config.meli.redirectUri,
    });
  }

  private async refresh(): Promise<void> {
    if (!this.token) throw new Error("Sin token de MercadoLibre. Ejecuta: npm run cli -- auth");
    await this.requestToken({
      grant_type: "refresh_token",
      client_id: config.meli.clientId,
      client_secret: config.meli.clientSecret,
      refresh_token: this.token.refresh_token,
    });
  }

  private async requestToken(form: Record<string, string>): Promise<StoredToken> {
    const res = await fetch(`${config.meli.apiBase}/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams(form),
    });
    const body = (await res.json()) as Record<string, unknown>;
    if (!res.ok) throw new MeliError(`OAuth falló (${res.status})`, res.status, body, "/oauth/token");
    this.token = {
      access_token: String(body.access_token),
      // El refresh_token es de un solo uso: siempre guardar el nuevo.
      refresh_token: String(body.refresh_token ?? this.token?.refresh_token ?? ""),
      user_id: Number(body.user_id),
      expires_at: Date.now() + Number(body.expires_in ?? 21600) * 1000 - 60_000,
      scope: body.scope as string | undefined,
    };
    fs.mkdirSync(path.dirname(this.tokenFile), { recursive: true });
    fs.writeFileSync(this.tokenFile, JSON.stringify(this.token, null, 2), { mode: 0o600 });
    return this.token;
  }

  private async authHeader(): Promise<Record<string, string>> {
    if (!this.token) return {};
    if (Date.now() >= this.token.expires_at) await this.refresh();
    return { authorization: `Bearer ${this.token.access_token}` };
  }

  async request<T = unknown>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    p: string,
    opts: { query?: Record<string, string | number | boolean | undefined>; body?: unknown; auth?: boolean } = {},
  ): Promise<T> {
    const url = new URL(p.startsWith("http") ? p : `${config.meli.apiBase}${p}`);
    for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));

    while (this.inFlight >= this.maxConcurrent) await sleep(25);
    this.inFlight++;
    try {
      for (let attempt = 0; ; attempt++) {
        const headers: Record<string, string> = { accept: "application/json" };
        if (opts.auth !== false) Object.assign(headers, await this.authHeader());
        if (opts.body !== undefined) headers["content-type"] = "application/json";
        const res = await fetch(url, {
          method,
          headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        });
        if (res.status === 401 && this.token && attempt === 0) {
          await this.refresh();
          continue;
        }
        if ((res.status === 429 || res.status >= 500) && attempt < 4) {
          const retryAfter = Number(res.headers.get("retry-after"));
          await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 500 * 2 ** attempt);
          continue;
        }
        const text = await res.text();
        const body = text ? safeJson(text) : null;
        if (!res.ok) {
          const msg = (body as { message?: string } | null)?.message ?? res.statusText;
          throw new MeliError(`${method} ${url.pathname} → ${res.status}: ${msg}`, res.status, body, url.pathname);
        }
        return body as T;
      }
    } finally {
      this.inFlight--;
    }
  }

  get<T = unknown>(p: string, query?: Record<string, string | number | boolean | undefined>) {
    return this.request<T>("GET", p, { query });
  }
  post<T = unknown>(p: string, body: unknown, query?: Record<string, string | number | boolean | undefined>) {
    return this.request<T>("POST", p, { body, query });
  }
  put<T = unknown>(p: string, body: unknown) {
    return this.request<T>("PUT", p, { body });
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
