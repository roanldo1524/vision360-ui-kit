"""Fotos de ambiente con GPT a partir de la foto REAL del producto (edición fiel, nada inventado).
Cada producto lleva una descripción exacta de cómo es y escenas de cómo se instala de verdad.
Las imágenes se revisan a mano contra la foto real antes de usarse.
Uso: python3 tools/kit20_gpt.py -> gpt/<SKU>-A.jpg, -B.jpg, -C.jpg
"""
import base64, io, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

OUT = "fotos-gpt"
os.makedirs(OUT, exist_ok=True)
HEAD = "Fotografía publicitaria realista, nítida, iluminación natural de la escena. EXACTAMENTE el mismo producto de la foto, sin cambiar forma, número de luces, colores ni piezas: "
TAIL = " Tamaño y proporción reales del producto. Sin texto, sin logos, sin marcas de vehículos, sin placas legibles, sin personas."
P = {
 "DROPI-1619353": ("fotos-kit20/04-1.jpg", "kit de alarma para moto: central negra rectangular, sirena roja redonda, 2 controles negros (uno tipo llave navaja con hoja metálica), arnés de cables de colores. ", [
   "El kit completo ordenado sobre el asiento de una moto en un taller limpio, luz de día.",
   "Moto estacionada de noche en una calle; en primer plano, sostenido sobre el tanque, uno de los controles negros del kit con la moto de fondo desenfocada.",
   "La sirena roja instalada en el chasis de una moto, bajo el asiento levantado, cables bien organizados, luz de taller."]),
 "DROPI-2168949": ("fotos-kit20/05-1.jpg", "dos exploradoras compactas negras con lente frontal y anillo rojo (ojo de diablo), con abrazaderas redondas para tubo. ", [
   "Las dos montadas con sus abrazaderas en las barras de protección de una moto de calle, encendidas de noche: luz blanca potente y el anillo rojo brillando.",
   "Primer plano de una exploradora montada en la barra de una moto, ojo de diablo rojo encendido, fondo de ciudad nocturna desenfocado.",
   "La moto de frente en una carretera de noche con las dos exploradoras encendidas iluminando el camino."]),
 "DROPI-2091611": ("fotos-kit20/06-1.jpg", "exploradora pequeña cuadrada de 7 cm, carcasa negra, 4 lentes cuadrados en cuadrícula 2x2, base con soporte. Se vende en par. ", [
   "Dos unidades montadas en las barras de protección bajas de una moto, encendidas en blanco, carretera de noche.",
   "Dos unidades montadas en la defensa de una camioneta en una trocha de noche, encendidas en luz ámbar.",
   "Primer plano de una unidad montada en el soporte de una moto, encendida, fondo nocturno desenfocado."]),
 "DROPI-1065367": ("fotos-kit20/07-1.jpg", "direccional para moto en forma de diamante/rombo con carcasa ahumada transparente y tornillo de montaje; al encender muestra una flecha ámbar. Se vende kit de 4. ", [
   "Dos direccionales instaladas en la parte trasera de una moto naked, una encendida mostrando la flecha ámbar, de noche.",
   "Dos direccionales instaladas adelante en una moto deportiva, vista frontal, luz de atardecer.",
   "Primer plano de una direccional instalada en la moto, flecha ámbar encendida, fondo urbano nocturno desenfocado."]),
 "DROPI-2138449": ("fotos-kit20/08-1.jpg", "barra exploradora de aluminio negro con 4 lupas redondas en fila (luz blanca y amarilla), cable. ", [
   "Una barra montada debajo del faro de una moto de trabajo, encendida en blanco, carretera de noche.",
   "Una barra montada en la defensa delantera de una camioneta 4x4 en una trocha de noche, encendida en amarillo.",
   "Primer plano de la barra encendida montada en una moto, se ven las 4 lupas brillando, fondo nocturno."]),
 "DROPI-1772055": ("fotos-kit20/09-1.jpg", "radio de carro 1 DIN negro con perilla central, botones con luces de colores en forma de X alrededor, pantalla LCD a la derecha mostrando FM 95.0, puerto USB. ", [
   "El radio instalado en el tablero de un carro compacto, pantalla y luces encendidas, vista interior de día.",
   "El radio instalado en el tablero de un carro de noche, luces de colores encendidas, ambiente cálido.",
   "Primer plano del radio instalado, con una memoria USB conectada, luces encendidas."]),
 "DROPI-2029974": ("fotos-kit20/10-1.jpg", "exploradora de carcasa negra con 3 lupas redondas en fila (luz blanca y ámbar), tapa superior con recortes triangulares, base con tornillo. Se vende en par. ", [
   None,
   "Dos unidades montadas en la defensa de una camioneta en una trocha de noche, encendidas en ámbar.",
   "Primer plano de una unidad montada en la barra de una moto, encendida, fondo nocturno desenfocado."]),
}

def gen(job):
    sku, j, src, desc, scene = job
    out = f"{OUT}/{sku}-{j}.jpg"
    if os.path.exists(out):
        return out
    r = subprocess.run(["curl", "-s", "-m", "500", "https://api.openai.com/v1/images/edits",
        "-H", "Authorization: Bearer proxy-injected", "-F", "model=gpt-image-2", "-F", f"image[]=@{src}",
        "-F", "size=1024x1024", "-F", "quality=high", "--form-string", "prompt=" + HEAD + desc + scene + TAIL],
        capture_output=True, text=True)
    try:
        d = json.loads(r.stdout)
        Image.open(io.BytesIO(base64.b64decode(d["data"][0]["b64_json"]))).convert("RGB").resize((1200, 1200), Image.LANCZOS).save(out, quality=90)
        return out
    except Exception:
        return f"ERROR {sku}-{j}: {r.stdout[:200]}"

jobs = [(sku, "ABC"[i], src, desc, sc) for sku, (src, desc, scs) in P.items() for i, sc in enumerate(scs) if sc]
with ThreadPoolExecutor(7) as ex:
    for res in ex.map(gen, jobs):
        print(res, file=sys.stderr)
