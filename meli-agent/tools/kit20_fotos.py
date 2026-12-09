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


def card(photo, title, items, foot=None):
    c = Image.new("RGB", (1200, 1200), "white")
    d = ImageDraw.Draw(c)
    p = photo.copy()
    p.thumbnail((1100, 520))
    c.paste(p, ((1200 - p.width) // 2, 40))
    y = 600
    ft, fi = ImageFont.truetype(FB, 52), ImageFont.truetype(F, 40)
    for line in wrap(d, title, ft, 1080):
        d.text((60, y), line, font=ft, fill=(20, 20, 20))
        y += 64
    y += 14
    for it in items:
        lines = wrap(d, it, fi, 1000)
        d.ellipse((62, y + 14, 84, y + 36), fill=ACC)
        for ln in lines:
            if y > 1080:
                break
            d.text((110, y), ln, font=fi, fill=(40, 40, 40))
            y += 52
        y += 10
    if foot:
        d.rectangle((0, 1110, 1200, 1200), fill=ACC)
        ff = ImageFont.truetype(FB, 44)
        d.text(((1200 - d.textlength(foot, font=ff)) / 2, 1130), foot, font=ff, fill="white")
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
    W, H = main.size
    shots.append(square(main.crop((int(W * .2), int(H * .2), int(W * .8), int(H * .8))), pad=0))
    for extra in crops[1:]:
        shots.append(square(extra))
    bullets = [l[2:] for l in k["description"].split("\n") if l.startswith("• ")]
    shots.append(card(main, k["title"], bullets[:5]))
    inc = next(l for l in k["description"].split("\n") if l.startswith("📦"))[len("📦 INCLUYE: "):]
    shots.append(card(main, "¿Qué recibes?", [inc, "Envío gratis a toda Colombia", "Garantía de 30 días por defectos de fábrica", "Respondemos tus preguntas rápido"], "ENVÍO GRATIS"))
    names = []
    for i, s in enumerate(shots[:6]):
        fn = f"{k['n']:02d}-{i + 1}.jpg"
        s.save(os.path.join(OUT, fn), quality=88)
        names.append(fn)
    k["photos"] = names
    print(k["n"], len(names), file=sys.stderr)
json.dump(K, open("data/kit20.json", "w"), ensure_ascii=False, indent=1)
