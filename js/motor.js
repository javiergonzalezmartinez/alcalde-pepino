/* Reglas del juego. No toca la pantalla: se ejecuta en Node para las pruebas. */
const Motor = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { MODOS, MEDIDAS, PRIORIDADES, TASAS, SUCESOS, CIERRES } = D;

  const AÑO = 2027;
  const DECA_MUR = 2;      // puntos de muralla que se pierden cada trimestre
  const CRECE_SOC = 3;     // puntos de socavón que aparecen cada trimestre
  const DECA_SERV = 3;     // los servicios se gastan solos
  const DECA_FIES = 6;     // el pueblo se aburre
  const INTERES = 0.015;   // lo que cuesta deber dinero cada trimestre
  const MARGEN = 40000;    // colchón mínimo antes de pedir más crédito

  // ---------- utilidades ----------
  const azar = S => {
    S.sem = (S.sem + 0x6D2B79F5) | 0;
    let t = Math.imul(S.sem ^ S.sem >>> 15, 1 | S.sem);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const red = n => Math.round(n);
  const miles = n => String(Math.abs(red(n))).replace(/\B(?=(\d{3})+$)/g, '.');
  const euros = n => (red(n) < 0 ? '−' : '') + miles(n) + ' €';
  const milesCorto = n => {
    const a = Math.abs(n);
    if (a >= 1000000) return (n / 1000000).toFixed(a >= 10000000 ? 0 : 1).replace('.', ',') + ' M€';
    if (a >= 1000) return red(n / 1000) + ' mil €';
    return red(n) + ' €';
  };
  const medida = id => MEDIDAS.find(m => m.id === id);
  const suceso = id => SUCESOS.find(s => s.id === id);
  const trimestre = t => 'T' + (t % 4 + 1) + ' ' + (AÑO + Math.floor(t / 4));
  const esUnica = m => !!(m.unica || m.mant || m.caja);

  // ---------- partida nueva ----------
  function nueva(modo = 'primera', semilla = Math.floor(Math.random() * 2 ** 31)) {
    const m = MODOS[modo];
    if (!m) throw new Error('Modo desconocido: ' + modo);
    const S = {
      modo, t: 0, sem: semilla | 0, vueltas: 0,
      caja: m.caja, pop: m.pop, serv: m.serv, mur: m.mur, soc: m.soc, fies: m.fies, hab: m.hab,
      habIni: m.hab, cajaIni: m.caja, popIni: m.pop, servIni: m.serv, murIni: m.mur, socIni: m.soc, fiesIni: m.fies,
      tasa: 'congela', factorTasa: 1, prioridad: 'calles',
      hechas: {}, ofertas: [], mant: 0, usados: [], flags: {},
      pendiente: { tipo: 'pleno' }, log: [], hist: [], fin: false, motivo: '', informe: null, festejado: false
    };
    S.ofertas = nuevasOfertas(S);
    nota(S, 'Tomas posesión en el salón de plenos. Hay 34 sillas y 60 personas de pie.', '');
    return S;
  }

  function recupera(S) {
    if (!S || !MODOS[S.modo] || S.fin || !Array.isArray(S.ofertas)) return null;
    if (!Number.isFinite(S.caja) || !Number.isFinite(S.t)) return null;
    if (S.pendiente && S.pendiente.tipo === 'suceso' && !suceso(S.pendiente.id)) S.pendiente = null;
    if (S.pendiente && S.pendiente.tipo === 'pleno' && S.t % 4 !== 0) S.pendiente = null;
    return S;
  }

  function nota(S, txt, clase) {
    S.log.unshift({ t: S.t, txt, clase: clase || '' });
    if (S.log.length > 80) S.log.pop();
  }

  // ---------- ofertas ----------
  function nuevasOfertas(S) {
    const bolsa = [];
    const empuja = (id, veces) => { for (let i = 0; i < veces; i++) bolsa.push(id); };
    for (const m of MEDIDAS) {
      if (esUnica(m) && S.hechas[m.id]) continue;
      let peso = 10;
      if (m.cat === 'calles' && S.soc > 50) peso += 14;
      if (m.cat === 'servicios' && S.serv < 50) peso += 12;
      if (m.cat === 'muralla' && S.mur < 55) peso += 10;
      if (m.cat === 'fiestas' && S.fies < 45) peso += 8;
      if (m.cat === 'cuentas' && S.caja < 60000) peso += 6;
      if (m.cat === 'pueblo' && S.hab < 1690) peso += 6;
      if (m.id === 'cancelar-fiestas' && S.caja > 0) peso = 2;
      empuja(m.id, Math.max(1, Math.round(peso / 6)));
    }
    const fuera = [];
    while (fuera.length < 3 && bolsa.length) {
      const id = bolsa[Math.floor(azar(S) * bolsa.length)];
      if (fuera.indexOf(id) < 0) fuera.push(id);
    }
    return fuera;
  }

  // ---------- dinero ----------
  function recurrentes(S) {
    let ing = 0, gast = 0;
    for (const id in S.hechas) {
      const m = medida(id);
      if (!m) continue;
      const n = S.hechas[id];
      if (m.caja) ing += m.caja * n;
      if (m.mant) { if (m.mant > 0) gast += m.mant * n; else ing += -m.mant * n; }
    }
    return { ing: red(ing), gast: red(gast) };
  }

  function goteo(S) {
    let g = 0;
    for (const id in S.hechas) {
      const m = medida(id);
      if (m && m.goteo) g += m.goteo * S.hechas[id];
    }
    return g;
  }

  function ingresos(S) {
    const base = MODOS[S.modo].ingresos;
    const fijo = base * 0.60;
    const variable = base * 0.40 * S.factorTasa * (S.hab / 1700);
    const turismo = S.mur >= 75 ? 6000 : 0;
    return red(fijo + variable + turismo + recurrentes(S).ing);
  }

  function gastos(S) {
    const fijo = MODOS[S.modo].fijos * (1 + 0.006 * S.t) + recurrentes(S).gast;
    const intereses = S.caja < 0 ? red(-S.caja * INTERES) : 0;
    return red(fijo + intereses);
  }

  function cuentas(S) {
    const ing = ingresos(S), gas = gastos(S);
    return { ingresos: ing, gastos: gas, neto: ing - gas, intereses: S.caja < 0 ? red(-S.caja * INTERES) : 0, recurrentes: recurrentes(S) };
  }

  // ---------- coste y efecto con la prioridad del año ----------
  function costeDe(S, m) {
    const p = PRIORIDADES[S.prioridad];
    let c = m.coste || 0;
    if (p && p.des === m.cat && p.desc) c = red(c * (1 - p.desc));
    return c;
  }

  function efectoDe(S, m) {
    const e = Object.assign({}, m.efe);
    const p = PRIORIDADES[S.prioridad];
    if (p && p.des === m.cat && p.bonus) {
      const clave = m.cat === 'servicios' ? 'serv' : m.cat === 'fiestas' ? 'fies' : 'mur';
      if (e[clave] > 0) e[clave] = red(e[clave] * (1 + p.bonus));
    }
    return e;
  }

  function aplica(S, efe, mult = 1) {
    if (efe.caja) S.caja += red(efe.caja);
    if (efe.pop) S.pop = lim(S.pop + red(efe.pop * mult), 0, 100);
    if (efe.serv) S.serv = lim(S.serv + red(efe.serv * mult), 0, 100);
    if (efe.mur) S.mur = lim(S.mur + red(efe.mur * mult), 0, 100);
    if (efe.soc) S.soc = lim(S.soc + red(efe.soc * mult), 0, 100);
    if (efe.fies) S.fies = lim(S.fies + red(efe.fies * mult), 0, 100);
    if (efe.hab) S.hab = Math.max(600, S.hab + red(efe.hab));
  }

  function compra(S, id) {
    if (S.fin) return { ok: false, motivo: 'La legislatura ha terminado.' };
    if (S.pendiente) return { ok: false, motivo: 'Primero hay que resolver lo que tienes encima de la mesa.' };
    if (S.ofertas.indexOf(id) < 0) return { ok: false, motivo: 'Esa medida ya no está sobre la mesa.' };
    const m = medida(id);
    if (!m) return { ok: false, motivo: 'No existe.' };
    const coste = costeDe(S, m);
    const limite = MODOS[S.modo].deuda + MARGEN;
    if (S.caja - coste < limite) return { ok: false, motivo: 'No hay caja ni crédito para eso. La Diputación no firma más.' };
    S.caja -= coste;
    if (m.ahorro) S.caja += m.ahorro;
    aplica(S, efectoDe(S, m));
    if (m.cat === 'fiestas' && !m.ahorro) S.festejado = true;
    if (m.flag) S.flags[m.flag] = true;
    S.hechas[id] = (S.hechas[id] || 0) + 1;
    S.ofertas = S.ofertas.filter(x => x !== id);
    nota(S, (m.n || 'Medida') + '. ' + (coste > 0 ? 'Coste: ' + euros(coste) + '.' : m.ahorro ? 'Ahorro: ' + euros(m.ahorro) + '.' : 'Sin coste para el ayuntamiento.') + ' ' + m.txt, 'dinero');
    return { ok: true, medida: m, coste };
  }

  // ---------- pasar trimestre ----------
  function pasarTrimestre(S) {
    if (S.fin) return { ok: false, motivo: 'La legislatura ha terminado.' };
    if (S.pendiente) return { ok: false, motivo: 'Tienes una decisión pendiente.' };
    const c = cuentas(S);
    S.caja += c.neto;
    S.mur = lim(S.mur - DECA_MUR, 0, 100);
    S.soc = lim(S.soc + CRECE_SOC + goteo(S), 0, 100);
    S.serv = lim(S.serv - DECA_SERV, 0, 100);
    if (!S.festejado) S.fies = lim(S.fies - DECA_FIES, 0, 100);
    S.festejado = false;

    // La popularidad tiende al termómetro del pueblo: cómo están de verdad los servicios,
    // los socavones, la muralla y las fiestas. Los sustos y las fiestas se van diluyendo.
    const termo = S.serv * 0.35 + (100 - S.soc) * 0.30 + S.mur * 0.15 + S.fies * 0.20;
    S.pop = lim(S.pop + (termo - S.pop) * 0.3 + (S.caja < 0 ? -1 : 0), 0, 100);

    S.hist.push({ t: S.t, caja: S.caja, pop: S.pop, serv: S.serv, mur: S.mur, soc: S.soc, fies: S.fies });
    nota(S, trimestre(S.t) + ' cerrado: ' + (c.neto >= 0 ? '+' : '') + euros(c.neto) + ' (ingresos ' + euros(c.ingresos) + ', gastos ' + euros(c.gastos) + ').', c.neto >= 0 ? 'bien' : 'mal');

    if (S.caja < MODOS[S.modo].deuda) {
      S.fin = true; S.motivo = 'quiebra';
      S.informe = informe(S);
      nota(S, 'La Diputación interviene las cuentas. Se acaba la legislatura antes de tiempo.', 'mal');
      return { ok: true, fin: true, motivo: 'quiebra' };
    }

    // cambio de año: la población se mueve
    if ((S.t + 1) % 4 === 0) {
      const d = red((S.serv - 50) / 6 + (S.fies - 50) / 12 - S.soc / 40 + (S.mur - 60) / 40);
      const antes = S.hab;
      S.hab = Math.max(600, S.hab + lim(d, -14, 14));
      if (S.hab !== antes) nota(S, 'Padrón: ' + (S.hab > antes ? '+' : '') + (S.hab - antes) + ' habitantes (' + S.hab + ').', S.hab > antes ? 'bien' : 'mal');
    }

    S.t += 1;
    if (S.t >= MODOS[S.modo].trimestres) {
      S.fin = true; S.motivo = 'final';
      S.informe = informe(S);
      nota(S, 'Se acaba la legislatura. Toca hacer balance.', '');
      return { ok: true, fin: true, motivo: 'final' };
    }

    S.ofertas = nuevasOfertas(S);
    if (S.t % 4 === 0) {
      S.pendiente = { tipo: 'pleno' };
      nota(S, 'Empieza ' + (AÑO + Math.floor(S.t / 4)) + '. Toca aprobar el presupuesto del año.', '');
    } else {
      const ev = eligeSuceso(S);
      if (ev) { S.pendiente = { tipo: 'suceso', id: ev.id }; S.usados.push(ev.id); }
    }
    return { ok: true, fin: false };
  }

  // ---------- sucesos ----------
  function eligeSuceso(S) {
    const lista = SUCESOS.filter(s => S.usados.indexOf(s.id) < 0
      && (!s.cond || s.cond(S))
      && (!s.cuando || (S.t >= s.cuando[0] && S.t <= s.cuando[1])));
    if (!lista.length) return null;
    const forzado = S.soc > 70 || S.mur < 18 || S.pop < 22;
    if (!forzado && azar(S) > 0.62) return null;
    const bolsa = [];
    for (const s of lista) for (let i = 0; i < (s.peso || 6); i++) bolsa.push(s);
    return bolsa[Math.floor(azar(S) * bolsa.length)];
  }

  function resolver(S, i) {
    if (!S.pendiente || S.pendiente.tipo !== 'suceso') return { ok: false, motivo: 'No hay ningún suceso pendiente.' };
    const ev = suceso(S.pendiente.id);
    if (!ev) { S.pendiente = null; return { ok: false, motivo: 'Ese suceso ya no existe.' }; }
    const op = ev.ops[i];
    if (!op) return { ok: false, motivo: 'Esa salida no existe.' };
    aplica(S, op.efe);
    if (op.flag) S.flags[op.flag] = true;
    S.pendiente = null;
    nota(S, ev.tit + ': ' + op.t + '. ' + op.r, 'suceso');
    return { ok: true, opcion: op, suceso: ev };
  }

  function pleno(S, tasa, prioridad) {
    if (!S.pendiente || S.pendiente.tipo !== 'pleno') return { ok: false, motivo: 'No toca pleno.' };
    if (!TASAS[tasa]) return { ok: false, motivo: 'Esa tasa no existe.' };
    if (!PRIORIDADES[prioridad]) return { ok: false, motivo: 'Esa prioridad no existe.' };
    S.tasa = tasa; S.factorTasa = TASAS[tasa].factor; S.prioridad = prioridad;
    S.pop = lim(S.pop + TASAS[tasa].pop, 0, 100);
    S.pendiente = null;
    nota(S, 'Presupuesto de ' + (AÑO + Math.floor(S.t / 4)) + ': ' + TASAS[tasa].n.toLowerCase() + ' el recibo de la basura y prioridad en ' + PRIORIDADES[prioridad].n.toLowerCase() + '.', '');
    return { ok: true };
  }

  // ---------- final ----------
  function logrosDe(S) {
    const l = [];
    if (S.hechas.pediatra) l.push('pediatra');
    if (S.hechas.medico) l.push('medico');
    if (S.hechas.bus) l.push('bus');
    if (S.hechas.guarderia) l.push('guarderia');
    if (S.hechas.colegio) l.push('colegio');
    if (S.hechas.residencia) l.push('residencia');
    if (S.mur >= 60) l.push('muralla');
    if (S.fies >= 60) l.push('fiestas');
    if (S.caja > 0) l.push('caja');
    return l;
  }

  function informe(S) {
    const soc = S.soc <= 25 ? 'bien' : S.soc <= 45 ? 'medio' : 'mal';
    const logros = logrosDe(S);
    const gancho = logros[0] || null;
    let cierre = CIERRES.socavones[soc];
    if (gancho) cierre += (soc === 'mal' ? ', pero ' : ', y ') + CIERRES.logros[gancho];
    else cierre += ' ' + CIERRES.nada;
    cierre += '.';

    const nota = red(S.pop * 0.45 + S.serv * 0.15 + (100 - S.soc) * 0.2 + S.mur * 0.1 + S.fies * 0.1 - (S.caja < 0 ? 6 : 0));
    const estrellas = nota >= 68 ? 3 : nota >= 52 ? 2 : nota >= 38 ? 1 : 0;
    const reelegido = S.pop >= 50 && S.motivo !== 'quiebra';

    // El titular no puede decir nada que el pueblo no esté viendo
    const murBien = S.mur >= 55;
    let titular;
    if (S.motivo === 'quiebra') titular = 'Intervenido: Pepino cierra la legislatura con las cuentas en rojo';
    else if (reelegido && soc === 'bien' && murBien) titular = 'Pepino reelige a su alcalde con la muralla en pie y Pío XII arreglado';
    else if (reelegido && soc === 'bien') titular = 'Reelegido con Pío XII arreglado y la muralla aún a medias';
    else if (reelegido && soc === 'mal' && murBien) titular = 'Reelegido por los pelos: la muralla aguanta, Pío XII no';
    else if (reelegido && soc === 'mal') titular = 'Reelegido por los pelos: el pueblo perdona, Pío XII no';
    else if (reelegido) titular = 'Pepino vuelve a confiar en su alcalde: cuatro años más';
    else if (soc === 'bien' && murBien) titular = 'Se va con la muralla en pie y los socavones tapados, pero sin los votos';
    else if (soc === 'bien') titular = 'Se va con los socavones tapados y la muralla a trozos, y sin los votos';
    else titular = 'El alcalde no repite: cuatro años y los socavones de Pío XII siguen abiertos';

    const cambios = [
      { k: 'mur', n: 'Muralla', v: S.mur, ini: S.murIni },
      { k: 'soc', n: 'Socavones de Pío XII', v: S.soc, ini: S.socIni, malo: true },
      { k: 'serv', n: 'Servicios', v: S.serv, ini: S.servIni },
      { k: 'fies', n: 'Fiestas y vida', v: S.fies, ini: S.fiesIni },
      { k: 'pop', n: 'Popularidad', v: S.pop, ini: S.popIni },
      { k: 'hab', n: 'Habitantes', v: S.hab, ini: S.habIni }
    ];

    return {
      modo: S.modo, t: S.t, años: (MODOS[S.modo].trimestres / 4), pop: S.pop, caja: S.caja,
      mur: S.mur, soc: S.soc, serv: S.serv, fies: S.fies, hab: S.hab, habIni: S.habIni,
      reelegido, estrellas, nota, titular, cierre, logros, cambios,
      quiebra: S.motivo === 'quiebra',
      hechas: Object.keys(S.hechas).length
    };
  }

  // ---------- partida de demostración (capturas y pruebas) ----------
  function demo(modo = 'primera', hasta = 9) {
    const S = nueva(modo, 20261231);
    const ganas = id => {
      const m = medida(id);
      if (!m) return 0;
      if (m.id === 'solar' || m.id === 'centro-datos' || m.id === 'socavon-parche' || m.id === 'cancelar-fiestas') return 0;
      if (m.cat === 'calles') return S.soc > 40 ? 100 : 5;
      if (m.cat === 'servicios') return S.serv < 66 ? 88 : 15;
      if (m.cat === 'muralla') return S.mur < 58 ? 80 : 10;
      if (m.cat === 'fiestas') return S.fies < 55 ? 85 : 5;
      if (m.cat === 'cuentas') return S.caja < 80000 ? 30 : 5;
      return 20;
    };
    while (!S.fin && S.t < hasta) {
      if (S.pendiente && S.pendiente.tipo === 'pleno') {
        pleno(S, S.caja < 0 ? 'sube' : 'congela', S.soc > 40 ? 'calles' : S.serv < 66 ? 'servicios' : S.mur < 58 ? 'patrimonio' : 'fiestas');
      }
      if (S.pendiente && S.pendiente.tipo === 'suceso') resolver(S, 0);
      let caja = S.caja;
      for (const id of S.ofertas.slice().sort((a, b) => ganas(b) - ganas(a))) {
        const c = costeDe(S, medida(id));
        if (ganas(id) >= 20 && caja - c >= 45000) { compra(S, id); caja -= c; }
      }
      pasarTrimestre(S);
    }
    if (S.pendiente && S.pendiente.tipo === 'suceso') resolver(S, 0);
    return S;
  }

  return {
    nueva, recupera, pasarTrimestre, compra, costeDe, efectoDe, resolver, pleno, informe, demo,
    demoFin: (modo) => demo(modo || 'primera', 99),
    ingresos, gastos, cuentas, recurrentes, goteo, nuevasOfertas, eligeSuceso, logrosDe,
    euros, miles, milesCorto, trimestre, medida, suceso, esUnica, lim, AÑO,
    MODOS, MEDIDAS, PRIORIDADES, TASAS, SUCESOS, CIERRES
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
