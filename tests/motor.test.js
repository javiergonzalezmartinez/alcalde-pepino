/* Pruebas del motor. Se ejecutan con: node --test tests/motor.test.js */
const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/motor.js');
const D = require('../js/datos.js');

const limpia = (modo) => {
  const S = M.nueva(modo || 'primera', 12345);
  M.pleno(S, 'congela', 'calles');
  return S;
};
const saltar = (S, n) => {
  for (let i = 0; i < n && !S.fin; i++) {
    if (S.pendiente && S.pendiente.tipo === 'pleno') M.pleno(S, 'congela', 'calles');
    else if (S.pendiente) M.resolver(S, 0);
    M.pasarTrimestre(S);
  }
};

test('la partida empieza con tres medidas, un pleno pendiente y las cuentas del modo', () => {
  const S = M.nueva('primera', 1);
  assert.equal(S.ofertas.length, 3);
  assert.equal(S.pendiente.tipo, 'pleno');
  assert.equal(S.t, 0);
  assert.equal(S.caja, 150000);
  assert.equal(S.hab, 1698);
  assert.equal(S.pop, 52);
  assert.equal(M.MODOS.primera.trimestres, 16);
});

test('los tres modos tienen su punto de partida y su duración', () => {
  for (const id in M.MODOS) {
    const S = M.nueva(id, 7);
    const m = M.MODOS[id];
    assert.equal(S.caja, m.caja, id);
    assert.equal(S.soc, m.soc, id);
    assert.ok(m.trimestres % 4 === 0, id);
    assert.ok(m.deuda < 0, id);
  }
  assert.ok(M.MODOS.reeleccion.soc > M.MODOS.primera.soc, 'el segundo mandato empieza peor');
  assert.ok(M.MODOS.corto.trimestres < M.MODOS.primera.trimestres);
});

test('el neto del trimestre es ingresos menos gastos y cuadra con la caja', () => {
  const S = limpia();
  const c = M.cuentas(S);
  assert.equal(c.neto, c.ingresos - c.gastos);
  const antes = S.caja;
  M.pasarTrimestre(S);
  assert.equal(S.caja, antes + c.neto);
});

test('no se puede pasar trimestre con una decisión pendiente', () => {
  const S = M.nueva('primera', 2);
  const r = M.pasarTrimestre(S);
  assert.equal(r.ok, false);
  assert.equal(S.t, 0);
  M.pleno(S, 'congela', 'calles');
  assert.ok(M.pasarTrimestre(S).ok);
});

test('el pleno fija la tasa y la prioridad, y subirla cuesta popularidad', () => {
  const S = M.nueva('primera', 3);
  const pop = S.pop;
  assert.ok(M.pleno(S, 'sube', 'servicios').ok);
  assert.equal(S.tasa, 'sube');
  assert.equal(S.prioridad, 'servicios');
  assert.ok(S.factorTasa > 1);
  assert.ok(S.pop < pop);
  assert.equal(M.pleno(S, 'sube', 'servicios').ok, false, 'no hay dos plenos seguidos');
  assert.equal(M.pleno(S, 'inventada', 'calles').ok, false);
});

test('congelar el recibo deja la recaudación igual y bajarlo la reduce', () => {
  const a = limpia(); M.pleno(a, 'congela', 'calles');
  const b = M.nueva('primera', 3); M.pleno(b, 'baja', 'calles');
  const c = M.nueva('primera', 3); M.pleno(c, 'sube', 'calles');
  const i = S => M.cuentas(S).ingresos;
  assert.ok(i(a) > i(b), 'bajar el recibo recauda menos');
  assert.ok(i(c) > i(a), 'subirlo recauda más');
});

