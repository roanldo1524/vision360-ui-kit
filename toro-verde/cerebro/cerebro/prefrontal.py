"""CORTEZA PREFRONTAL — razonamiento y planificación con un flujo cíclico de LangGraph.

    recordar → planear → actuar ⇄ herramientas → evaluar ─(no sirve, máx. 2 vueltas)→ planear
                                                        └─(sirve)→ memorizar → FIN
"""
import json, os
from typing import Annotated, TypedDict
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage, ToolMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import END, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode

from . import hipocampo, limbico
from .ganglios import HERRAMIENTAS

MODELO = os.environ.get('CEREBRO_MODELO', 'gpt-4o-mini')
MAX_VUELTAS = 2


class Estado(TypedDict):
    tarea: str
    agente: str
    usuario: str
    recuerdos: list[str]
    plan: str
    messages: Annotated[list, add_messages]
    respuesta: str
    evaluacion: dict
    vueltas: int


def _llm(tools=False):
    m = ChatOpenAI(model=MODELO, temperature=0.2)
    return m.bind_tools(HERRAMIENTAS) if tools else m


def recordar(e: Estado):
    return {'recuerdos': hipocampo.recordar(e['tarea'], e['usuario']), 'vueltas': 0}


def planear(e: Estado):
    previa = e.get('evaluacion') or {}
    pide = (f"TAREA: {e['tarea']}\nRECUERDOS ÚTILES: {e['recuerdos'] or 'ninguno'}\n"
            + (f"TU INTENTO ANTERIOR NO SIRVIÓ PORQUE: {previa.get('falta')}\n" if previa and not previa.get('sirve') else '')
            + "Piensa como se indica: contexto, objetivo, al menos dos caminos posibles y el que eliges. "
              "Escribe un plan corto en pasos numerados (máximo 5), diciendo qué herramienta usarías en cada paso.")
    plan = _llm().invoke([SystemMessage(limbico.system_prompt(e['agente'])), HumanMessage(pide)]).content
    msgs = [SystemMessage(limbico.system_prompt(e['agente'])),
            HumanMessage(f"TAREA: {e['tarea']}\nPLAN: {plan}\nEjecuta el plan. Usa las herramientas que necesites y luego da la respuesta final.")]
    return {'plan': plan, 'messages': msgs, 'vueltas': e.get('vueltas', 0) + 1}


MAX_HERRAMIENTAS = 6


def actuar(e: Estado):
    # Después de 6 llamadas a herramientas en la vuelta, responde con lo que tiene (evita quedarse dando vueltas).
    usadas = sum(1 for m in e['messages'] if isinstance(m, ToolMessage))
    if usadas >= MAX_HERRAMIENTAS * e.get('vueltas', 1):
        return {'messages': [_llm().invoke(e['messages'] + [HumanMessage('Ya tienes suficiente información: da la respuesta final ahora, sin más herramientas.')])]}
    return {'messages': [_llm(tools=True).invoke(e['messages'])]}


def _usa_herramienta(e: Estado):
    ult = e['messages'][-1]
    return 'herramientas' if isinstance(ult, AIMessage) and ult.tool_calls else 'evaluar'


def evaluar(e: Estado):
    resp = e['messages'][-1].content
    juicio = _llm().invoke([
        SystemMessage('Eres un revisor exigente. Responde SOLO JSON: {"sirve": true/false, "falta": "qué falta o qué está mal"}.'),
        HumanMessage(f"TAREA: {e['tarea']}\nRESPUESTA: {resp}\n¿Resuelve de verdad la tarea, respeta las reglas y es clara?")])
    try: ev = json.loads(juicio.content.strip().strip('`').removeprefix('json'))
    except Exception: ev = {'sirve': True, 'falta': ''}
    return {'respuesta': limbico.filtrar(resp), 'evaluacion': ev}


def _otra_vuelta(e: Estado):
    return 'planear' if not e['evaluacion'].get('sirve') and e['vueltas'] < MAX_VUELTAS else 'memorizar'


def memorizar(e: Estado):
    hipocampo.memorizar(f"Tarea: {e['tarea']}\nQué se respondió: {e['respuesta'][:600]}", e['usuario'], e['agente'])
    return {}


def construir():
    g = StateGraph(Estado)
    for n, f in [('recordar', recordar), ('planear', planear), ('actuar', actuar), ('evaluar', evaluar), ('memorizar', memorizar)]:
        g.add_node(n, f)
    g.add_node('herramientas', ToolNode(HERRAMIENTAS))
    g.set_entry_point('recordar')
    g.add_edge('recordar', 'planear')
    g.add_edge('planear', 'actuar')
    g.add_conditional_edges('actuar', _usa_herramienta, {'herramientas': 'herramientas', 'evaluar': 'evaluar'})
    g.add_edge('herramientas', 'actuar')
    g.add_conditional_edges('evaluar', _otra_vuelta, {'planear': 'planear', 'memorizar': 'memorizar'})
    g.add_edge('memorizar', END)
    return g.compile()
