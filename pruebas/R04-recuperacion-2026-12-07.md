# R04 · Recuperación con la v3 de las políticas

Fecha: 07/12/2026 · webhook `final-probar-busqueda` del workflow 1 · colección `politicas_megamas` · top 3 · embeddings `gemini-embedding-001`.
En `R04-recuperacion-2026-12-07.json`: de cada fragmento traído, la fuente, la similitud y sus primeros 140 caracteres.

**Por qué.** El local de Merlo abrió el 28/11/2026. La v3 cambia dos frases (§1: «once locales»; §11: Merlo «abrió el 28 de noviembre de 2026» en vez de «en apertura»). Ninguna regla cambia. Cargué la v3 con el workflow 1: «versión anterior borrada», 11 fragmentos, y en Qdrant quedaron 11 puntos, todos `POL-MEGAMAS-v3`.

Repetí las 9 preguntas de R03 y sumé una sobre la apertura de Merlo.

| Pregunta | Esperado | 1.º (similitud) | 2.º | 3.º | Estado |
|---|---|---|---|---|---|
| Si compro por 80 mil el envío es gratis? | §2 | §2 (0,726) | §5 (0,638) | §9 (0,633) | aprobada |
| Puedo retirar en el local de Rojas? | §3 | §3 (0,741) | §11 (0,699) | §1 (0,645) | aprobada |
| A qué hora abre Río Cuarto el sábado? | §11 | §11 (0,658) | §1 (0,587) | §4 (0,550) | aprobada |
| Me llegó la pava rota, qué hago? | §8 | §8 (0,676) | §6 (0,625) | §7 (0,601) | aprobada |
| Me arrepentí de la compra, me devuelven la plata? | §7 | §7 (0,771) | §6 (0,713) | §8 (0,642) | aprobada |
| Hacen envíos a Chile? | §2 | §2 (0,668) | §1 (0,625) | §11 (0,606) | aprobada |
| Cuántas cuotas sin interés tengo? | §4 | §4 (0,677) | §2 (0,613) | §5 (0,591) | aprobada |
| ¿Dónde queda el local de Merlo y qué horario tiene? | §11 | §11 (0,773) | §1 (0,662) | §3 (0,622) | aprobada |
| ¿Cuántos locales tiene MegaMas? | §1 | §1 (0,757) | §11 (0,732) | §3 (0,681) | aprobada |
| ¿El local de Merlo ya está abierto? | §11 | §11 (0,778) | §1 (0,655) | §3 (0,643) | aprobada |

**Resultado: 10/10.** Las similitudes son casi iguales a las de R03: el cambio de texto no movió la búsqueda.

**El asistente con la v3** (workflow 3 publicado, `MERLO-v3-agente-2026-12-07.json`):

| Consulta | Acción | Fuente | Respuesta |
|---|---|---|---|
| ¿El local de Merlo ya está abierto? | responder | §11 | El local de Merlo está abierto de lunes a sábado de 8 a 13 y de 17 a 21, y los domingos permanece cerrado. |
| ¿Cuántos locales tiene MegaMas? | responder | §1 | …once locales ubicados en Buenos Aires, Santa Fe, Córdoba, San Luis y Mendoza. |
| ¿Qué horario tiene el local de Merlo el sábado? | responder | §11 | …Poeta Agüero 575, abre los sábados de 8 a 13 y de 17 a 21. |
| ¿Puedo pagar en cuotas sin interés? | responder | §4 | Sí, hasta en tres cuotas sin interés … desde $100.000. |

Antes (ráfaga del 01/12, v2) el asistente decía «el local de Merlo está en apertura». La primera respuesta tardó 23 s (primera llamada después de reiniciar n8n); las demás, 3–4 s.
