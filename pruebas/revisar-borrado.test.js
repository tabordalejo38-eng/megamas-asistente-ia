// Prueba del nodo «Revisar borrado» (workflow 1) sin Qdrant: toma el código tal como está en
// workflows/1-ingesta-politicas.json y le pasa respuestas HTTP preparadas a mano.
// Agregada el 07/12/2026 por la segunda revisión (QA2-01): un 404 genérico no prueba que la colección no exista.
// Uso: node pruebas/revisar-borrado.test.js
const fs = require('fs'), path = require('path');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'workflows', '1-ingesta-politicas.json'), 'utf8'));
const codigo = wf.nodes.find(n => n.name === 'Revisar borrado').parameters.jsCode;
const COL = 'politicas_megamas';

function revisar(respuesta) {
  const $input = { first: () => ({ json: respuesta }) };
  const $ = () => ({ first: () => ({ json: { coleccion: COL } }) });
  try { return { sigue: true, salida: new Function('$input', '$', codigo)($input, $)[0].json.borrado }; }
  catch (e) { return { sigue: false, salida: e.message.slice(0, 90) }; }
}

// El 404 de colección inexistente es el que devuelve Qdrant 1.15 (comprobado el 07/12/2026 contra el Qdrant local).
const casos = [
  ['B01 borrado correcto (200)', { statusCode: 200, body: { result: { status: 'completed' }, status: 'ok' } }, r => r.sigue && r.salida.includes('borrada')],
  ['B02 colección inexistente: el 404 de Qdrant que la nombra (primera carga)', { statusCode: 404, body: { status: { error: `Not found: Collection \`${COL}\` doesn't exist!` } } }, r => r.sigue && r.salida.includes('primera carga')],
  ['B03 el mismo 404 de Qdrant, como texto sin parsear', { statusCode: 404, body: JSON.stringify({ status: { error: `Not found: Collection \`${COL}\` doesn't exist!` } }) }, r => r.sigue],
  ['B04 404 genérico «Not Found» (URL o ruta equivocada, proxy) → corta', { statusCode: 404, body: 'Not Found' }, r => !r.sigue],
  ['B05 404 con cuerpo vacío (ruta equivocada en Qdrant) → corta', { statusCode: 404, body: '' }, r => !r.sigue],
  ['B06 404 de Qdrant pero de OTRA colección → corta', { statusCode: 404, body: { status: { error: 'Not found: Collection `otra` doesn\'t exist!' } } }, r => !r.sigue],
  ['B07 clave equivocada (403) → corta', { statusCode: 403, body: { status: { error: 'Forbidden' } } }, r => !r.sigue],
  ['B08 Qdrant caído (sin respuesta) → corta', { error: { message: 'connect ECONNREFUSED' } }, r => !r.sigue],
];

let ok = 0;
for (const [nombre, resp, esperado] of casos) {
  const r = revisar(resp); const bien = esperado(r); ok += bien;
  console.log(`${bien ? 'OK   ' : 'FALLA'} ${nombre} → ${r.sigue ? 'sigue' : 'corta'}: ${r.salida}`);
}
console.log(`\n${ok}/${casos.length} casos como se esperaba`);
process.exit(ok === casos.length ? 0 : 1);
