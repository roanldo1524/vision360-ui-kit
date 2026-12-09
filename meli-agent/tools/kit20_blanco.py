"""Portadas limpias para MercadoLibre: producto solo, fondo blanco puro, sin texto ni logos.
Se hacen con GPT a partir de la foto REAL; se revisan contra la original antes de usarse."""
import base64, io, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OUT = "fotos-gpt"
RULE = (" Fotografía de estudio de producto para catálogo de MercadoLibre: fondo BLANCO PURO (#FFFFFF) sin degradados, "
        "producto centrado ocupando cerca del 80% de la imagen, sombra suave natural debajo, nítido. "
        "EXACTAMENTE el mismo producto de la foto: misma forma, mismo número de luces o lupas, mismos colores y piezas. "
        "SIN texto, SIN logos, SIN marcas de agua, SIN medidas, SIN cajas ni empaques, SIN fondos de escena.")
J = {
 "DROPI-2369870": ("fotos-kit20/01-1.jpg", ["Dos pepinos tipo sol idénticos del mismo color rojo (luz tipo domo con lente facetado y base cromada), uno al lado del otro, con sus cables.", "Un pepino tipo sol rojo encendido, vista de tres cuartos, con su cable."]),
 "DROPI-1619353": ("fotos-kit20/02-1.jpg", ["El kit completo de alarma ordenado: central negra, sirena roja, los 2 controles y el arnés de cables enrollado. Sin la caja.", "Los 2 controles remotos del kit en primer plano, uno con la llave navaja abierta."]),
 "DROPI-2168949": ("fotos-kit20/03-1.jpg", ["Las dos exploradoras con ojo de diablo y sus abrazaderas, vista frontal.", "Una exploradora de perfil mostrando la abrazadera y el cable."]),
 "DROPI-2091611": ("fotos-kit20/04-1.jpg", ["Dos exploradoras cuadradas de 4 lentes idénticas con su soporte, vista frontal.", "Una exploradora de perfil mostrando el soporte y la carcasa."]),
 "DROPI-1065367": ("fotos-kit20/05-1.jpg", ["Cuatro direccionales idénticas en forma de diamante ahumado con su tornillo, ordenadas en dos filas.", "Una direccional encendida mostrando la flecha ámbar."]),
 "DROPI-2138449": ("fotos-kit20/06-1.jpg", ["Una barra exploradora negra de 4 lupas redondas, vista frontal, con su cable.", "La misma barra en vista de tres cuartos mostrando la carcasa de aluminio."]),
 "DROPI-1772055": ("fotos-kit20/07-1.jpg", ["El radio 1 DIN de frente con las luces de colores encendidas y la pantalla mostrando FM 95.0.", "Contenido: el radio, el control remoto, los dos arneses de cables y las llaves de extracción, ordenados."]),
 "DROPI-2029974": ("fotos-kit20/08-1.jpg", ["Dos exploradoras idénticas de 3 lupas con tapa superior y base con tornillo, vista frontal.", "Una exploradora en vista de tres cuartos mostrando la tapa con recortes triangulares."]),
}
def gen(job):
    sku, j, src, desc = job
    out = f"{OUT}/{sku}-W{j}.jpg"
    if os.path.exists(out): return out
    r = subprocess.run(["curl", "-s", "-m", "500", "https://api.openai.com/v1/images/edits", "-H", "Authorization: Bearer proxy-injected",
        "-F", "model=gpt-image-2", "-F", f"image[]=@{src}", "-F", "size=1024x1024", "-F", "quality=high",
        "--form-string", "prompt=" + desc + RULE], capture_output=True, text=True)
    try:
        d = json.loads(r.stdout)
        Image.open(io.BytesIO(base64.b64decode(d["data"][0]["b64_json"]))).convert("RGB").resize((1200, 1200), Image.LANCZOS).save(out, quality=92)
        return out
    except Exception:
        return f"ERROR {sku}-{j}: {r.stdout[:200]}"
jobs = [(s, i + 1, src, d) for s, (src, ds) in J.items() for i, d in enumerate(ds)]
with ThreadPoolExecutor(8) as ex:
    for r in ex.map(gen, jobs): print(r, file=sys.stderr)
