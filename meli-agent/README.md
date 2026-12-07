# meli-agent — Máquina de ventas para MercadoLibre

Dos agentes con IA (Claude) que trabajan sobre la API oficial de MercadoLibre:

| Agente | Qué hace cada día |
|---|---|
| **Publicador** | Toma productos de tu catálogo y los publica de forma automática: consigue las fotos, investiga el mercado, predice la categoría, completa la ficha técnica, fija el precio con costos e impuestos reales, redacta el título y la descripción, valida con MercadoLibre, corrige los rechazos y publica. Meta: `DAILY_TARGET` (20) productos nuevos al día. |
| **Optimizador** | Revisa todas tus publicaciones activas: calidad (0-100) y las mejoras que pide MercadoLibre, visitas de 30 días, ventas, precio para ganar en catálogo y referencias de precio. Recomienda o aplica cambios de precio **sin bajar nunca del piso de margen**. |

## Cómo garantiza rentabilidad (impuestos incluidos)

Para cada precio se calcula la utilidad **neta libre**:

```
precio − costo − comisión ML (listing_prices) − cargo fijo − envío gratis (shipping_options)
       − publicidad (ADS_RATE) − empaque − ICA/otros (TAX_RATE)
       − devoluciones − reclamos perdidos − mercancía dañada − garantías   (valor esperado)
       − IVA neto (generado − descontable, VAT_RATE)
       − provisión de renta (INCOME_TAX_RATE sobre la utilidad)
= UTILIDAD NETA
```

* **Riesgos posventa incluidos en cada precio** (valor esperado por unidad vendida):
  * **Devoluciones** (`RETURN_RATE`): se pierden la guía de ida y la de vuelta, la pauta, el empaque y la gestión, más la fracción que vuelve dañada (`UNSELLABLE_SHARE`).
  * **Reclamos perdidos** (`CLAIM_RATE`): se reembolsa al comprador y el producto no vuelve (no llegó, llegó dañado, mediación perdida).
  * **Mercancía dañada o perdida** en bodega o tránsito (`DAMAGE_RATE`), **garantías** (`WARRANTY_RATE`) y **empaque** (`PACKAGING_COST`).
  * Cada SKU puede tener sus propias tasas (columnas `returnRate`, `claimRate`, `damageRate`, `packagingCost`). Úsalas para lo frágil, las tallas o los electrónicos.
  * `npm run cli -- risk` mide tus **tasas reales** con las órdenes y los reclamos de MercadoLibre (`/post-purchase/v1/claims/search`) y las combina con los valores base. Con pocas ventas manda el valor base y con miles de ventas manda tu realidad. `machine` lo actualiza cada día.
* Ejemplo con costo $38.000 y meta de 8 % neto:

  | | Sin costear riesgos | Con riesgos |
  |---|---:|---:|
  | Precio | $80.900 | $93.900 |
  | Riesgos posventa por unidad | $0 | $5.511 |
  | Utilidad neta libre por unidad | $6.681 | $7.679 |

  Sin costearlos, esos $5.511 por unidad salen de tu utilidad.
* El **piso** es el precio mínimo que deja `MIN_MARGIN` neto; el agente nunca publica ni rebaja por debajo de él.
* Estrategias: `penetration` (p25 del mercado −1 %), `competitive` (mediana) o `premium` (p75).
* Si el mercado está por debajo de tu piso, el veredicto es `not_competitive` y el reporte propone opciones: mejor costo, kit o combo, u otra categoría.
* Las retenciones que hace MercadoLibre (ReteFuente, ReteIVA, ReteICA) son **anticipos** de impuestos: afectan tu caja pero no se cuentan dos veces como costo.
* **Valida las tasas con tu contador.** Los valores por defecto son para Colombia: IVA 19 %, ICA y otros 1,5 %, renta 35 %.

## Flujo con un proveedor de Dropi

El **precio del proveedor es tu costo**. Sobre ese costo el sistema suma comisión, envío, empaque, `SUPPLIER_HANDLING_FEE`, publicidad, impuestos, devoluciones, reclamos y daños. Después decide si el producto se puede vender de forma competitiva **sin perder dinero**.

