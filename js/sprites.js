/* GhostByte · sprites.js — todos los dibujos del juego, generados en código (pixel art).
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var GB = window.GB = window.GB || {};

  function lienzo(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function deTexto(filas, paleta) {
    var h = filas.length, w = filas[0].length, c = lienzo(w, h), x = c.getContext('2d');
    for (var j = 0; j < h; j++) {
      for (var i = 0; i < w; i++) {
        var ch = filas[j].charAt(i);
        if (ch !== '.' && paleta[ch]) { x.fillStyle = paleta[ch]; x.fillRect(i, j, 1, 1); }
      }
    }
    return c;
  }
  function espejo(c) {
    var d = lienzo(c.width, c.height), x = d.getContext('2d');
    x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0);
    return d;
  }
  // círculo «pixelado» (sin suavizado)
  function disco(x, cx, cy, r, col) {
    x.fillStyle = col;
    for (var j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) {
      for (var i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
        var dx = i + 0.5 - cx, dy = j + 0.5 - cy;
        if (dx * dx + dy * dy <= r * r) { x.fillRect(i, j, 1, 1); }
      }
    }
  }
  function par(c) { return [c, espejo(c)]; }   // [mirando a la derecha, a la izquierda]

  /* ---------- el fantasma ---------- */
  var CUERPO = [
    '................',
    '.....oooooo.....',
    '...oowwwwwwoo...',
    '..owwwwwwwwwwo..',
    '.owwwwwwwwwwwwo.',
    '.owwwwwwkwwkwwo.',
    '.owwwwwwkwwkwwo.',
    '.owwwwwwwwwwwwo.',
    '.owwwwwcwwwwcwo.',
    '.owwwwwwwwwwwwo.',
    '.oswwwwwwwwwwwo.',
    '.osswwwwwwwwwso.',
    '.ossswwwwwwssso.',
    '.osssssssssssso.'
  ];
  var BAJOS = [
    ['.osso.osso.osso.', '..oo...oo...oo..'],
    ['.os.osso.osso.so', '.o...oo...oo...o']
  ];
  var P_FANTASMA = { o: '#1b1640', w: '#f4f6ff', s: '#b8c4ee', k: '#0d0b1e', c: '#ff8fb1' };
  var P_FASE = { o: '#0e7490', w: '#a5f3fc', s: '#67e8f9', k: '#083344', c: '#cffafe' };
  function fantasma(p) { return BAJOS.map(function (b) { return par(deTexto(CUERPO.concat(b), p)); }); }

  /* ---------- malware ---------- */
  function gusano(f) {
    var c = lienzo(16, 10), x = c.getContext('2d'), o = f ? 1 : 0;
    [[3, 6 - o, 3], [7.5, 5 + o, 3.4]].forEach(function (s) { disco(x, s[0], s[1], s[2] + 1, '#052e16'); });
    disco(x, 12, 5, 5, '#052e16');
    [[3, 6 - o, 3], [7.5, 5 + o, 3.4]].forEach(function (s) { disco(x, s[0], s[1], s[2], '#4ade80'); x.fillStyle = '#166534'; x.fillRect(Math.round(s[0]) - 1, Math.round(s[1]) + 1, 2, 1); });
    disco(x, 12, 5, 4, '#4ade80');
    x.fillStyle = '#fff'; x.fillRect(12, 2, 3, 3); x.fillStyle = '#0d0b1e'; x.fillRect(13, 3, 2, 2);
    x.fillStyle = '#991b1b'; x.fillRect(13, 6, 3, 1);
    return par(c);
  }
  function virus(f) {
    var c = lienzo(14, 14), x = c.getContext('2d');
    x.fillStyle = '#fca5a5';
    var pinchos = f ? [[7, 0], [7, 13], [0, 7], [13, 7]] : [[2, 2], [11, 2], [2, 11], [11, 11]];
    pinchos.forEach(function (p) { x.fillRect(p[0] - (p[0] > 7 ? 1 : 0), p[1] - (p[1] > 7 ? 1 : 0), 2, 2); });
    disco(x, 7, 7, 5.6, '#450a0a'); disco(x, 7, 7, 4.6, '#ef4444');
    x.fillStyle = '#fff'; x.fillRect(4, 5, 2, 3); x.fillRect(8, 5, 2, 3);
    x.fillStyle = '#0d0b1e'; x.fillRect(5, 6, 1, 2); x.fillRect(9, 6, 1, 2);
    x.fillStyle = '#7f1d1d'; x.fillRect(5, 10, 4, 1);
    return c;
  }
  function torreta(luz) {
    var c = lienzo(16, 14), x = c.getContext('2d');
    disco(x, 8, 8, 6.5, '#0f172a'); disco(x, 8, 8, 5.5, '#64748b');
    x.fillStyle = '#0f172a'; x.fillRect(0, 9, 16, 5); x.fillStyle = '#334155'; x.fillRect(1, 10, 14, 4);
    x.fillStyle = '#94a3b8'; x.fillRect(2, 10, 12, 1);
    disco(x, 11, 7, 2.6, '#0f172a'); disco(x, 11, 7, 1.8, luz ? '#fecaca' : '#ef4444');
    return par(c);
  }
  function bala(r, col, centro) {
    var c = lienzo(r * 2, r * 2), x = c.getContext('2d');
    disco(x, r, r, r, col); disco(x, r, r, r * 0.45, centro);
    return c;
  }

  /* ---------- objetos ---------- */
  var P_DATO = { b: '#1e3a8a', c: '#60a5fa', w: '#e0f2fe' };
  var DATO = [
    ['...bb...', '..bccb..', '.bcwccb.', 'bcwccccb', 'bccccccb', '.bccccb.', '..bccb..', '...bb...'],
    ['...bb...', '...cb...', '..bwcb..', '..bccb..', '..bccb..', '..bccb..', '...cb...', '...bb...']
  ];
  var LLAVE = ['.yyyy.....', 'yoooy.....', 'yo.oyyyyyy', 'yoooy..y.y', '.yyyy.....'];
  var CORAZON = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];

  /* ---------- jefe: el Gusano ---------- */
  function segmento(blanco) {
    var c = lienzo(20, 20), x = c.getContext('2d');
    disco(x, 10, 10, 9.6, blanco ? '#e2e8f0' : '#052e16');
    disco(x, 10, 10, 8.4, blanco ? '#ffffff' : '#22c55e');
    disco(x, 9, 8, 5, blanco ? '#ffffff' : '#4ade80');
    if (!blanco) { x.fillStyle = '#166534'; x.fillRect(4, 13, 12, 2); x.fillRect(6, 16, 8, 1); }
    return c;
  }
  function cabeza(blanco) {
    var c = lienzo(26, 26), x = c.getContext('2d');
    disco(x, 13, 13, 12.6, blanco ? '#e2e8f0' : '#052e16');
    disco(x, 13, 13, 11.4, blanco ? '#ffffff' : '#22c55e');
    disco(x, 12, 11, 7, blanco ? '#ffffff' : '#4ade80');
    disco(x, 17, 9, 4, '#ffffff'); disco(x, 18.5, 9.5, 2, '#0d0b1e');
    x.fillStyle = '#ef4444'; x.fillRect(16, 4, 6, 2);                     // ceño
    x.fillStyle = '#450a0a'; x.fillRect(14, 16, 11, 5);                   // boca
    x.fillStyle = '#f8fafc'; for (var i = 0; i < 4; i++) { x.fillRect(15 + i * 3, 16, 2, 2); x.fillRect(16 + i * 3, 19, 2, 2); }
    return par(c);
  }

  GB.Sprites = {
    lienzo: lienzo, disco: disco,
    fantasma: fantasma(P_FANTASMA),           // [frame][0 derecha | 1 izquierda]
    fantasmaFase: fantasma(P_FASE),
    gusano: [gusano(0), gusano(1)],           // [frame][dir]
    virus: [virus(0), virus(1)],
    torreta: [torreta(false), torreta(true)], // [luz][dir]
    bala: bala(3, '#f472b6', '#fff1f2'),
    balaJefe: bala(4, '#a3e635', '#f7fee7'),
    dato: DATO.map(function (f) { return deTexto(f, P_DATO); }),
    llave: deTexto(LLAVE, { y: '#facc15', o: '#a16207' }),
    llaveGris: deTexto(LLAVE, { y: '#3f3f46', o: '#27272a' }),
    corazon: deTexto(CORAZON, { r: '#f43f5e' }),
    corazonVacio: deTexto(CORAZON, { r: '#3f3f46' }),
    segmento: segmento(false), segmentoBlanco: segmento(true),
    cabeza: cabeza(false), cabezaBlanca: cabeza(true)
  };
})();
