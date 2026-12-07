# Hito 2 · Prueba de conexión y normalización (sin IA)

Fecha: 28/11/2026 · Workflow `FINAL · 2 · Conectar fuentes y normalizar (sin IA)` (`workflows/2-conectar-y-normalizar.json`), `POST /webhook/final-conectar`.
Planilla de prueba: «FINAL · MegaMas · Pedidos y stock (prueba, datos ficticios)» (hojas Pedidos, Stock, Registro, Notas), creada con `workflows/auxiliares/crear-planilla.json`.
Datos ficticios, inspirados en cómo son las ventas reales de la tienda (productos, montos, Andreani a domicilio o punto de retiro, estados de Tiendanube). Fecha de referencia fija `hoy = 2026-11-28` para que los cálculos de días sean reproducibles.
Respuestas completas: `N01-N11-normalizacion-2026-11-28.json`.

| Caso | Qué se prueba | Resultado | Estado |
|---|---|---|---|
| N01 | Pedido 5101, teléfono correcto | encontrado · `entregado` · en plazo de cambio y de arrepentimiento (3 días) | Aprobada |
| N02 | Pedido `#5103` (con símbolo) despachado hace 15 días | `demorado` (más de 7 días desde el despacho) | Aprobada |
| N03 | 5109 cargado con fecha ISO, total `95490`, estados en MAYÚSCULAS | fechas `2026-11-09`, total 95490, `entregado`; arrepentimiento vencido (14 días), cambio vigente | Aprobada |
| N04 | 5110 con fecha `24/11/26`, total `$29.900`, estados en castellano | `2026-11-24`, 29900, `entregado` | Aprobada |
| N05 | Número de pedido dentro del mensaje, sin campo `pedido_id` | lo toma del mensaje (`origen_pedido: mensaje`) · `preparando` | Aprobada |
| N06 | Pedido 9999 (no existe) | `no_encontrado`; no inventa datos | Aprobada |
| N07 | Consulta sin número de pedido | `sin_numero`; igual devuelve el stock normalizado | Aprobada |
| N08 | Pedido 5102 pedido desde otro teléfono | `solicitante_verificado: false` y **no** devuelve los datos del pedido | Aprobada |
| N09 | Pedido 5105 con pago pendiente | `pago_pendiente` | Aprobada |
| N10 | Pedido 5106 cancelado y reintegrado | `cancelado`, pago `reintegrado` | Aprobada |
| N11 | Faltan teléfono y mensaje | HTTP 400 `datos_incompletos` con la lista de faltantes, en 69 ms, sin leer la planilla | Aprobada |

Stock normalizado (en todas): `hay_stock` (>10), `pocas_unidades` (1–10), `sin_stock` (0), `sin_control` (vacío = Tiendanube «sin límite»), `publicado` como verdadero/falso.
Tiempos: 1,9 a 3,8 s con lectura de Sheets; 69 ms cuando se rechaza antes.

Qué normaliza, por regla fija: fechas a `AAAA-MM-DD`; montos a número; estados de Tiendanube (inglés) o cargados a mano (castellano, mayúsculas) a un vocabulario único; productos a lista; teléfono a dígitos (se comparan los últimos 10); tipo de envío; días desde despacho/entrega; `situacion` (preparando, en_camino, demorado, entregado, pago_pendiente, cancelado) y plazos de cambio (30 días) y arrepentimiento (10 días) según POL-MEGAMAS-v1 §2.2, §6.3 y §7.1.

Límites: normalizar no prueba que el dato sea correcto (guía, glosario). La verificación por teléfono es una simplificación para la prueba; en uso real habría que confirmar con un dato que solo tenga el comprador (por ejemplo, el mail de la compra). La falla de Sheets responde 503 «fuente_no_disponible», a probar en el hito 5.
