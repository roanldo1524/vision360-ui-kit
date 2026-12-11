# Agente de reuniones Google Meet (gratis y local)

Claude Code entra a tu reunión de Meet, te escucha, ve lo que compartes en pantalla y te responde con voz.
Todo gratis: Playwright (navegador), faster-whisper (oído, en tu computador), Claude Code (cerebro, con tu suscripción) y edge-tts (voz).

```
Meet (Chrome) ──audio de la reunión──▶ CABLE «oído» ──▶ oido.py (VAD + faster-whisper) ──texto──▶ cerebro_claude.py (claude -p)
   ▲                                                                                                      │ + captura de pantalla
   └──── micrófono de Meet = CABLE «voz» ◀── voz.py (edge-tts) ◀──────────── respuesta corta ─────────────┘
```

## Lo que necesitas
- Python 3.10 o más nuevo, Google Chrome y Claude Code instalado y con sesión iniciada (`claude` funciona en la terminal).
- Una cuenta de Google para el agente (puede ser la tuya, pero mejor una aparte, p. ej. «Asistente CDR»).
- **Dos** cables de audio virtuales: uno para que el agente **oiga** la reunión y otro para que **hable** en ella.
- Audífonos para ti, para que el agente no se oiga a sí mismo por tus parlantes.

## Paso 1 · Instalar los cables de audio virtuales

### Windows
1. Descarga **VB-CABLE** (gratis) de vb-audio.com/Cable, descomprime y ejecuta `VBCABLE_Setup_x64.exe` como administrador. Reinicia.
   Crea «CABLE Input» y «CABLE Output». Este es el cable del **oído**.
2. Descarga **VoiceMeeter** (gratis) de vb-audio.com/Voicemeeter e instálalo. Reinicia.
   Crea el dispositivo «VoiceMeeter Input». Este es el cable de la **voz**.
3. Deja `config.py` así (ya viene así):
   `ENTRADA_OIDO = 'CABLE Output'` y `SALIDA_VOZ = 'VoiceMeeter Input'`.

### Mac
1. Instala Homebrew si no lo tienes, y luego: `brew install blackhole-2ch blackhole-16ch`. Reinicia.
2. En `config.py`: `ENTRADA_OIDO = 'BlackHole 2ch'` y `SALIDA_VOZ = 'BlackHole 16ch'`.
3. Si también quieres oír tú la reunión: abre «Configuración de Audio MIDI», crea un «Dispositivo de salida múltiple»
   con tus audífonos + BlackHole 2ch, y ponlo como salida en Meet.

### Linux
```bash
pactl load-module module-null-sink sink_name=oido_meet sink_properties=device.description=oido_meet
pactl load-module module-null-sink sink_name=voz_agente sink_properties=device.description=voz_agente
pactl load-module module-remap-source master=voz_agente.monitor source_name=mic_agente source_properties=device.description=mic_agente
```
En `config.py`: `ENTRADA_OIDO = 'oido_meet'` (su monitor) y `SALIDA_VOZ = 'voz_agente'`. En Meet, micrófono = «mic_agente».

## Paso 2 · Instalar el proyecto
```bash
cd meet-agente
python -m venv .venv
# Windows: .venv\Scripts\activate        Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
playwright install chrome      # si ya tienes Google Chrome, este paso puede omitirse
python main.py --dispositivos  # verifica que aparezcan tus dos cables y que los nombres coincidan con config.py
python main.py --probar-voz    # el agente habla por el cable de voz
```

## Paso 3 · Primera reunión
1. Crea la reunión en Meet con tu cuenta y copia el enlace.
2. Arranca el agente: `python main.py https://meet.google.com/abc-defg-hij`
3. **Solo la primera vez**: en la ventana de Chrome que se abre, inicia sesión con la cuenta de Google del agente.
   Queda guardada en la carpeta `perfil_chrome/`, y las siguientes veces entra solo.
4. En la ventana de Chrome del agente, dentro de Meet → ⋮ → Configuración → Audio, elige:
   - **Micrófono:** el cable de la voz («CABLE Input» no; «VoiceMeeter Output» en Windows / «BlackHole 16ch» en Mac / «mic_agente» en Linux).
   - **Altavoz:** el cable del oído («CABLE Input» en Windows / «BlackHole 2ch» en Mac / «oido_meet» en Linux).
   Esto también queda guardado en el perfil.
5. Desde tu cuenta, admite al agente («Asistente CDR quiere unirse»).
6. El agente saluda. Háblale normal; cuando haces una pausa de casi un segundo, responde.
   Si compartes pantalla, el agente la ve en la captura (se toma cada 5 segundos).
7. Para que salga, di: «adiós asistente».

## Ajustes útiles (`config.py`)
- `PALABRA_CLAVE = 'asistente'`: el agente solo responde cuando lo nombras. Sirve si hay más gente en la reunión.
- `MODELO_WHISPER`: `small` por defecto; `base` es más rápido y `medium` entiende mejor (necesita más computador).
- `VOZ`: `es-CO-GonzaloNeural` (hombre, Colombia) o `es-CO-SalomeNeural` (mujer). Ver todas con `edge-tts --list-voices`.
- `HERRAMIENTAS`: por seguridad, en la reunión el agente solo **lee** archivos y el historial de git. Amplíalo si lo necesitas.

## Variables de entorno
Ninguna API key de pago. Solo:
- Claude Code con sesión iniciada (`claude login`). Usa tu plan actual.
- Opcionales: `MEET_URL`, `ENTRADA_OIDO`, `SALIDA_VOZ`, `CARPETA_PROYECTO` (dónde trabaja Claude Code) y `CLAUDE_BIN`.

## Límites honestos
- **Demora:** entre que terminas de hablar y el agente responde pasan unos 4 a 12 segundos (transcribir, pensar y generar la voz).
- **Uso permitido:** Google puede pedir verificación a cuentas que entran a Meet con un navegador automatizado; por eso se usa Chrome real con perfil propio.
- **Conexión:** edge-tts necesita internet, porque usa el servicio de voz gratis de Microsoft Edge. El oído funciona sin internet.
- **Respuestas:** el agente solo responde cuando dejas de hablar; no te interrumpe.
