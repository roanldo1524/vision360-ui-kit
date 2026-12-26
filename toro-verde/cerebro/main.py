"""Ejemplo funcional del cerebro de los agentes.

    cd toro-verde/cerebro && .venv/bin/python main.py "¿Cómo vamos hoy con la confirmación?"
    .venv/bin/python main.py --recuerda "Ronald se va el 20-12: desde ahí solo aprueba pagos"
"""
import sys
from cerebro import juzgar, memorizar, pensar

if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--recuerda']:
        memorizar(' '.join(args[1:]), agente='general'); print('Guardado en la memoria.'); sys.exit()
    if args[:1] == ['--juzgar']:
        print(juzgar('Cliente: le cancelo contra entrega en la dirección enviada, ya está el dinero.',
                     ['RECHAZO', 'POSITIVO', 'NADA'], 'A este cliente se le pidió un anticipo. ¿Lo rechaza, va a pagar o no dijo nada?',
                     agente='comprobantes'))
        sys.exit()
    tarea = ' '.join(args) or '¿Cómo vamos hoy con la confirmación de pedidos y qué debería revisar primero?'
    r = pensar(tarea, agente='confirmador')
    print('PLAN:\n' + r['plan'] + '\n')
    print('RESPUESTA:\n' + r['respuesta'] + '\n')
    print(f"Evaluación: {r['evaluacion']} · vueltas: {r['vueltas']}")
