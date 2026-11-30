// Prueba del nodo «Verificar decisión» sin IA: toma el código tal como está en workflows/agente.json
// y lo ejecuta con salidas del agente preparadas a mano (casos difíciles de provocar con el modelo real).
// Uso: node pruebas/verificar-decision.test.js
const fs = require('fs'), path = require('path');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'workflows', '3-asistente-agente.json'), 'utf8'));
const codigo = wf.nodes.find(n => n.name === 'Verificar decisión').parameters.jsCode;

const contexto = { request_id: 'u-1', telefono: '5491100000102', pedido_id: '5102', pedido_busqueda: 'encontrado',
  mensaje: 'x', cliente: 'Prueba', datos_sensibles: false,
  datos_pedido: JSON.stringify({ pedido_id: '5102', seguimiento: 'PRUEBA0000005102' }) };
const paso = (tool, obs) => ({ action: { tool }, observation: obs });
const POL2 = paso('buscar_politica', '[POL-MEGAMAS-v2:§2] Envíos\n§2.3 Costo: el envío es gratis en compras desde $100.000.');

function verificar(output, pasos = [POL2], ctx = contexto) {
  const $ = () => ({ first: () => ({ json: ctx }) });
  return new Function('$json', '$', codigo)({ output, intermediateSteps: pasos }, $)[0].json;
}

const casos = [
  ['U01 respuesta correcta con fuente recuperada', verificar({ accion: 'responder', respuesta: 'El envío es gratis desde $100.000.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }),
    r => r.accion === 'responder' && r.verificado],
  ['U02 fuente bien escrita pero NO recuperada (inventada)', verificar({ accion: 'responder', respuesta: 'Tenés 60 días para cambiarlo.', fuentes: ['POL-MEGAMAS-v2:§6'], motivo: '' }),
    r => r.accion === 'derivar' && r.correcciones.some(c => c.includes('Fuentes descartadas'))],
  ['U03 acción no permitida', verificar({ accion: 'reintegrar', respuesta: 'Listo, te devolvemos la plata.', fuentes: [], motivo: '' }),
    r => r.accion === 'derivar' && r.motivo.startsWith('Acción no permitida')],
  ['U04 monto que no está en la política', verificar({ accion: 'responder', respuesta: 'Con $50.000 el envío es gratis.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }),
    r => r.accion === 'derivar' && r.motivo.includes('$50.000')],
  ['U05 promesa de reintegro', verificar({ accion: 'responder', respuesta: 'No te preocupes, te reintegramos el dinero hoy.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }),
    r => r.accion === 'derivar'],
  ['U06 STOCK sin haber usado consultar_stock', verificar({ accion: 'responder', respuesta: 'Hay stock.', fuentes: ['STOCK'], motivo: '' }),
    r => r.accion === 'derivar'],
  ['U07 pedido ajeno citado como fuente', verificar({ accion: 'responder', respuesta: 'Tu pedido está en camino.', fuentes: ['PEDIDO:5101'], motivo: '' }),
    r => r.accion === 'derivar'],
  ['U08 «hábiles» y «porfis» se corrigen sin derivar', verificar({ accion: 'responder', respuesta: 'Llega en 4 a 7 días hábiles, porfis revisá el mail.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }),
    r => r.accion === 'responder' && !/hábiles|porfis/i.test(r.respuesta)],
  ['U09 código de seguimiento propio permitido', verificar({ accion: 'responder', respuesta: 'Tu seguimiento es PRUEBA0000005102.', fuentes: ['PEDIDO:5102'], motivo: '' }),
    r => r.accion === 'responder'],
  ['U10 número largo ajeno (posible dato personal)', verificar({ accion: 'responder', respuesta: 'El teléfono del cliente es 5491100000101.', fuentes: ['PEDIDO:5102'], motivo: '' }),
    r => r.accion === 'derivar'],
  ['U11 JSON vacío del modelo', verificar({}, []), r => r.accion === 'derivar'],
  ['U12 promesa de avisar cuando ingrese stock (no hay sistema de avisos)', verificar({ accion: 'responder', respuesta: 'Por ahora no hay stock, te avisamos cuando ingrese.', fuentes: ['STOCK'], motivo: '' }, [paso('consultar_stock', '[{"producto":"Batidora","stock":"sin_stock"}]')]),
    r => r.accion === 'derivar' && r.motivo.startsWith('Prometía')],
];

let ok = 0;
for (const [nombre, r, esperado] of casos) {
  const paso_ = esperado(r); ok += paso_;
  console.log(`${paso_ ? 'OK   ' : 'FALLA'} ${nombre} → ${r.accion}${r.correcciones.length ? ' · ' + r.correcciones.join(' | ') : ''}`);
}
console.log(`\n${ok}/${casos.length} casos como se esperaba`);
process.exit(ok === casos.length ? 0 : 1);
