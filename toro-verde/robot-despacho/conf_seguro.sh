#!/bin/bash
# Ronald 30-11 (aprendizaje): la sesión de Dropi se vence y confirmar.js se cae sin confirmar nada
# («Execution context was destroyed»). Este envoltorio vuelve a entrar a Dropi y reintenta UNA vez.
cd /tmp/dropi
python3 -I /tmp/robot/robot/litro_espera.py | tee -a /tmp/dropi/litro_espera.log >&2  # Ronald 23-12: 1 y 2 litros agotados → agendar enero
out=$(node confirmar.js 2>&1)
if ! echo "$out" | grep -qE '^(OK|SALTO|REVISAR|ETIQUETA)' && echo "$out" | grep -qiE 'Execution context|Error|Timeout'; then
  node entrar.js </dev/null | tail -1 >&2
  out=$(node confirmar.js 2>&1)
fi
echo "$out"
