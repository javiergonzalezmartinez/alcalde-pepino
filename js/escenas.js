/* Ilustraciones de los sucesos. Se dibujan en un lienzo de 100 x 40. */
const Escenas = (() => {
  'use strict';

  function monta(c, id) {
    const x = c.getContext('2d');
    const r = c.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const s = Math.min(r.width / 100, r.height / 40);
    x.setTransform(s * d, 0, 0, s * d, (r.width - 100 * s) / 2 * d, (r.height - 40 * s) / 2 * d);
    x.lineJoin = 'round'; x.lineCap = 'round';
    (PINTORES[id] || PINTORES.pueblo)(x);
  }

  const PINTORES = {
    muralla(x) {
      fondo(x, '#dfe9ee', '#e9dfc6');
      x.fillStyle = '#c2cecb';
      for (const [px, py, w, h] of [[4, 8, 9, 9], [15, 6, 7, 11], [24, 9, 10, 8], [70, 7, 8, 10], [80, 9, 9, 8], [91, 6, 6, 11]]) x.fillRect(px, py, w, h);
      x.fillStyle = '#b9a888'; x.fillRect(10, 16, 62, 16);
      x.fillStyle = '#d0c1a3';
      for (let i = 0; i < 14; i++) x.fillRect(11 + i * 4.4, 14, 2.2, 2);
      // boquete
      x.fillStyle = '#e9dfc6';
      x.beginPath(); x.moveTo(44, 32); x.lineTo(45, 20); x.lineTo(50, 17); x.lineTo(55, 22); x.lineTo(54, 32); x.closePath(); x.fill();
      x.fillStyle = '#8d8169';
      for (const [px, py, w, h] of [[41, 29, 4, 3], [50, 30, 3, 2], [55, 27, 2.5, 2.5], [47, 26, 2, 2]]) x.fillRect(px, py, w, h);
      x.fillStyle = '#e07a2f';
      x.beginPath(); x.moveTo(62, 32); x.lineTo(63.6, 26); x.lineTo(65.2, 32); x.closePath(); x.fill();
      x.fillStyle = '#fff'; x.fillRect(62.8, 28.6, 1.6, 0.8);
      // cinta
      x.strokeStyle = '#e07a2f'; x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(30, 26); x.lineTo(40, 32); x.moveTo(70, 26); x.lineTo(60, 32); x.stroke();
      x.fillStyle = '#dfe9ee'; x.fillRect(0, 32, 100, 8);
      x.fillStyle = '#d8cbaa'; x.fillRect(0, 32, 100, 2);
    },
    prensa(x) {
      fondo(x, '#3a352e', '#4b453b');
      // focos
      x.fillStyle = '#f7dd8a44';
      x.beginPath(); x.moveTo(16, 4); x.lineTo(34, 40); x.lineTo(6, 40); x.closePath(); x.fill();
      x.fillStyle = '#f7dd8a33';
      x.beginPath(); x.moveTo(84, 4); x.lineTo(96, 40); x.lineTo(66, 40); x.closePath(); x.fill();
      // claqueta
      x.fillStyle = '#1d1a17'; x.fillRect(28, 10, 44, 24);
      x.fillStyle = '#f7f3e8'; x.fillRect(30, 12, 40, 20);
      x.fillStyle = '#1d1a17';
      for (let i = 0; i < 6; i++) x.fillRect(30 + i * 7, 12, 3.6, 2.6);
      x.fillStyle = '#b5502f'; x.fillRect(30, 17, 40, 2.4);
      x.fillStyle = '#6f6a5e'; x.fillRect(33, 23, 24, 1.8); x.fillRect(33, 26.6, 16, 1.8);
      // cámara
      x.fillStyle = '#2a2622'; x.fillRect(76, 22, 12, 8);
      x.beginPath(); x.arc(88, 26, 3.4, 0, 6.284); x.fill();
      x.fillStyle = '#9fb3bd'; x.beginPath(); x.arc(88, 26, 1.8, 0, 6.284); x.fill();
      x.fillStyle = '#2a2622'; x.fillRect(80, 18, 3, 4);
    },
    pueblo(x) {
      fondo(x, '#bcdae6', '#e6e6c8');
      x.fillStyle = '#c2cecb';
      for (const [px, py, w, h] of [[2, 12, 8, 8], [11, 10, 6, 10], [19, 13, 9, 7], [74, 11, 7, 9], [83, 13, 8, 7], [92, 10, 6, 10]]) x.fillRect(px, py, w, h);
      // casas
      for (const [px, py, w, h] of [[8, 20, 12, 10], [22, 18, 10, 12], [34, 21, 12, 9], [48, 19, 11, 11], [61, 21, 12, 9], [75, 19, 11, 11]]) {
        x.fillStyle = '#f6f1e0'; x.fillRect(px, py + h * 0.35, w, h * 0.65);
        x.fillStyle = '#b5502f';
        x.beginPath(); x.moveTo(px - 0.8, py + h * 0.35); x.lineTo(px + w / 2, py); x.lineTo(px + w + 0.8, py + h * 0.35); x.closePath(); x.fill();
      }
      x.fillStyle = '#e3d8bf'; x.fillRect(46, 12, 7, 18);
      x.fillStyle = '#b5502f'; x.beginPath(); x.moveTo(45.2, 12); x.lineTo(49.5, 8); x.lineTo(53.8, 12); x.closePath(); x.fill();
      x.fillStyle = '#d3d6a8'; x.fillRect(0, 30, 100, 10);
      // pancarta
      x.strokeStyle = '#6b5237'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(24, 30); x.lineTo(24, 16); x.lineTo(44, 16); x.lineTo(44, 30); x.stroke();
      x.fillStyle = '#fbf8ee'; x.fillRect(25, 17, 18, 6);
      x.strokeStyle = '#b23a2f'; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(26.5, 19.4); x.lineTo(41.5, 19.4); x.moveTo(26.5, 21.8); x.lineTo(37, 21.8); x.stroke();
    },
    agua(x) {
      fondo(x, '#f2dfb4', '#e6d3a0');
      x.fillStyle = '#f7dd8a'; x.beginPath(); x.arc(84, 9, 6, 0, 6.284); x.fill();
      // tierra agrietada
      x.fillStyle = '#d9c193'; x.fillRect(0, 20, 100, 20);
      x.strokeStyle = '#bda173'; x.lineWidth = 0.9;
      for (const [a, b, c, d] of [[10, 20, 4, 40], [30, 20, 36, 40], [52, 20, 46, 40], [70, 20, 78, 40], [88, 20, 96, 40]]) {
        x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke();
      }
      x.strokeStyle = '#c9ae80'; x.lineWidth = 0.7;
      x.beginPath(); x.moveTo(0, 28); x.lineTo(100, 28); x.moveTo(0, 34); x.lineTo(100, 34); x.stroke();
      // charca
      x.fillStyle = '#7fa8b8'; x.beginPath(); x.ellipse(50, 25, 9, 2.6, 0, 0, 6.284); x.fill();
      x.fillStyle = '#a9c9d4'; x.beginPath(); x.ellipse(48, 24.4, 4, 1.2, 0, 0, 6.284); x.fill();
      // espiga seca
      x.strokeStyle = '#b08b4a'; x.lineWidth = 0.9;
      x.beginPath(); x.moveTo(18, 38); x.lineTo(18, 26); x.moveTo(18, 29); x.lineTo(15, 27); x.moveTo(18, 32); x.lineTo(21, 30); x.stroke();
    },
    obra(x) {
      fondo(x, '#dfe9ee', '#e3d9c0');
      x.fillStyle = '#d8cbaa'; x.fillRect(0, 26, 100, 14);
      // zanja
      x.fillStyle = '#2f2a24'; x.beginPath(); x.ellipse(50, 30, 22, 6, 0, 0, 6.284); x.fill();
      x.fillStyle = '#4a4238'; x.beginPath(); x.ellipse(46, 29, 14, 3.4, 0, 0, 6.284); x.fill();
      // excavadora
      x.fillStyle = '#dfa72c'; x.fillRect(64, 18, 18, 8);
      x.fillStyle = '#3a352e'; x.fillRect(68, 14, 9, 5);
      x.fillStyle = '#9fb3bd'; x.fillRect(69, 15, 7, 3.4);
      x.fillStyle = '#2f2a24';
      x.beginPath(); x.arc(68, 27, 3, 0, 6.284); x.fill();
      x.beginPath(); x.arc(78, 27, 3, 0, 6.284); x.fill();
      x.strokeStyle = '#dfa72c'; x.lineWidth = 2.4;
      x.beginPath(); x.moveTo(64, 20); x.lineTo(54, 24); x.lineTo(50, 30); x.stroke();
      // conos
      for (const px of [28, 36, 44]) {
        x.fillStyle = '#e07a2f';
        x.beginPath(); x.moveTo(px, 30); x.lineTo(px + 2, 22); x.lineTo(px + 4, 30); x.closePath(); x.fill();
        x.fillStyle = '#fff'; x.fillRect(px + 0.9, 25.4, 2.2, 1);
      }
    },
    dinero(x) {
      fondo(x, '#e8e2cd', '#dcd3b6');
      // recibo
      x.fillStyle = '#fbf8ee'; x.fillRect(30, 6, 26, 30);
      x.fillStyle = '#e6dfcb'; x.fillRect(30, 6, 26, 4);
      x.fillStyle = '#8d8169';
      for (let i = 0; i < 6; i++) x.fillRect(33, 13 + i * 3.2, i % 2 ? 14 : 20, 1.4);
      x.fillStyle = '#b23a2f'; x.fillRect(33, 30, 12, 2.4);
      // monedas
      for (const [px, py, r] of [[70, 26, 7], [82, 30, 5], [62, 33, 4]]) {
        x.fillStyle = '#c9a24a'; x.beginPath(); x.arc(px, py, r, 0, 6.284); x.fill();
        x.fillStyle = '#e8c876'; x.beginPath(); x.arc(px, py, r * 0.75, 0, 6.284); x.fill();
        x.fillStyle = '#a8862f'; x.font = '700 ' + (r * 1.1).toFixed(1) + 'px "Baloo 2",sans-serif';
        x.textAlign = 'center'; x.fillText('€', px, py + r * 0.42);
      }
      x.textAlign = 'left';
    },
    bicho(x) {
      fondo(x, '#cfe3ea', '#e6e6c8');
      x.fillStyle = '#ded2b6'; x.fillRect(0, 26, 100, 14);
      x.fillStyle = '#cbbfa1';
      for (let i = 0; i < 8; i++) x.fillRect(0, 26 + i * 1.8, 100, 0.5);
      // jabalí
      x.fillStyle = '#4a4038';
      x.beginPath(); x.ellipse(50, 27, 14, 8, 0, 0, 6.284); x.fill();
      x.beginPath(); x.ellipse(62, 23, 6, 5.4, 0, 0, 6.284); x.fill();
      x.beginPath(); x.moveTo(67, 23); x.lineTo(72, 25); x.lineTo(67, 26.4); x.closePath(); x.fill();
      x.fillStyle = '#2f2a24';
      x.fillRect(42, 33, 3, 6); x.fillRect(50, 33, 3, 6); x.fillRect(58, 33, 3, 6);
      x.beginPath(); x.moveTo(36, 26); x.quadraticCurveTo(31, 22, 33, 18); x.lineWidth = 2; x.strokeStyle = '#4a4038'; x.stroke();
      // pelo
      x.strokeStyle = '#2f2a24'; x.lineWidth = 1;
      for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(45 + i * 3, 19.5); x.lineTo(46 + i * 3, 17); x.stroke(); }
      // geranios
      for (const px of [12, 20, 86]) {
        x.fillStyle = '#b5502f'; x.beginPath(); x.arc(px, 24, 2.4, 0, 6.284); x.fill();
        x.fillStyle = '#4a6b46'; x.fillRect(px - 0.3, 25, 0.7, 3);
      }
    },
    fiesta(x) {
      fondo(x, '#3a352e', '#4b453b');
      x.fillStyle = '#f7dd8a22';
      x.beginPath(); x.arc(50, 40, 30, 0, 6.284); x.fill();
      // banderines
      x.strokeStyle = '#8b7f66'; x.lineWidth = 0.7;
      x.beginPath(); x.moveTo(2, 6); x.quadraticCurveTo(50, 16, 98, 6); x.stroke();
      const cols = ['#b5502f', '#dfa72c', '#3f7d4e', '#6a86b8', '#c9739a'];
      for (let i = 0; i < 13; i++) {
        const p = (i + 0.5) / 13, px = 2 + 96 * p, py = 6 + Math.sin(p * Math.PI) * 10;
        x.fillStyle = cols[i % 5];
        x.beginPath(); x.moveTo(px - 1.6, py); x.lineTo(px + 1.6, py); x.lineTo(px, py + 3.4); x.closePath(); x.fill();
      }
      // escenario
      x.fillStyle = '#5b5145'; x.fillRect(26, 24, 48, 16);
      x.fillStyle = '#6b6154'; x.fillRect(26, 24, 48, 3);
      x.fillStyle = '#dfa72c'; x.fillRect(40, 18, 20, 8);
      x.fillStyle = '#3a352e'; x.fillRect(42, 20, 16, 6);
      // luces
      x.fillStyle = '#ffeeb4';
      x.beginPath(); x.arc(34, 22, 1.8, 0, 6.284); x.fill();
      x.beginPath(); x.arc(66, 22, 1.8, 0, 6.284); x.fill();
      // gente
      for (const [px, py, c] of [[14, 34, '#e8e2cd'], [22, 35, '#c9739a'], [78, 34, '#6a86b8'], [86, 35, '#dfa72c']]) {
        x.fillStyle = c; x.beginPath(); x.arc(px, py, 2.4, 0, 6.284); x.fill();
        x.fillRect(px - 1.6, py + 2.2, 3.2, 6);
      }
    }
  };

  function fondo(x, a, b) {
    const g = x.createLinearGradient(0, 0, 0, 40);
    g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 100, 40);
  }

  return { monta };
})();
