"""OÍDO LOCAL — escucha el cable virtual, detecta cuándo terminas de hablar (VAD) y transcribe con faster-whisper."""
import queue, threading
import numpy as np
import sounddevice as sd
import webrtcvad
from faster_whisper import WhisperModel
import config

SR = 16000
TRAMA_MS = 30
TRAMA = SR * TRAMA_MS // 1000


def buscar_dispositivo(nombre: str, entrada: bool) -> int:
    for i, d in enumerate(sd.query_devices()):
        if nombre.lower() in d['name'].lower() and (d['max_input_channels'] if entrada else d['max_output_channels']) > 0:
            return i
    raise SystemExit(f'No encontré el dispositivo «{nombre}». Corre: python main.py --dispositivos')


class Oido:
    def __init__(self):
        print('🧠 Cargando el modelo de voz a texto (la primera vez se descarga, ~500 MB)…')
        self.modelo = WhisperModel(config.MODELO_WHISPER, device='auto', compute_type='int8')
        self.vad = webrtcvad.Vad(config.VAD_AGRESIVIDAD)
        self.frases = queue.Queue()
        self.silenciado = threading.Event()        # mientras el agente habla, no se escucha a sí mismo
        self._cola = queue.Queue()

    def _callback(self, datos, frames, tiempo, estado):
        if not self.silenciado.is_set(): self._cola.put(bytes(datos))

    def escuchar(self):
        """Hilo: junta tramas con voz y, tras SILENCIO_FIN_MS de silencio, transcribe y pone la frase en la cola."""
        disp = buscar_dispositivo(config.ENTRADA_OIDO, entrada=True)
        voz, silencio, hablando = bytearray(), 0, False
        with sd.RawInputStream(samplerate=SR, blocksize=TRAMA, dtype='int16', channels=1, device=disp, callback=self._callback):
            print(f'👂 Escuchando por «{sd.query_devices(disp)["name"]}»')
            while True:
                t = self._cola.get()
                if len(t) < TRAMA * 2: continue
                es_voz = self.vad.is_speech(t[:TRAMA * 2], SR)
                if es_voz:
                    voz += t; silencio = 0; hablando = True
                elif hablando:
                    voz += t; silencio += TRAMA_MS
                    if silencio >= config.SILENCIO_FIN_MS:
                        if len(voz) > SR * 2 * 0.6:            # más de 0,6 s de audio
                            texto = self.transcribir(bytes(voz))
                            if texto: self.frases.put(texto)
                        voz, silencio, hablando = bytearray(), 0, False

    def transcribir(self, pcm: bytes) -> str:
        audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
        segs, _ = self.modelo.transcribe(audio, language=config.IDIOMA, beam_size=1, vad_filter=True)
        return ' '.join(s.text.strip() for s in segs).strip()
