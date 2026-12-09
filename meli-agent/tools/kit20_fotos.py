"""Arma el set final de fotos de cada publicación para MercadoLibre (todo limpio, sin texto):
1 portada: producto solo en fondo blanco (GPT a partir de la foto real)
2-4 escenas reales de uso (GPT a partir de la foto real)
5 segunda vista en fondo blanco
Las imágenes vienen de tools/kit20_blanco.py (W) y tools/kit20_gpt.py (A/B/C) y se revisan a mano.
"""
import json, os, shutil
OUT = "fotos-kit20"
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
K = json.load(open("data/kit20.json"))
for k in K:
    v = k["variants"][0]
    sku = v["sku"] if v["label"] == "Único" else "-".join(v["sku"].split("-")[:2])
    order = ["W1", "A", "B", "C", "W2"]
    names = []
    for i, tag in enumerate(order):
        src = f"fotos-gpt/{sku}-{tag}.jpg"
        if os.path.exists(src):
            fn = f"{k['n']:02d}-{len(names) + 1}.jpg"
            shutil.copy(src, os.path.join(OUT, fn))
            names.append(fn)
    k["photos"] = names
    print(k["n"], sku, names)
json.dump(K, open("data/kit20.json", "w"), ensure_ascii=False, indent=1)
