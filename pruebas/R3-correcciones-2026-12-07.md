# Correcciones de la segunda revisión (07/12/2026)

Codex revisó el repositorio publicado (commit a483428) y encontró dos huecos importantes en los controles y algunos detalles. Todo lo de este archivo es del 07/12.

## QA2-01 · Un 404 cualquiera se tomaba como «colección nueva»

«Revisar borrado» (workflow 1) aceptaba cualquier 404 que dijera «not found». Ese 404 también lo da una URL o una ruta equivocada, y entonces la carga seguía sin haber borrado la versión anterior. Ahora solo sigue si Qdrant responde con su mensaje propio para **esa** colección: «Not found: Collection \`politicas_megamas\` doesn't exist!» (lo comprobé contra el Qdrant local; una ruta equivocada devuelve 404 con el cuerpo vacío).

`revisar-borrado.test.js`: **8/8** con el código nuevo; con el código publicado antes, 6/8 (B04 «Not Found» genérico y B06 404 de otra colección seguían de largo).

## QA2-02 · El control de datos inválidos dependía de la fuente que citaba el modelo

El control derivaba un pedido con datos no validados solo si el modelo citaba `PEDIDO:…`, y un stock `no_verificable` solo si citaba `STOCK`. Si citaba una política, la respuesta pasaba. Ahora se decide por los datos leídos: pedido encontrado con `campos_ilegibles` o situación «revisar» → deriva (también si el modelo quería pedir un dato); `consultar_stock` devolvió `no_verificable` → no responde disponibilidad. Un pedido **no encontrado** no entra en esta regla: se sigue pidiendo que revise el número (A06).

`verificar-decision.test.js`: **23/23** con el código nuevo; con el código publicado antes, 20/23 (fallan U19, U20 y U21).

## Detalles

- Aviso de fallas: si el error viene del disparador y no hay `execution`, el mensaje usa `trigger.error` (antes esas expresiones fallaban). El README aclara que hay que publicarlo.
- README: el umbral nube/local queda en ~15.000 consultas (a US$ 0,002 dan US$ 30); referencia de sección corregida; R03 y R04 guardan fuente, similitud y los primeros 140 caracteres de cada fragmento, no el fragmento completo.
- RAFAGA: 220 filas con datos (el número de fila más alto es 222). R1: se agregó `estado_posterior` al incidente de la credencial, sin tocar el estado original.

## En vivo (workflows publicados en n8n 2.45.7)

- Recarga de la v3 con el workflow 1 nuevo: «versión anterior borrada», 11 fragmentos.
- Tres consultas (`R3-humo-2026-12-07.json`): cuotas → responde con §4; pedido 9999 inexistente → pide el número (como A06); pedido 5102 (demorado a esta fecha) → deriva con `PEDIDO:5102`.
- Importación de los 8 JSON del repo en un n8n 2.45.7 aislado, sin red: 8/8.
