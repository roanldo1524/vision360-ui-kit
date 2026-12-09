"""Configuración del agente de reuniones. Ajusta los nombres de los dispositivos a los de tu computador
(corre `python main.py --dispositivos` para verlos)."""
import os

# Reunión
MEET_URL = os.environ.get('MEET_URL', '')                 # o pásala al arrancar: python main.py https://meet.google.com/abc-defg-hij
NOMBRE_AGENTE = 'Asistente CDR'
PERFIL_CHROME = os.path.join(os.path.dirname(__file__), 'perfil_chrome')   # aquí queda la sesión de Google del agente (inicias una sola vez)

# Audio (dos cables virtuales: uno para OÍR la reunión y otro para HABLAR en ella)
#  Windows: VB-CABLE (oír) + VoiceMeeter «VoiceMeeter Input» (hablar)   ·  Mac: BlackHole 2ch (oír) + BlackHole 16ch (hablar)
#  Linux:   sinks nulos de PulseAudio «oido_meet» y «voz_agente»
ENTRADA_OIDO = os.environ.get('ENTRADA_OIDO', 'CABLE Output')     # por donde llega el audio de la reunión
SALIDA_VOZ = os.environ.get('SALIDA_VOZ', 'VoiceMeeter Input')     # por donde el agente habla (en Meet se elige como micrófono)

# Oído
MODELO_WHISPER = 'small'          # tiny/base/small/medium: más grande = mejor pero más lento. 'small' va bien en CPU.
IDIOMA = 'es'
SILENCIO_FIN_MS = 900             # tanto silencio = terminaste de hablar
VAD_AGRESIVIDAD = 2               # 0-3
PALABRA_CLAVE = ''                # si pones p. ej. 'asistente', solo responde cuando lo nombran; vacío = responde a todo

# Cerebro (Claude Code en modo headless)
CLAUDE_BIN = os.environ.get('CLAUDE_BIN', 'claude')
CARPETA_PROYECTO = os.environ.get('CARPETA_PROYECTO', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERRAMIENTAS = 'Read,Glob,Grep,Bash(git log:*),Bash(ls:*)'   # lo que puede hacer en la reunión (solo leer, por seguridad)
INSTRUCCION = ('Estás en una reunión de Google Meet hablando por voz con Ronald. Responde en español, corto (máximo 3 frases), '
               'natural y conversacional, como un colega; sin listas, sin markdown, sin emojis, porque se va a leer en voz alta. '
               'Si te piden revisar algo del proyecto, hazlo con tus herramientas y resume el resultado en voz.')

# Voz
VOZ = 'es-CO-GonzaloNeural'       # otras: es-CO-SalomeNeural, es-MX-JorgeNeural
VELOCIDAD = '+5%'

# Vista
SEGUNDOS_CAPTURA = 5              # cada cuánto se toma la captura de la reunión (lo que se comparte en pantalla)
