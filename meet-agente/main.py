"""Agente de reuniones Google Meet — gratis y local.

    python main.py --dispositivos                         # ver los nombres de tus dispositivos de audio
    python main.py --probar-voz                           # el agente habla por el cable (para probar el sonido)
    python main.py https://meet.google.com/abc-defg-hij   # entrar a la reunión
"""
import asyncio, sys, threading
import config


async def reunion(url: str):
    from navegador import Navegador
    from oido import Oido
    from cerebro_claude import Cerebro
    from voz import hablar
    nav, oido, cerebro = Navegador(), Oido(), Cerebro()
    await nav.abrir(url)
    asyncio.create_task(nav.capturas_periodicas())
    threading.Thread(target=oido.escuchar, daemon=True).start()
    await hablar('Hola Ronald, ya estoy en la reunión. Cuando quieras, te escucho.', oido)
    while True:
        dicho = await asyncio.to_thread(oido.frases.get)
        print(f'🗣️  Ronald: {dicho}')
        if config.PALABRA_CLAVE and config.PALABRA_CLAVE.lower() not in dicho.lower(): continue
        if dicho.lower().strip(' .!') in ('adiós asistente', 'chao asistente', 'termina la reunión'):
            await hablar('Listo, me salgo. Hasta luego.', oido); break
        captura = await nav.capturar()
        resp = await asyncio.to_thread(cerebro.responder, dicho, captura)
        print(f'🤖 Agente: {resp}')
        await hablar(resp, oido)
    await nav.cerrar()


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--dispositivos']:
        import sounddevice as sd; print(sd.query_devices())
    elif a[:1] == ['--probar-voz']:
        from voz import hablar; asyncio.run(hablar('Hola, esta es una prueba de la voz del agente de reuniones.'))
    else:
        url = a[0] if a else config.MEET_URL
        if not url: sys.exit('Falta el enlace de la reunión: python main.py https://meet.google.com/...')
        asyncio.run(reunion(url))