test('comprar una medida cobra, aplica el efecto y la quita de la mesa', () => {
  const S = limpia();
  S.ofertas = ['pediatra'];
  const caja = S.caja, serv = S.serv;
  const r = M.compra(S, 'pediatra');
  assert.ok(r.ok);
  assert.equal(r.coste, 60000);
  assert.equal(S.caja, caja - 60000);
  assert.equal(S.serv, serv + 16);
  assert.equal(S.ofertas.length, 0);
  assert.equal(S.hechas.pediatra, 1);
  assert.ok(S.log[0].txt.indexOf('Pediatra') >= 0);
});

test('se puede pedir crédito, pero no pasar del tope de la Diputación', () => {
  const S = limpia();
  S.ofertas = ['medico'];
  S.caja = 10000;
  assert.ok(M.compra(S, 'medico').ok, 'con 10.000 € y un préstamo se puede pagar el médico');
  assert.ok(S.caja < 0);
  S.caja = M.MODOS[S.modo].deuda + 1000;
  S.ofertas = ['medico'];
  const r = M.compra(S, 'medico');
  assert.equal(r.ok, false);
  assert.ok(S.caja >= M.MODOS[S.modo].deuda + 1000, 'no se mueve ni un euro');
});

test('la prioridad del año abarata las obras y engorda los efectos', () => {
  const a = M.nueva('primera', 4); M.pleno(a, 'congela', 'calles');
  const b = M.nueva('primera', 4); M.pleno(b, 'congela', 'servicios');
  const hormigon = M.medida('socavon-hormigon');
  const pediatra = M.medida('pediatra');
  assert.equal(M.costeDe(a, hormigon), Math.round(95000 * 0.75));
  assert.equal(M.costeDe(b, hormigon), 95000);
  assert.equal(M.efectoDe(b, pediatra).serv, 24);
  assert.equal(M.efectoDe(a, pediatra).serv, 16);
});

test('las medidas únicas no vuelven a salir en el despacho', () => {
  const S = limpia();
  S.hechas.led = 1;
  for (let i = 0; i < 40; i++) {
    const o = M.nuevasOfertas(S);
    assert.ok(o.indexOf('led') < 0, 'el LED ya está puesto');
    assert.equal(o.length, 3);
    assert.equal(new Set(o).size, 3);
  }
});

test('el pueblo se gasta solo: muralla y servicios bajan, los socavones crecen', () => {
  const S = limpia();
  const mur = S.mur, serv = S.serv, soc = S.soc;
  M.pasarTrimestre(S);
  assert.equal(S.mur, mur - 2);
  assert.equal(S.serv, serv - 3);
  assert.equal(S.soc, soc + 3);
});

test('las fiestas de este trimestre evitan que se apague la fiesta', () => {
  const S = limpia();
  S.ofertas = ['fiestas'];
  const antes = S.fies;
  M.compra(S, 'fiestas');
  const tras = S.fies;
  assert.equal(tras, antes + 30);
  M.pasarTrimestre(S);
  assert.equal(S.fies, tras, 'el año que hay fiestas, no decae');
  if (S.pendiente) M.resolver(S, 0);
  M.pasarTrimestre(S);
  assert.equal(S.fies, tras - 6, 'al siguiente vuelve a bajar');
});

test('un suceso se resuelve una vez, aplica su efecto y queda en el diario', () => {
  const S = limpia();
  S.pendiente = { tipo: 'suceso', id: 'jabali' };
  const pop = S.pop;
  const r = M.resolver(S, 0);
  assert.ok(r.ok);
  assert.equal(S.pendiente, null);
  assert.equal(S.pop, pop + 2);
  assert.equal(S.caja, 150000 - 6000);
  assert.ok(S.log[0].txt.indexOf('jabali') >= 0 || S.log[0].txt.indexOf('jabalí') >= 0);
  assert.equal(M.resolver(S, 0).ok, false, 'no se resuelve dos veces');
});

test('los sucesos solo salen cuando toca', () => {
  const cae = D.SUCESOS.find(s => s.id === 'muralla-cae');
  const socavon = D.SUCESOS.find(s => s.id === 'socavon-vecino');
  assert.equal(cae.cond({ mur: 80 }), false);
  assert.equal(cae.cond({ mur: 30 }), true);
  assert.equal(socavon.cond({ soc: 20 }), false);
  assert.equal(socavon.cond({ soc: 70 }), true);
});

