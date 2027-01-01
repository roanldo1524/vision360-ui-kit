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
END = ST[-1] + durs[-1] + .3; D = min(cfg.get('max_seg', 40), END + 2.6); SR = 44100; n = int(SR * D)
mus, sfx, voice = np.zeros(n), np.zeros(n), np.zeros(n); rng = np.random.default_rng(3)
def add(buf, sig, at):
    i = int(at * SR)
    if i < 0: sig = sig[-i:]; i = 0  # empieza antes del segundo 0: se recorta el comienzo
    j = min(n, i + len(sig))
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
def dopamina(seed):  # canción enérgica que cambia en cada video (semilla) y va sincronizada con los cortes
    global mus
    r = np.random.default_rng(seed)
    bpm = float(r.choice([118, 120, 122, 124, 126])); b = 60 / bpm; bar = 4 * b
    root = float(r.choice([110, 116.5, 123.5, 130.8, 138.6, 146.8]))  # La, Si♭, Si, Do, Do#, Re
    progs = [[0, 5, 9, 7], [9, 5, 0, 7], [0, 7, 9, 5], [9, 7, 5, 0], [5, 7, 9, 9]]  # grados en semitonos sobre la tónica mayor
    prog = progs[int(r.integers(len(progs)))]
    tri = lambda g: [g, g + (3 if g in (9, 2, 4) else 4), g + 7]
    hz = lambda st: root * 2 ** (st / 12)
    penta = [0, 2, 4, 7, 9, 12, 14, 16]
    motif = [int(r.choice(penta)) if r.random() > .25 else None for _ in range(8)]
    ritmo = r.choice([[0, 1, 1.5, 2.5, 3, 4, 5, 6.5], [0, .5, 1.5, 2, 3, 4.5, 5, 6], [0, 1, 2, 2.5, 3.5, 4, 5, 6.5]])
    def synth(f, dur, vol, bright=.3, dec=6):
        L = int(dur * SR); tt = np.arange(L) / SR
        x = sum(np.sin(2 * np.pi * f * d * tt) + bright * np.sign(np.sin(2 * np.pi * f * d * tt)) for d in (1, 1.007, .993))
        return x * np.exp(-tt * dec) * env(.003, .06, L) * vol
    def bell(f, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR
        return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 9) + .3 * np.sin(2 * np.pi * f * 4 * tt)) * np.exp(-tt * 4.5) * env(.002, .05, L) * vol
    def kick(vol=.6):
        L = int(.35 * SR); tt = np.arange(L) / SR
        return np.tanh(2 * np.sin(2 * np.pi * (42 * tt + 140 / 30 * (1 - np.exp(-tt * 30))))) * np.exp(-tt * 7) * vol
    def noise(L): x = rng.normal(0, 1, L); return x - np.convolve(x, np.ones(4) / 4, 'same')
    def clap(vol=.2):
        L = int(.22 * SR); tt = np.arange(L) / SR
        return noise(L) * (np.exp(-tt * 20) + .7 * np.exp(-((tt - .01) * 400) ** 2) + .5 * np.exp(-((tt - .02) * 400) ** 2)) * vol
    def hat(vol, dec=90):
        L = int(.12 * SR); tt = np.arange(L) / SR; return noise(L) * np.exp(-tt * dec) * vol
    def bass(f, dur, vol=.16):
        L = int(dur * SR); tt = np.arange(L) / SR
        return np.tanh(1.6 * (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt))) * env(.005, .08, L) * vol
    def riser(at, dur, vol=.09):  # ruido que sube + tono que sube: tensión antes del corte
        L = int(dur * SR); tt = np.arange(L) / SR; e = (tt / dur) ** 2.2
        sw = np.sin(2 * np.pi * np.cumsum(300 + 1500 * e) / SR) * .35
        add(mus, (noise(L) * .6 + sw) * e * vol, at - dur)
    def impacto(at, vol=.5):
        L = int(1.2 * SR); tt = np.arange(L) / SR
        add(mus, np.sin(2 * np.pi * (35 * tt + 80 / 6 * (1 - np.exp(-tt * 6)))) * np.exp(-tt * 3) * vol, at)
        add(mus, noise(L) * np.exp(-tt * 2.5) * vol * .25, at)
    drop = ST[1] if len(ST) > 1 else 2.0
    start = drop - bar * np.ceil(drop / bar)  # compás alineado: el "drop" cae justo en la segunda frase
    ask = ST[-1] if len(ST) > 2 else D
    side = np.ones(n); pos = start; c = 0
    while pos < D:
        ch = [hz(g) for g in tri(prog[c % 4])]; main = drop - .05 <= pos < END + .2; breakd = ask - .05 <= pos < ask + bar - .1
        for k in range(8):  # acordes sincopados
            if k in (0, 3, 6) or (k == 7 and c % 2): [add(mus, synth(f * 2, .4, .016 if main else .022, .25, 8), pos + k * b / 2) for f in ch]
        if main and not breakd:
            for k, st in enumerate(ritmo):  # gancho melódico (se repite: se pega)
                m = motif[k]
                if m is not None: add(mus, bell(hz(m) * 4, .5, .03), pos + st * b / 2)
            for st in (0, .75, 1.5, 2, 2.75, 3.5): add(mus, bass(ch[0] / 2 if st % 1 == 0 else ch[0], .3), pos + st * b)
            for k in range(4):
                add(mus, kick(), pos + k * b); i = int((pos + k * b) * SR); L = int(.2 * SR)
                if 0 <= i < n: seg = side[i:i + L]; side[i:i + L] = np.minimum(seg, np.linspace(.45, 1, L)[:len(seg)])
            for k in (1, 3): add(mus, clap(), pos + k * b)
            for k in range(16): add(mus, hat(.045 if k % 2 else .02), pos + k * b / 4 + (.01 if k % 2 else 0))
            for k in range(4): add(mus, hat(.035, 18), pos + k * b + b / 2)
        pos += bar; c += 1
    # intro: redoble que acelera hasta el drop
    for k in range(16):
        tk = drop - 2 * b + 2 * b * (1 - (1 - k / 16) ** 1.4)
        add(mus, clap(.05 + .1 * k / 16), tk)
    riser(drop, 2 * b, .1); impacto(drop, .55)
    for a in ST[2:]: riser(a, .7, .06); impacto(a, .3)
    mus *= side
