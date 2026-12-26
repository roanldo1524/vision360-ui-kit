"""NAVEGADOR Y VISIÓN — abre Chrome con un perfil persistente, entra a Google Meet y toma capturas periódicas."""
import asyncio, os
from playwright.async_api import async_playwright
import config

CAPTURA = os.path.join(os.path.dirname(__file__), 'capturas', 'ultima.png')


class Navegador:
    def __init__(self):
        self.ctx = None; self.pagina = None; self._pw = None

    async def abrir(self, url: str):
        self._pw = await async_playwright().start()
        self.ctx = await self._pw.chromium.launch_persistent_context(
            config.PERFIL_CHROME, channel='chrome', headless=False, viewport={'width': 1366, 'height': 820},
            args=['--use-fake-ui-for-media-stream',                 # acepta permisos de micrófono/cámara sin preguntar
                  '--disable-blink-features=AutomationControlled'],
            ignore_default_args=['--enable-automation'])
        await self.ctx.grant_permissions(['microphone', 'camera'], origin='https://meet.google.com')
        self.pagina = self.ctx.pages[0] if self.ctx.pages else await self.ctx.new_page()
        await self.pagina.goto(url or 'https://meet.google.com')
        if 'accounts.google.com' in self.pagina.url:
            print('➡️  Inicia sesión con la cuenta de Google del agente en la ventana de Chrome (solo la primera vez).')
            await self.pagina.wait_for_url('**meet.google.com/**', timeout=0)
            await self.pagina.goto(url)
        if url: await self.unirse()

    async def unirse(self):
        p = self.pagina
        await p.wait_for_timeout(4000)
        for etiqueta in ('Desactivar cámara', 'Turn off camera'):       # entra sin cámara
            try: await p.get_by_role('button', name=etiqueta).first.click(timeout=2000); break
            except Exception: pass
        try:
            nombre = p.get_by_placeholder('Tu nombre').or_(p.get_by_placeholder('Your name'))
            if await nombre.count(): await nombre.fill(config.NOMBRE_AGENTE)
        except Exception: pass
        for texto in ('Unirse ahora', 'Join now', 'Pedir unirse', 'Solicitar unirse', 'Ask to join'):
            try:
                await p.get_by_role('button', name=texto).first.click(timeout=3000)
                print('✅ Entrando a la reunión… (si pide permiso, acéptalo desde tu cuenta)'); return
            except Exception: continue
        print('⚠️  No encontré el botón para unirse: haz clic tú en la ventana de Chrome.')

    async def capturar(self) -> str:
        await self.pagina.screenshot(path=CAPTURA)
        return CAPTURA

    async def capturas_periodicas(self):
        while True:
            try: await self.capturar()
            except Exception: pass
            await asyncio.sleep(config.SEGUNDOS_CAPTURA)

    async def cerrar(self):
        if self.ctx: await self.ctx.close()
        if self._pw: await self._pw.stop()