test('un suceso no se repite en la misma legislatura', () => {
  const S = limpia();
  S.usados = D.SUCESOS.filter(s => s.id !== 'jabali').map(s => s.id);
  for (let i = 0; i < 30; i++) {
    const ev = M.eligeSuceso(S);
    assert.ok(ev === null || ev.id === 'jabali');
  }
});

test('cada medida y cada suceso están bien formados', () => {
  const ids = new Set();
  for (const m of D.MEDIDAS) {
    assert.ok(m.id && !ids.has(m.id), 'id repetido: ' + m.id);
    ids.add(m.id);
    assert.ok(m.n && m.txt && m.quien, m.id);
    assert.ok(D.CATS[m.cat], 'categoría rara en ' + m.id);
    assert.ok(Number.isFinite(m.coste), m.id);
    assert.ok(m.efe && Object.keys(m.efe).length, 'sin efectos: ' + m.id);
  }
  for (const s of D.SUCESOS) {
    assert.ok(s.id && s.tit && s.txt && s.arte, s.id);
    assert.ok(s.ops.length >= 2 && s.ops.length <= 3, s.id);
    for (const o of s.ops) assert.ok(o.t && o.r && o.efe, s.id);
  }
  assert.ok(D.SUCESOS.length >= 20);
  assert.ok(D.MEDIDAS.length >= 24);
});

test('la legislatura termina y deja un informe con titular, cierre y estrellas', () => {
  const S = limpia();
  saltar(S, M.MODOS[S.modo].trimestres);
  assert.equal(S.fin, true);
  assert.equal(S.motivo, 'final');
  const i = S.informe;
  assert.ok(i.titular.length > 20);
  assert.ok(i.cierre.indexOf('Pío XII') >= 0);
  assert.ok(i.estrellas >= 0 && i.estrellas <= 3);
  assert.equal(i.cambios.length, 6);
  assert.ok(i.años >= 4);
});

test('el informe cuenta lo que arreglaste y lo que dejaste', () => {
  const S = limpia();
  S.ofertas = ['pediatra'];
  M.compra(S, 'pediatra');
  saltar(S, M.MODOS[S.modo].trimestres);
  const i = S.informe;
  assert.ok(i.logros.indexOf('pediatra') >= 0);
  assert.ok(i.cierre.indexOf('pediatra') >= 0, 'el cierre nombra el pediatra: ' + i.cierre);
});

test('sin hacer nada, el cierre es el de los socavones que siguen ahí', () => {
  const S = limpia();
  saltar(S, M.MODOS[S.modo].trimestres);
  const i = S.informe;
  assert.ok(i.soc > 60, 'los socavones crecen solos: ' + i.soc);
  assert.ok(i.cierre.indexOf('siguen ahí') >= 0);
  assert.equal(i.reelegido, false);
});

test('reelegir depende de la popularidad, no de la caja', () => {
  const S = limpia();
  S.pop = 70; S.serv = 80; S.soc = 10; S.mur = 80; S.fies = 70;
  const i = M.informe(S);
  assert.equal(i.reelegido, true);
  assert.ok(i.estrellas >= 2);
  S.pop = 20;
  assert.equal(M.informe(S).reelegido, false);
});

test('si la caja se hunde, la Diputación interviene', () => {
  const S = limpia();
  S.caja = M.MODOS[S.modo].deuda - 50000;
  M.pasarTrimestre(S);
  assert.equal(S.fin, true);
  assert.equal(S.motivo, 'quiebra');
  assert.equal(S.informe.quiebra, true);
  assert.ok(S.informe.titular.indexOf('Intervenido') === 0);
});

