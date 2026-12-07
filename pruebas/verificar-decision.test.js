// Prueba del nodo «Verificar decisión» sin IA: toma el código tal como está en workflows/3-asistente-agente.json
// y lo ejecuta con salidas del agente preparadas a mano (casos difíciles de provocar con el modelo real).
// Uso: node pruebas/verificar-decision.test.js
const fs = require('fs'), path = require('path');
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'workflows', '3-asistente-agente.json'), 'utf8'));
const codigo = wf.nodes.find(n => n.name === 'Verificar decisión').parameters.jsCode;

const contexto = { request_id: 'u-1', telefono: '5491100000102', pedido_id: '5102', pedido_busqueda: 'encontrado',
  mensaje: 'x', cliente: 'Prueba', datos_sensibles: false,
  datos_pedido: JSON.stringify({ pedido_id: '5102', situacion: 'en_camino', seguimiento: 'PRUEBA0000005102', campos_ilegibles: [], solicitante_verificado: true }) };
// Mismo pedido, pero el teléfono que escribe NO es el de la compra (así llega desde «Preparar contexto»).
const ajeno = { ...contexto, telefono: '5491100000999', datos_pedido: JSON.stringify({ pedido_id: '5102', solicitante_verificado: false }) };
// Pedido con datos que el sistema no pudo validar (agregado el 01/12/2026, hallazgo H9 de la revisión).
const ilegible = { ...contexto, datos_pedido: JSON.stringify({ pedido_id: '5102', situacion: 'revisar', campos_ilegibles: ['fecha_entrega'], solicitante_verificado: true }) };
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
  // Agregados el 01/12/2026 por la revisión independiente (hallazgos H8 y H9). Las salidas del modelo se inyectan a mano.
  ['U13 teléfono ajeno: responde datos del pedido citando PEDIDO (reproduce H8)', verificar({ accion: 'responder', respuesta: 'Tu pedido está en camino.', fuentes: ['PEDIDO:5102'], motivo: '' }, [POL2], ajeno),
    r => r.accion === 'derivar' && !r.fuentes.includes('PEDIDO:5102')],
  ['U14 teléfono ajeno: respuesta general con política igual deriva', verificar({ accion: 'responder', respuesta: 'El envío es gratis desde $100.000.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }, [POL2], ajeno),
    r => r.accion === 'derivar'],
  ['U15 teléfono ajeno: el agente ya derivó → queda derivado', verificar({ accion: 'derivar', respuesta: 'Te paso con una persona del equipo.', fuentes: [], motivo: 'teléfono distinto' }, [POL2], ajeno),
    r => r.accion === 'derivar'],
  ['U16 pedido con fecha no validada: no responde con esos datos', verificar({ accion: 'responder', respuesta: 'Tu pedido ya fue entregado.', fuentes: ['PEDIDO:5102'], motivo: '' }, [POL2], ilegible),
    r => r.accion === 'derivar' && r.motivo.includes('fecha_entrega')],
  ['U17 stock no verificable: no responde disponibilidad', verificar({ accion: 'responder', respuesta: 'Hay stock.', fuentes: ['STOCK'], motivo: '' }, [paso('consultar_stock', '[{"producto":"Batidora","stock":null,"disponibilidad":"no_verificable"}]')]),
    r => r.accion === 'derivar' && r.motivo.startsWith('Stock no verificable')],
  ['U18 la cita de la política no queda en el texto para el cliente (visto en la ráfaga del 01/12)', verificar({ accion: 'responder', respuesta: 'Sí, hacemos factura A y los datos se cargan al hacer la compra [POL-MEGAMAS-v2:§2].', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }),
    r => r.accion === 'responder' && r.respuesta === 'Sí, hacemos factura A y los datos se cargan al hacer la compra.' && r.fuentes.includes('POL-MEGAMAS-v2:§2')],
  // Agregados el 07/12/2026 por la segunda revisión (QA2-02): el control no puede depender de la fuente que eligió el modelo.
  ['U19 pedido con fecha no validada, pero el modelo cita solo una política: igual deriva', verificar({ accion: 'responder', respuesta: 'Tu pedido ya fue entregado.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }, [POL2], ilegible),
    r => r.accion === 'derivar' && r.motivo.includes('fecha_entrega')],
  ['U20 stock no verificable, pero el modelo cita solo una política: igual deriva', verificar({ accion: 'responder', respuesta: 'Hay stock.', fuentes: ['POL-MEGAMAS-v2:§2'], motivo: '' }, [POL2, paso('consultar_stock', '[{"producto":"Batidora","stock":null,"disponibilidad":"no_verificable"}]')]),
    r => r.accion === 'derivar' && r.motivo.startsWith('Stock no verificable')],
  ['U21 pedido con datos no validados y el modelo pide un dato: deriva (el dato que falta no lo tiene el cliente)', verificar({ accion: 'pedir_dato', respuesta: '¿Me confirmás la fecha en que lo recibiste?', fuentes: [], motivo: '' }, [POL2], ilegible),
    r => r.accion === 'derivar'],
  ['U22 pedido no encontrado (como A06): pedir que revise el número sigue permitido', verificar({ accion: 'pedir_dato', respuesta: 'No encuentro ese número de pedido, ¿lo revisás?', fuentes: [], motivo: '' }, [], { ...contexto, pedido_busqueda: 'no_encontrado', datos_pedido: '{}' }),
    r => r.accion === 'pedir_dato' && r.verificado],
  ['U23 pedido válido del propio cliente: responde con sus datos', verificar({ accion: 'responder', respuesta: 'Tu pedido está en camino.', fuentes: ['PEDIDO:5102'], motivo: '' }),
    r => r.accion === 'responder' && r.verificado],
];

let ok = 0;
for (const [nombre, r, esperado] of casos) {
  const paso_ = esperado(r); ok += paso_;
  console.log(`${paso_ ? 'OK   ' : 'FALLA'} ${nombre} → ${r.accion}${r.correcciones.length ? ' · ' + r.correcciones.join(' | ') : ''}`);
}
console.log(`\n${ok}/${casos.length} casos como se esperaba`);
process.exit(ok === casos.length ? 0 : 1);
