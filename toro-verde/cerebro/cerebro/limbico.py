"""SISTEMA LÍMBICO — criterio, personalidad y filtros de seguridad (config/limbico.yaml)."""
import os, re, yaml

_RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = yaml.safe_load(open(os.path.join(_RAIZ, 'config', 'limbico.yaml'), encoding='utf-8'))


def system_prompt(agente: str = 'general') -> str:
    c = CONF
    rol = c.get('agentes', {}).get(agente, '')
    f = c['filtros_seguridad']
    return '\n'.join([
        c['identidad'].strip(),
        f'Tu rol ahora: {rol}' if rol else '',
        'FORMA DE PENSAR:', *c['forma_de_pensar'],
        'PRIORIDADES:', *c['prioridades'],
        'EMPATÍA:', *c['empatia'],
        'SEGURIDAD: nunca uses estas palabras: ' + ', '.join(f['palabras_prohibidas']) + '. '
        f"Todo mensaje de uso lleva: {f['uso_obligatorio']}.", *f['reglas'],
        'Responde en español sencillo.',
    ])


def filtrar(texto: str) -> str:
    """Último filtro antes de que un texto salga a un cliente o a un grupo: quita palabras prohibidas de marca."""
    for p in CONF['filtros_seguridad']['palabras_prohibidas']:
        texto = re.sub(rf'\b{re.escape(p)}\b', '', texto, flags=re.I)
    return re.sub(r'  +', ' ', texto).strip()
