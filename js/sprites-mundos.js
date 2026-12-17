/* GhostByte · sprites-mundos.js — dibujos de los mundos 2 a 4 (malware nuevo, objetos y jefes).
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var SP = window.GB.Sprites, lienzo = SP.lienzo, disco = SP.disco;

  function espejo(c) { var d = lienzo(c.width, c.height), x = d.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return d; }
  function par(c) { return [c, espejo(c)]; }
  // silueta blanca (destello al recibir un golpe)
  function blanco(c) {
    var d = lienzo(c.width, c.height), x = d.getContext('2d');
    x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,0.85)'; x.fillRect(0, 0, c.width, c.height);
    return d;
  }
  function r(x, col, a, b, w, h) { x.fillStyle = col; x.fillRect(a, b, w, h); }

  /* ---------- paquete trampa (troyano pequeño) ---------- */
  function caja(despierta) {
    var c = lienzo(14, 12), x = c.getContext('2d');
    r(x, '#1e3a8a', 0, 1, 14, 11); r(x, '#3b82f6', 1, 2, 12, 9); r(x, '#93c5fd', 1, 2, 12, 2);
    r(x, '#facc15', 6, 1, 2, 11); r(x, '#fde68a', 4, 0, 2, 2); r(x, '#fde68a', 8, 0, 2, 2);
    if (despierta) {
      r(x, '#0d0b1e', 2, 5, 3, 3); r(x, '#0d0b1e', 9, 5, 3, 3); r(x, '#ef4444', 3, 6, 1, 1); r(x, '#ef4444', 10, 6, 1, 1);
      r(x, '#0d0b1e', 2, 9, 10, 2); for (var i = 0; i < 5; i++) { r(x, '#fff', 3 + i * 2, 9, 1, 1); }
    }
    return c;
  }

  /* ---------- dron espía ---------- */
  function espia(f) {
    var c = lienzo(16, 12), x = c.getContext('2d');
    r(x, '#6b7280', 0, f ? 2 : 5, 3, 3); r(x, '#6b7280', 13, f ? 2 : 5, 3, 3);
    r(x, '#9ca3af', 0, f ? 2 : 5, 3, 1); r(x, '#9ca3af', 13, f ? 2 : 5, 3, 1);
    disco(x, 8, 6, 5.6, '#111827'); disco(x, 8, 6, 4.6, '#e5e7eb'); disco(x, 8, 6, 2.6, '#dc2626'); disco(x, 8, 6, 1.2, '#0d0b1e');
    r(x, '#fff', 6, 4, 1, 1);
    return c;
  }

  /* ---------- cifrador (candado saltarín) ---------- */
  function cifrador(f) {
    var c = lienzo(12, 13), x = c.getContext('2d'), s = f ? 1 : 0;
    r(x, '#9ca3af', 3, 0 + s, 6, 2); r(x, '#9ca3af', 2, 1 + s, 2, 5); r(x, '#9ca3af', 8, 1 + s, 2, 5);
    r(x, '#7c2d12', 0, 5, 12, 8); r(x, '#f97316', 1, 6, 10, 6); r(x, '#fdba74', 1, 6, 10, 1);
    r(x, '#0d0b1e', 4, 8, 2, 2); r(x, '#0d0b1e', 8, 8, 2, 2); r(x, '#450a0a', 3, 7, 3, 1); r(x, '#450a0a', 8, 7, 3, 1);
    r(x, '#450a0a', 5, 11, 4, 1);
    return par(c);
  }

  /* ---------- trampolín ---------- */
  function trampolin(comp) {
    var c = lienzo(16, 8), x = c.getContext('2d'), top = comp ? 4 : 0;
    r(x, '#334155', 0, 6, 16, 2); r(x, '#64748b', 1, 6, 14, 1);
    for (var y = top + 2; y < 6; y++) { r(x, '#e5e7eb', (y % 2) ? 4 : 9, y, 3, 1); }
    r(x, '#be123c', 1, top, 14, 2); r(x, '#fb7185', 2, top, 12, 1);
    return c;
  }

  /* ---------- balas y objetos de jefe ---------- */
  function onda() { var c = lienzo(12, 10), x = c.getContext('2d'); disco(x, 6, 10, 6.5, '#6d28d9'); disco(x, 6, 10, 4.5, '#c4b5fd'); disco(x, 6, 10, 2, '#f5f3ff'); return c; }
  function archivo() {
    var c = lienzo(12, 14), x = c.getContext('2d');
    r(x, '#0f172a', 0, 0, 12, 14); r(x, '#e2e8f0', 1, 1, 10, 12); r(x, '#94a3b8', 8, 1, 3, 3);
    r(x, '#94a3b8', 2, 3, 5, 1); r(x, '#94a3b8', 2, 5, 7, 1);
    r(x, '#7f1d1d', 4, 7, 4, 1); r(x, '#7f1d1d', 4, 7, 1, 2); r(x, '#7f1d1d', 7, 7, 1, 2); r(x, '#dc2626', 3, 9, 6, 4); r(x, '#fde047', 5, 10, 2, 2);
    return c;
  }
  function balaOjo() { var c = lienzo(8, 8), x = c.getContext('2d'); disco(x, 4, 4, 4, '#a855f7'); disco(x, 4, 4, 1.8, '#faf5ff'); return c; }

  /* ---------- jefe: el Troyano (un regalo con trampa) ---------- */
  function troyano(abierto) {
    var c = lienzo(44, 52), x = c.getContext('2d'), sube = abierto ? -10 : 0, i;
    // cuerpo
    r(x, '#3b0764', 0, 22, 44, 30); r(x, '#7e22ce', 2, 24, 40, 26); r(x, '#a855f7', 2, 24, 4, 26); r(x, '#581c87', 2, 46, 40, 4);
    r(x, '#ca8a04', 19, 24, 6, 26); r(x, '#facc15', 20, 24, 4, 26); r(x, '#ca8a04', 2, 34, 40, 5); r(x, '#facc15', 2, 35, 40, 3);
    if (abierto) {
      r(x, '#1e0333', 3, 22, 38, 9);
      r(x, '#ef4444', 9, 24, 6, 3); r(x, '#ef4444', 29, 24, 6, 3); r(x, '#fecaca', 10, 24, 2, 1); r(x, '#fecaca', 30, 24, 2, 1);
      for (i = 0; i < 7; i++) { r(x, '#f8fafc', 8 + i * 4, 29, 2, 2); }
    }
    // tapa y lazo
    r(x, '#3b0764', 0, 16 + sube, 44, 9); r(x, '#9333ea', 1, 17 + sube, 42, 7); r(x, '#c084fc', 1, 17 + sube, 42, 2);
    r(x, '#ca8a04', 19, 16 + sube, 6, 9); r(x, '#facc15', 20, 17 + sube, 4, 7);
    disco(x, 15, 13 + sube, 4.5, '#ca8a04'); disco(x, 15, 13 + sube, 3, '#fde047'); disco(x, 29, 13 + sube, 4.5, '#ca8a04'); disco(x, 29, 13 + sube, 3, '#fde047');
    r(x, '#ca8a04', 19, 11 + sube, 6, 6);
    if (!abierto) { r(x, '#ef4444', 8, 25, 28, 1); }       // una rendija que brilla
    return c;
  }

  /* ---------- jefe: el Spyware (ojo gigante; el iris se dibuja aparte) ---------- */
  function spyware() {
    var c = lienzo(40, 40), x = c.getContext('2d');
    r(x, '#475569', 19, 0, 2, 4); disco(x, 20, 1.5, 1.8, '#ef4444');
    disco(x, 20, 21, 18.6, '#111827'); disco(x, 20, 21, 17, '#f1f5f9'); disco(x, 17, 17, 9, '#ffffff');
    r(x, '#fca5a5', 5, 22, 6, 1); r(x, '#fca5a5', 8, 23, 4, 1); r(x, '#fca5a5', 30, 14, 5, 1); r(x, '#fca5a5', 28, 30, 6, 1); r(x, '#fca5a5', 26, 31, 3, 1);
    r(x, '#334155', 0, 19, 3, 6); r(x, '#334155', 37, 19, 3, 6);
    return c;
  }

  /* ---------- jefe: el Ransomware (candado gigante) ---------- */
  function ransomware(abierto) {
    var c = lienzo(40, 48), x = c.getContext('2d'), s = abierto ? -6 : 0;
    // grillete
    r(x, '#4b5563', 7, 2 + s, 26, 6); r(x, '#9ca3af', 9, 3 + s, 22, 4); r(x, '#e5e7eb', 10, 3 + s, 18, 1);
    r(x, '#4b5563', 27, 2 + s, 6, 20 - s); r(x, '#9ca3af', 28, 4 + s, 4, 18 - s);
    if (!abierto) { r(x, '#4b5563', 7, 2, 6, 20); r(x, '#9ca3af', 8, 4, 4, 18); }
    else { r(x, '#4b5563', 7, -4, 6, 14); r(x, '#9ca3af', 8, -2, 4, 11); }
    // cuerpo
    r(x, '#7f1d1d', 0, 18, 40, 30); r(x, '#dc2626', 2, 20, 36, 26); r(x, '#f87171', 2, 20, 36, 3); r(x, '#991b1b', 2, 43, 36, 3);
    disco(x, 20, 33, 3.4, '#1c1917'); r(x, '#1c1917', 19, 33, 3, 8);
    if (abierto) {               // aturdido: ojos en espiral
      [[11, 27], [29, 27]].forEach(function (o) { r(x, '#fef08a', o[0] - 2, o[1] - 2, 1, 1); r(x, '#fef08a', o[0] - 1, o[1] - 1, 1, 1); r(x, '#fef08a', o[0], o[1], 1, 1); r(x, '#fef08a', o[0] + 1, o[1] + 1, 1, 1); r(x, '#fef08a', o[0] + 1, o[1] - 2, 1, 1); r(x, '#fef08a', o[0] - 2, o[1] + 1, 1, 1); r(x, '#fef08a', o[0] + 2, o[1] - 2, 1, 1); r(x, '#fef08a', o[0] - 2, o[1] + 2, 1, 1); });
    } else {
      r(x, '#fef08a', 7, 26, 8, 3); r(x, '#fef08a', 25, 26, 8, 3); r(x, '#1c1917', 11, 27, 3, 2); r(x, '#1c1917', 26, 27, 3, 2);
      r(x, '#450a0a', 6, 24, 9, 1); r(x, '#450a0a', 25, 24, 9, 1);
    }
    return c;
  }

  var t0 = troyano(false), t1 = troyano(true), sp = spyware(), r0 = ransomware(false), r1 = ransomware(true);
  SP.caja = [caja(false), caja(true)];
  SP.espia = [espia(0), espia(1)];
  SP.cifrador = [cifrador(0), cifrador(1)];       // [frame][dir]
  SP.trampolin = [trampolin(false), trampolin(true)];
  SP.onda = onda(); SP.archivo = archivo(); SP.balaOjo = balaOjo();
  SP.troyano = [[t0, blanco(t0)], [t1, blanco(t1)]];       // [abierto][destello]
  SP.spyware = [sp, blanco(sp)];
  SP.ransomware = [[r0, blanco(r0)], [r1, blanco(r1)]];     // [aturdido][destello]
})();
