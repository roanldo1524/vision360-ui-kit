"""Cerebro compartido de los agentes de Toro Verde.

Uso desde cualquier agente del robot:
    from cerebro import pensar, juzgar, recordar, memorizar
    r = pensar('¿Cuántos pedidos confirmó hoy el robot?', agente='confirmador')
    j = juzgar('...conversación...', opciones=['RECHAZO', 'POSITIVO', 'NADA'], criterio='...', agente='comprobantes')
"""
import json, os
os.environ.setdefault("MEM0_TELEMETRY", "False")   # sin envío de datos de uso
from .hipocampo import memorizar, recordar
from .limbico import filtrar, system_prompt

_grafo = None


def pensar(tarea: str, agente: str = 'general', usuario: str = 'ronald') -> dict:
    """Razonamiento completo (recordar → planear → actuar con herramientas → evaluar → memorizar). Para decisiones difíciles."""
    global _grafo
    if _grafo is None:
        from .prefrontal import construir
        _grafo = construir()
    e = _grafo.invoke({'tarea': tarea, 'agente': agente, 'usuario': usuario, 'messages': []}, {'recursion_limit': 40})
    return {'respuesta': e['respuesta'], 'plan': e['plan'], 'evaluacion': e['evaluacion'], 'vueltas': e['vueltas']}


def juzgar(texto: str, opciones: list[str], criterio: str, agente: str = 'general', usuario: str = 'ronald') -> dict:
    """Decisión rápida y barata (una sola llamada) con la personalidad, las reglas y los recuerdos del agente.
    Devuelve {"decision": una de opciones, "por_que": "...", "frase": "..."}. Para decisiones de rutina dentro del robot."""
    from langchain_core.messages import HumanMessage, SystemMessage
    from langchain_openai import ChatOpenAI
    rec = recordar(criterio[:200], usuario, 3)
    m = ChatOpenAI(model='gpt-4o-mini', temperature=0, model_kwargs={'response_format': {'type': 'json_object'}})
    r = m.invoke([SystemMessage(system_prompt(agente) + (f'\nRECUERDOS: {rec}' if rec else '')),
                  HumanMessage(f"{criterio}\nOpciones: {', '.join(opciones)}.\nResponde SOLO JSON "
                               '{"decision": "...", "por_que": "una línea", "frase": "frase exacta que lo prueba"}.\n\n' + texto)])
    try: return json.loads(r.content)
    except Exception: return {'decision': None, 'por_que': 'no pude decidir', 'frase': ''}
