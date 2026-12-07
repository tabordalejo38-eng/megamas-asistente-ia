# R03 · Prueba de recuperación repetida, con los resultados completos guardados

Fecha: 01/12/2026 · webhook `final-probar-busqueda` del workflow 1 · colección `politicas_megamas` · top 3 · embeddings `gemini-embedding-001`.
Respuestas completas (fuente, similitud y comienzo de cada fragmento): `R03-recuperacion-2026-12-01.json`.

**Por qué se repitió.** R01 (25/11) guardó solo la tabla de resultados, sin las respuestas completas. Esta corrida repite las mismas 7 preguntas sobre el documento vigente (v2, con la aclaración de §1 del 01/12) y suma 2: el horario de Merlo (de R02) y la cantidad de locales (la frase que se corrigió).

| Pregunta | Esperado | 1.º (similitud) | 2.º | 3.º | Estado |
|---|---|---|---|---|---|
| Si compro por 80 mil el envío es gratis? | §2 | §2 (0,724) | §5 (0,637) | §9 (0,634) | aprobada |
| Puedo retirar en el local de Rojas? | §3 | §3 (0,743) | §11 (0,700) | §1 (0,652) | aprobada |
| A qué hora abre Río Cuarto el sábado? | §11 | §11 (0,657) | §1 (0,594) | §4 (0,551) | aprobada |
| Me llegó la pava rota, qué hago? | §8 | §8 (0,677) | §6 (0,627) | §7 (0,603) | aprobada |
| Me arrepentí de la compra, me devuelven la plata? | §7 | §7 (0,771) | §6 (0,715) | §8 (0,642) | aprobada |
| Hacen envíos a Chile? | §2 | §2 (0,669) | §1 (0,621) | §11 (0,612) | aprobada |
| Cuántas cuotas sin interés tengo? | §4 | §4 (0,678) | §2 (0,612) | §5 (0,591) | aprobada |
| ¿Dónde queda el local de Merlo y qué horario tiene? | §11 | §11 (0,759) | §1 (0,675) | §3 (0,621) | aprobada |
| ¿Cuántos locales tiene MegaMas? | §1 | §1 (0,766) | §11 (0,730) | §3 (0,679) | aprobada |

**Resultado: 9/9.** Las 7 preguntas de R01 traen el mismo primer fragmento que el 25/11, con similitudes parecidas (las diferencias vienen de que el texto de §2, §3 y §11 cambió en la v2).
