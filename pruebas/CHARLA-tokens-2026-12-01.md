# Memoria más corta: la misma conversación antes y después

Fecha: 01/12/2026 · datos completos (respuestas, ejecuciones y tokens de cada llamada al modelo): `CHARLA-tokens-2026-12-01.json`.

**Por qué esta prueba.** El 30/11 se achicó la memoria del agente (de 10 a 4 intercambios) y `buscar_politica` dejó de devolver metadatos (`H8-ahorro-y-fallas-2026-11-30.md`). La cifra de entonces («~13.700 → ~6.800 tokens por mensaje») salió de una conversación que no quedó guardada. Esta prueba la reemplaza con una comparación controlada.

**Cómo.** La misma conversación de 6 mensajes, mandada a dos versiones que solo difieren en esos dos ajustes: una copia temporal con memoria de 10 y metadatos, y el workflow vigente. Cada una con su propio teléfono, para que no compartan memoria. Los tokens se leyeron de las ejecuciones guardadas por n8n.

Mensajes: «Hola, ¿cuánto sale el envío?» · «¿Y si compro por $120.000?» · «¿Puedo pagar en cuotas sin interés?» · «¿Y con tarjeta de débito?» · «¿Puedo retirar la compra en un local?» · «Si no me gusta lo que compré, ¿lo puedo cambiar?»

| Tokens de entrada por mensaje | 1 | 2 | 3 | 4 | 5 | 6 | Total |
|---|---|---|---|---|---|---|---|
| Antes (memoria 10, con metadatos) | 4.311 | 6.463 | 9.162 | 11.752 | 14.217 | 16.790 | 62.695 |
| Después (memoria 4, sin metadatos) | 3.924 | 5.130 | 6.451 | 6.665 | 7.259 | 7.552 | 36.981 |

**Resultado.** Antes, cada mensaje costaba más que el anterior y sin techo: el sexto ya usaba 16.790 tokens. Después, el costo se estabiliza en unos 7.000. En el sexto mensaje la diferencia es de **55 %** y en la conversación completa de **41 %**. Las dos versiones entendieron las preguntas cortas que dependen de la anterior («¿Y si compro por $120.000?», «¿Y con tarjeta de débito?») y citaron la fuente en las 6 respuestas. La versión «después» incluso conectó el débito con la pregunta anterior sobre cuotas («las cuotas sin interés aplican únicamente para tarjetas de crédito»): con 4 intercambios no perdió el hilo.

Diferencia de decisión: al primer mensaje, la versión «antes» pidió el código postal (pedir_dato) y la «después» respondió con la regla general; el resto coincide. Es una variación del modelo, no de la memoria (es el primer mensaje: todavía no hay nada guardado).

Precio: con US$ 0,30 por millón de tokens de entrada, los 25.714 tokens de diferencia en esta charla son menos de un centavo de dólar. El valor del cambio es que una conversación larga no crece sin límite.
