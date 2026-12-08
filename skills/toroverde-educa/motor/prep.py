"""Voz y línea de tiempo de un proyecto.
Uso: python3 -I motor/prep.py proyectos/<nombre>
- Lee guion.json: [{"voz": "texto que se dice (números en letras)", "sub": "subtítulo (números en cifras)"}]
- Si existe proyectos/<nombre>/voz/l<i>.wav (voz grabada por una persona), la usa. Si no, genera la voz gratis con Kokoro (offline).
- Escribe salida/l<i>.wav, salida/durs.json y salida/timeline.js (duraciones, envolvente para mover la boca, subtítulos)."""
import sys, os, json, urllib.request
import numpy as np, soundfile as sf
P = os.path.abspath(sys.argv[1]); OUT = os.path.join(P, 'salida'); os.makedirs(OUT, exist_ok=True)
guion = json.load(open(os.path.join(P, 'guion.json')))
cfg = json.load(open(os.path.join(P, 'config.json'))) if os.path.exists(os.path.join(P, 'config.json')) else {}
SR = 44100

def kokoro():
    cache = os.path.expanduser('~/.cache/toroverde-educa'); os.makedirs(cache, exist_ok=True)
    base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
    for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
        if not os.path.exists(os.path.join(cache, f)):
            print('descargando', f, '(solo la primera vez)'); urllib.request.urlretrieve(base + f, os.path.join(cache, f))
    from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(cache, 'kokoro-v1.0.onnx'), os.path.join(cache, 'voices-v1.0.bin'))

def to_sr(v, sr):
    if v.ndim > 1: v = v.mean(1)
    if sr == SR: return v
    idx = np.arange(0, len(v), sr / SR); return np.interp(idx, np.arange(len(v)), v)

def trim(v):
    idx = np.where(np.abs(v) > 0.01)[0]
    return v[max(0, idx[0] - 200): idx[-1] + 2000] if len(idx) else v

k = None; durs = []
for i, ln in enumerate(guion):
    rec = os.path.join(P, 'voz', f'l{i}.wav')
    if os.path.exists(rec):
        v, sr = sf.read(rec); v = to_sr(v, sr); fuente = 'grabada'
    elif cfg.get('voz') == 'ninguna':
        # video sin voz: cada línea dura lo que toma leerla (palabras por segundo en config, 2.8 por defecto)
        n = len(ln['sub'].split()); d = max(1.6, n / cfg.get('palabras_por_segundo', 2.8) + .25)
        v = np.zeros(int(d * SR)); v[len(v)//2] = .02; fuente = 'sin voz'
    else:
        k = k or kokoro()
        _voz = cfg.get('voz') or 'em_santa'
        if _voz in ('ef_dora', 'em_alex'): _voz = 'em_santa'  # Ronald 05-12 y 07-12: esas dos voces NO («se ve feo»)
        v, sr = k.create(ln['voz'], voice=_voz, speed=cfg.get('velocidad', 1.05), lang='es')
        v = to_sr(np.asarray(v), sr); fuente = 'kokoro'
    v = v if cfg.get('voz') == 'ninguna' and not os.path.exists(rec) else trim(v); sf.write(os.path.join(OUT, f'l{i}.wav'), v, SR); durs.append(round(len(v) / SR, 3))
    print(f'línea {i}: {durs[-1]:.2f} s ({fuente})')

GAP = .35; ST = []; s = .4
for d in durs: ST.append(s); s += d + GAP
total = ST[-1] + durs[-1] + .3 + 2.6
MAX = cfg.get('max_seg', 40)
amp = np.zeros(int(min(MAX, total) * 30) + 2)
for i in range(len(guion)):
    v, _ = sf.read(os.path.join(OUT, f'l{i}.wav')); hop = SR // 30
    for f in range(len(v) // hop):
        j = int(round((ST[i] + f / 30) * 30))
        if j < len(amp): amp[j] = np.sqrt(np.mean(v[f * hop:(f + 1) * hop] ** 2))
nz = amp[amp > 0]; amp = np.clip(amp / (np.percentile(nz, 90) if len(nz) else 1), 0, 1)
# Subtítulos en bloques de 2-3 palabras; *palabra* = clave (se resalta). Tiempos por proporción de letras.
import re
chunks = []
for i, l in enumerate(guion):
    words = l['sub'].split(); tot = sum(len(w) + 1 for w in words); acc = 0; cur = []
    for j, w in enumerate(words):
        t0 = ST[i] + durs[i] * acc / tot; acc += len(w) + 1
        cur.append({'w': w.replace('*', ''), 't': round(t0, 3), 'k': w.startswith('*') or w.rstrip('.,:?!¿¡').endswith('*')})
        if len(cur) >= 3 or re.search(r'[.:?!,]$', w.replace('*', '')) or j == len(words) - 1:
            chunks.append({'t0': cur[0]['t'], 't1': round(ST[i] + durs[i] * acc / tot, 3), 'words': cur}); cur = []
json.dump(chunks, open(os.path.join(OUT, 'chunks.json'), 'w'), ensure_ascii=False)
json.dump(durs, open(os.path.join(OUT, 'durs.json'), 'w'))
open(os.path.join(OUT, 'timeline.js'), 'w').write(
    'window.DURS=%s;window.AMP=%s;window.CHUNKS=%s;' % (json.dumps(durs), json.dumps([round(float(x), 2) for x in amp]), json.dumps(chunks, ensure_ascii=False)))
print(f'duración total ≈ {min(MAX,total):.1f} s' + (f'  ⚠ pasa de {MAX} s: acorte el guion' if total > MAX else ''))
