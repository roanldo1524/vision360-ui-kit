"""GANGLIOS BASALES — skills y herramientas (tool calling).

- buscar_web: búsqueda en internet con DuckDuckGo (sin API key). Si hay TAVILY_API_KEY, se puede cambiar a Tavily.
- funciones locales del negocio: pedido de Dropi, estado del día, bitácora, cálculo de flete y anticipo.
Para agregar una skill nueva: escribe una función con @tool y súmala a HERRAMIENTAS.
"""
import json, os, re
from langchain_core.tools import tool

_REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))


@tool
def buscar_web(consulta: str) -> str:
    """Busca en internet información actual (precios de mercado, noticias, datos públicos). Devuelve los 5 primeros resultados."""
    try:
        from ddgs import DDGS
        r = DDGS().text(consulta, max_results=5, region='co-es')
        return '\n'.join(f"- {x['title']}: {x['body'][:200]} ({x['href']})" for x in r) or 'sin resultados'
    except Exception as e:
        return f'búsqueda no disponible: {str(e)[:80]}'


@tool
def pedido_dropi(id_pedido: str) -> str:
    """Datos de un pedido de Dropi (estado, cliente, ciudad, total, etiquetas) desde la última lectura del robot."""
    for f in ('hoy.json', 'hoy10.json', 'hoy30.json'):
        try:
            for o in json.load(open(f'/tmp/dropi/{f}')):
                if str(o['id']) == str(id_pedido):
                    return json.dumps({k: o.get(k) for k in ('id', 'status', 'name', 'phone', 'city', 'total', 'created')} |
                                      {'tags': [t.get('tag_name') for t in o.get('tags') or []]}, ensure_ascii=False)
        except Exception:
            continue
    return 'no encontré ese pedido en las lecturas recientes'


@tool
def resumen_del_dia() -> str:
    """Cuántos pedidos entraron hoy a Dropi, cuántos confirmó el robot, cuántos siguen sin confirmar y cuántos se cancelaron."""
    import datetime
    hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)).strftime('%Y-%m-%d')
    try: H = json.load(open('/tmp/dropi/hoy.json'))
    except Exception: return 'no hay lectura de Dropi'
    d = [o for o in H if (o.get('created') or '').startswith(hoy) and 'REEMPLAZ' not in o['status']]
    tg = lambda o: ' '.join(str(t.get('tag_name')) for t in o.get('tags') or [])
    rob = sum(1 for o in d if 'CONFIRMADO AGENTE' in tg(o) and o['status'] not in ('PENDIENTE CONFIRMACION',) and 'CANCEL' not in o['status'])
    sin = sum(1 for o in d if o['status'] == 'PENDIENTE CONFIRMACION'); can = sum(1 for o in d if 'CANCEL' in o['status'])
    return f'Entraron {len(d)}; robot confirmó {rob} ({100 * rob // max(1, len(d))} % de lo que entró); sin confirmar {sin}; cancelados {can}.'


@tool
def bitacora(lineas: int = 15) -> str:
    """Las últimas líneas de la bitácora del proyecto (toro-verde/ESTADO.md): qué se hizo y qué está pendiente."""
    try: return ''.join(open(os.path.join(_REPO, 'toro-verde', 'ESTADO.md'), encoding='utf-8').readlines()[-lineas:])
    except Exception as e: return f'no pude leer la bitácora: {e}'


@tool
def regla_anticipo_y_flete(entregados: int, devueltos: int, flete: float, tope: float) -> str:
    """Aplica las reglas de Ronald: anticipo si devuelve más del 50 %; flete hasta tope +15 %, o más si el cliente ya recibió sin devoluciones."""
    tot = entregados + devueltos
    ant = tot > 0 and devueltos / tot > 0.5
    flete_ok = flete <= tope * 1.15 or (entregados >= 1 and devueltos == 0)
    return (('PEDIR ANTICIPO (devuelve más del 50 %). ' if ant else 'Sin anticipo. ') +
            ('Flete OK.' if flete_ok else 'Flete alto sin historial: pedir abono de $10.000.'))


HERRAMIENTAS = [buscar_web, pedido_dropi, resumen_del_dia, bitacora, regla_anticipo_y_flete]
