# Ahorro de tokens, demoras del modelo y una falla nueva de la planilla

Fecha: 30/11/2026 · workflows 2 y 3 · datos completos de la batería en `A01-A12-agente-2026-11-30-ahorro.json`.

## 1. Ahorro de tokens

**Qué se encontró.** En una conversación real por el chat, cada mensaje llegaba a gastar ~13.700 tokens de entrada (dos llamadas al modelo de 6.400 y 7.300). La causa: la memoria de n8n no guarda solo lo que dijeron el cliente y el asistente, también **cada búsqueda en las políticas con los fragmentos completos y sus metadatos** (id, líneas, tipo de archivo). Con una ventana de 10 intercambios, todo eso se reenviaba en cada mensaje.

**Qué se cambió.**
- Memoria: últimos **4** intercambios en vez de 10 (alcanza para seguir el hilo: «¿Y cuánto sale?», «¿Y con débito?»).
- `buscar_politica` devuelve solo el texto del fragmento, **sin metadatos**: la fuente ya está escrita al principio de cada fragmento (`[POL-MEGAMAS-v2:§4]`), que es lo que controla «Verificar decisión».

**Resultado.**

| Situación | Antes | Después |
|---|---|---|
| Conversación de varios mensajes (tokens de entrada por mensaje) | ~13.700 | **~6.800** (6 mensajes seguidos: 4.330 · 6.203 · 7.593 · 6.735 · 6.821 · 6.783) |
| Pregunta suelta, 12 casos A01–A12 (suma) | 38.846 | 38.576 (−1 %) |

En una pregunta suelta el costo lo ponen las instrucciones fijas (~1.650 tokens por llamada) y los fragmentos recuperados, que son necesarios; ahí no hay ahorro que valga la pena. **El ahorro real está en las conversaciones largas: la mitad de tokens por mensaje.**

En plata el cambio es chico (la consulta cuesta ~US$ 0,0015), pero menos tokens también significa respuestas un poco más rápidas y menos riesgo de chocar con el límite de pedidos por minuto de Gemini.

**Comprobado.** A01–A12 otra vez: 12/12 con la misma decisión que a la mañana, entre 1,2 y 3,7 s cada una. Conversación de 6 mensajes con la memoria corta: entiende el contexto y cita la fuente en cada respuesta.

**Se descartó** bajar los fragmentos de 3 a 2: ahorraría ~700 tokens por consulta, pero la prueba de recuperación R01 se aprobó con 3 y bajar la calidad de la respuesta por centavos no conviene.

> **Nota agregada el 01/12/2026 (revisión independiente, hallazgo H4).** La conversación de 6 mensajes de esta tabla no quedó guardada: las cifras «~13.700» y «~6.800» no tienen respaldo en un archivo. La comparación controlada, con la misma conversación en las dos versiones y los tokens de cada llamada, está en `CHARLA-tokens-2026-12-01.md`: el 6.º mensaje pasa de 16.790 a 7.552 tokens (−55 %). Lo de «N01–N11 idénticas» vale sin comparar el stock, que desde el hito 4 se lee solo si se pide.

## 2. Demoras del modelo (sin resolver en n8n)

**Qué se encontró.** La mayoría de las respuestas tardan 3 a 5 s, pero hoy hubo llamadas a Gemini de **90, 108 y 137 s**, sin error: el servicio tarda y n8n espera. Para un cliente de WhatsApp es demasiado.

**Qué se intentó.** El nodo de Gemini de n8n no permite poner un tiempo máximo. El nodo de OpenAI sí (`timeout`, `maxRetries`) y Google ofrece Gemini con una API compatible con OpenAI, así que se probó usar Gemini por ese camino con un tope de 15 s:
- El tope **funcionó**: con un modelo «lento» simulado (tope de 0,3 s), a los 2,3 s respondió la emergencia y derivó, en vez de esperar.
- Pero los modelos **Gemini 3** rechazan por esa vía los pedidos con herramientas (error 400): exigen devolver una «firma» de su razonamiento que el nodo de OpenAI no conserva. Ni desactivando el razonamiento (`reasoning_effort: none`) se resolvió. En una conversación de 6 mensajes, 5 terminaron en la respuesta de emergencia.
- **Se volvió al nodo de Gemini.** No vale la pena un asistente que deriva casi todo para evitar una demora ocasional.

**Qué haría para producción.** (1) Un proxy chico entre n8n y Google que corte a los 15 s (n8n permite cambiar la dirección de la API en la credencial), o (2) un modelo de respaldo de otro proveedor con tiempo máximo. Mientras tanto, el cliente igual recibe respuesta, solo que tarde.

## 3. Falla nueva: alguien cambió un encabezado de la planilla

**Qué pasó.** Durante las pruebas, en la hoja `Pedidos` la celda A1 decía `xx` en vez de `pedido_id`. Google Sheets respondió «The column "pedido_id" could not be found» y **el asistente le dijo al cliente «no encuentro tu pedido»** (A03, A04, A07 y A11 respondieron pedir_dato). Es el peor resultado posible: el pedido existe y el cliente recibe un dato falso.

**Por qué.** El nodo de Sheets tiene `alwaysOutputData` (para seguir cuando el pedido no existe): ante el error deja pasar igual una fila vacía por la salida normal, «Normalizar» la toma como «no encontrado» y responde antes que la salida de error.

**Qué se cambió.**
- «Buscar pedido» lee la hoja entera (sigue siendo **una sola lectura**, igual que filtrar) y «Normalizar» filtra por `pedido_id`. Así se distinguen los dos casos: hay filas pero ninguna coincide → `no_encontrado`; no llegaron filas o falta la columna `pedido_id` (o `sku` en Stock) → **error**.
- Con error, «Normalizar» corta: el asistente responde «Ahora no puedo consultar los datos de la tienda; te escribe una persona…», deriva, y el workflow de errores avisa por Telegram.

**Comprobado.**

| Prueba | Antes del cambio | Después |
|---|---|---|
| Pedido 5102 con el encabezado roto (`xx`) | pedir_dato: «No pude encontrar ese número de pedido» (dato falso) | **derivar**: «Ahora no puedo consultar los datos de la tienda…» + aviso por Telegram |
| Pregunta de políticas con el encabezado roto | responder | responder (no usa la planilla) |
| Pedido 5102 con el encabezado restaurado | — | responder con el seguimiento |
| N01–N11 (normalización) con la lectura nueva | 11/11 | **11/11, idénticas** a las del 28/11 |
