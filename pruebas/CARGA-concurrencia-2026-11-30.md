# Prueba de concurrencia: 5, 10 y 20 consultas simultáneas

Fecha: 30/11/2026 · `POST /webhook/final-consulta` · n8n 2.45 en Docker, en una Mac con 8 GB de RAM · Gemini 3.5 Flash-Lite (respaldo 3.1 Flash-Lite).
Mezcla de consultas, en bloques de 10: 7 sobre políticas (cuotas, envío, retiro, horario de Merlo, cambios, arrepentimiento, factura A), 2 de estado de pedido (5102 y 5107, con su teléfono) y 1 de stock. Cada tanda sale toda junta; entre tandas se esperó 70 s para no mezclar la cuota por minuto de Google.
Datos completos (cada consulta, tiempos y tokens por ejecución): `CARGA-concurrencia-2026-11-30.json`. Los tokens se leyeron de las ejecuciones guardadas por n8n.

| Simultáneas | Mediana | 90 % de las consultas por debajo de | Máximo | Tokens por consulta (entrada / salida) | Costo IA por consulta | Usaron el modelo de respaldo | Responder / pedir dato / derivar |
|---|---|---|---|---|---|---|---|
| 5 | 6,7 s | 7,5 s | 7,5 s | 4.414 / 126 | US$ 0,0016 | 0 de 5 | 3 / 1 / 1 |
| 10 | 5,5 s | 6,2 s | 6,4 s | 3.800 / 120 | US$ 0,0014 | 1 de 10 | 7 / 1 / 2 |
| 20 | 13,5 s | 16,5 s | **136,9 s** | 3.837 / 121 | US$ 0,0015 | **10 de 20** | 14 / 2 / 4 |

Costo calculado con el precio de lista de Gemini 3.5 Flash-Lite (US$ 0,30 por millón de tokens de entrada y US$ 2,50 por millón de salida, nov. 2026); el respaldo se calculó con el mismo precio (cota superior).

**Ninguna consulta se perdió**: 35 de 35 respondieron con HTTP 200 y las 35 quedaron en la hoja Registro (leída con `workflows/auxiliares/leer-registro.json`), sin filas pisadas.

> **Nota agregada el 01/12/2026 (revisión independiente, hallazgo H5).** Las filas del Registro leídas ese día no se guardaron, así que «las 35 quedaron en la hoja» no se puede auditar desde este repositorio. Se repitió una tanda de 10 con la versión final y se concilió cada consulta con su fila: `RAFAGA-registro-2026-12-01.md` (10 de 10). Esta prueba es anterior a los cambios de memoria del 30/11 por la tarde.

## Qué muestra

1. **Hasta 10 simultáneas, el tiempo no empeora** (mediana de 5 a 7 s). El costo por consulta no depende de la carga: ~US$ 0,0015.
2. **Con 20 simultáneas aparece el límite de Gemini**: el modelo principal respondió «The service is receiving too many requests from you» (límite de pedidos por minuto de la cuenta) en la mitad de las consultas. El **modelo de respaldo** las atendió y todas recibieron respuesta, pero el tiempo se duplicó (mediana 13,5 s) y una consulta tardó **137 s** porque el respaldo también estaba saturado y reintentó.
3. **Tasa de derivación**: 7 de 35 (20 %). 6 son las esperadas por diseño (cambios y arrepentimiento siempre pasan a una persona). 1 fue indebida (tanda de 5, «¿Puedo pagar en cuotas sin interés?»): el modelo respondió sin citar la fuente y el control la derivó. Es una falla en el sentido seguro (una persona contesta), no una respuesta incorrecta. Tasa de derivación indebida: 1 de 35 (3 %).

## Qué se haría con más volumen

- **Para el uso real de la tienda (~1 consulta por día) alcanza como está**: 20 mensajes en el mismo segundo no ocurren.
- Si el volumen llegara a picos de 20 simultáneas: subir el límite de la cuenta de Gemini (nivel pago con más pedidos por minuto), poner una **cola** (n8n en modo cola con Redis) para que los mensajes esperen su turno en vez de chocar con el límite, y bajar el tiempo de espera del respaldo para derivar antes que tardar 2 minutos.