def emotiva():  # piano + cuerdas que crecen (I-V-vi-IV, 72 bpm): emocional, para mensajes de gratitud. Entra fuerte en las líneas marcadas con "crece"
    global mus
    bpm = 72; b = 60 / bpm; bar = 4 * b
    prog = [[261.6, 329.6, 392], [196, 246.9, 293.7], [220, 261.6, 329.6], [174.6, 220, 261.6]]
    c1 = ST[cfg.get('crece', [3, 13])[0]] if len(ST) > 3 else D * .3; c2 = ST[cfg.get('crece', [3, 13])[1]] if len(ST) > 13 else D * .65
    def piano(f, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR
        x = sum(h * np.sin(2 * np.pi * f * (k + 1) * 1.0006 ** k * tt) * np.exp(-tt * (1.4 + k * .9)) for k, h in enumerate((1, .45, .22, .1, .05)))
        return x * env(.006, .4, L) * vol
    def pad(fs, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR
        x = sum(np.sin(2 * np.pi * f * d * tt + d) * (1 / (h + 1)) for f in fs for d in (1, 1.004, .996) for h in range(1) )
        x += sum(.3 * np.sin(2 * np.pi * f * 2 * tt) for f in fs)
        return x * (1 + .08 * np.sin(2 * np.pi * 5 * tt)) * env(1.4, 1.4, L) * vol
    pos = 0; c = 0
    while pos < D:
        ch = prog[c % 4]; st = 2 if pos >= c2 - .1 else 1 if pos >= c1 - .1 else 0
        add(mus, piano(ch[0] / 2, bar + 1, .16), pos)
        for k, i in enumerate([0, 1, 2, 1, 0, 1, 2, 1]):
            add(mus, piano(ch[i] * 2, 1.6, .05 if st == 0 else .06), pos + k * b / 2)
        if st >= 1:
            add(mus, pad([f for f in ch], bar + 1.2, .035 if st == 1 else .055), pos)
            add(mus, piano(ch[2] * 4 if c % 2 else ch[1] * 4, 2.2, .045), pos)
            if c % 2: add(mus, piano(ch[0] * 4, 1.8, .04), pos + 2 * b)
        if st == 2:
            add(mus, pad([f * 2 for f in ch], bar + 1.2, .03), pos)
            add(mus, note(ch[0] / 4, bar, .12, harm=(1, .3)), pos)
        pos += bar; c += 1
    # un poco de sala (reverb)
    L = int(1.8 * SR); ir = rng.normal(0, 1, L) * np.exp(-np.arange(L) / SR * 3.2); ir[0] = 6
    N = 1 << int(np.ceil(np.log2(n + L))); wet = np.fft.irfft(np.fft.rfft(mus, N) * np.fft.rfft(ir, N), N)[:n]
    mus = mus + wet / (np.max(np.abs(wet)) + 1e-9) * np.max(np.abs(mus)) * .5
def elegante():  # piano de concierto + cuerdas + celesta (Cmaj7-Am7-Fmaj7-Gsus, 66 bpm), sala grande; crece en las líneas de "crece"
    global mus
    bpm = 66; b = 60 / bpm; bar = 4 * b
    prog = [[130.8, 164.8, 196, 246.9], [110, 130.8, 164.8, 196], [87.3, 110, 130.8, 164.8], [98, 130.8, 146.8, 196]]
    mel = [[659.3, 587.3, 523.3, 493.9], [523.3, 493.9, 440, 392], [440, 523.3, 587.3, 523.3], [587.3, 523.3, 493.9, 392]]
    cr = cfg.get('crece', [3, 13]); c1 = ST[cr[0]] if len(ST) > cr[0] else D * .3; c2 = ST[cr[1]] if len(ST) > cr[1] else D * .65
    def piano(f, dur, vol, bri=1.0):
        L = int(dur * SR); tt = np.arange(L) / SR
        x = sum(h * bri ** k * np.sin(2 * np.pi * f * (k + 1) * 1.0005 ** k * tt) * np.exp(-tt * (1.1 + k * .8)) for k, h in enumerate((1, .5, .25, .12, .06)))
        return x * env(.012, .6, L) * vol
    def celesta(f, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR
        return (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.5) * env(.004, .5, L) * vol
    def cuerdas(fs, dur, vol):
        L = int(dur * SR); tt = np.arange(L) / SR; x = np.zeros(L)
        for f in fs:
            for d in (1, 1.003, .997, 1.006):
                ph = 2 * np.pi * f * d * tt + 5 * d; x += np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
        x = np.convolve(x, np.ones(12) / 12, 'same')
        return x / (len(fs) * 4) * (1 + .05 * np.sin(2 * np.pi * 5.2 * tt)) * env(1.8, 1.6, L) * vol
    pos = 0; c = 0
    while pos < D:
        ch = prog[c % 4]; st = 2 if pos >= c2 - .1 else 1 if pos >= c1 - .1 else 0
        add(mus, piano(ch[0] / 2, bar + 1.5, .15, .8), pos)
        for k, i in enumerate([0, 2, 3, 1, 2, 3, 1, 2]):
            add(mus, piano(ch[i] * 2, 2.2, .045 + .01 * (k == 0), .9), pos + k * b / 2)
        if st >= 1:
            add(mus, cuerdas([f * 2 for f in ch[1:]], bar + 1.8, .05 if st == 1 else .075), pos)
            for k, f in enumerate(mel[c % 4]):
                if st == 2 or k % 2 == 0: add(mus, celesta(f * (2 if st == 2 else 1), 2.0, .035), pos + k * b)
        if st == 2:
            add(mus, cuerdas([ch[0], ch[0] * 1.5], bar + 1.8, .06), pos)
            add(mus, piano(mel[c % 4][0] * 2, 2.5, .03), pos + .02)
        pos += bar; c += 1
    L = int(2.8 * SR); ir = rng.normal(0, 1, L) * np.exp(-np.arange(L) / SR * 2.2); ir[:int(.02 * SR)] *= .2; ir[0] = 8
    N = 1 << int(np.ceil(np.log2(n + L))); wet = np.fft.irfft(np.fft.rfft(mus, N) * np.fft.rfft(ir, N), N)[:n]
    mus = mus * .8 + wet / (np.max(np.abs(wet)) + 1e-9) * np.max(np.abs(mus)) * .6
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
if cfg.get('musica') == 'dopamina': dopamina(cfg.get('semilla', 7))
if cfg.get('musica') == 'emotiva': emotiva()
if cfg.get('musica') == 'elegante': elegante()
if cfg.get('musica', '').endswith(('.mp3', '.wav', '.m4a')): cancion(os.path.join(P, cfg['musica']) if not os.path.isabs(cfg['musica']) else cfg['musica'])
def whoosh(at, dur=.5, vol=.5):
    L = int(dur * SR); x = np.convolve(rng.normal(0, 1, L), np.ones(30) / 30, 'same'); add(sfx, x * np.sin(np.linspace(0, np.pi, L)) ** 2 * vol, at)
def pop(at, f=900, vol=.12):
    L = int(.12 * SR); tt = np.arange(L) / SR; add(sfx, np.sin(2 * np.pi * (f + 600 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 35) * vol, at)
def chime(at):
    for f, d in ((784, 0), (988, .2), (1175, .4)): add(sfx, note(f, 1.5, .08), at + d)
for a in ST[1:]: whoosh(a - .15, .5, .25 if cfg.get('musica') == 'dopamina' else .1 if cfg.get('musica') == 'emotiva' else 0 if cfg.get('musica') == 'elegante' else .5)
cj = os.path.join(OUT, 'chunks.json')
if os.path.exists(cj) and cfg.get('musica') not in ('emotiva', 'elegante'):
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
mus *= (REF / rms(mus)) * 10 ** ((cfg.get('musica_db', -14 if cfg.get('musica') in ('pop', 'dopamina') else -17) if rms(voice) else 0) / 20)
ev = np.convolve(np.abs(voice), np.ones(int(.2 * SR)) / int(.2 * SR), 'same'); duck = 1 - .45 * np.clip(ev / (ev.max() + 1e-9) * 4, 0, 1) if rms(voice) else 1
sfx *= REF / max(rms(sfx), 1e-9) * 10 ** (-14 / 20)
out = voice + mus * duck + sfx; fo = int(1.2 * SR); out[-fo:] *= np.linspace(1, 0, fo); out = out / np.max(np.abs(out)) * .9
w = wave.open(os.path.join(OUT, 'mezcla.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([out, out], 1) * 32767).astype('<i2').tobytes()); w.close(); print('mezcla lista')
