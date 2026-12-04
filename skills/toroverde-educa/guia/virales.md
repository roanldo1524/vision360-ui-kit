# Formatos virales para imitar (sin copiar contenido ajeno)

Se imita la ESTRUCTURA y el RITMO de lo que se viraliza en Reels/TikTok, nunca el contenido,
la música ni los personajes de otra cuenta. Todo se dibuja con el motor propio.

## Reglas de dopamina (todas obligatorias)
1. Gancho en el primer segundo: pregunta, error o dato que choca. Nada de logo al inicio.
2. Algo se mueve SIEMPRE; cambio visual cada 1,5–2,5 s (zoom, entrada, conteo, golpe de cámara).
3. Subtítulos grandes palabra a palabra con *palabra clave* resaltada (prep.py ya lo hace).
4. Barra de progreso arriba y un "tic" por cada frase (ya están en kit.js / mezcla.py).
5. Loop: la última imagen debe conectar con la primera para que lo vuelvan a ver.
6. Cierre con pregunta a la comunidad (comentarios = alcance). Nunca "compre".
7. Duración ideal 20–35 s. Voz a velocidad 1.12–1.2.

## Estructuras que funcionan (rotarlas)
| Formato | Esqueleto |
|---|---|
| "3 errores que…" | gancho "El error 3 es el más común" → error 1, 2, 3 con ✗ grande → qué hacer |
| Mito vs realidad | "¿Verdad o mentira?" en pantalla → pausa 1 s → sello VERDAD/MENTIRA → por qué |
| ¿Sabía que…? | dato verificable y raro → visual que lo demuestra → consecuencia en la finca |
| Antes / después | pantalla partida, mismo lote, dos decisiones distintas |
| POV del campesino | "POV: es lunes y el monte ya volvió" → humor suave → consejo |
| Ranking / conteo | "Del 5 al 1: lo que más le roba a su cultivo" |
| Prueba en 5 segundos | "Haga esta prueba en su lote" (la pala, la hoja, el suelo en un vaso) |
| Esto vs esto | guadaña vs control temprano, lluvia vs verano, etc. (sin marcas de terceros) |
| Cuento de 30 s | personaje con problema real → giro → aprendizaje |

## Investigación de tendencias (gratis)
- Instagram/TikTok NO son accesibles desde la nube (bloqueados y piden sesión). Fuentes:
  1. Videos o enlaces que el usuario mande (se analizan estructura, gancho y ritmo).
  2. Dropkiller `semantic_search_ads` / `get_ad_transcripts` con mediaType video y países CO/LATAM
     para ver ganchos de videos que están corriendo (solo estructura).
  3. Sinapsis `buscar_en_cerebro` y `ver_conocimiento` para palabras reales de los clientes.
  4. Metricool, si la cuenta de Toro Verde está conectada: mejores horas y posts propios con más alcance.
