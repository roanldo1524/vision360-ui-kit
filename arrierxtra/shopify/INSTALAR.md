# Instalar la landing ARRIERXTRA en la tienda Shopify de Toro Verde

Archivos:
- `sections/arrierxtra-landing.liquid`: la página completa (estilos aislados bajo `.ax`, no tocan el resto del tema).
- `templates/page.arrierxtra.json`: plantilla de página que usa esa sección.

## Pasos (a mano, unos 10 minutos)
1. Shopify admin › Tienda online › Temas › en el tema activo, menú `…` › **Duplicar** (copia de seguridad).
2. En el tema activo: `…` › **Editar código**.
3. Carpeta **Sections** › Agregar nueva sección › nombre `arrierxtra-landing` › pega el contenido de `sections/arrierxtra-landing.liquid` › Guardar.
4. Carpeta **Templates** › Agregar nueva plantilla › tipo `page`, JSON, nombre `arrierxtra` › pega `templates/page.arrierxtra.json` › Guardar.
5. Contenido › Archivos › sube `img/empaque-frente.webp`, `img/foto-real.webp` y `img/empaque-reverso.webp`.
6. Tienda online › Páginas › Agregar página: título `ARRIERXTRA preventa`, contenido vacío, plantilla **page.arrierxtra**, visibilidad **Oculta** mientras revisas › Guardar.
7. Tienda online › Personalizar › abre esa página › sección **ARRIERXTRA preventa**: elige las 3 imágenes y llena WhatsApp y la URL de registros.
8. Revisa en celular y computador. Cuando esté lista, cambia la página a **Visible**. Queda en `toroverde.co/pages/arrierxtra-preventa` (o el handle que le pongas).

Los paquetes, las preguntas frecuentes y los testimonios se editan en el bloque `CONFIG` del script de la sección.
El Pixel de Meta del tema recibe el evento `Lead` automáticamente al inscribirse.
