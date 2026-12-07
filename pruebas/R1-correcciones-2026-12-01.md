# Correcciones después de la revisión independiente

Fecha: 01/12/2026 · n8n 2.45.7 local · datos completos (respuestas, ejecuciones y salidas de las pruebas) en `R1-correcciones-2026-12-01.json`.

Codex revisó el repositorio en el commit 82028ad y encontró 11 puntos (H1 a H11). Acá está lo que se corrigió y cómo se comprobó. Todas las pruebas de este archivo son **nuevas, del 01/12**; las pruebas anteriores quedan como estaban, con notas donde hacía falta.

## H1 · El workflow de errores no estaba en el paquete

Los workflows 1, 2 y 3 tenían configurado un «Error workflow» que no se entregaba. Ahora está en `workflows/0-aviso-fallas.json`, con su mismo id, así que al importarlo las referencias funcionan solas.

**Prueba de error controlado.** Mandé la carga de políticas sin archivo. El workflow 1 se cortó en «Fragmentar por sección» (ejecución 717), se disparó el workflow de errores (718) y llegó el aviso por Telegram con el workflow, el nodo y el error.

**Lo que apareció de paso.** En la batería de ese mismo día, el aviso de fallas falló 7 veces: el error de la planilla dice «pedido_id / sku» y Telegram leía el texto como Markdown, así que un guion bajo suelto hacía rechazar el mensaje. Revisando el historial, al aviso de derivación («Consulta para atender») le pasaba lo mismo por el «request_id:» del texto: **33 avisos nunca llegaron** y no se notaba, porque ese nodo sigue aunque falle. Los tres avisos de Telegram ahora van con `parse_mode: HTML` y el texto variable escapado.

| Prueba después del arreglo | Resultado |
|---|---|
| Error forzado en el workflow 1 (ejecuciones 752 y 753) | Aviso de fallas enviado |
| «Quiero hablar con una persona, por favor <urgente> & rápido» (ejecución 758) | Derivó; llegaron los dos avisos: «no se registró» (la planilla estaba sin acceso, ver abajo) y «consulta para atender» |

## H2 · La carga en Qdrant dependía de mi instalación

El nodo que borra la versión anterior tenía escrita la dirección `http://megamas-qdrant:6333`, sin relación con la credencial, y además ignoraba cualquier error HTTP. Cambios:
- Un nodo **«Configuración»** al principio del workflow 1 con la URL de Qdrant y el nombre de la colección. El borrado usa esos valores.
- **«Revisar borrado»**: solo deja seguir si el borrado salió bien o si la colección todavía no existe (404 «Not found»). Cualquier otro error corta la carga antes de guardar nada.
- El README explica cómo crear la red, el contenedor de Qdrant con su volumen y qué URL poner.

**Prueba** con una copia del workflow apuntando a una colección nueva, `politicas_prueba_r1`:

| Paso | Respuesta | Puntos en Qdrant después |
|---|---|---|
| 1. Primera carga (v1), la colección no existe | «primera carga: la colección no existía», 11 fragmentos | 11, todos v1 |
| 2. Carga de la v2 encima | «versión anterior borrada», 11 fragmentos | 11, todos v2, 0 de v1 |
| 3. Otra vez la v2 | «versión anterior borrada» | 11, todos v2 |
| 4. Copia con una URL de Qdrant equivocada | HTTP 500: «No se pudo borrar la versión anterior en Qdrant (HTTP 404)…» | 11, todos v2: no se tocó nada |

Después recargué la v2 en la colección real del asistente con el workflow nuevo: 11 fragmentos, todos v2.

## H8 · Un pedido ajeno podía responderse si el modelo se equivocaba

Si el teléfono no es el de la compra, el control por código ahora deriva siempre y no acepta `PEDIDO:` como fuente; antes dependía solo del prompt. Casos nuevos en `verificar-decision.test.js`, con la salida del modelo puesta a mano:

