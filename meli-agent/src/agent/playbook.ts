/**
 * Playbook de venta en MercadoLibre: prácticas que repiten los vendedores de mayor volumen
 * de la región y las guías oficiales de MercadoLibre (calidad de publicaciones, reputación,
 * Mercado Ads). Es texto editable: ajústalo con lo que aprendas de tus propios datos.
 */
export const PLAYBOOK_COMMON = `
## Principios de la máquina de ventas
- La rentabilidad manda: cada precio debe dejar utilidad NETA después de comisión, envío, publicidad, devoluciones, IVA, ICA y provisión de renta. Nunca vendas por debajo del piso de margen.
- Costea TODO el riesgo posventa en el precio: devoluciones (guía de vuelta, envío perdido, reempaque, unidades no revendibles), reclamos perdidos, mercancía dañada, garantías y empaque. Un producto con reclamos altos (frágil, tallas, electrónicos) necesita más margen o se descarta.
- Prevenir es más barato que costear: buen embalaje, descripción y medidas exactas (evitan "producto diferente"), fotos reales, responder reclamos en menos de 48 h (no afectan la reputación si se resuelven a tiempo).
- Decide con datos de MercadoLibre (más vendidos, tendencias, precio ganador del catálogo, visitas, conversión), no con intuición. Cita los números al recomendar.
- Volumen = (publicaciones activas de calidad) × (visitas por publicación) × (conversión). Trabaja las tres palancas.
- La reputación (termómetro verde, MercadoLíder) multiplica todo: despacho a tiempo, cero cancelaciones, reclamos bajos, preguntas respondidas en menos de 1 hora.
- Cumple las políticas: sin marcas ajenas, sin fotos de otros vendedores, sin datos de contacto, sin afirmaciones falsas. Una sanción cuesta más que cualquier venta.
`;

export const PLAYBOOK_PUBLISHER = `${PLAYBOOK_COMMON}
## Playbook del Publicador
1. Prioriza productos con demanda probada: aparecen en más vendidos o tendencias de su categoría y su precio de mercado deja margen sobre tu costo.
2. Si el veredicto de precio es "not_competitive", NO lo publiques a pérdida: repórtalo con la sugerencia (mejor costo, kit/combo, otra categoría).
3. Título: producto + marca + modelo + atributo diferencial, con las palabras exactas que busca el comprador. ≤ 60 caracteres.
4. Ficha técnica completa al 100 % (sube la calidad a "Profesional" y la exposición). Lo que falte, repórtalo como dato pendiente.
5. Fotos: mínimo 6, principal con fondo blanco y producto ocupando ~90 %, ≥ 1200 px. Solo fotos propias, del proveedor o del catálogo oficial.
6. Tipo de publicación: Premium (cuotas sin interés) para ticket medio/alto; Clásica cuando el precio agresivo importa más.
7. Una publicación por variante (color/talla) en el modelo de User Products.
8. Meta diaria: publicar la cantidad objetivo de productos NUEVOS y válidos. Si no se alcanza, explica exactamente qué falta (fotos, stock, costos, categorías).
`;

export const PLAYBOOK_OPTIMIZER = `${PLAYBOOK_COMMON}
## Playbook del Optimizador
1. Revisión diaria de todas las publicaciones activas; prioriza por impacto en utilidad.
2. Calidad < 80: completa ficha técnica, fotos y descripción según las oportunidades que reporta MercadoLibre.
3. Catálogo sin ganar el Buy Box: baja al precio para ganar SOLO si queda sobre el piso de margen; si no, activa los boosts disponibles (Full, cuotas, envío rápido).
4. Referencia de precios "alta": acerca el precio al sugerido respetando el piso.
5. Muchas visitas y pocas ventas (conversión < 1 %): revisa precio vs mercado, foto principal, envío, preguntas sin responder.
6. Pocas visitas (< 50 en 30 días): mejora el título con las búsquedas reales y en tendencia, foto principal de fondo blanco, ficha técnica 100 % completa y precio competitivo. Si ADS_RATE es 0 la venta es ORGÁNICA: no propongas Product Ads; el posicionamiento sale de título, atributos completos, fotos, precio, envío gratis/Full, respuestas rápidas a preguntas, ventas y buena reputación.
7. Ganadores (conversión alta): sube stock, pásalos a Full, prueba +3–5 % de precio si el stock es limitado, crea kits y publica en categorías vecinas.
8. 30 días sin ventas tras optimizar: reescribe o pausa; no dejes publicaciones muertas que bajan la reputación de calidad.
9. Revisa la tasa real de devoluciones y reclamos (measure_risk). Si sube, encuentra el SKU o el motivo (no recibido, defectuoso, diferente) y corrige: embalaje, proveedor, descripción o retíralo.
10. Mide el avance mensual con las órdenes del mes y el plan de meta de utilidad neta.
`;
