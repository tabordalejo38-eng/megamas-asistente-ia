# R01 · Prueba de recuperación (hito 3) · ejecutado

- Fecha y entorno: 25/11/2026, n8n 2.45.7 local (Docker), Qdrant 1.15.4 (Docker, red interna `n8n-red`, con clave de acceso).
- Documento: `documentos/POL-MEGAMAS-v1.md` cargado con el workflow `FINAL · 1 · Cargar políticas (RAG)` → **11 fragmentos** (uno por sección §1–§11), colección `politicas_megamas`.
- Embeddings: `models/gemini-embedding-001`, 3072 dimensiones, el mismo modelo al cargar y al buscar.
- Búsqueda: webhook `final-probar-busqueda`, top 3, similitud coseno (**más alto = más parecido**).
- Recarga: al volver a cargar el mismo documento la colección sigue con 11 puntos (se borra la versión anterior por `doc_id`, no se duplica).

| Pregunta | Fragmento esperado | 1.º recuperado (similitud) | 2.º | Estado |
|---|---|---|---|---|
| Si compro por 80 mil el envío es gratis? | §2 Envíos | §2 (0,724) | §5 (0,637) | aprobada |
| Puedo retirar en el local de Rojas? | §3 Retiro | §3 (0,713) | §11 (0,698) | aprobada |
| A qué hora abre Río Cuarto el sábado? | §11 Locales | §11 (0,657) | §1 (0,587) | aprobada |
| Me llegó la pava rota, qué hago? | §8 Fallados | §8 (0,681) | §6 (0,628) | aprobada |
| Me arrepentí de la compra, me devuelven la plata? | §7 Arrepentimiento | §7 (0,771) | §6 (0,716) | aprobada |
| Hacen envíos a Chile? | §2 (sin respuesta explícita) | §2 (0,672) | §1 (0,626) | aprobada: recupera lo pertinente; el agente no debe inventar |
| Cuántas cuotas sin interés tengo? | §4 Pagos | §4 (0,676) | §2 (0,610) | aprobada |

Observación: la similitud del mejor fragmento va de 0,66 a 0,77. Sirve de referencia para un umbral de «sin evidencia suficiente» (a calibrar en el hito 4 con preguntas fuera de tema).

Nota: la primera corrida (mismo día) se hizo con Postgres + pgvector y dio el mismo resultado 7/7 con los mismos fragmentos. Se pasó a Qdrant porque es el vector store que se usó en la cursada (módulo 7).

## R02 · Cambio de versión y reindexado (28/11/2026)
- Alejo informó: retiro en puntos de Andreani (por ahora Rojas y Cañada de Gómez) y local de Merlo con el horario de los demás. Se creó `documentos/POL-MEGAMAS-v2.md` (§2.1, §3.1, §11).
- Recarga por el mismo webhook de ingesta: 11 fragmentos `POL-MEGAMAS-v2`. En Qdrant quedan 11 puntos y **0** de la v1 (la versión anterior se borra por `doc_id` antes de cargar).
- «¿Puedo retirar mi compra?» → 1.º `POL-MEGAMAS-v2:§3` (0,698). «¿Dónde queda el local de Merlo y qué horario tiene?» → 1.º `§11` (0,759).
