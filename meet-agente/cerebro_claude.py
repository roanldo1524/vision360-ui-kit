"""CEREBRO — envía lo que dijiste + la captura de la reunión a Claude Code en modo headless (claude -p).
Mantiene la misma conversación durante toda la reunión (--resume con el session_id)."""
import json, subprocess
import config


class Cerebro:
    def __init__(self):
        self.sesion = None

    def responder(self, dicho: str, captura: str | None) -> str:
        prompt = f'Ronald dijo en la reunión: «{dicho}»'
        if captura:
            prompt += (f'\nLa captura actual de la reunión (lo que se ve o se comparte en pantalla) está en {captura}. '
                       'Mírala con la herramienta Read solo si lo que dijo tiene que ver con lo que se ve.')
        cmd = [config.CLAUDE_BIN, '-p', prompt, '--output-format', 'json',
               '--append-system-prompt', config.INSTRUCCION, '--allowedTools', config.HERRAMIENTAS]
        if self.sesion: cmd += ['--resume', self.sesion]
        try:
            r = subprocess.run(cmd, cwd=config.CARPETA_PROYECTO, capture_output=True, text=True, timeout=180)
            j = json.loads(r.stdout)
            self.sesion = j.get('session_id') or self.sesion
            return (j.get('result') or '').strip() or 'Perdón, no te entendí bien, ¿me repites?'
        except subprocess.TimeoutExpired:
            return 'Me estoy demorando revisando eso, dame un momento y te cuento.'
        except Exception as e:
            print('❌ Error con Claude Code:', e)
            return 'Tuve un problema para pensar la respuesta, ¿me lo repites?'
