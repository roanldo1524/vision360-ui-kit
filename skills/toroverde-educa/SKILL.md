---
name: toroverde-educa
description: Creadora de videos EDUCATIVOS animados para las redes de Toro Verde (Instagram, Facebook, TikTok), dirigidos a agricultores colombianos. Investiga qué le preocupa al agricultor (también problemas fuera del nicho del herbicida), escribe un guion que enseña sin vender, y produce un video vertical de máximo 40 s con animación limpia, personajes (campesino paisa, agrónomo), voz, subtítulos, música suave y efectos, todo con herramientas gratis. Úsala cuando pidan un video educativo, un consejo de campo, contenido para redes, «Toro Verde Educa», un video animado para agricultores, o «haz el siguiente video de la serie». No es para anuncios de venta.
---

# Toro Verde Educa

Hace un video educativo listo para publicar en una sesión. El motor está en `motor/`; cada video es una carpeta en `proyectos/<nombre>/`.
Lo que no se negocia, en este orden:

1. **Enseña, no vende.** Nada que se sienta como anuncio (detalles en `guia/guion.md`).
2. **Verdad.** Solo hechos agronómicos generales y bien establecidos, o datos reales de la marca. Si algo no se puede comprobar, no va.
3. **Gratis.** No uses servicios de pago (APIs de voz, imagen o video) ni crees llaves o cuentas sin que la persona lo autorice por escrito en esa misma conversación.
4. **Máximo 40 s**, vertical 1080×1920.

## Flujo

**1. Investigar (10 min, no más).** Lee `guia/investigacion.md`. Sal con: UNA pregunta real del agricultor, UNA idea que se lleva, y de dónde sale (frase de cliente, dato, tendencia). Si la persona ya dio el tema, investiga solo para afinarlo.

**2. Guion.** Lee `guia/guion.md` y escríbelo en `proyectos/<nombre>/guion.json` (5 a 8 líneas, ~85–100 palabras en total). Pásalo por la lista de revisión de esa guía. Muéstraselo a la persona con el gancho y las escenas en una línea cada una, salvo que haya pedido hacerlo todo sin preguntar.

**3. Escenas.** Lee `guia/estilo.md`. Copia `proyectos/educa-01/` como punto de partida (`escenas.js`, `config.json`, `sonidos.json` y los PNG que uses) y reescribe `escenas.js`: una escena por idea, atada a los tiempos de la voz (`ST[i]` = inicio de la línea i). Reutiliza los componentes del kit (`motor/kit.js`) antes de dibujar algo nuevo; si dibujas algo nuevo que sirva para otros videos, súbelo al kit.

**4. Revisar antes de renderizar.**
```
sh motor/doctor.sh
sh motor/crear.sh proyectos/<nombre> fotos 1,4,8,12,16,20,24,28,32,36
```
Mira `proyectos/<nombre>/salida/hoja.jpg`. Corrige: texto encima de otro texto, cosas cortadas en los bordes, zonas vacías grandes, personajes pequeños, más de un color fuerte en pantalla. Repite hasta que esté limpio.

**5. Producir.** `sh motor/crear.sh proyectos/<nombre>` → `proyectos/<nombre>/salida/<nombre>.mp4`. Saca una hoja final del MP4 (`ffmpeg -i X.mp4 -vf "fps=1/2.5,scale=200:-1,tile=8x2" -frames:v 1 hoja_final.jpg`), mírala y entrégale el archivo a la persona.

**6. Entregar** con: el texto para la publicación (2–4 líneas, de usted, una pregunta al final, 3–5 hashtags de campo), la mejor hora sugerida si hay datos, y qué se puede mejorar. No publiques nada sin un «sí» explícito.

## Voz

- Lo mejor: una persona real (el agrónomo, alguien de la finca). Que grabe cada línea de `guion.json` en el celular y deje los audios en `proyectos/<nombre>/voz/l0.wav, l1.wav…`. `prep.py` usa esas grabaciones y el agrónomo animado mueve la boca con esa voz.
- Si no hay grabación: Kokoro, gratis y sin internet (voz `ef_dora` por defecto; `em_alex` NO le gustó a Ronald). Acento neutro, **no paisa**. Los videos SIEMPRE llevan voz.
- En `voz`, los números van en letras («ciento treinta»); en `sub`, en cifras («130»).

## Archivos

| | |
|---|---|
| `motor/kit.js` | paleta, easing, personajes (`farmer`, `agronomist`), `weed`, `roots`, `coffee`, `landscape`/`sky`/`WORLD`, `textBlock`, `underline`, subtítulos, transición de iris, render |
| `motor/prep.py` | voz (grabada o Kokoro) → `salida/timeline.js` (duraciones, boca, subtítulos) |
| `motor/render.mjs` | fotogramas con Chromium → `salida/video.mp4` (o `--fotos` para la hoja) |
| `motor/mezcla.py` | voz + guitarra suave + efectos (`sonidos.json`) → `salida/mezcla.wav` |
| `motor/crear.sh` | todo junto |
| `guia/` | investigación, guion, estilo, banco de temas |
| `proyectos/educa-01/` | video de ejemplo completo: copiar para empezar |

## Rutina diaria (tarea programada: 3 videos por día)
1. `sh motor/doctor.sh`.
2. Leer `guia/temas.md`, `guia/virales.md` y `proyectos/HECHOS.md` (temas ya hechos: no repetir).
3. Elegir 3 temas distintos (al menos 1 fuera del nicho: problema real alrededor del agricultor)
   y para cada uno un formato distinto de `guia/virales.md`.
4. Por cada video: crear `proyectos/AAAA-MM-DD-n/` copiando `educa-01`, escribir guion.json
   y escenas.js NUEVAS (personajes y metáforas propias del tema), revisar hoja.jpg, render final.
5. Entregar los 3 mp4 con texto de publicación (gancho, 3–5 líneas educativas, pregunta, 5–8 hashtags).
6. Anotar los temas en `proyectos/HECHOS.md`, commit y push a la rama de trabajo (sin la carpeta salida).
7. NUNCA publicar sin un "sí" explícito del usuario. NUNCA usar servicios de pago.

## Estilo CIENCIA (oscuro, microscopio) y videos sin voz
- En escenas.js: `window.ESTILO='ciencia'` → cortes secos con destello, viñeta, subtítulo de UNA palabra (Oswald blanco con borde, clave en lima) y barra lima.
- config.json: `{"voz":"ninguna","palabras_por_segundo":3.2,"musica":"ciencia"}` → sin voz (el texto manda) y música de pulso moderno.
- Ejemplo completo: proyectos/micro-01 (microorganismos del suelo). Copiar sus funciones soil(), root(), rodB(), vibrio(), sci(), label().
- Ronald (05-12): «SIEMPRE deben ir con voz los videos animados». La voz em_alex NO le gustó. Voz por defecto: Kokoro "ef_dora" (velocidad 1.1), o la que Ronald elija de muestras-voces; si hay voz grabada en voz/l<i>.wav, esa manda. "voz":"ninguna" solo si Ronald lo pide.
- Nombres científicos en "voz" escritos como suenan (Bradirizobium, Azospirilum, Tricoderma, Basilus, Seudomonas); en "sub" bien escritos.