test('el padrón se mueve al cerrar el año: buenos servicios, más vecinos', () => {
  const S = limpia();
  S.t = 3; S.serv = 90; S.fies = 85; S.soc = 5; S.mur = 90; S.caja = 500000;
  const hab = S.hab;
  M.pasarTrimestre(S);
  assert.ok(S.hab > hab, 'con el pueblo bien cuidado llega gente: ' + hab + ' → ' + S.hab);
});

test('los medidores nunca se salen de 0 a 100', () => {
  const S = limpia();
  for (const id of ['fiestas-orquesta', 'fiestas-orquesta', 'socavon-hormigon', 'muralla-restaura', 'medico', 'feria-ajo']) {
    S.ofertas = [id]; S.caja = 900000;
    M.compra(S, id);
  }
  for (const k of ['pop', 'serv', 'mur', 'soc', 'fies']) {
    assert.ok(S[k] >= 0 && S[k] <= 100, k + ' = ' + S[k]);
  }
});

test('la misma semilla y las mismas decisiones dan la misma partida', () => {
  const jugar = () => {
    const S = M.nueva('primera', 999);
    M.pleno(S, 'congela', 'calles');
    S.ofertas = ['pediatra']; M.compra(S, 'pediatra');
    M.pasarTrimestre(S);
    if (S.pendiente) M.resolver(S, 0);
    M.pasarTrimestre(S);
    return JSON.stringify([S.caja, S.pop, S.serv, S.mur, S.soc, S.fies, S.t, S.ofertas]);
  };
  assert.equal(jugar(), jugar());
});

test('una partida guardada se recupera y una rota se descarta', () => {
  const S = limpia();
  const copia = JSON.parse(JSON.stringify(S));
  assert.ok(M.recupera(copia));
  assert.equal(M.recupera(null), null);
  assert.equal(M.recupera({ modo: 'inexistente' }), null);
  const rota = JSON.parse(JSON.stringify(S)); rota.caja = 'mucho';
  assert.equal(M.recupera(rota), null);
  const acabada = JSON.parse(JSON.stringify(S)); acabada.fin = true;
  assert.equal(M.recupera(acabada), null);
  const conSucesoRaro = JSON.parse(JSON.stringify(S));
  conSucesoRaro.pendiente = { tipo: 'suceso', id: 'no-existe' };
  assert.equal(M.recupera(conSucesoRaro).pendiente, null);
});

test('un alcalde automático termina los tres modos sin romper nada', () => {
  for (const modo in M.MODOS) {
    const S = M.nueva(modo, 4242);
    let vueltas = 0;
    while (!S.fin && vueltas++ < 200) {
      if (S.pendiente && S.pendiente.tipo === 'pleno') M.pleno(S, 'congela', 'servicios');
      if (S.pendiente && S.pendiente.tipo === 'suceso') M.resolver(S, 0);
      if (S.ofertas.length) M.compra(S, S.ofertas[0]);
      M.pasarTrimestre(S);
      for (const k of ['caja', 'pop', 'serv', 'mur', 'soc', 'fies', 'hab']) {
        assert.ok(Number.isFinite(S[k]), modo + ': ' + k);
      }
    }
    assert.equal(S.fin, true, modo);
    assert.ok(S.informe && S.informe.titular, modo);
  }
});

test('la partida de demostración está en curso y se puede seguir jugando', () => {
  const S = M.demo('primera');
  assert.equal(S.fin, false);
  assert.ok(S.t >= 8);
  assert.ok(Object.keys(S.hechas).length >= 5);
  assert.ok(S.log.length > 4);
  assert.ok(M.pasarTrimestre(S).ok || !!S.pendiente);
});

test('los importes se escriben como en el pueblo', () => {
  assert.equal(M.euros(150000), '150.000 €');
  assert.equal(M.euros(-2000), '−2.000 €');
  assert.equal(M.milesCorto(150000), '150 mil €');
  assert.equal(M.milesCorto(1250000), '1,3 M€');
  assert.equal(M.trimestre(0), 'T1 2027');
  assert.equal(M.trimestre(5), 'T2 2028');
});
