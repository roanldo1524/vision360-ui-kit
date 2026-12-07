"""Audio final: voz + música suave (guitarra punteada, sin percusión urbana) + efectos.
Uso: python3 -I motor/mezcla.py proyectos/<nombre>
Efectos extra opcionales en proyectos/<nombre>/sonidos.json: [{"t": 3.5, "tipo": "pop|whoosh|chime"}]
(los tiempos pueden ser "L2+1.2" = 1.2 s después de empezar la línea 2)."""
import sys, os, json, wave
import numpy as np, soundfile as sf
P = os.path.abspath(sys.argv[1]); OUT = os.path.join(P, 'salida')
cfg = json.load(open(os.path.join(P, 'config.json'))) if os.path.exists(os.path.join(P, 'config.json')) else {}
durs = json.load(open(os.path.join(OUT, 'durs.json'))); GAP = .35; ST = []; s = .4
for d in durs: ST.append(s); s += d + GAP
END = ST[-1] + durs[-1] + .3; D = min(40, END + 2.6); SR = 44100; n = int(SR * D)
mus, sfx, voice = np.zeros(n), np.zeros(n), np.zeros(n); rng = np.random.default_rng(3)
def add(buf, sig, at):
    i = int(at * SR); j = min(n, i + len(sig))
    if j > i: buf[i:j] += sig[:j - i]
def env(a, r, L):
    e = np.ones(L); A, R = min(L, int(a * SR)), min(L, int(r * SR))
    if A: e[:A] = np.linspace(0, 1, A)
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def note(f, dur, vol, harm=(1, .5, .25, .12)):
    L = int(dur * SR); tt = np.arange(L) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * tt) for k, h in enumerate(harm)) * np.exp(-tt * 2.2) * env(.01, .3, L) * vol
def ciencia():  # pulso moderno y limpio: bajo, arpegio menor, golpe suave (para videos de ciencia / sin voz)
    global mus
    bpm = 100; b = 60 / bpm; prog = [[110, 131, 165, 220], [87, 131, 175, 220], [98, 147, 196, 247], [82, 123, 165, 208]]; pos = 0; c = 0
    while pos < D:
        ch = prog[c % 4]
        for k in range(16):
            f = ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] * 4
            add(mus, note(f, .5, .035, harm=(1, .2)), pos + k * b / 4)
        add(mus, note(ch[0], 4 * b, .09, harm=(1, .15)), pos)
        for k in range(4):
            L = int(.25 * SR); tt = np.arange(L) / SR; add(mus, np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18) * .16, pos + k * b)
        pos += 4 * b; c += 1
