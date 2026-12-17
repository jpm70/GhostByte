/* GhostByte · juego.js — motor, jugador, malware, jefe y pantallas.
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var GB = window.GB, E = GB.Entrada, S = GB.Sonido, SP = GB.Sprites;
  var T = 16, W = 480, H = 270, FILAS = GB.FILAS;
  var GRAV = 0.25, VMAX = 2.1, SALTO = 5.1, FASE = 60, RECARGA = 170;

  var lienzo = document.getElementById('juego'), ctx = lienzo.getContext('2d');
  var capaUI = document.getElementById('ui'), ui = capaUI.getContext('2d');
  var uiEsc = 2;
  var logo = new Image(); logo.src = 'img/logo.png';
  var params = new URLSearchParams(location.search);

  /* ---------- guardado ---------- */
  var CLAVE = 'ghostbyte_v1';
  var guardado = (function () {
    try { var g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.niveles) { return g; } } catch (e) {}
    return { abiertos: 1, niveles: {} };
  })();
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) {} }

  /* ---------- pantalla ---------- */
  function ajusta() {
    var e = Math.min(window.innerWidth / W, window.innerHeight / H);
    var w = Math.floor(W * e), h = Math.floor(H * e);
    [lienzo, capaUI].forEach(function (c) { c.style.width = w + 'px'; c.style.height = h + 'px'; });
    uiEsc = Math.max(1, Math.min(4, Math.round(e * (window.devicePixelRatio || 1))));
    capaUI.width = W * uiEsc; capaUI.height = H * uiEsc;
  }
  window.addEventListener('resize', ajusta);
  ajusta();
  ctx.imageSmoothingEnabled = false;

  function texto(s, x, y, o) {
    o = o || {};
    ui.font = (o.negrita ? 'bold ' : '') + (o.tam || 8) + 'px "Trebuchet MS", Verdana, sans-serif';
    ui.textAlign = o.alin || 'left'; ui.textBaseline = 'top';
    if (o.sombra !== false) { ui.fillStyle = 'rgba(0,0,0,0.75)'; ui.fillText(s, x + 0.6, y + 0.6); }
    ui.fillStyle = o.color || '#fff'; ui.fillText(s, x, y);
  }
  function caja(x, y, w, h, fondo, borde) {
    ui.fillStyle = fondo || 'rgba(7,10,25,0.88)'; ui.fillRect(x, y, w, h);
    if (borde) { ui.strokeStyle = borde; ui.lineWidth = 1; ui.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
  }
  function spriteUI(img, x, y, esc) { ui.drawImage(img, x, y, img.width * (esc || 1), img.height * (esc || 1)); }

  /* ---------- fondo ---------- */
  var fondo = (function () {
    var c = SP.lienzo(W, H), x = c.getContext('2d'), s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#050914'); g.addColorStop(1, '#0a2230');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (var i = 0; i < 7; i++) {
      var cw = 30 + rnd() * 50 | 0, ch = 20 + rnd() * 30 | 0, cx = rnd() * (W - cw) | 0, cy = rnd() * (H - ch - 70) | 0;
      x.fillStyle = 'rgba(15,23,42,0.85)'; x.fillRect(cx, cy, cw, ch);
      x.fillStyle = 'rgba(148,163,184,0.16)';
      for (var p = 4; p < cw - 2; p += 5) { x.fillRect(cx + p, cy - 3, 2, 3); x.fillRect(cx + p, cy + ch, 2, 3); }
    }
    for (i = 0; i < 30; i++) {
      var px = Math.floor(rnd() * W), py = Math.floor(rnd() * H);
      x.fillStyle = 'rgba(56,189,248,0.10)';
      for (var k = 0; k < 4; k++) {
        var largo = 20 + rnd() * 60 | 0, sig = rnd() < 0.5 ? -1 : 1;
        if (rnd() < 0.5) { x.fillRect(Math.min(px, px + sig * largo), py, largo, 1); px += sig * largo; }
        else { x.fillRect(px, Math.min(py, py + sig * largo), 1, largo); py += sig * largo; }
      }
      x.fillStyle = 'rgba(56,189,248,0.22)'; x.fillRect(px - 1, py - 1, 3, 3);
    }
    return c;
  })();

  /* ---------- mapa del nivel ---------- */
  var nivel = null, capaNivel = null;
  function celda(tx, ty) { if (tx < 0 || tx >= nivel.ancho) { return '#'; } if (ty < 0 || ty >= FILAS) { return '.'; } return nivel.mapa[ty][tx]; }
  function macizo(c) { return c === '#' || c === 'B'; }
  function solido(tx, ty, fase) { var c = celda(tx, ty); return macizo(c) || (c === 'F' && !fase); }
  function sueloEn(px) {
    var tx = Math.floor(px / T);
    for (var ty = 0; ty < FILAS; ty++) { if (macizo(celda(tx, ty))) { return ty * T; } }
    return FILAS * T;
  }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return h; }
  function pintaNivel() {
    var c = SP.lienzo(nivel.ancho * T, FILAS * T), x = c.getContext('2d');
    for (var ty = 0; ty < FILAS; ty++) {
      for (var tx = 0; tx < nivel.ancho; tx++) {
        var ch = nivel.mapa[ty][tx], px = tx * T, py = ty * T, h = hash(tx, ty);
        if (macizo(ch)) {
          var placa = ch === '#', libre = ty === 0 || !macizo(nivel.mapa[ty - 1][tx]);
          x.fillStyle = placa ? '#0c3b2c' : '#1e293b'; x.fillRect(px, py, T, T);
          x.fillStyle = placa ? '#0a3226' : '#172033'; x.fillRect(px, py + T - 2, T, 2);
          x.fillStyle = placa ? '#c8a24a' : '#475569';
          if (h & 1) { x.fillRect(px + 2 + (h >> 3 & 7), py + 4, 1, 9); }
          if (h & 2) { x.fillRect(px + 2, py + 6 + (h >> 6 & 5), 10, 1); }
          if (h & 4) { x.fillRect(px + 3 + (h >> 9 & 7), py + 9, 2, 2); }
          if (!placa) { x.fillStyle = '#334155'; x.fillRect(px, py, 1, T); x.fillRect(px + T - 1, py, 1, T); }
          if (libre) {
            x.fillStyle = placa ? '#22c55e' : '#38bdf8'; x.fillRect(px, py, T, 2);
            x.fillStyle = placa ? '#15803d' : '#0369a1'; x.fillRect(px, py + 2, T, 1);
          }
        } else if (ch === '=') {
          x.fillStyle = '#94a3b8'; x.fillRect(px, py, T, 3);
          x.fillStyle = '#475569'; x.fillRect(px, py + 3, T, 2);
          x.fillStyle = '#e2e8f0'; x.fillRect(px + 1, py, T - 2, 1);
        } else if (ch === '^') {
          for (var k = 0; k < 4; k++) {
            var bx = px + k * 4;
            x.fillStyle = '#fde047'; x.fillRect(bx + 1, py + 9, 2, 7); x.fillRect(bx, py + 13, 4, 3);
            x.fillStyle = '#fffbe6'; x.fillRect(bx + 1, py + 8, 1, 2);
          }
        }
      }
    }
    return c;
  }

  /* ---------- colisiones con el mapa ---------- */
  function moverX(o, dx, fase) {
    o.x += dx;
    var y0 = Math.floor(o.y / T), y1 = Math.floor((o.y + o.h - 1) / T), tx, ty;
    if (dx > 0) {
      tx = Math.floor((o.x + o.w - 1) / T);
      for (ty = y0; ty <= y1; ty++) { if (solido(tx, ty, fase)) { o.x = tx * T - o.w; return true; } }
    } else if (dx < 0) {
      tx = Math.floor(o.x / T);
      for (ty = y0; ty <= y1; ty++) { if (solido(tx, ty, fase)) { o.x = (tx + 1) * T; return true; } }
    }
    return false;
  }
  function moverY(o, dy, fase) {
    var antes = o.y + o.h;
    o.y += dy;
    var x0 = Math.floor(o.x / T), x1 = Math.floor((o.x + o.w - 1) / T), tx, ty;
    if (dy > 0) {
      ty = Math.floor((o.y + o.h - 1) / T);
      for (tx = x0; tx <= x1; tx++) {
        if (solido(tx, ty, fase) || (celda(tx, ty) === '=' && antes <= ty * T + 0.01)) { o.y = ty * T - o.h; return 'suelo'; }
      }
    } else if (dy < 0) {
      ty = Math.floor(o.y / T);
      for (tx = x0; tx <= x1; tx++) { if (solido(tx, ty, fase)) { o.y = (ty + 1) * T; return 'techo'; } }
    }
    return null;
  }
  function tocaTipo(o, c) {
    for (var ty = Math.floor(o.y / T); ty <= Math.floor((o.y + o.h - 1) / T); ty++) {
      for (var tx = Math.floor(o.x / T); tx <= Math.floor((o.x + o.w - 1) / T); tx++) { if (celda(tx, ty) === c) { return { tx: tx, ty: ty }; } }
    }
    return null;
  }
  function tocaPicos(o) {
    for (var ty = Math.floor(o.y / T); ty <= Math.floor((o.y + o.h - 1) / T); ty++) {
      for (var tx = Math.floor(o.x / T); tx <= Math.floor((o.x + o.w - 1) / T); tx++) {
        if (celda(tx, ty) === '^' && solapa(o, { x: tx * T + 1, y: ty * T + 9, w: 14, h: 7 })) { return true; }
      }
    }
    return false;
  }
  function solapa(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  /* ---------- estado ---------- */
  var pantalla = 'titulo', reloj = 0;
  var mundo = 0, idxNivel = 0, mapaSel = 0, menuSel = 0;
  var jug, ents, balas, parts, cam = 0, camOff = 0, tiempo = 0, respawn, claves, datosTomados, muertes;
  var estado = 'jugando', estadoT = 0, aviso = null, avisoT = 0, sacude = 0, jefe = null, resultado = null;

  function nombreNivel(i) { return GB.MUNDOS[mundo].niveles[i]().nombre; }

  function empiezaNivel(i) {
    idxNivel = i;
    nivel = GB.MUNDOS[mundo].niveles[i]();
    capaNivel = pintaNivel();
    ents = nivel.ents.map(function (e) { return Object.assign({}, e); });
    balas = []; parts = []; tiempo = 0; datosTomados = 0; muertes = 0; sacude = 0;
    claves = []; for (var k = 0; k < nivel.llaves; k++) { claves.push(false); }
    ents.forEach(function (e) {
      if (e.t === 'gusano') { e.w = 14; e.h = 9; e.vx = -0.5; e.vy = 0; e.vivo = true; }
      else if (e.t === 'virus') { e.w = 12; e.h = 12; e.tt = (e.x0 * 7) % 200; e.vivo = true; e.x = e.x0; e.y = e.y0; }
      else if (e.t === 'torreta') { e.w = 14; e.h = 14; e.tt = (e.x * 3) % 100; e.vivo = true; e.dir = -1; }
      else if (e.t === 'movil') { e.h = 6; e.x = e.x0; e.y = e.y0; e.tt = 0; e.ddx = 0; e.ddy = 0; }
      else if (e.t === 'dato') { e.w = 8; e.h = 8; }
      else if (e.t === 'llave') { e.w = 10; e.h = 6; }
      else if (e.t === 'control') { e.w = 12; e.h = 24; e.y = sueloEn(e.x + 6) - 24; e.activo = false; }
      else if (e.t === 'salida') { e.w = 24; e.h = 32; e.y = sueloEn(e.x + 12) - 32; }
    });
    var ix = nivel.inicio * T + 3;
    jug = { x: ix, y: sueloEn(ix + 5) - 14, w: 10, h: 14, vx: 0, vy: 0, suelo: false, dir: 1, coyote: 0, buffer: 0,
      fase: 0, recarga: 0, invul: 0, corazones: 3, anim: 0, plat: null };
    respawn = { x: jug.x, y: jug.y };
    cam = Math.max(0, Math.min(jug.x - W / 2, nivel.ancho * T - W)); camOff = 0;
    jefe = nivel.jefe ? nuevoJefe() : null;
    estado = 'jugando'; pantalla = 'juego';
    ponAviso(nivel.id + '  ' + nivel.nombre, 150, true);
    S.toca(nivel.jefe ? 'jefe' : 'nivel');
  }
  function ponAviso(t, dur, grande) { aviso = { t: t, grande: !!grande }; avisoT = dur || 120; }

  /* ---------- partículas ---------- */
  function chispas(x, y, col, n, fuerza) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (0.5 + Math.random()) * (fuerza || 1.5);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, v: 25 + Math.random() * 20, col: col });
    }
  }

  /* ---------- jugador ---------- */
  function dano(porPicos) {
    var j = jug;
    if (j.invul > 0 || estado !== 'jugando') { return; }
    if (!porPicos && j.fase > 0) { return; }
    j.corazones--; j.invul = 90; j.vy = -3.5; j.vx = -j.dir * 1.6; j.suelo = false; j.plat = null;
    S.sfx('dano'); sacude = 8; chispas(j.x + 5, j.y + 7, '#f43f5e', 8);
    if (j.corazones <= 0) { caido(); }
  }
  function caido() {
    estado = 'caido'; estadoT = 90; muertes++;
    S.sfx('explosion'); chispas(jug.x + 5, jug.y + 7, '#e0f2fe', 24, 2.5);
  }
  function reaparece() {
    var j = jug;
    j.x = respawn.x; j.y = respawn.y; j.vx = 0; j.vy = 0; j.fase = 0; j.recarga = 0; j.invul = 70; j.plat = null;
    estado = 'jugando';
  }
  function caeAlVacio() {
    jug.corazones--; S.sfx('dano'); sacude = 6;
    if (jug.corazones <= 0) { caido(); } else { reaparece(); }
  }

  function actualizaJugador() {
    var j = jug;
    if (j.plat) { moverX(j, j.plat.ddx, j.fase > 0); j.y += j.plat.ddy; }
    var izq = E.pulsa('izq'), der = E.pulsa('der');
    var acel = j.suelo ? 0.3 : 0.2;
    if (izq && !der) { j.vx = Math.max(j.vx - acel, -VMAX); j.dir = -1; }
    else if (der && !izq) { j.vx = Math.min(j.vx + acel, VMAX); j.dir = 1; }
    else { var fr = j.suelo ? 0.3 : 0.06; j.vx = j.vx > 0 ? Math.max(0, j.vx - fr) : Math.min(0, j.vx + fr); }
    if (E.recien('a')) { j.buffer = 7; } else if (j.buffer > 0) { j.buffer--; }
    if (j.suelo) { j.coyote = 7; } else if (j.coyote > 0) { j.coyote--; }
    if (j.buffer > 0 && j.coyote > 0) {
      j.vy = -SALTO; j.buffer = 0; j.coyote = 0; j.suelo = false; j.plat = null; S.sfx('salto');
    }
    if (!E.pulsa('a') && j.vy < -2.2) { j.vy = -2.2; }        // salto más corto si se suelta A
    j.vy = Math.min(j.vy + GRAV, 6);
    if (E.recien('b') && j.recarga === 0) { j.fase = FASE; j.recarga = RECARGA; S.sfx('fantasma'); chispas(j.x + 5, j.y + 7, '#67e8f9', 10); }
    if (j.recarga > 0) { j.recarga--; }
    var enFase = j.fase > 0;
    if (moverX(j, j.vx, enFase)) { j.vx = 0; }
    var antes = j.y + j.h, r = moverY(j, j.vy, enFase);
    j.suelo = false; j.plat = null;
    if (r === 'suelo') { j.vy = 0; j.suelo = true; } else if (r === 'techo') { j.vy = 0.5; }
    if (j.vy >= 0) {
      ents.forEach(function (e) {
        if (e.t === 'movil' && j.x + j.w > e.x && j.x < e.x + e.w && antes <= e.y + 1 && j.y + j.h >= e.y) {
          j.y = e.y - j.h; j.vy = 0; j.suelo = true; j.plat = e;
        }
      });
    }
    if (j.fase > 0) { j.fase--; if (j.fase === 0 && tocaTipo(j, 'F')) { j.fase = 1; } }
    if (j.invul > 0) { j.invul--; }
    if (tocaPicos(j)) { dano(true); }
    if (j.y > FILAS * T + 24) { caeAlVacio(); }
    j.anim += Math.abs(j.vx) > 0.2 ? 0.15 : 0.04;
  }

  /* ---------- malware y objetos ---------- */
  function actualizaEnts() {
    ents.forEach(function (e) {
      if (e.t === 'gusano' && e.vivo) {
        e.vy = Math.min(e.vy + GRAV, 6);
        if (moverX(e, e.vx, false)) { e.vx = -e.vx; }
        else if (e.enSuelo) {
          var fx = e.vx > 0 ? e.x + e.w + 1 : e.x - 1, c = celda(Math.floor(fx / T), Math.floor((e.y + e.h + 2) / T));
          if (!(macizo(c) || c === '=' || c === 'F')) { e.vx = -e.vx; }
        }
        var r = moverY(e, e.vy, false); e.enSuelo = r === 'suelo'; if (e.enSuelo) { e.vy = 0; }
        if (e.y > FILAS * T) { e.vivo = false; }
      } else if (e.t === 'virus' && e.vivo) {
        e.tt++; e.x = e.x0 + Math.sin(e.tt * 0.025) * e.amp; e.y = e.y0 + Math.sin(e.tt * 0.07) * 6;
      } else if (e.t === 'torreta' && e.vivo) {
        e.tt++; e.dir = jug.x + 5 < e.x + 7 ? -1 : 1;
        if (e.tt % 110 === 0 && Math.abs(jug.x - e.x) < 260 && Math.abs(jug.y - e.y) < 100) {
          balas.push({ x: e.x + 7 + e.dir * 8 - 3, y: e.y + 4, vx: e.dir * 1.8, vy: 0, w: 6, h: 6, sp: SP.bala });
          S.sfx('disparo');
        }
      }
    });
  }
  function actualizaMoviles() {
    ents.forEach(function (e) {
      if (e.t !== 'movil') { return; }
      e.tt += e.vel;
      var k = 0.5 - 0.5 * Math.cos(e.tt), nx = e.x0 + e.dx * e.rango * k, ny = e.y0 + e.dy * e.rango * k;
      e.ddx = nx - e.x; e.ddy = ny - e.y; e.x = nx; e.y = ny;
    });
  }
  function actualizaBalas() {
    balas = balas.filter(function (b) {
      b.x += b.vx; b.y += b.vy;
      if (macizo(celda(Math.floor((b.x + b.w / 2) / T), Math.floor((b.y + b.h / 2) / T)))) { chispas(b.x + 3, b.y + 3, '#f9a8d4', 4); return false; }
      if (b.x < cam - 60 || b.x > cam + W + 60 || b.y > H + 20 || b.y < -40) { return false; }
      if (solapa(jug, { x: b.x + 1, y: b.y + 1, w: b.w - 2, h: b.h - 2 }) && jug.fase === 0 && estado === 'jugando') { dano(false); return jug.invul === 90 ? false : true; }
      return true;
    });
  }
  function pisa(e) {
    e.vivo = false;
    jug.vy = E.pulsa('a') ? -5.4 : -3.6;
    S.sfx('pisar'); chispas(e.x + e.w / 2, e.y + e.h / 2, e.t === 'gusano' ? '#4ade80' : e.t === 'virus' ? '#ef4444' : '#94a3b8', 10);
  }
  function choques() {
    var j = jug;
    ents.forEach(function (e) {
      if (e.t === 'dato' || e.t === 'llave') {
        if (!e.tomado && solapa(j, { x: e.x - 2, y: e.y - 3, w: e.w + 4, h: e.h + 6 })) {
          e.tomado = true;
          if (e.t === 'dato') { datosTomados++; S.sfx('dato'); chispas(e.x + 4, e.y + 4, '#93c5fd', 4, 1); }
          else { claves[e.i] = true; S.sfx('llave'); chispas(e.x + 5, e.y + 3, '#fde047', 14); ponAviso('Clave de cifrado ' + claves.filter(Boolean).length + '/' + claves.length, 100); }
        }
      } else if (e.t === 'control') {
        if (!e.activo && solapa(j, e)) {
          ents.forEach(function (o) { if (o.t === 'control') { o.activo = false; } });
          e.activo = true; respawn = { x: e.x, y: e.y + e.h - 14 };
          j.corazones = Math.max(j.corazones, 3);
          S.sfx('control'); ponAviso('Punto de restauración guardado', 90);
        }
      } else if (e.t === 'salida') {
        if (solapa(j, { x: e.x + 6, y: e.y + 6, w: 12, h: 26 })) { completa(); }
      } else if ((e.t === 'gusano' || e.t === 'virus' || e.t === 'torreta') && e.vivo) {
        var caja2 = { x: e.x + 1, y: e.y + 1, w: e.w - 2, h: e.h - 1 };
        if (!solapa(j, caja2) || j.fase > 0) { return; }
        if (j.vy > 0 && j.y + j.h - e.y < 9) { pisa(e); } else { dano(false); }
      }
    });
  }

  /* ---------- jefe: el Gusano ---------- */
  var SEGS = 8, SEP = 12, SUELO_Y = 213;
  function nuevoJefe() {
    var b = { hx: 440, hy: 330, dir: -1, estado: 'presenta', t: 0, golpes: 0, invul: 0, hist: [], segs: [], rotos: 0, vivo: true };
    rastro(b); return b;
  }
  function rastro(b) { b.hist = []; for (var d = 220; d >= 0; d -= 2) { b.hist.push({ x: b.hx, y: b.hy + d }); } }
  function actualizaJefe() {
    var b = jefe; if (!b.vivo) { return; }
    b.t++; if (b.invul > 0) { b.invul--; }
    var vel = 1.4 + b.golpes * 0.28;
    switch (b.estado) {
      case 'presenta': if (b.t === 30) { ponAviso('¡EL GUSANO!', 110, true); } if (b.t > 130) { b.estado = 'emerger'; b.t = 0; } break;
      case 'emerger': b.hy -= 3; if (b.hy <= SUELO_Y) { b.hy = SUELO_Y; b.estado = 'arrastre'; b.t = 0; } break;
      case 'arrastre':
        b.hx += b.dir * vel; b.hy = SUELO_Y + Math.sin(b.t * 0.25) * 1.5;
        if ((b.dir < 0 && b.hx < 70) || (b.dir > 0 && b.hx > 410)) { b.estado = 'alzar'; b.t = 0; }
        break;
      case 'alzar': b.hy -= 2.5; b.hx += b.dir * 0.5; if (b.hy <= 105) { b.estado = 'escupir'; b.t = 0; } break;
      case 'escupir':
        b.hy = 105 + Math.sin(b.t * 0.2) * 2;
        if (b.t === 15 || b.t === 40 || (b.golpes >= 3 && b.t === 65)) {
          var dx = jug.x + 5 - b.hx, dy = jug.y + 7 - b.hy, n = Math.sqrt(dx * dx + dy * dy) || 1;
          balas.push({ x: b.hx - 4, y: b.hy - 4, vx: dx / n * 2.3, vy: dy / n * 2.3, w: 8, h: 8, sp: SP.balaJefe });
          S.sfx('disparo');
        }
        if (b.t > 85) { b.estado = 'hundir'; b.t = 0; }
        break;
      case 'hundir':
        b.hy += 3;
        if (b.hy > SUELO_Y + SEGS * SEP + 40) { b.dir = -b.dir; b.hx = b.dir < 0 ? 440 : 40; b.hy = 330; rastro(b); b.estado = 'emerger'; b.t = 0; }
        break;
      case 'muere':
        if (b.t % 9 === 0) {
          var sg = b.segs[SEGS - 1 - b.rotos] || { x: b.hx, y: b.hy };
          chispas(sg.x, sg.y, '#4ade80', 14, 2.2); S.sfx('explosion'); sacude = 6;
          b.rotos++;
          if (b.rotos > SEGS) {
            b.vivo = false; chispas(b.hx, b.hy, '#fde047', 30, 3);
            ents.push({ t: 'salida', x: 228, w: 24, h: 32, y: sueloEn(240) - 32 });
            ponAviso('¡Gusano eliminado! La salida está abierta', 160);
            S.toca('victoria');
          }
        }
        break;
    }
    if (b.estado !== 'muere') {
      b.hist.push({ x: b.hx, y: b.hy }); if (b.hist.length > 420) { b.hist.shift(); }
      b.segs = []; var acc = 0, k = 1, prev = b.hist[b.hist.length - 1];
      for (var i = b.hist.length - 2; i >= 0 && k <= SEGS; i--) {
        var p = b.hist[i]; acc += Math.sqrt((p.x - prev.x) * (p.x - prev.x) + (p.y - prev.y) * (p.y - prev.y)); prev = p;
        while (k <= SEGS && acc >= k * SEP) { b.segs.push({ x: p.x, y: p.y }); k++; }
      }
    }
    // choques con el jugador
    if (estado !== 'jugando' || b.estado === 'muere' || b.estado === 'presenta') { return; }
    var j = jug, cab = { x: b.hx - 10, y: b.hy - 10, w: 20, h: 20 };
    if (b.hy < 228 && solapa(j, cab)) {
      if (j.vy > 0 && j.y + j.h < b.hy - 2) {
        j.vy = -5.6;
        if (b.invul === 0) {
          b.golpes++; b.invul = 70; S.sfx('golpeJefe'); sacude = 10; chispas(b.hx, b.hy - 8, '#fde047', 16, 2);
          var pequenos = ents.filter(function (e) { return e.t === 'gusano' && e.vivo; }).length;
          if (pequenos < 2 && b.golpes < 6) { ents.push({ t: 'gusano', x: b.hx - 7, y: Math.min(b.hy - 20, 190), w: 14, h: 9, vx: j.x < b.hx ? -0.6 : 0.6, vy: -2, vivo: true }); }
          if (b.golpes >= 6) { b.estado = 'muere'; b.t = 0; balas = []; S.para(); }
        }
      } else if (j.fase === 0) { dano(false); }
      return;
    }
    if (j.fase > 0) { return; }
    for (var s = 0; s < b.segs.length; s++) {
      var g = b.segs[s];
      if (g.y < 230 && solapa(j, { x: g.x - 7, y: g.y - 7, w: 14, h: 14 })) { dano(false); break; }
    }
  }

  /* ---------- final de nivel ---------- */
  function completa() {
    if (estado !== 'jugando') { return; }
    estado = 'saliendo'; estadoT = 70; S.toca('victoria');
    var id = nivel.id, prev = guardado.niveles[id] || { claves: [], tiempo: null, datos: 0 };
    var cl = claves.map(function (v, i) { return v || !!prev.claves[i]; });
    guardado.niveles[id] = { claves: cl, tiempo: prev.tiempo ? Math.min(prev.tiempo, tiempo) : tiempo, datos: Math.max(prev.datos || 0, datosTomados) };
    guardado.abiertos = Math.max(guardado.abiertos, idxNivel + 2);
    guarda();
    resultado = { nivel: nivel, datos: datosTomados, total: nivel.datos, claves: claves.slice(), tiempo: tiempo, muertes: muertes, record: guardado.niveles[id].tiempo === tiempo };
  }

  /* ---------- bucle del juego ---------- */
  function pasoJuego() {
    if (E.recien('start')) { pantalla = 'pausa'; menuSel = 0; S.sfx('menu'); return; }
    if (avisoT > 0) { avisoT--; }
    if (sacude > 0) { sacude--; }
    if (estado === 'jugando') { tiempo++; }
    actualizaMoviles();
    if (estado === 'jugando') { actualizaJugador(); choques(); }
    else if (estado === 'caido') { estadoT--; if (estadoT <= 0) { jug.corazones = 3; reaparece(); } }
    else if (estado === 'saliendo') { estadoT--; jug.vy = Math.max(jug.vy - 0.2, -1.5); jug.y += jug.vy; if (estadoT <= 0) { pantalla = 'resultado'; } }
    actualizaEnts();
    if (jefe) { actualizaJefe(); }
    actualizaBalas();
    parts = parts.filter(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.08; return --p.v > 0; });
    // cámara
    camOff += (jug.dir * 40 - camOff) * 0.04;
    var obj = jug.x + 5 - W / 2 + camOff;
    cam += (obj - cam) * 0.15;
    cam = Math.max(0, Math.min(cam, nivel.ancho * T - W));
  }

  /* ---------- dibujo del juego ---------- */
  function dibujaFuego(cx) {
    var t0 = Math.floor(cx / T), fase = jug.fase > 0;
    if (fase) { ctx.globalAlpha = 0.35; }
    for (var ty = 0; ty < FILAS; ty++) {
      for (var tx = t0; tx <= t0 + 31; tx++) {
        if (celda(tx, ty) !== 'F') { continue; }
        var px = tx * T - cx, py = ty * T, h = hash(tx, ty);
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(px + 1, py + 1, 6, 6); ctx.fillRect(px + 9, py + 1, 6, 6); ctx.fillRect(px + 1, py + 9, 2, 6); ctx.fillRect(px + 5, py + 9, 6, 6); ctx.fillRect(px + 13, py + 9, 2, 6);
        var on = ((reloj >> 2) + h) % 4;
        ctx.fillStyle = on < 2 ? '#fb923c' : '#fdba74';
        ctx.fillRect(px + 2 + (h & 7), py + 2 + on * 2, 3, 3);
        if (celda(tx, ty - 1) !== 'F') {
          ctx.fillStyle = '#f97316';
          for (var k = 0; k < 4; k++) { var a = 2 + ((reloj >> 3) + k + h) % 4; ctx.fillRect(px + k * 4, py - a, 3, a); }
          ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 1 + ((reloj >> 2) + h) % 13, py - 2, 2, 2);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function dibujaJefe(cx) {
    var b = jefe; if (!b.vivo) { return; }
    var blanco = b.invul > 0 && (b.invul >> 2) % 2 === 0, vivos = SEGS - (b.estado === 'muere' ? b.rotos : 0);
    for (var i = Math.min(b.segs.length, vivos) - 1; i >= 0; i--) {
      var g = b.segs[i];
      ctx.drawImage(blanco ? SP.segmentoBlanco : SP.segmento, Math.round(g.x - 10 - cx), Math.round(g.y - 10));
    }
    if (b.estado !== 'muere' || b.rotos <= SEGS) {
      var c = (blanco ? SP.cabezaBlanca : SP.cabeza)[b.dir > 0 ? 0 : 1];
      ctx.drawImage(c, Math.round(b.hx - 13 - cx), Math.round(b.hy - 13));
    }
  }
  function dibujaJuego() {
    var sx = sacude > 0 ? (Math.random() * 4 - 2) | 0 : 0, sy = sacude > 0 ? (Math.random() * 4 - 2) | 0 : 0;
    var cx = Math.round(cam) + sx;
    var fx = -(Math.round(cam * 0.3) % W);
    ctx.drawImage(fondo, fx, 0); ctx.drawImage(fondo, fx + W, 0);
    ctx.save(); ctx.translate(0, sy);
    if (jefe) { dibujaJefe(cx); }
    ctx.drawImage(capaNivel, cx, 0, W, H, 0, 0, W, H);
    dibujaFuego(cx);
    ents.forEach(function (e) {
      var x = Math.round(e.x - cx), y = Math.round(e.y);
      if (x < -40 || x > W + 40) { return; }
      if (e.t === 'movil') {
        ctx.fillStyle = '#0ea5e9'; ctx.fillRect(x, y, e.w, 6);
        ctx.fillStyle = '#7dd3fc'; ctx.fillRect(x, y, e.w, 2);
        ctx.fillStyle = '#075985'; for (var k = 3; k < e.w; k += 6) { ctx.fillRect(x + k, y + 3, 3, 2); }
      } else if (e.t === 'dato' && !e.tomado) {
        ctx.drawImage(SP.dato[(reloj >> 4) % 2], x, y + Math.round(Math.sin((reloj + e.x) * 0.08)));
      } else if (e.t === 'llave' && !e.tomado) {
        ctx.drawImage(SP.llave, x, y + Math.round(Math.sin(reloj * 0.06) * 2));
        if ((reloj >> 3) % 6 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 2, y - 2, 1, 1); }
      } else if (e.t === 'control') {
        ctx.fillStyle = '#64748b'; ctx.fillRect(x + 1, y, 2, e.h);
        ctx.fillStyle = e.activo ? ((reloj >> 4) % 2 ? '#22c55e' : '#4ade80') : '#475569'; ctx.fillRect(x + 3, y + 1, 9, 8);
        ctx.fillStyle = e.activo ? '#052e16' : '#1e293b'; ctx.fillRect(x + 5, y + 2, 5, 3); ctx.fillRect(x + 5, y + 6, 5, 2);
        ctx.fillStyle = '#334155'; ctx.fillRect(x - 1, y + e.h - 2, 6, 2);
      } else if (e.t === 'salida') {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(x, y, e.w, e.h);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(x, y, e.w, 2); ctx.fillRect(x, y, 2, e.h); ctx.fillRect(x + e.w - 2, y, 2, e.h);
        for (var r = 0; r < 4; r++) { var yy = y + 4 + ((reloj >> 1) + r * 7) % 28; ctx.fillStyle = 'rgba(56,189,248,0.6)'; ctx.fillRect(x + 4, yy, e.w - 8, 2); }
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(x + 9, y + 12, 2, 8); ctx.fillRect(x + 11, y + 14, 2, 4); ctx.fillRect(x + 13, y + 15, 2, 2);
      } else if (e.t === 'gusano' && e.vivo) {
        ctx.drawImage(SP.gusano[(reloj >> 3) % 2][e.vx > 0 ? 0 : 1], x - 1, y - 1);
      } else if (e.t === 'virus' && e.vivo) {
        ctx.drawImage(SP.virus[(reloj >> 3) % 2], x - 1, y - 1);
      } else if (e.t === 'torreta' && e.vivo) {
        ctx.drawImage(SP.torreta[(e.tt % 110) > 90 ? 1 : 0][e.dir > 0 ? 0 : 1], x - 1, y);
      }
    });
    balas.forEach(function (b) { ctx.drawImage(b.sp, Math.round(b.x - cx), Math.round(b.y)); });
    // jugador
    var j = jug;
    if (estado !== 'caido' && !(j.invul > 0 && (j.invul >> 2) % 2 === 1)) {
      var fr = j.suelo ? Math.floor(j.anim) % 2 : 1;
      var sp = (j.fase > 0 ? SP.fantasmaFase : SP.fantasma)[fr][j.dir > 0 ? 0 : 1];
      if (j.fase > 0) { ctx.globalAlpha = j.fase < 15 && (j.fase >> 1) % 2 ? 0.3 : 0.6; }
      ctx.drawImage(sp, Math.round(j.x - 3 - cx), Math.round(j.y - 2 + (j.suelo && Math.floor(j.anim) % 2 ? 1 : 0)));
      ctx.globalAlpha = 1;
    }
    parts.forEach(function (p) { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x - cx), Math.round(p.y), 2, 2); });
    ctx.restore();
  }

  function hud() {
    var j = jug;
    for (var i = 0; i < 3; i++) { spriteUI(i < j.corazones ? SP.corazon : SP.corazonVacio, 8 + i * 10, 8); }
    spriteUI(SP.dato[0], 46, 7); texto(String(datosTomados), 57, 7, { tam: 8, negrita: true });
    for (i = 0; i < claves.length; i++) { spriteUI(claves[i] ? SP.llave : SP.llaveGris, 86 + i * 13, 9); }
    // modo fantasma
    var lleno = 1 - j.recarga / RECARGA, bx = 134;
    texto('B', bx, 7, { tam: 7, negrita: true, color: lleno >= 1 ? '#67e8f9' : '#64748b' });
    ui.fillStyle = '#1e293b'; ui.fillRect(bx + 8, 9, 40, 5);
    ui.fillStyle = j.fase > 0 ? '#a5f3fc' : lleno >= 1 ? '#22d3ee' : '#0e7490'; ui.fillRect(bx + 8, 9, 40 * (j.fase > 0 ? j.fase / FASE : lleno), 5);
    texto(nivel.id + ' ' + nivel.nombre, W - 8, 7, { tam: 7, alin: 'right', color: '#cbd5e1' });
    var s = Math.floor(tiempo / 60);
    texto(Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2), W - 8, 17, { tam: 7, alin: 'right', color: '#94a3b8' });
    if (jefe && jefe.vivo && jefe.estado !== 'presenta') {
      caja(W / 2 - 70, H - 20, 140, 13, 'rgba(7,10,25,0.8)', '#14532d');
      texto('EL GUSANO', W / 2 - 64, H - 18, { tam: 7, negrita: true, color: '#86efac' });
      for (i = 0; i < 6; i++) { ui.fillStyle = i < 6 - jefe.golpes ? '#4ade80' : '#334155'; ui.fillRect(W / 2 + 4 + i * 10, H - 16, 8, 5); }
    }
    // pistas
    var pista = null;
    nivel.pistas.forEach(function (p) { if (Math.abs(j.x - p.x) < 90) { pista = p; } });
    if (pista) { caja(W / 2 - 170, 30, 340, 16, 'rgba(7,10,25,0.82)', '#334155'); texto(pista.texto, W / 2, 33, { tam: 7.5, alin: 'center', color: '#e2e8f0' }); }
    if (avisoT > 0 && aviso) {
      ui.globalAlpha = Math.min(1, avisoT / 20);
      if (aviso.grande) { texto(aviso.t, W / 2, 96, { tam: 20, negrita: true, alin: 'center', color: '#fde047' }); }
      else { texto(aviso.t, W / 2, 56, { tam: 9, negrita: true, alin: 'center', color: '#fde047' }); }
      ui.globalAlpha = 1;
    }
    if (estado === 'caido') {
      texto('¡Sistema caído!', W / 2, 110, { tam: 18, negrita: true, alin: 'center', color: '#f87171' });
      texto('Restaurando desde el último punto…', W / 2, 136, { tam: 8, alin: 'center', color: '#e2e8f0' });
    }
  }

  /* ---------- pantallas ---------- */
  function fondoMovil() { var fx = -((reloj >> 1) % W); ctx.drawImage(fondo, fx, 0); ctx.drawImage(fondo, fx + W, 0); }

  function pasoTitulo() {
    if (E.recien('a') || E.recien('start')) { S.desbloquea(); S.sfx('ok'); pantalla = 'mapa'; mapaSel = Math.min(guardado.abiertos, 4) - 1; }
    else if (E.recien('select')) { salirAGhostJuegos(); }
  }
  function dibujaTitulo() {
    fondoMovil();
    var y = 120 + Math.round(Math.sin(reloj * 0.05) * 4);
    ctx.drawImage(SP.fantasma[(reloj >> 4) % 2][0], 224, y, 32, 32);
    texto('GHOSTBYTE', W / 2, 40, { tam: 36, negrita: true, alin: 'center', color: '#e0f2fe' });
    texto('Un fantasma dentro de un ordenador infectado', W / 2, 84, { tam: 9, alin: 'center', color: '#7dd3fc' });
    if ((reloj >> 5) % 2 === 0) { texto('Pulsa A (u OK) para empezar', W / 2, 172, { tam: 10, negrita: true, alin: 'center', color: '#fde047' }); }
    if (!S.activo()) { texto('Sin sonido todavía: pulsa una tecla u OK en el mando de la tele para activarlo', W / 2, 196, { tam: 6.5, alin: 'center', color: '#94a3b8' }); }
    if (logo.complete && logo.naturalWidth) { ui.drawImage(logo, 10, H - 30, 22, 22); }
    texto('Un Fantasma en el Sistema · unfantasmaenelsistema.com', 36, H - 22, { tam: 7, color: '#94a3b8' });
  }

  function pasoMapa() {
    var n = GB.MUNDOS[mundo].niveles.length, abiertos = Math.min(guardado.abiertos, n);
    if (E.recien('izq') && mapaSel > 0) { mapaSel--; S.sfx('menu'); }
    if (E.recien('der') && mapaSel < abiertos - 1) { mapaSel++; S.sfx('menu'); }
    if (E.recien('a')) { S.sfx('ok'); empiezaNivel(mapaSel); }
    else if (E.recien('b')) { pantalla = 'titulo'; S.sfx('menu'); }
    else if (E.recien('select')) { salirAGhostJuegos(); }
  }
  function dibujaMapa() {
    fondoMovil();
    ctx.fillStyle = 'rgba(5,9,20,0.55)'; ctx.fillRect(0, 0, W, H);
    var lista = GB.MUNDOS[mundo].niveles, n = lista.length, abiertos = Math.min(guardado.abiertos, n);
    texto(GB.MUNDOS[mundo].nombre, W / 2, 26, { tam: 16, negrita: true, alin: 'center', color: '#86efac' });
    var x0 = 70, paso = (W - 140) / (n - 1), y = 128;
    ui.fillStyle = '#c8a24a'; ui.fillRect(x0, y - 1, W - 140, 2);
    for (var i = 0; i < n; i++) {
      var x = x0 + i * paso, abierto = i < abiertos, sel = i === mapaSel, niv = lista[i](), g = guardado.niveles[niv.id];
      var lado = sel ? 34 : 28;
      caja(x - lado / 2, y - lado / 2, lado, lado, abierto ? (niv.jefe ? '#3f1d1d' : '#0c3b2c') : '#1f2937', sel ? '#fde047' : abierto ? '#22c55e' : '#374151');
      texto(abierto ? niv.id : '- -', x, y - 5, { tam: 9, negrita: true, alin: 'center', color: abierto ? '#fff' : '#6b7280' });
      if (abierto && !niv.jefe) {
        for (var k = 0; k < 3; k++) { spriteUI(g && g.claves[k] ? SP.llave : SP.llaveGris, x - 17 + k * 12, y + 22); }
      }
      if (g) { SP.disco(ui, x + lado / 2, y - lado / 2, 3.5, '#22c55e'); }
    }
    var actual = lista[mapaSel](), gs = guardado.niveles[actual.id];
    texto(actual.id + ' · ' + actual.nombre, W / 2, 178, { tam: 12, negrita: true, alin: 'center', color: '#fde047' });
    if (gs && gs.tiempo) { var s = Math.floor(gs.tiempo / 60); texto('Mejor tiempo ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2), W / 2, 196, { tam: 8, alin: 'center', color: '#cbd5e1' }); }
    texto('Izquierda / derecha: elegir · A: jugar · B: volver · SELECT: salir a GhostJuegos', W / 2, H - 22, { tam: 7, alin: 'center', color: '#94a3b8' });
  }

  var OPCIONES_PAUSA = ['Continuar', 'Reiniciar nivel', 'Sonido', 'Salir al mapa'];
  function pasoPausa() {
    if (E.recien('arriba')) { menuSel = (menuSel + OPCIONES_PAUSA.length - 1) % OPCIONES_PAUSA.length; S.sfx('menu'); }
    if (E.recien('abajo')) { menuSel = (menuSel + 1) % OPCIONES_PAUSA.length; S.sfx('menu'); }
    if (E.recien('start') || E.recien('b')) { pantalla = 'juego'; return; }
    if (E.recien('a')) {
      S.sfx('ok');
      if (menuSel === 0) { pantalla = 'juego'; }
      else if (menuSel === 1) { empiezaNivel(idxNivel); }
      else if (menuSel === 2) { S.ponMudo(!S.mudo()); }
      else { pantalla = 'mapa'; mapaSel = idxNivel; S.toca('titulo'); }
    }
  }
  function dibujaPausa() {
    dibujaJuego();
    ctx.fillStyle = 'rgba(5,9,20,0.6)'; ctx.fillRect(0, 0, W, H);
    caja(W / 2 - 90, 60, 180, 140, 'rgba(7,10,25,0.92)', '#38bdf8');
    texto('PAUSA', W / 2, 70, { tam: 14, negrita: true, alin: 'center', color: '#7dd3fc' });
    OPCIONES_PAUSA.forEach(function (o, i) {
      var t = o === 'Sonido' ? 'Sonido: ' + (S.mudo() ? 'no' : 'sí') : o;
      texto((i === menuSel ? '> ' : '   ') + t, W / 2 - 60, 100 + i * 22, { tam: 10, negrita: i === menuSel, color: i === menuSel ? '#fde047' : '#e2e8f0' });
    });
  }

  function pasoResultado() {
    if (E.recien('a') || E.recien('start')) {
      S.sfx('ok');
      var n = GB.MUNDOS[mundo].niveles.length;
      if (resultado.nivel.jefe) { pantalla = 'fin'; S.toca('titulo'); }
      else { pantalla = 'mapa'; mapaSel = Math.min(idxNivel + 1, n - 1); S.toca('titulo'); }
    }
  }
  function dibujaResultado() {
    fondoMovil();
    ctx.fillStyle = 'rgba(5,9,20,0.6)'; ctx.fillRect(0, 0, W, H);
    var r = resultado, s = Math.floor(r.tiempo / 60);
    var alto = r.nivel.jefe ? 140 : 180, base = r.nivel.jefe ? 60 : 40;
    caja(W / 2 - 130, base, 260, alto, 'rgba(7,10,25,0.92)', '#22c55e');
    texto(r.nivel.jefe ? '¡Jefe eliminado!' : '¡Nivel desinfectado!', W / 2, base + 12, { tam: 16, negrita: true, alin: 'center', color: '#86efac' });
    texto(r.nivel.id + ' · ' + r.nivel.nombre, W / 2, base + 36, { tam: 9, alin: 'center', color: '#cbd5e1' });
    var y = base + 60;
    if (!r.nivel.jefe) {
      spriteUI(SP.dato[0], W / 2 - 80, y + 1); texto('Paquetes de datos   ' + r.datos + ' / ' + r.total, W / 2 - 66, y, { tam: 9 }); y += 20;
      for (var k = 0; k < 3; k++) { spriteUI(r.claves[k] ? SP.llave : SP.llaveGris, W / 2 - 80 + k * 12, y + 2); }
      texto('Claves de cifrado   ' + r.claves.filter(Boolean).length + ' / 3', W / 2 - 40, y, { tam: 9 }); y += 20;
    }
    texto('Tiempo   ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + (r.record ? '   ¡récord!' : ''), W / 2 - 80, y, { tam: 9, color: r.record ? '#fde047' : '#fff' }); y += 20;
    texto('Caídas del sistema   ' + r.muertes, W / 2 - 80, y, { tam: 9 });
    if ((reloj >> 5) % 2 === 0) { texto('Pulsa A para continuar', W / 2, base + alto - 24, { tam: 9, negrita: true, alin: 'center', color: '#fde047' }); }
  }

  function pasoFin() { if (E.recien('a') || E.recien('start')) { S.sfx('ok'); pantalla = 'mapa'; mapaSel = 3; } }
  function dibujaFin() {
    fondoMovil();
    ctx.drawImage(SP.fantasma[(reloj >> 4) % 2][0], 224, 150 + Math.round(Math.sin(reloj * 0.05) * 4), 32, 32);
    texto('¡Placa base desinfectada!', W / 2, 44, { tam: 18, negrita: true, alin: 'center', color: '#86efac' });
    texto('El malware ha huido por los cables hacia la red…', W / 2, 80, { tam: 9, alin: 'center', color: '#e2e8f0' });
    texto('Mundo 2 · La red — muy pronto', W / 2, 104, { tam: 11, negrita: true, alin: 'center', color: '#7dd3fc' });
    if ((reloj >> 5) % 2 === 0) { texto('Pulsa A para volver al mapa', W / 2, 220, { tam: 9, alin: 'center', color: '#fde047' }); }
  }

  function salirAGhostJuegos() { if (/github\.io$/.test(location.hostname)) { location.href = '/GhostJuegos/'; } }

  /* ---------- bucle principal (60 pasos por segundo fijos) ---------- */
  var ultimo = 0, acumulado = 0, PASO = 1000 / 60;
  function paso() {
    E.actualiza(); reloj++;
    if (pantalla === 'titulo') { pasoTitulo(); }
    else if (pantalla === 'mapa') { pasoMapa(); }
    else if (pantalla === 'juego') { pasoJuego(); }
    else if (pantalla === 'pausa') { pasoPausa(); }
    else if (pantalla === 'resultado') { pasoResultado(); }
    else if (pantalla === 'fin') { pasoFin(); }
  }
  function dibuja() {
    ui.setTransform(1, 0, 0, 1, 0, 0); ui.clearRect(0, 0, capaUI.width, capaUI.height);
    ui.setTransform(uiEsc, 0, 0, uiEsc, 0, 0); ui.imageSmoothingEnabled = false;
    if (pantalla === 'titulo') { dibujaTitulo(); }
    else if (pantalla === 'mapa') { dibujaMapa(); }
    else if (pantalla === 'juego') { dibujaJuego(); hud(); }
    else if (pantalla === 'pausa') { dibujaPausa(); }
    else if (pantalla === 'resultado') { dibujaResultado(); }
    else if (pantalla === 'fin') { dibujaFin(); }
  }
  function bucle(t) {
    if (!ultimo) { ultimo = t; }
    acumulado += Math.min(t - ultimo, 100); ultimo = t;
    var n = 0;
    while (acumulado >= PASO && n < 4) { paso(); acumulado -= PASO; n++; }
    dibuja();
    requestAnimationFrame(bucle);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && pantalla === 'juego') { pantalla = 'pausa'; menuSel = 0; } });

  // ?nivel=1..4 empieza directamente en ese nivel (pruebas)
  if (params.get('nivel')) { var nv = parseInt(params.get('nivel'), 10) - 1; if (nv >= 0 && nv < 4) { guardado.abiertos = Math.max(guardado.abiertos, nv + 1); empiezaNivel(nv); } }
  else { S.toca('titulo'); }
  GB.depura = { estado: function () { return { pantalla: pantalla, estado: estado, jug: jug, jefe: jefe, cam: cam, nivel: nivel && nivel.id, ents: ents }; }, empieza: empiezaNivel };
  requestAnimationFrame(bucle);
})();