| Caso | Código anterior | Código nuevo |
|---|---|---|
| U13 Teléfono ajeno, responde «Tu pedido está en camino» con `PEDIDO:5102` (el caso de la revisión) | responder | derivar |
| U14 Teléfono ajeno, respuesta general con una política | responder | derivar |
| U15 Teléfono ajeno, el modelo ya derivó | derivar | derivar |
| U16 Pedido con una fecha que no se pudo validar | responder | derivar |
| U17 Stock `no_verificable` | responder | derivar |

Total: **17/17** con el código nuevo (13/17 con el anterior). Después se sumó U18 (citas escritas dentro del texto, ver `RAFAGA-registro-2026-12-01.md`): 18/18.

## H9 · Datos inválidos que se convertían en datos válidos

Antes, un stock `-3` quedaba como 3 unidades, `desconocido` como 0 (sin stock) y una entrega en el futuro daba «en plazo de cambio». Ahora solo un entero no negativo es una cantidad (si no, `no_verificable`), las fechas que no existen se descartan y las fechas futuras o una entrega anterior al despacho dejan el pedido en «revisar», sin plazos calculados. Se agregó al prompt: con datos que el sistema no pudo validar, derivar.

`normalizar-datos-invalidos.test.js` (sin Sheets, con el código del workflow 2): **9/9** con el código nuevo y 3/9 con el anterior. Los 11 casos N01–N11 con los CSV de `datos/` dan **exactamente la misma salida** que el 28/11 (sin comparar el stock, que desde el hito 4 se lee solo si se pide).

## H10 · Diez locales y once en la lista

§1 de las políticas decía «diez locales» y §11 lista once, incluido Merlo, en apertura. Corregí la redacción de §1 («…más uno en apertura en Merlo») sin cambiar ninguna regla y recargué el documento. La búsqueda «¿Cuántos locales tiene MegaMas?» trae §1 primero (`R03-recuperacion-2026-12-01.md`).

## H3 a H7 y H11 · Documentación

- **H3**: el conteo de la batería del 29/11 estaba mal (el `.json` da 6 / 2 / 4, no 5 / 2 / 5) y A08 se aprobó con una promesa que después se corrigió. Agregué una nota en ese archivo; las salidas quedan como estaban.
- **H4**: el ahorro de tokens de la conversación no tenía su registro guardado. Se midió de nuevo con la misma conversación en las dos versiones: `CHARLA-tokens-2026-12-01.md` (6.º mensaje: 16.790 → 7.552 tokens).
- **H5**: «35 de 35 registradas» no tenía las filas guardadas. Ráfaga nueva de 10 conciliada con la hoja: `RAFAGA-registro-2026-12-01.md` (10 de 10, sin filas pisadas).
- **H6 y H7**: el README separa uso esperado de medición, informa el respaldo por tanda (0/5, 1/10, 10/20), marca la comparación con un modelo local como hipótesis, llama «proyección» a la fila del volumen actual, separa el equilibrio de horas (60 por mes) del equilibrio en plata (fórmula según el valor de la hora) y ya no suma «pedir un dato» como consulta resuelta.
- **H11**: el exportador lleva los nombres de archivo de las pruebas a los del repositorio y el README explica que los generadores no se incluyen.

## Incidente del 01/12: se venció el acceso a Google Sheets

Al repetir A01–A12, la credencial OAuth de Google Sheets dejó de funcionar («the refresh token expired…»). No fue un cambio de código: la última lectura buena fue minutos antes. El asistente respondió como está diseñado: las 5 consultas con número de pedido derivaron con «Ahora no puedo consultar los datos de la tienda», la de stock dijo que no podía verificarlo, y las 6 de políticas respondieron normal. Ninguna inventó un pedido ni un stock. Alejo reconectó la credencial y la batería completa se repitió: `A01-A12-agente-2026-12-01.md` (12/12).