def pop_beat():  # canción moderna y alegre (vi-IV-I-V, 112 bpm): bombo 4x4, palmas, hi-hats, bajo y acordes "pluck"
    global mus
    bpm = 112; b = 60 / bpm; bar = 4 * b
    prog = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 164.8, 196], [196, 246.9, 293.7]]
    def pluck(f, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR
        x = sum(np.sign(np.sin(2 * np.pi * f * d * tt)) * .3 + np.sin(2 * np.pi * f * d * tt) for d in (1, 1.006, .994))
        x = np.convolve(x, np.ones(6) / 6, 'same')
        return x * np.exp(-tt * 7) * env(.004, .05, L) * vol
    def kick(vol=.5):
        L = int(.3 * SR); tt = np.arange(L) / SR
        return np.sin(2 * np.pi * (45 * tt + 110 / 25 * (1 - np.exp(-tt * 25)))) * np.exp(-tt * 9) * vol
    def clap(vol=.16):
        L = int(.2 * SR); tt = np.arange(L) / SR; x = rng.normal(0, 1, L)
        x = x - np.convolve(x, np.ones(8) / 8, 'same'); e = np.exp(-tt * 22) + .6 * np.exp(-((tt - .012) * 300) ** 2)
        return x * e * vol
    def hat(vol=.05):
        L = int(.05 * SR); tt = np.arange(L) / SR; x = rng.normal(0, 1, L); x = x - np.convolve(x, np.ones(3) / 3, 'same')
        return x * np.exp(-tt * 90) * vol
    side = np.ones(n); pos = 0; c = 0; intro = ST[1] if len(ST) > 1 else bar
    while pos < D:
        ch = prog[c % 4]; drums = pos >= intro - .05
        for k in range(8):  # acordes en ritmo sincopado
            if k in (0, 3, 6) or (k == 7 and c % 2):
                for f in ch: add(mus, pluck(f * 2, .45, .02), pos + k * b / 2)
        for k, step in enumerate([0, 0, 1.5, 2, 3, 3.5]):  # bajo
            add(mus, note(ch[0] / 2, .35, .11, harm=(1, .4, .1)), pos + step * b)
        for k in range(8):  # marimba arriba
            if (k + c) % 3 == 0: add(mus, note(ch[(k + c) % 3] * 4, .25, .018, harm=(1, .1)), pos + k * b / 2)
        if drums:
            for k in range(4):
                add(mus, kick(), pos + k * b); i = int((pos + k * b) * SR); L = int(.18 * SR)
                if i < n: side[i:i + L] = np.minimum(side[i:i + L], np.linspace(.55, 1, L)[:max(0, min(L, n - i))])
            for k in (1, 3): add(mus, clap(), pos + k * b)
            for k in range(16): add(mus, hat(.05 if k % 2 else .025), pos + k * b / 4 + (.012 if k % 2 else 0))
        pos += bar; c += 1
    mus *= side
def cancion(path):  # canción que pone Ronald en musica/ (se repite si es corta)
    global mus
    import subprocess, tempfile
    tmp = tempfile.mktemp(suffix='.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), tmp], check=True)
    v, _ = sf.read(tmp); reps = int(np.ceil(n / len(v))); mus = np.tile(v, reps)[:n] * 1.0
beat = 60 / 88; chords = [[196, 247, 294, 392], [165, 196, 247, 330], [131, 196, 262, 330], [147, 220, 294, 370]]; pos = 0; ci = 0
while cfg.get('musica', 'guitarra') == 'guitarra' and pos < D:
    ch = chords[ci % 4]
    for k in range(8): add(mus, note(ch[[0, 2, 1, 3, 2, 1, 3, 2][k]], 1.6, .05), pos + k * beat / 2)
    add(mus, note(ch[0] / 2, 3.4, .07, harm=(1, .3)), pos); pos += 4 * beat; ci += 1
if cfg.get('musica') == 'ciencia': ciencia()
if cfg.get('musica') == 'pop': pop_beat()
if cfg.get('musica', '').endswith(('.mp3', '.wav', '.m4a')): cancion(os.path.join(P, cfg['musica']) if not os.path.isabs(cfg['musica']) else cfg['musica'])
def whoosh(at, dur=.5, vol=.5):
    L = int(dur * SR); x = np.convolve(rng.normal(0, 1, L), np.ones(30) / 30, 'same'); add(sfx, x * np.sin(np.linspace(0, np.pi, L)) ** 2 * vol, at)
def pop(at, f=900, vol=.12):
    L = int(.12 * SR); tt = np.arange(L) / SR; add(sfx, np.sin(2 * np.pi * (f + 600 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 35) * vol, at)
def chime(at):
    for f, d in ((784, 0), (988, .2), (1175, .4)): add(sfx, note(f, 1.5, .08), at + d)
for a in ST[1:]: whoosh(a - .15)
cj = os.path.join(OUT, 'chunks.json')
if os.path.exists(cj):
    for c in json.load(open(cj))[1:]: pop(c['t0'], 1400, .035)
chime(END + .2)
extra = os.path.join(P, 'sonidos.json')
if os.path.exists(extra):
    for e in json.load(open(extra)):
        t = e['t']
        if isinstance(t, str) and t.startswith('L'):
            li, off = t[1:].split('+') if '+' in t else (t[1:], 0); t = ST[int(li)] + float(off)
        {'pop': pop, 'whoosh': whoosh, 'chime': chime}[e['tipo']](float(t))
for i in range(len(durs)):
    v, _ = sf.read(os.path.join(OUT, f'l{i}.wav')); add(voice, v if v.ndim == 1 else v.mean(1), ST[i])
voice = np.tanh(voice * 2.2) / np.tanh(2.2)
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 0
if cfg.get('voz') == 'ninguna': voice[:] = 0
REF = rms(voice) or .12  # sin voz: la música manda
mus *= (REF / rms(mus)) * 10 ** ((cfg.get('musica_db', -15 if cfg.get('musica') == 'pop' else -17) if rms(voice) else 0) / 20)
ev = np.convolve(np.abs(voice), np.ones(int(.2 * SR)) / int(.2 * SR), 'same'); duck = 1 - .45 * np.clip(ev / (ev.max() + 1e-9) * 4, 0, 1) if rms(voice) else 1
sfx *= REF / max(rms(sfx), 1e-9) * 10 ** (-14 / 20)
out = voice + mus * duck + sfx; fo = int(1.2 * SR); out[-fo:] *= np.linspace(1, 0, fo); out = out / np.max(np.abs(out)) * .9
w = wave.open(os.path.join(OUT, 'mezcla.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([out, out], 1) * 32767).astype('<i2').tobytes()); w.close(); print('mezcla lista')
