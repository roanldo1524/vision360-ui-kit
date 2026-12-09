# Puente del robot con el CEREBRO compartido de los agentes (toro-verde/cerebro, Ronald 8-12: «es para todo tu grupo de agentes, lo integren»).
# Los programas del robot corren con el python del sistema (sin LangGraph ni Mem0), así que aquí se toma lo esencial del cerebro:
#   - la personalidad, prioridades, empatía y filtros de seguridad de config/limbico.yaml (sistema límbico);
#   - los recuerdos guardados (hipocampo, respaldo JSON) para dar contexto;
#   - juzgar(): decisión razonada de una sola llamada (corteza prefrontal en modo rápido).
# Para razonamiento largo con herramientas: toro-verde/cerebro/.venv/bin/python -c "from cerebro import pensar; ..."
import json, os, re, urllib.request
_CER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'cerebro')
try:
    import yaml; _L = yaml.safe_load(open(os.path.join(_CER, 'config', 'limbico.yaml'), encoding='utf-8'))
except Exception: _L = {}

def system_prompt(agente='general'):
    if not _L: return 'Eres parte del equipo de Toro Verde. Responde en español sencillo, como una persona.'
    f = _L['filtros_seguridad']; rol = _L.get('agentes', {}).get(agente, '')
    return '\n'.join([_L['identidad'].strip(), f'Tu rol ahora: {rol}' if rol else '', 'FORMA DE PENSAR:', *_L['forma_de_pensar'],
                      'PRIORIDADES:', *_L['prioridades'], 'EMPATÍA:', *_L['empatia'],
                      'SEGURIDAD: nunca uses: ' + ', '.join(f['palabras_prohibidas']) + f". Uso: {f['uso_obligatorio']}.", *f['reglas']])

def recuerdos(consulta, n=3):
    p = os.path.join(_CER, 'memoria', 'recuerdos.jsonl')
    if not os.path.exists(p): return []
    pal = set(re.findall(r'\w{4,}', consulta.lower()))
    fs = [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()]
    fs.sort(key=lambda x: -len(pal & set(re.findall(r'\w{4,}', x['texto'].lower()))))
    return [x['texto'] for x in fs[:n] if pal & set(re.findall(r'\w{4,}', x['texto'].lower()))]

def memorizar(texto, agente='general'):
    import time
    os.makedirs(os.path.join(_CER, 'memoria'), exist_ok=True)
    open(os.path.join(_CER, 'memoria', 'recuerdos.jsonl'), 'a', encoding='utf-8').write(json.dumps({'cuando': time.time(), 'usuario': 'ronald', 'agente': agente, 'texto': texto}, ensure_ascii=False) + '\n')

def filtrar(texto):
    for p in (_L.get('filtros_seguridad', {}).get('palabras_prohibidas') or []):
        texto = re.sub(rf'\b{re.escape(p)}\b', '', texto, flags=re.I)
    return re.sub(r'  +', ' ', texto).strip()

def juzgar(texto, opciones, criterio, agente='general'):
    rec = recuerdos(criterio)
    sis = system_prompt(agente) + (f"\nRECUERDOS: {rec}" if rec else '')
    try:
        req = urllib.request.Request('https://api.openai.com/v1/chat/completions', method='POST', headers={'Authorization': 'Bearer x', 'Content-Type': 'application/json'},
            data=json.dumps({'model': 'gpt-4o-mini', 'temperature': 0, 'response_format': {'type': 'json_object'}, 'messages': [
                {'role': 'system', 'content': sis},
                {'role': 'user', 'content': f"{criterio}\nOpciones: {', '.join(opciones)}.\nPiensa paso a paso (contexto, objetivo, dos caminos) y responde SOLO JSON "
                                            '{"decision": "...", "por_que": "una línea", "frase": "frase exacta que lo prueba"}.\n\n' + texto}]}).encode())
        return json.loads(json.loads(urllib.request.urlopen(req, timeout=60).read())['choices'][0]['message']['content'])
    except Exception: return None
