/* El pueblo, dibujado con código. Sin imágenes: casas, muralla, iglesia,
   socavones y el polígono salen de aquí. Todo en un lienzo de 100 x 112. */
const Dibujo = (() => {
  'use strict';

  let cv = null, ctx = null, W = 0, H = 0, dpr = 1;
  const AN = 100, AL = 112;

  function monta(c) {
    cv = c; ctx = cv.getContext('2d'); ajusta();
  }
  function ajusta() {
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }

  // ---------- utilidades de dibujo ----------
  const caja = (x, y, w, h, r) => {
    ctx.beginPath();
    if (r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  };
  const relleno = c => { ctx.fillStyle = c; ctx.fill(); };
  const trazo = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
  const poligono = (pts, c) => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); relleno(c);
  };
  const ruido = (x, y, n, color, r) => {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i * 97 % 31) / 31, b = (i * 61 % 23) / 23;
      ctx.beginPath();
      ctx.arc(x + a * 100, y + b * 60, r || 0.35, 0, 6.284);
      ctx.fill();
    }
  };

  // ---------- piezas ----------
  function casa(x, y, w, h, teja, detalle) {
    ctx.fillStyle = '#00000018';
    caja(x + 0.5, y + h - 0.3, w, 1, 0.4); ctx.fill();
    caja(x, y, w, h, 0.5); relleno('#f6f1e0');
    trazo('#d9cfb6', 0.25);
    // tejado a dos aguas
    poligono([[x - 0.7, y], [x + w / 2, y - h * 0.55], [x + w + 0.7, y]], teja || '#b5502f');
    poligono([[x - 0.7, y], [x + w / 2, y - h * 0.55], [x + w / 2, y]], '#8f3d22');
    // puerta y ventanas
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(x + w * 0.42, y + h * 0.45, w * 0.18, h * 0.55);
    ctx.fillStyle = detalle || '#7d93a0';
    ctx.fillRect(x + w * 0.12, y + h * 0.3, w * 0.2, h * 0.26);
    ctx.fillRect(x + w * 0.7, y + h * 0.3, w * 0.2, h * 0.26);
  }

  function arbol(x, y, r, tono) {
    ctx.fillStyle = '#00000012';
    ctx.beginPath(); ctx.ellipse(x + r * 0.4, y + r * 0.7, r, r * 0.5, 0, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#6b5237';
    ctx.fillRect(x - r * 0.12, y, r * 0.24, r * 0.8);
    ctx.fillStyle = tono || '#4a6b46';
    ctx.beginPath(); ctx.arc(x, y - r * 0.25, r * 0.85, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#5d8055';
    ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.5, r * 0.42, 0, 6.284); ctx.fill();
  }

  function iglesia() {
    // nave
    caja(15, 57.5, 10.5, 8, 0.4); relleno('#efe6d2'); trazo('#cfc2a5', 0.25);
    poligono([[14.3, 57.5], [20.25, 53.6], [26.2, 57.5]], '#a8573a');
    poligono([[14.3, 57.5], [20.25, 53.6], [20.25, 57.5]], '#8b4630');
    // ábside
    ctx.beginPath(); ctx.arc(25.8, 61.5, 2.6, 0, 6.284); relleno('#e6dcc4');
    // torre
    caja(13.2, 50.2, 5.4, 15.3, 0.3); relleno('#e3d8bf'); trazo('#c6b89a', 0.25);
    // campanario
    ctx.fillStyle = '#4a4038';
    ctx.beginPath(); ctx.roundRect(14.6, 51.4, 2.6, 2.6, 1.3); ctx.fill();
    ctx.fillStyle = '#8a7350';
    ctx.beginPath(); ctx.arc(15.9, 52.7, 0.85, 0, 6.284); ctx.fill();
    // remate y cruz
    poligono([[12.9, 50.2], [15.9, 47.6], [18.9, 50.2]], '#b5502f');
    ctx.strokeStyle = '#6b5237'; ctx.lineWidth = 0.32;
    ctx.beginPath(); ctx.moveTo(15.9, 47.6); ctx.lineTo(15.9, 45.6);
    ctx.moveTo(15.1, 46.4); ctx.lineTo(16.7, 46.4); ctx.stroke();
    // portada
    ctx.fillStyle = '#8a6a45';
    ctx.beginPath(); ctx.roundRect(19.3, 62.4, 2.1, 3.1, 1); ctx.fill();
  }

  function ayuntamiento(fies) {
    caja(31, 57, 12, 6, 0.4); relleno('#f8f3e3'); trazo('#d6cbb0', 0.25);
    // soportales
    ctx.fillStyle = '#b9a888';
    for (let i = 0; i < 4; i++) ctx.fillRect(32 + i * 2.8, 60.4, 1.5, 2.6);
    // balconada
    ctx.fillStyle = '#8f8168';
    ctx.fillRect(30.6, 59.6, 12.8, 0.6);
    // escudo
    ctx.fillStyle = '#b5502f';
    ctx.beginPath(); ctx.roundRect(35.4, 57.6, 2.4, 1.8, 0.4); ctx.fill();
    // torre del reloj y bandera
    caja(36, 53.6, 3.2, 3.6, 0.3); relleno('#efe6d2'); trazo('#cfc2a5', 0.2);
    ctx.fillStyle = '#fffdf5';
    ctx.beginPath(); ctx.arc(37.6, 55.4, 1, 0, 6.284); ctx.fill();
    ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 0.22;
    ctx.beginPath(); ctx.moveTo(37.6, 55.4); ctx.lineTo(37.6, 54.7); ctx.stroke();
    ctx.strokeStyle = '#6b5237'; ctx.lineWidth = 0.25;
    ctx.beginPath(); ctx.moveTo(37.6, 53.6); ctx.lineTo(37.6, 51.4); ctx.stroke();
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath(); ctx.moveTo(37.6, 51.4); ctx.lineTo(40.6, 52.2); ctx.lineTo(37.6, 53.1); ctx.closePath(); ctx.fill();
    if (fies > 55) {
      // mesas de terraza
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#f2ead6';
        ctx.beginPath(); ctx.arc(33.4 + i * 3.2, 65.4, 0.95, 0, 6.284); ctx.fill();
        ctx.fillStyle = '#b5502f';
        ctx.beginPath(); ctx.arc(33.4 + i * 3.2, 65.4, 0.35, 0, 6.284); ctx.fill();
      }
    }
  }

  function banderines(x1, y1, x2, y2, t, cuantos) {
    const n = cuantos || 9;
    ctx.strokeStyle = '#8b7f66'; ctx.lineWidth = 0.18;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 1.6, x2, y2); ctx.stroke();
    const cols = ['#b5502f', '#dfa72c', '#3f7d4e', '#4a6b9a', '#c9739a'];
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n;
      const x = x1 + (x2 - x1) * p;
      const y = y1 + (y2 - y1) * p + Math.sin(p * Math.PI) * 1.6;
      const mueve = Math.sin(t / 620 + i) * 0.22;
      poligono([[x - 0.55, y], [x + 0.55, y], [x + mueve, y + 1.25]], cols[i % cols.length]);
    }
  }

  function socavon(x, y, grande) {
    const r = grande ? 1.5 : 1.1;
    ctx.fillStyle = '#2f2a24';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.5, r, 0.1, 0, 6.284);
    ctx.fill();
    ctx.fillStyle = '#4a4238';
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.2, r * 0.8, r * 0.5, 0.2, 0, 6.284); ctx.fill();
    // cono
    ctx.fillStyle = '#e07a2f';
    poligono([[x + r * 1.5, y - 1.6], [x + r * 1.9, y - 0.1], [x + r * 1.1, y - 0.1]], '#e07a2f');
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + r * 1.35, y - 0.95, r * 0.6, 0.22);
  }

  function nave(x, y, w, h, tono) {
    ctx.fillStyle = '#00000016';
    caja(x + 0.6, y + h - 0.4, w, 1.2, 0.4); ctx.fill();
    caja(x, y + h * 0.3, w, h * 0.7, 0.3); relleno('#dfe2dc');
    // cubierta en diente de sierra
    const dientes = Math.max(2, Math.round(w / 4));
    for (let i = 0; i < dientes; i++) {
      const dx = x + (w / dientes) * i;
      poligono([[dx, y + h * 0.34], [dx + w / dientes * 0.62, y + h * 0.1], [dx + w / dientes, y + h * 0.34]], tono || '#8f9a9c');
    }
    ctx.fillStyle = '#a9b2b3';
    ctx.fillRect(x, y + h * 0.62, w, 0.5);
    // portón
    ctx.fillStyle = '#7c8586';
    ctx.fillRect(x + w * 0.15, y + h * 0.55, w * 0.22, h * 0.45);
    ctx.fillRect(x + w * 0.6, y + h * 0.55, w * 0.18, h * 0.45);
  }

  function camion(x, y, color) {
    caja(x, y, 5.4, 2.4, 0.4); relleno(color || '#f2efe6');
    ctx.fillStyle = '#cfd6d4';
    ctx.fillRect(x + 0.2, y + 0.2, 3.2, 2);
    ctx.fillStyle = '#3a352e';
    ctx.beginPath(); ctx.arc(x + 1, y + 2.5, 0.55, 0, 6.284); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 4.2, y + 2.5, 0.55, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#8fa5b3';
    ctx.fillRect(x + 3.7, y + 0.4, 1.3, 1);
  }

  function pancarta(x, y) {
    ctx.strokeStyle = '#6b5237'; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y); ctx.lineTo(x + 9, y); ctx.lineTo(x + 9, y + 6); ctx.stroke();
    caja(x + 0.4, y + 0.4, 8.2, 2.6, 0.2); relleno('#fbf8ee');
    ctx.strokeStyle = '#b23a2f'; ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + 1, y + 1.1 + i * 0.7); ctx.lineTo(x + 1 + (i === 2 ? 4 : 7), y + 1.1 + i * 0.7); ctx.stroke();
    }
  }

  // ---------- el pueblo ----------
  function pinta(S, t, extra) {
    if (!ctx) return;
    extra = extra || {};
    const s = Math.min(W / AN, H / AL);
    const ox = (W - AN * s) / 2, oy = (H - AL * s) / 2;
    const arriba = -oy / s, abajo = (H - oy) / s;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // fondo general (por si el lienzo es más alto que el pueblo)
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#cfe3ea'); g.addColorStop(0.42, '#e9efdd'); g.addColorStop(1, '#dfe3c3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // ---- cielo (se estira hasta el borde del lienzo) ----
    ctx.fillStyle = '#b7d7e5'; ctx.fillRect(-4, arriba - 4, AN + 8, 36 - arriba);
    const cielo = ctx.createLinearGradient(0, 0, 0, 30);
    cielo.addColorStop(0, '#bcdae6'); cielo.addColorStop(1, '#e7eee0');
    ctx.fillStyle = cielo; ctx.fillRect(-4, 0, AN + 8, 30);
    // nubes (algunas en el cielo que sobra arriba)
    const nubes = [[14, 4.5, 9], [46, 12, 7], [72, 3.4, 8], [30, 20, 6], [88, 17, 6]];
    if (arriba < -8) nubes.push([24, arriba + 10, 11], [66, arriba + 16, 8], [92, arriba + 7, 7], [8, arriba + 24, 6]);
    for (const [cx, cy, w] of nubes) {
      ctx.fillStyle = '#ffffffcc';
      ctx.beginPath(); ctx.ellipse(cx, cy, w, w * 0.36, 0, 0, 6.284); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - w * 0.4, cy + w * 0.12, w * 0.5, w * 0.28, 0, 0, 6.284); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + w * 0.45, cy + w * 0.1, w * 0.42, w * 0.24, 0, 0, 6.284); ctx.fill();
    }
    ctx.fillStyle = '#f7dd8a';
    ctx.beginPath(); ctx.arc(86, 7.5, 5.2, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#ffeeb4';
    ctx.beginPath(); ctx.arc(86, 7.5, 3.7, 0, 6.284); ctx.fill();

    // Talavera al fondo
    ctx.fillStyle = '#b3c1bf';
    const lejos = [[12, 18, 6, 7], [19, 16, 4, 9], [24, 19, 7, 6], [33, 17.5, 5, 7.5], [40, 19, 8, 6],
      [50, 17, 6, 8], [58, 19, 7, 6], [67, 18, 5, 7], [74, 19.5, 6, 5.5], [82, 18, 4, 7]];
    for (const [x, y, w, h] of lejos) ctx.fillRect(x, y, w, h);
    ctx.fillRect(46, 13.5, 2.2, 13);   // torre de la colegiata
    ctx.beginPath(); ctx.moveTo(45.4, 13.5); ctx.lineTo(47.1, 11.4); ctx.lineTo(48.8, 13.5); ctx.fill();
    ctx.fillStyle = '#c2cecb';
    for (const [x, y, w, h] of lejos) ctx.fillRect(x, y, w, 1.2);

    // ---- la N-V ----
    ctx.fillStyle = '#8d8a82'; ctx.fillRect(-4, 26, AN + 8, 4.2);
    ctx.fillStyle = '#9d9a91'; ctx.fillRect(-4, 26, AN + 8, 0.7);
    ctx.strokeStyle = '#f2efe2'; ctx.lineWidth = 0.35; ctx.setLineDash([2.2, 2.6]);
    ctx.beginPath(); ctx.moveTo(-4, 28.1); ctx.lineTo(AN + 4, 28.1); ctx.stroke();
    ctx.setLineDash([]);
    // cartel N-V
    ctx.fillStyle = '#2f6b3f'; caja(78, 22.4, 5.6, 3, 0.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 1.9px "Nunito Sans",sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('N-V', 80.8, 24.6);
    // camión pasando
    const cx = ((t / 90) % 130) - 20;
    camion(cx, 25.4, '#e8e4d6');

    // ---- campos ----
    ctx.fillStyle = '#dcdcb4'; ctx.fillRect(-4, 30, AN + 8, 14);
    ctx.fillStyle = '#d3d6a8'; ctx.fillRect(-4, 30, AN + 8, 3.4);
    ctx.fillStyle = '#c9d3a0'; ctx.fillRect(-4, 38, AN + 8, 2.2);
    ctx.fillStyle = '#c6cf9c';
    for (let i = 0; i < 9; i++) {
      const y = 31 + i * 1.1;
      ctx.fillRect(-4 + (i % 2) * 3, y, AN + 8, 0.35);
    }
    // olivar
    for (let i = 0; i < 11; i++) arbol(4 + i * 9.2, 35.4 + (i % 2) * 2.2, 1.5, '#7e9159');
    // tractor
    ctx.fillStyle = '#3f7d4e'; ctx.fillRect(20, 36.4, 3.4, 1.6);
    ctx.fillStyle = '#2f5c33'; ctx.fillRect(22.4, 35.6, 1.1, 1);
    ctx.fillStyle = '#2f2a24';
    ctx.beginPath(); ctx.arc(20.9, 38.2, 0.75, 0, 6.284); ctx.fill();
    ctx.beginPath(); ctx.arc(22.8, 38.2, 1.05, 0, 6.284); ctx.fill();

    // ---- suelo del pueblo ----
    ctx.fillStyle = '#ece3cd'; ctx.fillRect(-4, 44, AN + 8, 52);
    ctx.fillStyle = '#e3d9bf'; ctx.fillRect(-4, 44, AN + 8, 1.2);

    // ---- muralla ----
    const mur = S ? S.mur : 70;
    const seg = 4.2;
    const muro = (x1, y1, x2, y2) => {
      const largo = Math.hypot(x2 - x1, y2 - y1), n = Math.round(largo / seg);
      for (let i = 0; i < n; i++) {
        const p = i / n, q = (i + 1) / n;
        const xa = x1 + (x2 - x1) * p, ya = y1 + (y2 - y1) * p;
        const xb = x1 + (x2 - x1) * q, yb = y1 + (y2 - y1) * q;
        const raro = ((i * 37 + Math.round(x1)) % 100) / 100;
        if (raro * 100 > mur + 12) {
          // hueco: cascote
          ctx.fillStyle = '#c9bda2';
          ctx.beginPath(); ctx.arc(xa + 0.4, ya + 1.4, 0.8, 0, 6.284); ctx.fill();
          ctx.beginPath(); ctx.arc(xa + 1.6, ya + 2, 0.5, 0, 6.284); ctx.fill();
          continue;
        }
        ctx.strokeStyle = '#8f7d5e'; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke();
        ctx.strokeStyle = '#b9a888'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(xa, ya - 0.4); ctx.lineTo(xb, yb - 0.4); ctx.stroke();
        ctx.strokeStyle = '#d6c8a9'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(xa, ya - 1.2); ctx.lineTo(xb, yb - 1.2); ctx.stroke();
        // almenas
        ctx.fillStyle = '#a8946f';
        ctx.fillRect(xa - 0.7, ya - 2.6, 1.5, 1.5);
        ctx.fillStyle = '#cbb994';
        ctx.fillRect(xa - 0.7, ya - 2.6, 1.5, 0.5);
      }
    };
    muro(8, 88, 8, 50);
    muro(8, 50, 50, 50);
    muro(50, 50, 50, 62);
    muro(8, 88, 30, 88);
    if (mur < 45) {
      // cinta de obra en el tramo roto
      ctx.strokeStyle = '#e07a2f'; ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.moveTo(8, 66); ctx.lineTo(10.5, 69); ctx.stroke();
      ctx.fillStyle = '#c9bda2';
      ctx.beginPath(); ctx.arc(9, 84, 1.1, 0, 6.284); ctx.fill();
    }

    // ---- dentro del recinto ----
    ctx.fillStyle = '#e8dfc8'; ctx.fillRect(9, 51, 40, 36);
    iglesia();
    ayuntamiento(S ? S.fies : 50);
    // plaza
    ctx.fillStyle = '#ded2b6';
    caja(29, 55, 20, 14, 1); ctx.fill();
    ctx.strokeStyle = '#cbbfa1'; ctx.lineWidth = 0.2;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(29, 56 + i * 2); ctx.lineTo(49, 56 + i * 2); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 3.2, 55); ctx.lineTo(30 + i * 3.2, 69); ctx.stroke(); }
    arbol(30.6, 66.5, 1.5); arbol(47.2, 66.5, 1.5);
    // fuente
    ctx.fillStyle = '#c9bfa4'; ctx.beginPath(); ctx.arc(38.6, 65.6, 2.2, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#8fb4c4'; ctx.beginPath(); ctx.arc(38.6, 65.6, 1.5, 0, 6.284); ctx.fill();
    ctx.fillStyle = '#d9d1bb'; ctx.fillRect(38.2, 63.4, 0.8, 2.4);
    if (S && S.fies > 55) banderines(29.5, 57.6, 48.5, 58.4, t, 10);

    // casas del casco
    casa(12, 70, 6.5, 6, '#b5502f');
    casa(19.6, 71.5, 6, 5.5, '#a8573a');
    casa(26.6, 70.5, 6, 6, '#b5502f');
    casa(34, 71, 6.5, 5.5, '#9d4a2e');
    casa(41.2, 70.4, 6, 6, '#b5502f');
    // casas nuevas fuera de la muralla
    casa(53, 52, 7, 6, '#c05c38');
    casa(61.5, 51, 7, 6.4, '#b5502f');
    casa(70, 52.5, 6.5, 5.6, '#a8573a');
    casa(78, 51, 7, 6.2, '#c05c38');
    casa(86.5, 52, 6.5, 6, '#b5502f');
    casa(54, 62, 6.5, 5.6, '#a8573a');
    casa(62, 61.5, 7, 6, '#c05c38');
    casa(70.5, 62.5, 6.5, 5.4, '#b5502f');
    casa(78.5, 61.5, 7, 6, '#a8573a');
    casa(87, 62, 6.5, 5.8, '#c05c38');
    casa(56, 71.5, 6.5, 5.6, '#b5502f');
    casa(64, 72, 6, 5.2, '#a8573a');
    casa(72, 71.5, 6.5, 5.6, '#c05c38');
    casa(80.5, 72, 6, 5.2, '#b5502f');
    arbol(52, 44.6, 1.6, '#4a6b46'); arbol(94, 47, 1.8, '#4a6b46');
    arbol(96, 70, 1.7, '#4a6b46'); arbol(4, 60, 1.7, '#4a6b46');

    // ---- Pío XII ----
    ctx.fillStyle = '#7f7c74';
    caja(0, 79, AN, 5.4, 0); ctx.fill();
    ctx.fillStyle = '#8b8880'; ctx.fillRect(0, 79, AN, 1);
    ctx.strokeStyle = '#efeade'; ctx.lineWidth = 0.3; ctx.setLineDash([2, 2.6]);
    ctx.beginPath(); ctx.moveTo(0, 81.7); ctx.lineTo(AN, 81.7); ctx.stroke(); ctx.setLineDash([]);
    // aceras
    ctx.fillStyle = '#d6ccb2'; ctx.fillRect(0, 78.2, AN, 1); ctx.fillRect(0, 84.4, AN, 1);
    // parches de asfalto (lo que se ha ido tapando)
    ctx.fillStyle = '#6e6b63';
    const parches = [[10, 80.2, 6, 3], [46, 79.6, 5, 2.6], [88, 80.4, 6, 2.4]];
    for (const [x, y, w, h] of parches) { caja(x, y, w, h, 1); ctx.fill(); }
    // socavones según la gravedad
    const soc = S ? S.soc : 40;
    const cuantos = Math.max(0, Math.min(6, Math.round(soc / 17)));
    const sitios = [17, 29, 40, 55, 68, 82];
    for (let i = 0; i < cuantos; i++) socavon(sitios[i], 80.6 + (i % 2) * 1.4, soc > 65);

    // coche parado
    ctx.fillStyle = '#d9d3c2'; caja(74, 79.8, 4.6, 2.2, 0.5); ctx.fill();
    ctx.fillStyle = '#9fb3bd'; ctx.fillRect(75, 80.2, 1.6, 1.4); ctx.fillRect(77, 80.2, 1.4, 1.4);
    ctx.fillStyle = '#2f2a24';
    ctx.beginPath(); ctx.arc(75, 82.2, 0.5, 0, 6.284); ctx.fill();
    ctx.beginPath(); ctx.arc(77.8, 82.2, 0.5, 0, 6.284); ctx.fill();

    // ---- polígono ----
    ctx.fillStyle = '#cfd3c0'; ctx.fillRect(52, 88, 48, 18);
    ctx.strokeStyle = '#b3b8a4'; ctx.lineWidth = 0.3; ctx.strokeRect(52.5, 88.5, 47, 17);
    nave(56, 92, 14, 8, '#8f9a9c');
    nave(72, 91, 12, 9, '#98a2a4');
    nave(85.5, 93, 10, 7, '#8f9a9c');
    // valla
    ctx.strokeStyle = '#9aa08c'; ctx.lineWidth = 0.25;
    for (let x = 53; x < 99; x += 2.2) { ctx.beginPath(); ctx.moveTo(x, 88); ctx.lineTo(x, 89); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(52, 88.6); ctx.lineTo(99, 88.6); ctx.stroke();
    camion(60, 101, '#e8e4d6');
    // placas solares si se alquiló el monte
    if (S && S.hechas && S.hechas.solar) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#4d5f74';
        caja(54 + i * 4.6, 96.4, 3.6, 2.2, 0.2); ctx.fill();
      }
    }

    // ---- entrada y cartel ----
    ctx.fillStyle = '#e0d7bd'; ctx.fillRect(0, 104, AN, 8);
    ctx.fillStyle = '#8d8a82'; caja(0, 104, AN, 2.4, 0); ctx.fill();
    ctx.strokeStyle = '#efeade'; ctx.lineWidth = 0.3; ctx.setLineDash([2, 2.6]);
    ctx.beginPath(); ctx.moveTo(0, 105.2); ctx.lineTo(AN, 105.2); ctx.stroke(); ctx.setLineDash([]);
    // cartel del pueblo
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(15, 106.4, 0.6, 5); ctx.fillRect(31, 106.4, 0.6, 5);
    caja(13.6, 105.6, 19.4, 5, 0.6); relleno('#f8f4e6'); trazo('#b5502f', 0.45);
    ctx.fillStyle = '#3a352e'; ctx.textAlign = 'center';
    ctx.font = '800 3.1px "Baloo 2",system-ui,sans-serif';
    ctx.fillText('PEPINO', 23.3, 108.7);
    ctx.fillStyle = '#6f6a5e';
    ctx.font = '700 1.7px "Nunito Sans",sans-serif';
    ctx.fillText((S ? S.hab : 1698) + ' habitantes · Toledo', 23.3, 110.2);

    // ---- lo que queda por debajo del pueblo ----
    if (abajo > 114) {
      ctx.fillStyle = '#d3d6a8'; ctx.fillRect(-4, 112, AN + 8, abajo - 112 + 4);
      ctx.fillStyle = '#c9d3a0'; ctx.fillRect(-4, 112, AN + 8, 1.6);
      // camino de tierra
      ctx.strokeStyle = '#cdbb8e'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(23.3, 111); ctx.quadraticCurveTo(30, 120, 52, abajo + 2); ctx.stroke();
      // olivar
      const filas = Math.min(4, Math.floor((abajo - 116) / 9));
      for (let f = 0; f < filas; f++) {
        for (let i = 0; i < 8; i++) {
          const px = 6 + i * 12.5 + (f % 2) * 4;
          const py = 118 + f * 9;
          if (py < abajo - 3) arbol(px, py, 1.6, '#7e9159');
        }
      }
      // el Alberche al fondo
      if (abajo > 132) {
        ctx.fillStyle = '#9dc0c9';
        ctx.beginPath();
        ctx.moveTo(-4, abajo - 6);
        ctx.quadraticCurveTo(40, abajo - 12, AN + 4, abajo - 5);
        ctx.lineTo(AN + 4, abajo + 4); ctx.lineTo(-4, abajo + 4); ctx.closePath(); ctx.fill();
      }
    }

    // ---- detalles con estado ----
    if (S && S.pop < 42) pancarta(60, 76.4);
    if (S && S.flags && S.flags.rodaje) {
      // furgoneta de rodaje y trípode
      ctx.fillStyle = '#f2f0e8'; caja(43, 74.6, 6, 2.8, 0.5); ctx.fill();
      ctx.fillStyle = '#3a352e'; ctx.fillRect(44, 75.2, 1.6, 1.2);
      ctx.strokeStyle = '#3a352e'; ctx.lineWidth = 0.3;
      ctx.beginPath(); ctx.moveTo(49.6, 77.4); ctx.lineTo(49.6, 74.6); ctx.moveTo(48.8, 74.6); ctx.lineTo(50.4, 74.6); ctx.stroke();
      ctx.fillStyle = '#b23a2f'; ctx.beginPath(); ctx.arc(50.6, 74.6, 0.6, 0, 6.284); ctx.fill();
    }
    // humo de una chimenea
    const humo = (t / 40) % 20;
    ctx.fillStyle = '#ffffff88';
    ctx.beginPath(); ctx.arc(69.5 + humo * 0.1, 50.2 - humo * 0.35, 1 + humo * 0.08, 0, 6.284); ctx.fill();

    // pájaros
    ctx.strokeStyle = '#5c6a63'; ctx.lineWidth = 0.3;
    for (let i = 0; i < 3; i++) {
      const bx = 20 + i * 6 + Math.sin(t / 1400 + i) * 3;
      const by = 12 + i * 1.6 + Math.cos(t / 900 + i) * 1.2;
      ctx.beginPath(); ctx.moveTo(bx - 1, by); ctx.quadraticCurveTo(bx - 0.4, by - 0.8, bx, by);
      ctx.quadraticCurveTo(bx + 0.4, by - 0.8, bx + 1, by); ctx.stroke();
    }

    // aviso de la Diputación si la caja está bajo mínimos
    if (S && S.caja < 0) {
      ctx.fillStyle = '#b23a2f';
      caja(72, 44.6, 22, 4, 0.6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 2.2px "Nunito Sans",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('CUENTAS EN ROJO', 83, 47.4);
    }
    ctx.textAlign = 'left';
  }

  // ---------- viñeta de la portada ----------
  function vineta(c, t) {
    if (!c) return;
    const x = c.getContext('2d');
    const r = c.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const s = Math.min(r.width / 100, r.height / 46);
    x.setTransform(s * d, 0, 0, s * d, (r.width - 100 * s) / 2 * d, (r.height - 46 * s) / 2 * d);
    x.clearRect(0, 0, 200, 200);
    const g = x.createLinearGradient(0, 0, 0, 46);
    g.addColorStop(0, '#bcdae6'); g.addColorStop(1, '#eef0dd');
    x.fillStyle = g; x.fillRect(0, 0, 100, 46);
    x.fillStyle = '#f7dd8a';
    x.beginPath(); x.arc(82, 9, 5, 0, 6.284); x.fill();
    // lejos
    x.fillStyle = '#c2cecb';
    for (const [px, py, w, h] of [[6, 24, 8, 8], [16, 22, 6, 10], [24, 25, 9, 7], [36, 23, 7, 9], [46, 25, 8, 7], [57, 23, 6, 9], [66, 25, 9, 7], [78, 24, 6, 8], [86, 25, 8, 7]]) x.fillRect(px, py, w, h);
    // muralla
    x.fillStyle = '#b9a888';
    x.fillRect(4, 34, 92, 4);
    x.fillStyle = '#d0c1a3';
    for (let i = 0; i < 22; i++) x.fillRect(5 + i * 4.2, 32.6, 2, 1.6);
    // casas
    const casas = [[10, 28, 9, 7], [21, 27, 8, 8], [31, 29, 10, 6], [43, 27.5, 9, 7.5], [54, 29, 8, 6], [64, 28, 9, 7], [75, 29, 8, 6], [85, 28, 9, 7]];
    for (const [px, py, w, h] of casas) {
      x.fillStyle = '#f6f1e0'; x.fillRect(px, py + h * 0.4, w, h * 0.6);
      x.fillStyle = '#b5502f';
      x.beginPath(); x.moveTo(px - 0.6, py + h * 0.4); x.lineTo(px + w / 2, py); x.lineTo(px + w + 0.6, py + h * 0.4); x.closePath(); x.fill();
    }
    // iglesia
    x.fillStyle = '#efe6d2'; x.fillRect(40, 24, 11, 10);
    x.fillStyle = '#a8573a';
    x.beginPath(); x.moveTo(39.3, 24); x.lineTo(45.5, 19); x.lineTo(51.7, 24); x.closePath(); x.fill();
    x.fillStyle = '#e3d8bf'; x.fillRect(36, 18, 6, 16);
    x.fillStyle = '#4a4038'; x.fillRect(37.4, 19.4, 3.2, 3.2);
    // plaza con banderines
    x.strokeStyle = '#8b7f66'; x.lineWidth = 0.2;
    x.beginPath(); x.moveTo(56, 33); x.quadraticCurveTo(62, 35, 68, 33); x.stroke();
    const cols = ['#b5502f', '#dfa72c', '#3f7d4e', '#4a6b9a'];
    for (let i = 0; i < 7; i++) {
      const p = (i + 0.5) / 7, bx = 56 + 12 * p, by = 33 + Math.sin(p * Math.PI) * 1.6;
      x.fillStyle = cols[i % 4];
      x.beginPath(); x.moveTo(bx - 0.5, by); x.lineTo(bx + 0.5, by); x.lineTo(bx, by + 1.3); x.closePath(); x.fill();
    }
    // árboles
    for (const [px, py] of [[3, 36], [98, 36], [28, 39], [72, 39], [90, 40]]) {
      x.fillStyle = '#6b5237'; x.fillRect(px - 0.2, py, 0.5, 2);
      x.fillStyle = '#4a6b46'; x.beginPath(); x.arc(px, py - 0.8, 1.9, 0, 6.284); x.fill();
    }
    x.fillStyle = '#d3d6a8'; x.fillRect(0, 40, 100, 6);
    x.fillStyle = '#c9d3a0'; x.fillRect(0, 43, 100, 3);
  }

  return { monta, ajusta, pinta, vineta };
})();
