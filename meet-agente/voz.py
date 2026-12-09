"""VOZ GRATIS — convierte el texto en audio con edge-tts y lo reproduce por el micrófono virtual de Meet."""
import asyncio, os, re
import edge_tts, miniaudio
import numpy as np
import sounddevice as sd
import config
from oido import buscar_dispositivo

MP3 = os.path.join(os.path.dirname(__file__), 'respuesta.mp3')


def limpiar(texto: str) -> str:
    texto = re.sub(r'[*_#`>|]', '', texto)                       # sin markdown
    texto = re.sub(r'https?://\S+', 'el enlace', texto)
    return texto.strip()


async def hablar(texto: str, oido=None):
    await edge_tts.Communicate(limpiar(texto), config.VOZ, rate=config.VELOCIDAD).save(MP3)
    dec = miniaudio.decode_file(MP3, output_format=miniaudio.SampleFormat.SIGNED16, nchannels=1, sample_rate=48000)
    audio = np.frombuffer(dec.samples, dtype=np.int16)
    disp = buscar_dispositivo(config.SALIDA_VOZ, entrada=False)
    if oido: oido.silenciado.set()                               # no escucharse a sí mismo
    try:
        await asyncio.to_thread(lambda: (sd.play(audio, 48000, device=disp), sd.wait()))
    finally:
        if oido:
            await asyncio.sleep(0.4); oido.silenciado.clear()
