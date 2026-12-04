# Estilo visual (limpio, animado, sin saturar)

## Color
- Fondo papel claro (`C.paper`, `C.sky`), verdes y tierras **apagados** (`C.leaf`, `C.hill*`, `C.soil*`). Texto en `C.ink`; la palabra clave en `C.roble`.
- **Un solo acento por pantalla** (`C.acc` lima, o `C.red` para el error). El verde lima fuerte de la marca solo en el detalle que importa (la raíz viva, un subrayado).
- Nada de degradados chillones, sombras pesadas ni fotos con filtros saturados.

## Composición
- Lo importante ocupa el centro y es **grande**: personajes y plantas con `WORLD(…, 1.3–1.45)`. Nada de escenas con medio cuadro vacío.
- Título arriba (y≈250–480), acción en el centro, subtítulos abajo (y≈1640). Nunca texto encima de texto. Deja libre ~150 px a cada lado del borde inferior (ahí van los botones de Instagram y TikTok).
- Máximo **una frase grande** en pantalla. El resto lo cuenta la animación.

## Movimiento (lo que lo hace ver profesional)
- Algo se mueve siempre: balanceo de la maleza, respiración del personaje, parpadeo. Nunca un cuadro quieto más de 1 s.
- Cada entrada con easing (`out`, `back`, `spring`), nunca lineal. Los elementos entran escalonados (0,1–0,2 s entre uno y otro).
- Un cambio visual cada 2–3 s, pegado a la voz: lo que se dice, se ve en ese momento.
- Transición entre escenas: iris (automático en el kit) o la cámara que entra a la tierra. No mezcles muchos tipos.
- Metáforas visuales en lugar de texto: el sol cruzando = pasan los días; el círculo que se cierra = trabajo repetido; las semillas que caen = el problema se multiplica.

## Personajes
- `farmer`: campesino paisa (sombrero aguadeño, bigote, carriel). Caras: `neutral`, `annoyed`, `happy`. Puede caminar, guadañar o tener una herramienta.
- `agronomist`: el narrador, con gorra, chaleco y gafas. Mueve la boca con la voz (`talk: amp(t)`). Úsalo dentro de un círculo (picture in picture) mientras explica.
- Personas comunes del campo, con dignidad: nunca ridículos ni sucios a propósito.

## Sonido
- Voz al frente (unos 17 dB por encima de la música), guitarra suave de fondo (nada urbano ni de baile), efectos cortos en los momentos clave (`sonidos.json`: pop al aparecer algo, whoosh al cambiar de escena).
