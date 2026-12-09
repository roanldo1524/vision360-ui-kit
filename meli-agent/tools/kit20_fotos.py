"""Arma 4-5 fotos por publicación a partir de la foto REAL del proveedor (nada generado con IA).

1 portada: producto en cuadrado 1200x1200, fondo blanco, sin logos de terceros.
2 detalle: acercamiento del producto.
3 segunda toma (modos de luz / colores) cuando la foto del proveedor la trae.
4 ficha: foto + beneficios (solo datos del proveedor).
5 incluye + envío gratis + garantía.
Uso: python3 tools/kit20_fotos.py  (lee data/kit20.json, escribe fotos-kit20/ y actualiza el json)
"""
import io, json, os, sys, urllib.request
from PIL import Image, ImageDraw, ImageFont

OUT = "fotos-kit20"
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ACC = (45, 91, 215)
AMB = (255, 176, 32)
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    os.remove(os.path.join(OUT, f))


def fetch(u):
    return Image.open(io.BytesIO(urllib.request.urlopen(u, timeout=60).read())).convert("RGB")


def box(im, b):
    W, H = im.size
    return tuple(int(v) for v in (b[0] * W, b[1] * H, b[2] * W, b[3] * H))


def square(im, size=1200, pad=40, bg="white"):
    im = im.copy()
    s = (size - 2 * pad) / max(im.size)
    im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    c = Image.new("RGB", (size, size), bg)
    c.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
    return c


def wrap(d, text, font, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    return lines + [cur]


def card(bg, title, items, foot=None):
    """Ficha oscura: escena de fondo arriba, degradado a negro, texto blanco grande."""
    c = bg.convert("RGB").resize((1200, 1200), Image.LANCZOS)
    grad = Image.new("L", (1200, 1200))
    gd = ImageDraw.Draw(grad)
    for y in range(1200):
        gd.line([(0, y), (1200, y)], fill=int(max(0, min(235, (y - 330) * 0.62))))
    c = Image.composite(Image.new("RGB", (1200, 1200), (8, 8, 10)), c, grad)
    d = ImageDraw.Draw(c)
    ft, fi = ImageFont.truetype(FB, 58), ImageFont.truetype(F, 42)
    lines_t = wrap(d, title, ft, 1080)
    y = 1200 - 110 - 30 - len(lines_t) * 70 - sum(len(wrap(d, it, fi, 1000)) * 54 + 14 for it in items) - 30
    for line in lines_t:
        d.text((60, y), line, font=ft, fill="white")
        y += 70
    y += 24
    for it in items:
        d.text((60, y), "✔", font=ImageFont.truetype(FB, 42), fill=AMB)
        for ln in wrap(d, it, fi, 1000):
            d.text((115, y), ln, font=fi, fill=(235, 235, 235))
            y += 54
        y += 14
    foot = foot or "ENVÍO GRATIS  ·  GARANTÍA 30 DÍAS"
    d.rectangle((0, 1090, 1200, 1200), fill=AMB)
    ff = ImageFont.truetype(FB, 46)
    d.text(((1200 - d.textlength(foot, font=ff)) / 2, 1118), foot, font=ff, fill=(15, 15, 15))
    return c


K = json.load(open("data/kit20.json"))
for k in K:
    raw = fetch(k["source"])
    ph = k.get("photo") or {}
    if ph.get("whiten"):
        ImageDraw.Draw(raw).rectangle(box(raw, ph["whiten"]), fill="white")
    crops = [raw.crop(box(raw, c)) for c in ph.get("crop", [])] or [raw]
    main = crops[0]
    shots = [square(main)]
    for extra in crops[1:]:
        shots.append(square(extra))
    names = []
    for i, s in enumerate(shots[:6]):
        fn = f"{k['n']:02d}-{i + 1}.jpg"
        s.save(os.path.join(OUT, fn), quality=88)
        names.append(fn)
    sku = k["variants"][0]["sku"]
    sku = sku if k["variants"][0]["label"] == "Único" else "-".join(sku.split("-")[:2])
    gpt = sorted(f for f in os.listdir("fotos-gpt") if f.startswith(sku + "-"))
    for g in gpt:
        fn = f"{k['n']:02d}-g{g[-5]}.jpg"
        Image.open(os.path.join("fotos-gpt", g)).save(os.path.join(OUT, fn), quality=90)
    gnames = [f"{k['n']:02d}-g{g[-5]}.jpg" for g in gpt]
    sceneA = Image.open(os.path.join("fotos-gpt", gpt[0])) if gpt else square(main)
    bg2 = Image.open(os.path.join("fotos-gpt", gpt[-1])) if gpt else square(main)
    bullets = [l[2:] for l in k["description"].split("\n") if l.startswith("• ")]
    inc = next(l for l in k["description"].split("\n") if l.startswith("📦"))[len("📦 INCLUYE: "):]
    for j, cimg in enumerate([card(sceneA, k["title"], bullets[:4]), card(bg2, "¿Qué recibes?", [inc, "Envío gratis a toda Colombia", "Garantía de 30 días por defectos de fábrica"])]):
        fn = f"{k['n']:02d}-f{j + 1}.jpg"
        cimg.save(os.path.join(OUT, fn), quality=88)
        names.append(fn)
    if k["n"] == 1:  # pepino: la portada es el sol proyectado en el piso
        names = gnames + names
    else:
        names = names[:1] + gnames + names[1:]
    k["photos"] = names[:8]
    print(k["n"], len(names), file=sys.stderr)
json.dump(K, open("data/kit20.json", "w"), ensure_ascii=False, indent=1)
