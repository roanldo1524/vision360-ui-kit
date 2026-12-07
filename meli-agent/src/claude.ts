import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.ts";

/** Cliente único. Credenciales: ANTHROPIC_API_KEY o un perfil de `ant auth login`. */
export const anthropic = new Anthropic();

/**
 * Parámetros comunes para todas las llamadas:
 *  - pensamiento adaptativo + esfuerzo configurable
 *  - fallback automático del lado del servidor si el modelo declina una solicitud
 */
export const baseParams = {
  model: config.claude.model,
  thinking: { type: "adaptive" as const },
  output_config: { effort: config.claude.effort },
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default" as const,
};
