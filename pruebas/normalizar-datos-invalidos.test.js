// Prueba del nodo «Normalizar» sin Google Sheets: toma el código tal como está en workflows/2-conectar-y-normalizar.json
// y lo ejecuta con filas sintéticas (datos inválidos que no están en la planilla de prueba).
// Agregada el 01/12/2026 por la revisión independiente (hallazgo H9). Uso: node pruebas/normalizar-datos-invalidos.test.js
const fs = require('fs'), path = require('path');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'workflows', '2-conectar-y-normalizar.json'), 'utf8'));
const codigo = wf.nodes.find(n => n.name === 'Normalizar').parameters.jsCode;

const TEL = '5491100000102';
const base = { pedido_id: '5102', fecha_compra: '22/11/2026', cliente: 'Prueba', telefono: TEL, provincia: 'Córdoba',
  productos: 'Tostadora', total: '$ 36.201,00', medio_pago: 'Pago Nube', estado_pedido: 'open', estado_pago: 'paid',
  estado_envio: 'delivered', tipo_envio: 'Andreani a domicilio', fecha_despacho: '24/11/2026', fecha_entrega: '26/11/2026', seguimiento: 'PRUEBA0000005102' };
const stockBase = [{ sku: 'S1', producto: 'Batidora', precio: '$ 1.000', stock: '5', publicado: 'sí' }];

function normalizar(pedido, stock = stockBase) {
  const nodos = {
    'Validar entrada': [{ json: { entrada: { request_id: 't', telefono: TEL, cliente: 'Prueba', mensaje: 'x', pedido_id: '5102',
      hoy: '2026-11-28', incluir_stock: true }, clave_busqueda: '5102', origen_pedido: 'mensaje' } }],
    'Buscar pedido': [{ json: pedido }],
    'Leer stock': stock.map(s => ({ json: s })),
  };
  const $ = n => ({ all: () => nodos[n], first: () => nodos[n][0] });
  return new Function('$', '$now', codigo)($, null)[0].json;
}
const conStock = s => normalizar(base, [{ ...stockBase[0], stock: s }]).stock[0];

const casos = [
  ['D01 stock «-3» no se convierte en 3', conStock('-3'), s => s.stock === null && s.disponibilidad === 'no_verificable'],
  ['D02 stock «desconocido» no se convierte en 0', conStock('desconocido'), s => s.stock === null && s.disponibilidad === 'no_verificable'],
  ['D03 stock «2,5» no es una cantidad', conStock('2,5'), s => s.disponibilidad === 'no_verificable'],
  ['D04 stock vacío sigue siendo sin_control', conStock(''), s => s.disponibilidad === 'sin_control'],
  ['D05 stock «0» sigue siendo sin_stock', conStock('0'), s => s.stock === 0 && s.disponibilidad === 'sin_stock'],
  ['D06 entrega futura (03/12 con referencia 28/11)', normalizar({ ...base, fecha_entrega: '03/12/2026' }).pedido,
    p => p.en_plazo_cambio === null && p.en_plazo_arrepentimiento === null && p.situacion === 'revisar' && p.campos_ilegibles.includes('fecha_entrega')],
  ['D07 fecha que no existe (31/02/2026)', normalizar({ ...base, fecha_entrega: '31/02/2026' }).pedido,
    p => p.fecha_entrega === null && p.en_plazo_cambio === null && p.campos_ilegibles.includes('fecha_entrega')],
  ['D08 entrega anterior al despacho', normalizar({ ...base, fecha_despacho: '25/11/2026', fecha_entrega: '20/11/2026' }).pedido,
    p => p.en_plazo_cambio === null && p.situacion === 'revisar'],
  ['D09 pedido válido no cambia (entregado hace 2 días)', normalizar(base).pedido,
    p => p.situacion === 'entregado' && p.dias_desde_entrega === 2 && p.en_plazo_cambio === true && p.campos_ilegibles.length === 0],
];

let ok = 0;
for (const [nombre, r, esperado] of casos) {
  const paso = esperado(r); ok += paso;
  console.log(`${paso ? 'OK   ' : 'FALLA'} ${nombre} → ${JSON.stringify(r).slice(0, 160)}`);
}
console.log(`\n${ok}/${casos.length} casos como se esperaba`);
process.exit(ok === casos.length ? 0 : 1);