```bash
# 1. Convertir el catálogo del proveedor (exportación JSON o CSV de Dropi)
npm run cli -- import-dropi exportacion-dropi.csv --out data/catalogo.json [--supplier "Nombre proveedor"]

# 2. Evaluar TODO el catálogo sin publicar: utilidad, competitividad, costo máximo negociable
npm run cli -- screen --catalog data/catalogo.json
#    → data/reports/screening-AAAA-MM-DD.md (ranking de mejor a peor)

# 3. Publicar empezando por los mejores del ranking
npm run cli -- daily --catalog data/catalogo.json
```

* **Productos variables:** cada variante (color, talla) se convierte en su propia publicación, como pide MercadoLibre.
* **Se omiten:** productos sin stock o sin fotos. Si las fotos vienen como ruta relativa, define `DROPI_IMAGE_BASE`.
* **Regla de competitividad:** si para dejar tu margen mínimo hay que vender más de `MAX_ABOVE_MEDIAN` (10 %) por encima de la mediana del mercado, el producto **no se publica**. Queda como `skipped_not_competitive`, sin gastar IA ni stock.
* **Costo máximo para competir:** el reporte de evaluación muestra para cada producto el precio de compra con el que sí podrías vender en la mediana. Es tu argumento para negociar el convenio con el proveedor.

## Fotos (sin fallas y sin sanciones)

1. Usa las URLs de tu catálogo (columna `pictures`, separadas por `|`). Pueden ser tus fotos o las de tu proveedor.
2. Si no hay fotos y el producto tiene **GTIN**, usa las fotos oficiales del producto en el catálogo de MercadoLibre y asocia la publicación con su `catalog_product_id`.
3. Revisa cada foto antes de publicar: que exista, que sea una imagen y que mida al menos 500 px (lo recomendado son 1200 px para que tenga zoom).

No copia fotos de otros vendedores: MercadoLibre lo detecta y suspende publicaciones.

### Investigación del producto real (`PHOTO_SEARCH=true`)

Antes de publicar, el agente investiga en internet **el mismo producto** (fabricantes, mayoristas,
catálogos de importadores; nunca publicaciones de MercadoLibre):

* Junta fotos **reales** del producto y las verifica con visión contra la foto del proveedor: tiene
  que ser exactamente el mismo producto, sin marcas de agua ni logos de otros. La de fondo blanco
  queda de portada. **No genera imágenes con IA.**
* Arma una ficha técnica con datos que salen de la descripción del proveedor o de fuentes del mismo
  producto (con su enlace). Si una fuente contradice al proveedor, manda el proveedor.
* Anota cómo lo buscan los compradores, para títulos que posicionan y convencen.

Se guarda en `data/intel/` y se reutiliza 30 días para todas las variantes de color.
Para revisar un producto: `npm run cli -- intel DROPI-2369870-2564624 --catalog data/catalogo.json`.

### Venta por kit o por par

`import-dropi ... --pack "pepino=2"` publica en par todo lo que tenga "pepino" en el nombre: el costo
se multiplica por 2, el stock se divide entre 2 y el título y la descripción dicen "Par".

## Instalación

```bash
cd meli-agent
npm install
cp .env.example .env    # completa las credenciales y reglas de negocio
```

**Credenciales de Claude:** `ant auth login`, o define `ANTHROPIC_API_KEY` en `.env`.

**Credenciales de MercadoLibre:**

1. Crea una aplicación en https://developers.mercadolibre.com.co/devcenter con permisos de lectura y escritura y `offline_access`.
2. Copia `MELI_CLIENT_ID`, `MELI_CLIENT_SECRET` y `MELI_REDIRECT_URI` (debe ser idéntica a la de la app).
3. Ejecuta lo siguiente con la **cuenta administradora**:

```bash
npm run cli -- auth            # te da la URL de autorización
npm run cli -- auth <CODE>     # guarda el token; se renueva solo
```

## Uso

```bash
npm run cli -- research "audifonos bluetooth"          # investigación de mercado
npm run cli -- quote AUD-001 --catalog mi-catalogo.csv  # precio y desglose de utilidad
npm run cli -- daily --catalog mi-catalogo.csv          # Publicador: meta diaria
npm run cli -- optimize --catalog mi-catalogo.csv       # Optimizador: recomendaciones
npm run cli -- optimize --catalog mi-catalogo.csv --apply   # aplica precios seguros
npm run cli -- machine --catalog mi-catalogo.csv        # las dos jornadas seguidas
npm run cli -- orders                                   # órdenes del mes
npm run cli -- risk 90                                  # tasas reales de devoluciones y reclamos

# Conversación con cada agente
npm run cli -- agent publicador  --catalog mi-catalogo.csv
npm run cli -- agent optimizador --catalog mi-catalogo.csv -m "Audita mis 30 publicaciones con menos ventas y dime qué hacer"
```

