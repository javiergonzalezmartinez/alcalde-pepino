/* Pantallas, toques y guardado. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const M = Motor;
  const CLAVE = 'alcalde-pepino-v1';
  const RCLAVE = 'alcalde-pepino-records';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const URL = 'https://javiergonzalezmartinez.github.io/alcalde-pepino/';
  let S = null, esDemo = false, ocupado = false, plenoSel = null;

  const cv = $('#pueblo');
  Dibujo.monta(cv);

  // ---------- bucle de dibujo ----------
  let ultimo = 0;
  function bucle(t) {
    requestAnimationFrame(bucle);
    if (t - ultimo < 40) return;
    ultimo = t;
    if (S) Dibujo.pinta(S, quieto ? 0 : t);
  }
  requestAnimationFrame(bucle);

  const reajusta = () => { Dibujo.ajusta(); };
  window.addEventListener('resize', reajusta);
  window.addEventListener('orientationchange', () => setTimeout(reajusta, 250));
  window.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || !S) return;
    if (!$('#telon').hidden) return;
    cierraHoja();
  });

  // ---------- almacenamiento ----------
  const lee = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
  const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const guardaPartida = () => { if (S && !esDemo) guarda(CLAVE, S); };

  // ---------- utilidades de vista ----------
  const signo = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const clase = (v, alto) => { const x = alto ? 100 - v : v; return x >= 60 ? 'bien' : x >= 35 ? 'regular' : 'mal'; };
  const barra = (id, v) => {
    const el = $(id);
    if (!el) return;
    el.style.width = Math.max(0, Math.min(100, v)) + '%';
    el.className = clase(v, el.dataset.alto === '1');
  };
  const tostada = (txt) => {
    const el = $('#tostada');
    el.textContent = txt;
    el.classList.add('si');
    clearTimeout(tostada.t);
    tostada.t = setTimeout(() => el.classList.remove('si'), 2400);
  };

  function chips(efe, m) {
    const out = [];
    const add = (t, c) => out.push('<span class="chip ' + c + '">' + t + '</span>');
    if (efe.serv) add('Servicios ' + signo(efe.serv), efe.serv > 0 ? 'sube' : 'baja');
    if (efe.mur) add('Muralla ' + signo(efe.mur), efe.mur > 0 ? 'sube' : 'baja');
    if (efe.soc) add('Socavones ' + signo(efe.soc), efe.soc < 0 ? 'sube' : 'baja');
    if (efe.fies) add('Fiestas ' + signo(efe.fies), efe.fies > 0 ? 'sube' : 'baja');
    if (efe.pop) add('Popularidad ' + signo(efe.pop), efe.pop > 0 ? 'sube' : 'baja');
    if (efe.hab) add('Vecinos ' + signo(efe.hab), efe.hab > 0 ? 'sube' : 'baja');
    if (efe.caja) add((efe.caja > 0 ? 'Ingreso ' : 'Gasto ') + M.euros(Math.abs(efe.caja)), 'dinero');
    if (m) {
      if (m.caja) add('+' + M.euros(m.caja) + ' cada trimestre', 'dinero');
      if (m.mant) add((m.mant > 0 ? '−' : '+') + M.euros(Math.abs(m.mant)) + ' cada trimestre', m.mant > 0 ? 'baja' : 'sube');
      if (m.goteo) add(m.goteo < 0 ? 'Los socavones crecen más despacio' : 'Los socavones crecen más rápido', m.goteo < 0 ? 'sube' : 'baja');
      if (m.ahorro) add('Ahorro ' + M.euros(m.ahorro), 'dinero');
    }
    return '<div class="chips">' + out.join('') + '</div>';
  }

  // ---------- marcador ----------
  function refresca() {
    if (!S) return;
    const c = M.cuentas(S);
    $('#v-caja').textContent = M.milesCorto(S.caja);
    $('#v-caja').parentNode.classList.toggle('mal', S.caja < 0);
    $('#v-pop').textContent = Math.round(S.pop);
    $('#v-serv').textContent = Math.round(S.serv);
    $('#v-ano').textContent = M.AÑO + Math.floor(S.t / 4);
    $('#v-trim').textContent = 'T' + (S.t % 4 + 1) + ' de ' + M.MODOS[S.modo].trimestres / 4;
    $('#v-mur').textContent = Math.round(S.mur);
    $('#v-soc').textContent = Math.round(S.soc);
    $('#v-fies').textContent = Math.round(S.fies);
    barra('#b-caja', 50 + Math.max(-50, Math.min(50, S.caja / 12000)));
    $('#b-caja').className = S.caja < 0 ? 'mal' : 'bien';
    barra('#b-pop', S.pop);
    barra('#b-serv', S.serv);
    barra('#b-mur', S.mur);
    $('#b-mur').dataset.alto = '0';
    barra('#b-soc', S.soc); $('#b-soc').className = S.soc > 60 ? 'mal' : S.soc > 40 ? 'regular' : 'bien';
    barra('#b-fies', S.fies);
    $('#b-plazo').style.width = Math.round(((S.t % 4) / 4) * 100) + '%';
    const n = $('#n-medidas');
    n.hidden = !S.ofertas.length || !!S.pendiente;
    n.textContent = S.ofertas.length;
    const b = $('#paso'), sub = $('#v-prev');
    if (S.pendiente) {
      b.firstChild.nodeValue = S.pendiente.tipo === 'pleno' ? 'Pleno pendiente' : 'Suceso';
      sub.textContent = 'resuélvelo';
      $('#aviso').hidden = false;
      $('#aviso').textContent = S.pendiente.tipo === 'pleno'
        ? 'Toca pasar trimestre para aprobar el presupuesto del año.'
        : 'Hay algo pasando en el pueblo. Toca pasar trimestre para verlo.';
    } else {
      b.firstChild.nodeValue = 'Pasar trimestre';
      sub.textContent = (c.neto >= 0 ? '+' : '') + M.milesCorto(c.neto);
      $('#aviso').hidden = true;
    }
  }

  // ---------- portada ----------
  function pintaPortada() {
    const rec = lee(RCLAVE, {});
    const g = M.recupera(lee(CLAVE, null));
    let h = '';
    if (g) {
      h += '<button class="por-esc seguir" data-seguir><h3>Continuar<small>' + M.trimestre(g.t) + '</small></h3>' +
        '<p>' + M.MODOS[g.modo].n + ' · ' + M.milesCorto(g.caja) + ' en caja · popularidad ' + Math.round(g.pop) +
        ' · socavones ' + Math.round(g.soc) + '</p></button>';
    }
    for (const id in M.MODOS) {
      const m = M.MODOS[id];
      h += '<button class="por-esc" data-esc="' + id + '"><h3>' + m.n + '<small>' + m.nivel + '</small></h3>' +
        '<p>' + m.donde + '</p><div class="metas">' +
        '<span>' + (m.trimestres / 4) + ' años</span><span>' + M.milesCorto(m.caja) + ' en caja</span>' +
        '<span>Socavones ' + m.soc + '</span>' +
        (rec[id] ? '<span class="hecho">' + '★'.repeat(rec[id]) + '☆'.repeat(3 - rec[id]) + '</span>' : '') +
        '</div></button>';
    }
    h += '<details class="logros"><summary>Cómo se juega</summary><ul>' +
      '<li><b>1</b><span>Cada trimestre apruebas lo que se hace con el dinero: en el <b>Despacho</b> hay tres medidas y eliges.</span></li>' +
      '<li><b>2</b><span>En enero, <b>pleno</b>: decides el recibo de la basura y la prioridad del año.</span></li>' +
      '<li><b>3</b><span>La <b>popularidad</b> sigue a cómo está el pueblo de verdad: servicios, socavones, muralla y fiestas.</span></li>' +
      '<li><b>4</b><span>Al final hay <b>informe de legislatura</b>. Lo que no hayas arreglado sigue ahí, con tu nombre.</span></li>' +
      '</ul></details>';
    const lista = $('#por-lista');
    lista.innerHTML = h;
    lista.querySelectorAll('[data-esc]').forEach(b => b.addEventListener('click', () => {
      const nueva = () => empieza(M.nueva(b.dataset.esc));
      if (g) pregunta('Ya tienes una partida', 'Si empiezas otra, pierdes la de ' + M.trimestre(g.t) + ' (' + M.MODOS[g.modo].n + ').', 'Empezar de cero', nueva);
      else nueva();
    }));
    const s = lista.querySelector('[data-seguir]');
    if (s) s.addEventListener('click', () => empieza(g));
    $('#portada').hidden = false;
    $('#portada').scrollTop = 0;
    requestAnimationFrame(() => { try { Dibujo.vineta($('#vineta'), 0); } catch (e) {} });
  }

  function pregunta(tit, txt, si, hacer) {
    carta('<h2>' + tit + '</h2><p style="font-size:15px;color:#6f6a5e;margin-top:6px">' + txt + '</p>',
      '<button class="btn rojo" data-si>' + si + '</button><button class="btn claro" data-no style="margin-top:8px">Cancelar</button>',
      () => {
        $('#carta [data-si]').addEventListener('click', () => { cierraCarta(); hacer(); });
        $('#carta [data-no]').addEventListener('click', cierraCarta);
      });
  }

  const PIEZAS = ['#marcador', '#tira', '#barra'];
  function empieza(partida) {
    S = partida; ocupado = false;
    $('#portada').hidden = true;
    PIEZAS.forEach(x => { $(x).hidden = false; });
    requestAnimationFrame(() => { Dibujo.ajusta(); });
    refresca(); guardaPartida();
    if (S.pendiente && S.pendiente.tipo === 'pleno') muestraPleno();
    else if (S.pendiente) muestraSuceso();
    else if (S.fin && S.informe) muestraInforme();
  }

  function aPortada() {
    S = null;
    PIEZAS.concat('#telon', '#hoja', '#aviso').forEach(x => { $(x).hidden = true; });
    pintaPortada();
  }

  // ---------- hoja de panel ----------
  function hoja(tit, html, tras) {
    $('#h-tit').textContent = tit;
    $('#h-cu').innerHTML = html;
    $('#hoja').hidden = false;
    $('#h-cu').scrollTop = 0;
    if (tras) tras($('#h-cu'));
  }
  function cierraHoja() { $('#hoja').hidden = true; }

  function panelDespacho() {
    if (!S) return;
    let h = '';
    const c = M.cuentas(S);
    h += '<p class="nota-cuadro" style="margin:0 0 10px">Caja ' + M.euros(S.caja) + ' · este trimestre ' +
      (c.neto >= 0 ? 'entran ' : 'salen ') + M.euros(Math.abs(c.neto)) + ' solos.<br>Prioridad del año: <b>' +
      M.PRIORIDADES[S.prioridad].n + '</b>. ' + M.PRIORIDADES[S.prioridad].txt + '</p>';
    if (S.pendiente) {
      h += '<div class="cuadro"><b>Antes de gastar hay que resolver lo que tienes pendiente.</b></div>';
    }
    if (!S.ofertas.length) h += '<div class="cuadro">No queda nada sobre la mesa este trimestre. Pasa al siguiente y vendrá gente nueva a pedir cosas.</div>';
    for (const id of S.ofertas) {
      const m = M.medida(id);
      const coste = M.costeDe(S, m);
      const efe = M.efectoDe(S, m);
      const puede = !S.pendiente && S.caja - coste >= M.MODOS[S.modo].deuda + 40000;
      h += '<div class="medida"><div class="med-cab"><h3>' + m.n + '</h3><span class="coste">' +
        (coste ? M.euros(coste) : m.ahorro ? 'ahorra ' + M.euros(m.ahorro) : 'gratis') + '</span></div>' +
        '<p class="med-txt">' + m.txt + '</p>' +
        chips(efe, m) +
        '<p class="med-quien">' + m.quien + '</p>' +
        '<button class="btn' + (puede ? '' : ' claro') + '" data-m="' + id + '"' + (puede ? '' : ' disabled') + '>' +
        (puede ? 'Tirar del presupuesto' : 'No hay caja') + '</button></div>';
    }
    hoja('Despacho', h, cu => {
      cu.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        const r = M.compra(S, b.dataset.m);
        if (!r.ok) { tostada(r.motivo); return; }
        tostada(r.medida.n + ' · ' + (r.coste ? '−' + M.euros(r.coste) : 'hecho'));
        refresca(); guardaPartida(); panelDespacho();
      }));
    });
  }

  function panelCuentas() {
    if (!S) return;
    const c = M.cuentas(S);
    const m = M.MODOS[S.modo];
    const rec = M.recurrentes(S);
    const fijos = Math.round(m.fijos * (1 + 0.006 * S.t));
    let h = '<div class="cuadro"><h3>Este trimestre</h3>' +
      '<div class="linea"><span>Ingresos (Junta, Diputación, IBI y tasas)</span><b class="bien">+' + M.euros(c.ingresos) + '</b></div>' +
      '<div class="linea"><span>Gastos corrientes</span><b class="mal">−' + M.euros(fijos) + '</b></div>';
    if (rec.gast) h += '<div class="linea"><span>Compromisos que has firmado</span><b class="mal">−' + M.euros(rec.gast) + '</b></div>';
    if (rec.ing) h += '<div class="linea"><span>Ingresos de lo que montaste</span><b class="bien">+' + M.euros(rec.ing) + '</b></div>';
    if (c.intereses) h += '<div class="linea"><span>Intereses de la deuda</span><b class="mal">−' + M.euros(c.intereses) + '</b></div>';
    h += '<div class="linea total"><span>' + (c.neto >= 0 ? 'Te queda' : 'Te falta') + '</span><b class="' +
      (c.neto >= 0 ? 'bien' : 'mal') + '">' + (c.neto >= 0 ? '+' : '−') + M.euros(Math.abs(c.neto)) + '</b></div>' +
      '<p class="nota-cuadro">Los gastos corrientes suben un poco cada año. La caja aguanta hasta ' +
      M.euros(m.deuda) + ': más allá, la Diputación interviene el ayuntamiento.</p></div>';

    h += '<div class="cuadro"><h3>Recibo de la basura</h3>' +
      '<div class="linea"><span>Lo que decidiste en el último pleno</span><b>' + M.TASAS[S.tasa].n + '</b></div>' +
      '<div class="linea"><span>Lo que entra por impuestos y tasas</span><b>' + Math.round(S.factorTasa * 100) + ' %</b></div>' +
      '<p class="nota-cuadro">' + M.TASAS[S.tasa].txt + '</p></div>';

    h += '<div class="cuadro"><h3>Prioridad del año</h3><b style="font-size:16px">' + M.PRIORIDADES[S.prioridad].n + '</b>' +
      '<p class="nota-cuadro">' + M.PRIORIDADES[S.prioridad].txt + '</p></div>';

    h += '<div class="cuadro"><h3>El pueblo</h3>' +
      '<div class="linea"><span>Habitantes</span><b>' + S.hab + '</b></div>' +
      '<div class="linea"><span>Popularidad</span><b>' + Math.round(S.pop) + ' / 100</b></div>' +
      '<div class="linea"><span>Servicios</span><b>' + Math.round(S.serv) + ' / 100</b></div>' +
      '<div class="linea"><span>Muralla</span><b>' + Math.round(S.mur) + ' / 100</b></div>' +
      '<div class="linea"><span>Socavones de Pío XII (menos es mejor)</span><b>' + Math.round(S.soc) + ' / 100</b></div>' +
      '<div class="linea"><span>Fiestas y vida</span><b>' + Math.round(S.fies) + ' / 100</b></div></div>';
    hoja('Cuentas', h);
  }

  function panelDiario() {
    if (!S) return;
    let h = '<ul class="diario">';
    for (const l of S.log) {
      h += '<li class="' + (l.clase || '') + '"><time>' + M.trimestre(l.t).replace(' ', '<br>') + '</time><span>' + l.txt + '</span></li>';
    }
    h += '</ul>';
    hoja('Diario', h || '<p>Aquí se apuntará todo lo que pase.</p>');
  }

  // ---------- carta genérica ----------
  function carta(cab, cuerpo, tras) {
    $('#carta').innerHTML = '<div class="carta-cab">' + cab + '</div>' + cuerpo;
    $('#telon').hidden = false;
    if (tras) tras();
  }
  function cierraCarta() { $('#telon').hidden = true; }

  // ---------- pleno ----------
  function muestraPleno() {
    if (!S || !S.pendiente || S.pendiente.tipo !== 'pleno') return;
    plenoSel = { tasa: S.tasa, prioridad: S.prioridad };
    pintaPleno();
  }

  function pintaPleno() {
    const año = M.AÑO + Math.floor(S.t / 4);
    let h = '<p class="carta-txt">Es enero de ' + año + '. Toca aprobar el presupuesto en el salón de plenos: el recibo de la basura y en qué se va el año. La oposición ya está sentada y el secretario tiene el bolígrafo preparado.</p>';
    h += '<div class="ops"><h3 style="font-size:16px;margin:2px 0 8px">El recibo de la basura</h3>';
    for (const k in M.TASAS) {
      const t = M.TASAS[k];
      h += '<button class="pleno-op' + (plenoSel.tasa === k ? ' sel' : '') + '" data-tasa="' + k + '"><b>' + t.n + '</b>' +
        '<span>' + t.txt + ' · Popularidad ' + signo(t.pop) + ' · Recaudación ' + Math.round(t.factor * 100) + ' %</span></button>';
    }
    h += '<h3 style="font-size:16px;margin:12px 0 8px">La prioridad del año</h3>';
    for (const k in M.PRIORIDADES) {
      const p = M.PRIORIDADES[k];
      h += '<button class="pleno-op' + (plenoSel.prioridad === k ? ' sel' : '') + '" data-pri="' + k + '"><b>' + p.n + '</b><span>' + p.txt + '</span></button>';
    }
    h += '</div><div class="ops"><button class="btn rojo" data-ok>Aprobar el presupuesto</button></div>';
    carta('<p>Pleno de presupuesto</p><h2 id="c-tit">' + año + ': ¿qué se hace este año?</h2>', h, () => {
      $('#carta').querySelectorAll('[data-tasa]').forEach(b => b.addEventListener('click', () => { plenoSel.tasa = b.dataset.tasa; pintaPleno(); }));
      $('#carta').querySelectorAll('[data-pri]').forEach(b => b.addEventListener('click', () => { plenoSel.prioridad = b.dataset.pri; pintaPleno(); }));
      $('#carta [data-ok]').addEventListener('click', () => {
        M.pleno(S, plenoSel.tasa, plenoSel.prioridad);
        cierraCarta(); refresca(); guardaPartida();
        tostada('Presupuesto aprobado. A la calle.');
      });
    });
  }

  // ---------- suceso ----------
  function muestraSuceso() {
    if (!S || !S.pendiente || S.pendiente.tipo !== 'suceso') return;
    const ev = M.suceso(S.pendiente.id);
    if (!ev) { S.pendiente = null; refresca(); return; }
    let h = '<canvas class="arte" id="arte-ev"></canvas><p class="carta-txt">' + ev.txt + '</p><div class="ops">';
    ev.ops.forEach((op, i) => {
      h += '<button class="op" data-op="' + i + '"><b>' + op.t + '</b>' + chips(op.efe, null) + '</button>';
    });
    h += '</div>';
    carta('<p>Lo que pasa en el pueblo</p><h2 id="c-tit">' + ev.tit + '</h2>', h, () => {
      const c = $('#arte-ev');
      if (c) Escenas.monta(c, ev.arte || 'pueblo');
      $('#carta').querySelectorAll('[data-op]').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.op;
        const r = M.resolver(S, i);
        if (!r.ok) { tostada(r.motivo); return; }
        resultado(ev, r.opcion);
        refresca(); guardaPartida();
      }));
    });
  }

  function resultado(ev, op) {
    let h = '<canvas class="arte" id="arte-ev"></canvas><p class="carta-txt"><b>' + op.t + '.</b> ' + op.r + '</p><div class="ops">' +
      '<button class="btn" data-sig>Seguir</button></div>';
    carta('<p>Lo que pasa en el pueblo</p><h2 id="c-tit">' + ev.tit + '</h2>', h, () => {
      const c = $('#arte-ev');
      if (c) Escenas.monta(c, ev.arte || 'pueblo');
      $('#carta [data-sig]').addEventListener('click', () => {
        cierraCarta();
        if (S.fin && S.informe) muestraInforme();
        else refresca();
      });
    });
  }

  // ---------- pasar trimestre ----------
  function pasar() {
    if (!S || ocupado) return;
    if (S.pendiente) {
      if (S.pendiente.tipo === 'pleno') muestraPleno(); else muestraSuceso();
      return;
    }
    ocupado = true;
    const r = M.pasarTrimestre(S);
    refresca(); guardaPartida();
    if (r.fin) { ocupado = false; muestraInforme(); return; }
    ocupado = false;
    if (S.pendiente && S.pendiente.tipo === 'suceso') muestraSuceso();
    else if (S.pendiente && S.pendiente.tipo === 'pleno') muestraPleno();
  }

  // ---------- informe ----------
  function muestraInforme() {
    if (!S || !S.informe) return;
    const i = S.informe;
    const rec = lee(RCLAVE, {});
    if (!esDemo) { rec[S.modo] = Math.max(rec[S.modo] || 0, i.estrellas); guarda(RCLAVE, rec); }
    const est = '★'.repeat(i.estrellas) + '<span class="no">' + '★'.repeat(3 - i.estrellas) + '</span>';
    let h = '<div class="informe"><p class="inf-kicker">' + (i.quiebra ? 'Legislatura interrumpida' : 'Informe de legislatura') +
      ' · ' + M.MODOS[S.modo].n + '</p>' +
      '<h2 class="inf-tit">' + i.titular + '</h2>' +
      '<div class="inf-estrellas">' + est + '</div>' +
      '<p class="inf-cierre">' + i.cierre + '</p>';

    h += '<div class="inf-datos">' +
      dato('Popularidad', Math.round(i.pop), i.pop - S.popIni, '') +
      dato('Servicios', Math.round(i.serv), i.serv - S.servIni, '') +
      dato('Muralla', Math.round(i.mur), i.mur - S.murIni, '') +
      dato('Socavones', Math.round(i.soc), i.soc - S.socIni, 'malo') +
      dato('Fiestas', Math.round(i.fies), i.fies - S.fiesIni, '') +
      dato('Habitantes', i.hab, i.hab - i.habIni, '') +
      '</div>';

    h += '<div class="cuadro"><h3>La caja</h3><div class="linea"><span>Con lo que empezaste</span><b>' + M.euros(S.cajaIni) + '</b></div>' +
      '<div class="linea total"><span>Con lo que acabas</span><b class="' + (i.caja >= 0 ? 'bien' : 'mal') + '">' + M.euros(i.caja) + '</b></div>' +
      '<p class="nota-cuadro">' + (i.caja >= 0 ? 'Dejas dinero en el banco. También es una forma de no hacer nada.' :
        'Dejas deuda. Alguien la pagará con el presupuesto del año que viene.') + '</p></div>';

    const hechas = Object.keys(S.hechas).map(id => M.medida(id)).filter(Boolean);
    h += '<div class="cuadro"><h3>Lo que has hecho (' + hechas.length + ')</h3>';
    if (hechas.length) {
      h += '<ul class="inf-lista">' + hechas.map(m => '<li>' + m.n + '</li>').join('') + '</ul>';
    } else h += '<p class="nota-cuadro">Nada. Cuatro años mirando el plano.</p>';
    h += '</div>';

    const pendiente = [];
    if (i.soc > 40) pendiente.push('Los socavones de Pío XII: ' + Math.round(i.soc) + ' de gravedad. Siguen ahí.');
    if (i.serv < 50) pendiente.push('Los servicios: el médico, el bus, el colegio. Se quedan como estaban.');
    if (i.mur < 50) pendiente.push('La muralla: ' + Math.round(i.mur) + ' de 100. Otro tramo esperando al siguiente.');
    if (i.fies < 40) pendiente.push('Las fiestas: el pueblo se ha quedado sin verbena.');
    if (i.hab < i.habIni) pendiente.push('Se han ido ' + (i.habIni - i.hab) + ' vecinos a Talavera.');
    h += '<div class="cuadro"><h3>Lo que queda pendiente</h3>' +
      (pendiente.length ? '<ul class="inf-lista mal">' + pendiente.map(t => '<li>' + t + '</li>').join('') + '</ul>'
        : '<p class="nota-cuadro">Nada grave. Eso no lo consigue casi nadie.</p>') + '</div>';

    h += '<p class="nota-cuadro">' + (i.reelegido ? 'El pueblo te daría otra vez la vara de mando (o eso dice la encuesta del bar).'
      : 'Con esta popularidad no repites. En el bar ya hay quien se postula.') + '</p>';
    h += '<div class="inf-acciones"><button class="btn" data-compartir>Compartir el balance</button>' +
      '<button class="btn claro" data-otra>Otra legislatura</button></div></div>';

    carta('', h, () => {
      $('#carta [data-compartir]').addEventListener('click', compartir);
      $('#carta [data-otra]').addEventListener('click', () => { cierraCarta(); aPortada(); });
    });
  }

  function dato(n, v, d, malo) {
    const bueno = malo ? d < 0 : d > 0;
    const cls = d === 0 ? '' : bueno ? 'sube' : 'baja';
    return '<div class="inf-dato"><small>' + n + '</small><b>' + v + '</b> <i class="' + cls + '">' +
      (d > 0 ? '+' : d < 0 ? '−' : '±') + Math.abs(Math.round(d)) + '</i></div>';
  }

  function compartir() {
    const i = S.informe;
    const txt = 'Alcalde de Pepino · ' + M.MODOS[S.modo].n + ' · ' + '★'.repeat(i.estrellas) + '☆'.repeat(3 - i.estrellas) +
      '\n"' + i.cierre + '"\nPopularidad ' + Math.round(i.pop) + ' · Servicios ' + Math.round(i.serv) +
      ' · Muralla ' + Math.round(i.mur) + ' · Socavones ' + Math.round(i.soc) + ' · Caja ' + M.euros(i.caja) + '\n' + URL;
    if (navigator.share) navigator.share({ text: txt }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => tostada('Copiado. Pégalo donde quieras.'), () => tostada('No se ha podido copiar.'));
    else tostada('Tu navegador no deja compartir.');
  }

  // ---------- enganches ----------
  document.querySelectorAll('#barra [data-panel]').forEach(b => b.addEventListener('click', () => {
    if (!S) return;
    if (b.dataset.panel === 'despacho') panelDespacho();
    if (b.dataset.panel === 'cuentas') panelCuentas();
    if (b.dataset.panel === 'diario') panelDiario();
  }));
  $('#paso').addEventListener('click', pasar);
  $('#h-x').addEventListener('click', cierraHoja);
  $('#telon').addEventListener('click', ev => { if (ev.target.id === 'telon') cierraCarta(); });

  // ---------- arranque ----------
  const q = new URLSearchParams(location.search);
  if (q.get('demo') === '1') {
    esDemo = true;
    S = q.get('informe') === '1' ? M.demoFin(q.get('modo') || 'primera') : M.demo(q.get('modo') || 'primera');
    PIEZAS.forEach(x => { $(x).hidden = false; });
    $('#portada').hidden = true;
    requestAnimationFrame(() => { Dibujo.ajusta(); refresca(); });
    if (q.get('informe') === '1') { if (!S.informe) { S.fin = true; S.motivo = 'final'; S.informe = M.informe(S); } muestraInforme(); }
    const panel = q.get('panel');
    if (panel) setTimeout(() => { if (panel === 'despacho') panelDespacho(); else if (panel === 'cuentas') panelCuentas(); else panelDiario(); }, 200);
    if (q.get('suceso')) { S.pendiente = { tipo: 'suceso', id: q.get('suceso') }; setTimeout(muestraSuceso, 200); }
    if (q.get('pleno') === '1') { S.pendiente = { tipo: 'pleno' }; setTimeout(muestraPleno, 200); }
  } else {
    pintaPortada();
  }
})();
