"""Pasa la voz y los tiempos de un proyecto a Remotion.
Uso: python3 -I motor/remotion_prep.py proyectos/<nombre>   (después de prep.py)
Escribe remotion/public/<nombre>/timeline.json con ST, durs, end, dur y cada palabra (w, t, k=clave, line)."""
import sys, os, json
P = os.path.abspath(sys.argv[1]); N = os.path.basename(P); OUT = os.path.join(P, 'salida')
durs = json.load(open(os.path.join(OUT, 'durs.json'))); GAP = .35; ST = []; s = .4
for d in durs: ST.append(round(s, 3)); s += d + GAP
cfg = json.load(open(os.path.join(P, 'config.json'))) if os.path.exists(os.path.join(P, 'config.json')) else {}
end = ST[-1] + durs[-1] + .3; dur = min(cfg.get('max_seg', 40), end + 2.6)
words = []
for c in json.load(open(os.path.join(OUT, 'chunks.json'))):
    for w in c['words']:
        line = max(i for i, a in enumerate(ST) if w['t'] >= a - 1e-3)
        words.append({**w, 'line': line})
D = os.path.join(os.path.dirname(os.path.dirname(P)), 'remotion', 'public', N); os.makedirs(D, exist_ok=True)
json.dump({'ST': ST, 'durs': durs, 'end': round(end, 3), 'dur': round(dur, 3), 'words': words}, open(os.path.join(D, 'timeline.json'), 'w'), ensure_ascii=False)
print('timeline para Remotion:', os.path.join(D, 'timeline.json'), f'({dur:.1f} s)')