Los reportes quedan en `data/reports/` (`daily-AAAA-MM-DD.md`, `optimize-AAAA-MM-DD.md`) y el detalle de cada producto en `data/runs/`.

### Modo seguro

`DRY_RUN=true` (el valor por defecto) valida cada publicación con `POST /items/validate` pero **no crea nada**. Cuando los reportes se vean bien, cambia a `DRY_RUN=false`. En modo conversación, toda acción que modifica MercadoLibre pide aprobación (`s/N`), salvo que uses `--yes`.

### Catálogo (`examples/productos.csv`)

| campo | obligatorio | nota |
|---|---|---|
| `sku` | sí | evita publicar dos veces lo mismo (también se revisa en MercadoLibre) |
| `name` | sí | nombre descriptivo del producto |
| `unitCost` | sí | costo puesto en bodega, **con IVA** si eres responsable de IVA |
| `stock` | sí | |
| `pictures` | sí* | URLs separadas por `|` (*o `gtin` para usar las fotos del catálogo oficial) |
| `brand`, `model`, `gtin` | recomendado | mejoran la ficha técnica y la exposición |
| `weightGrams`, `dimensionsCm` | recomendado | necesarios para calcular el costo real del envío gratis (`12x8x5`) |
| `categoryId` | opcional | si se omite, se predice con el predictor oficial |
| `supplier` | opcional | nombre del proveedor (lo llena el importador de Dropi) |
| `returnRate`, `claimRate`, `damageRate`, `packagingCost` | opcional | riesgos propios del SKU |
| `notes` | opcional | datos técnicos para la descripción: el agente no inventa lo que no está aquí |

## Automatizarlo todos los días

En un servidor o VPS siempre encendido (el token de MercadoLibre se renueva y se guarda en `data/`):

```cron
# 7:10 a. m. Publicador + Optimizador; el registro queda en data/cron.log
10 7 * * * cd /ruta/meli-agent && npm run -s cli -- machine --catalog catalogo.csv >> data/cron.log 2>&1
```

## Meta de $10 millones netos al mes

El agente `publicador` y el `optimizador` tienen la herramienta `goal_plan`. Con tu utilidad neta promedio por unidad y las ventas por publicación (de `orders`), calcula cuántas órdenes diarias y cuántas publicaciones activas necesitas, y en cuántos días llegas al ritmo de 20 por día. Ejemplo: con $12.500 netos por unidad y 4 ventas por publicación al mes, se necesitan 800 unidades al mes (27 órdenes diarias) y unas 200 publicaciones activas.

## Arquitectura

```
src/
  config.ts               reglas de negocio e impuestos (.env)
  meli/client.ts          API MercadoLibre: OAuth con refresh, reintentos 429/5xx, concurrencia
  research/market.ts      domain_discovery, highlights (top 20), catálogo (buy box), trends
  pricing/engine.ts       motor puro: desglose, IVA y renta, piso por margen, estrategias, plan de meta
  pricing/quote.ts        comisiones reales (listing_prices) + envío (shipping_options/free)
  listings/pictures.ts    fotos legítimas + validación de tamaño
  listings/generator.ts   copy con Claude (salida estructurada) + saneado de políticas + autocorrección
  listings/publisher.ts   validate → POST /items → descripción; User Products (family_name); antiduplicados
  pipeline/               publishProduct (1 producto), daily (Publicador), optimize (Optimizador)
  agent/                  agentes Claude con herramientas, playbooks de venta y aprobación humana
```

**Notas de la API:**

* MercadoLibre restringió la búsqueda libre `/sites/{site}/search`. Por eso la investigación se apoya en endpoints documentados: más vendidos, catálogo y tendencias. Si la búsqueda libre responde, también se usa.
* A los vendedores migrados a *User Products* se les envía `family_name` en lugar de `title`, y el sistema lo detecta solo.
* No se cambia el precio de publicaciones con precio automatizado por MercadoLibre (`dynamic_standard_price`).

## Pruebas

```bash
npm test          # motor de precios, fotos y flujo completo con APIs simuladas
npm run typecheck
```
