"""HIPOCAMPO — memoria a largo plazo con Mem0 (recuerdos, hechos y preferencias entre sesiones).

La memoria vive en disco (Qdrant local) dentro del repositorio, así sobrevive a reinicios del servidor:
toro-verde/cerebro/memoria/. Si Mem0 falla (sin red, sin clave), se usa un respaldo simple en JSON para no frenar al agente.
"""
import atexit, json, os, time

_RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.environ.get('CEREBRO_MEMORIA', os.path.join(_RAIZ, 'memoria'))
os.makedirs(DIR, exist_ok=True)
_RESPALDO = os.path.join(DIR, 'recuerdos.jsonl')
_mem = None


def _mem0():
    global _mem
    if _mem is None:
        from mem0 import Memory
        _mem = Memory.from_config({
            'llm': {'provider': 'openai', 'config': {'model': os.environ.get('CEREBRO_MODELO', 'gpt-4o-mini'), 'temperature': 0}},
            'embedder': {'provider': 'openai', 'config': {'model': 'text-embedding-3-small'}},
            'vector_store': {'provider': 'qdrant', 'config': {'collection_name': 'toro_verde', 'path': os.path.join(DIR, 'qdrant'), 'embedding_model_dims': 1536}},
            'history_db_path': os.path.join(DIR, 'historia.db'),
        })
    return _mem


@atexit.register
def _cerrar():   # cierra la base local antes de que Python se apague (evita errores al salir)
    try:
        if _mem is not None: _mem.vector_store.client.close()
    except Exception: pass


def recordar(consulta: str, usuario: str = 'ronald', n: int = 5) -> list[str]:
    """Busca recuerdos relacionados con la consulta."""
    try:
        r = _mem0().search(consulta, filters={'user_id': usuario}, limit=n)
        return [x['memory'] for x in (r.get('results', r) if isinstance(r, dict) else r)]
    except Exception:
        if not os.path.exists(_RESPALDO): return []
        pal = set(consulta.lower().split())
        filas = [json.loads(l) for l in open(_RESPALDO, encoding='utf-8') if l.strip()]
        filas = [f for f in filas if f.get('usuario') == usuario]
        filas.sort(key=lambda f: -len(pal & set(f['texto'].lower().split())))
        return [f['texto'] for f in filas[:n]]


def memorizar(texto: str, usuario: str = 'ronald', agente: str = 'general') -> None:
    """Guarda un hecho, regla o preferencia. Mem0 extrae y deduplica lo importante."""
    open(_RESPALDO, 'a', encoding='utf-8').write(json.dumps({'cuando': time.time(), 'usuario': usuario, 'agente': agente, 'texto': texto}, ensure_ascii=False) + '\n')
    try: _mem0().add(texto, user_id=usuario, metadata={'agente': agente})
    except Exception: pass
