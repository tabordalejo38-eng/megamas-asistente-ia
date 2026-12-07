# Ráfaga de 10 consultas simultáneas, conciliada con la hoja Registro

Fecha: 01/12/2026 · versión final del workflow 3 · datos completos (respuestas, ejecuciones, tokens y las filas leídas de la hoja): `RAFAGA-registro-2026-12-01.json`.

**Por qué esta prueba.** La prueba de carga del 30/11 afirmaba «35 de 35 registradas», pero no guardó las filas de la hoja. Además, es anterior a los cambios de memoria. Acá se repite la tanda de 10 con la misma mezcla (7 de políticas, 2 de pedido con su teléfono, 1 de stock) y se concilia cada `request_id` con su fila.

**Cómo se concilió.** Después de la ráfaga se leyó la hoja Registro completa (220 filas con datos; el número de fila más alto es 222) con el workflow auxiliar `leer-registro` y se buscó cada `request_id`: tiene que aparecer exactamente una vez y con la misma acción que recibió el cliente. También se revisó que ningún número de fila se repita.

| Resultado | |
|---|---|
| Respondieron (HTTP 200) | 10 de 10 |
| Tiempo | mediana 4,1 s, máximo 6,6 s |
| Usaron el modelo de respaldo | 1 de 10 |
| Responder / pedir dato / derivar | 8 / 1 / 1 |
| **En el Registro, una fila cada una y con la misma acción** | **10 de 10** |
| Filas pisadas | ninguna |

Con la misma lectura de la hoja también se conciliaron las 12 consultas de `A01-A12-agente-2026-12-01.md` (12 de 12) y los 6 mensajes de `CHARLA-tokens-2026-12-01.md` (6 de 6).

**Algo que apareció.** En la consulta de factura A, el modelo escribió la fuente dentro del texto para el cliente («…al hacer la compra [POL-MEGAMAS-v2:§9]»). Ahora el control la saca del texto (la fuente sigue en el campo `fuentes`): prueba U18 en `verificar-decision.test.js` y repetición con el workflow publicado, que respondió «Sí, hacemos factura A y los datos se cargan al momento de hacer la compra.».

Límite: es una tanda de 10, no de 20. Con 20 simultáneas el 30/11 aparecía el límite de Gemini; esa medición sigue siendo la de `CARGA-concurrencia-2026-11-30.md`.
