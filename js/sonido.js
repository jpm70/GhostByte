/* GhostByte · sonido.js — efectos y música chiptune originales, generados con Web Audio (sin ficheros).
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var GB = window.GB = window.GB || {};
  var CLAVE_MUDO = 'ghostbyte_mudo';
  var ac = null, maestro = null, musica = null, efectos = null, ruido = null;
  var mudo = false;
  try { mudo = localStorage.getItem(CLAVE_MUDO) === '1'; } catch (e) {}

  function init() {
    if (ac) { return true; }
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) { return false; }
    try { ac = new C(); } catch (e) { return false; }
    maestro = ac.createGain(); maestro.gain.value = mudo ? 0 : 0.55; maestro.connect(ac.destination);
    musica = ac.createGain(); musica.gain.value = 0.32; musica.connect(maestro);
    efectos = ac.createGain(); efectos.gain.value = 0.6; efectos.connect(maestro);
    var n = Math.floor(ac.sampleRate * 0.6), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) { d[i] = Math.random() * 2 - 1; }
    ruido = buf;
    return true;
  }
  // Los navegadores solo dejan sonar tras una pulsación: se llama en cada tecla / botón
  function desbloquea() { if (init() && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} } }
  function activo() { return !!ac && ac.state === 'running'; }

  var BASE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  function frec(n) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
    if (!m) { return 440; }
    var s = BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) - 4) * 12;
    return 440 * Math.pow(2, s / 12);
  }
  function nota(dest, tipo, f, t, dur, vol, f2) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f2) { o.frequency.exponentialRampToValueAtTime(f2, t + dur); }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function golpe(dest, t, dur, vol, corte, tipo) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = ruido; f.type = tipo || 'lowpass'; f.frequency.value = corte || 2000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t); s.stop(t + dur + 0.02);
  }

  var SFX = {
    salto: function (t) { nota(efectos, 'square', 300, t, 0.13, 0.22, 620); },
    pisar: function (t) { nota(efectos, 'square', 640, t, 0.12, 0.28, 140); golpe(efectos, t, 0.08, 0.2, 3000); },
    dato: function (t) { nota(efectos, 'square', 1318, t, 0.06, 0.16); nota(efectos, 'square', 1976, t + 0.06, 0.1, 0.16); },
    llave: function (t) { ['C6', 'E6', 'G6', 'C7'].forEach(function (n, i) { nota(efectos, 'triangle', frec(n), t + i * 0.07, 0.14, 0.35); }); },
    dano: function (t) { golpe(efectos, t, 0.25, 0.45, 1200); nota(efectos, 'sawtooth', 220, t, 0.25, 0.18, 60); },
    fantasma: function (t) { nota(efectos, 'triangle', 180, t, 0.35, 0.3, 900); nota(efectos, 'sine', 360, t, 0.35, 0.12, 1800); },
    control: function (t) { ['G5', 'C6', 'E6'].forEach(function (n, i) { nota(efectos, 'square', frec(n), t + i * 0.08, 0.12, 0.18); }); },
    disparo: function (t) { nota(efectos, 'square', 900, t, 0.08, 0.1, 280); },
    golpeJefe: function (t) { golpe(efectos, t, 0.4, 0.6, 700); nota(efectos, 'square', 160, t, 0.3, 0.3, 45); },
    explosion: function (t) { golpe(efectos, t, 0.6, 0.6, 500); },
    menu: function (t) { nota(efectos, 'square', 880, t, 0.05, 0.12); },
    muelle: function (t) { nota(efectos, 'square', 180, t, 0.22, 0.2, 980); },
    clang: function (t) { golpe(efectos, t, 0.12, 0.3, 5000, 'highpass'); nota(efectos, 'square', 420, t, 0.12, 0.12, 300); },
    laser: function (t) { nota(efectos, 'sawtooth', 1400, t, 0.18, 0.05, 700); },
    ok: function (t) { nota(efectos, 'square', 660, t, 0.06, 0.16); nota(efectos, 'square', 990, t + 0.06, 0.09, 0.16); }
  };
  function sfx(n) { if (activo() && SFX[n]) { SFX[n](ac.currentTime); } }

  /* ---------- música (corcheas; «-» alarga la nota anterior, «.» silencio) ---------- */
  var BAT = 'k . x . k k x . k . x . k . x x';
  var CANCIONES = {
    nivel: { bpm: 140, canales: [
      { tipo: 'square', vol: 0.11, notas:
        'E5 - C5 E5 A5 - G5 E5  F5 - E5 C5 A4 - C5 .  E5 - G5 E5 C5 - D5 E5  D5 - B4 G4 D5 - . . ' +
        'A5 - G5 E5 C5 E5 A5 -  A5 G5 F5 E5 F5 - C5 .  G5 - E5 C5 G4 C5 E5 G5  B5 - A5 G5 D5 - . .' },
      { tipo: 'triangle', vol: 0.26, notas:
        'A2 . A3 A2 E3 . A2 E3  F2 . F3 F2 C3 . F2 C3  C3 . C4 C3 G3 . C3 G3  G2 . G3 G2 D3 . G2 D3' },
      { tipo: 'ruido', notas: BAT }
    ] },
    jefe: { bpm: 168, canales: [
      { tipo: 'square', vol: 0.11, notas:
        'D5 . D5 F5 . E5 D5 C5  D5 - A4 - . . . .  D5 . D5 F5 . G5 A5 Bb5  A5 - E5 - C#5 - . .' },
      { tipo: 'triangle', vol: 0.28, notas:
        'D2 D3 D2 D3 D2 D3 C3 C#3  D2 D3 D2 D3 Bb1 Bb2 A1 A2  D2 D3 D2 D3 D2 D3 F2 G2  A1 A2 A1 A2 A1 A2 C#3 E3' },
      { tipo: 'ruido', notas: 'k x k x k x k k' }
    ] },
    red: { bpm: 150, canales: [
      { tipo: 'square', vol: 0.1, notas:
        'E5 . E5 G5 . E5 D5 .  B4 - D5 - E5 - . .  E5 . E5 G5 . A5 B5 .  A5 - G5 - E5 - . . ' +
        'C5 . C5 E5 . G5 E5 .  D5 - B4 - G4 - . .  A4 . B4 C5 . D5 E5 .  B4 - - - . . . .' },
      { tipo: 'triangle', vol: 0.27, notas:
        'E2 E3 E2 E3 E2 E3 E2 E3  E2 E3 E2 E3 D2 D3 D2 D3  E2 E3 E2 E3 E2 E3 G2 G3  A2 A3 A2 A3 B1 B2 B1 B2 ' +
        'C3 C3 C2 C3 C3 C2 C3 C2  G2 G2 G1 G2 G2 G1 G2 G1  A2 A3 A2 A3 A2 A3 A2 A3  B1 B2 B1 B2 B1 B2 D#3 F#3' },
      { tipo: 'ruido', notas: 'k . x k k . x .' }
    ] },
    nube: { bpm: 120, canales: [
      { tipo: 'triangle', vol: 0.26, notas:
        'F5 - A5 - C6 - A5 G5  F5 - - - C5 - D5 E5  F5 - A5 - C6 - D6 C6  Bb5 - - - G5 - - - ' +
        'A5 - G5 F5 G5 - A5 -  F5 - D5 - C5 - - -  D5 - E5 - F5 - G5 -  A5 - - - - - . .' },
      { tipo: 'square', vol: 0.05, notas:
        'F3 C4 A3 C4 F3 C4 A3 C4  F3 C4 A3 C4 F3 C4 A3 C4  F3 C4 A3 C4 F3 C4 A3 C4  G2 D3 Bb2 D3 G2 D3 Bb2 D3 ' +
        'F3 C4 A3 C4 F3 C4 A3 C4  D3 A3 F3 A3 D3 A3 F3 A3  Bb2 F3 D3 F3 Bb2 F3 D3 F3  C3 G3 E3 G3 C3 G3 E3 G3' },
      { tipo: 'ruido', notas: 'k . . . x . . .' }
    ] },
    nucleo: { bpm: 156, canales: [
      { tipo: 'square', vol: 0.1, notas:
        'C5 . C5 Eb5 . C5 G5 .  F5 Eb5 D5 - C5 - . .  C5 . C5 Eb5 . F5 G5 .  Ab5 - G5 - F5 - Eb5 D5 ' +
        'Eb5 . Eb5 G5 . Eb5 Bb5 .  Ab5 G5 F5 - Eb5 - . .  D5 . D5 F5 . Ab5 G5 F5  G5 - - - B4 - D5 -' },
      { tipo: 'triangle', vol: 0.28, notas:
        'C2 C3 C2 C3 C2 C3 C2 C3  C2 C3 C2 C3 C2 C3 Bb1 B1  C2 C3 C2 C3 C2 C3 C2 C3  Ab1 Ab2 Ab1 Ab2 F1 F2 G1 G2 ' +
        'Eb2 Eb3 Eb2 Eb3 Eb2 Eb3 Eb2 Eb3  Ab1 Ab2 Ab1 Ab2 Ab1 Ab2 Ab1 Ab2  Bb1 Bb2 Bb1 Bb2 Bb1 Bb2 Bb1 Bb2  G1 G2 G1 G2 G1 G2 B1 D2' },
      { tipo: 'ruido', notas: 'k . x . k k x k' }
    ] },
    titulo: { bpm: 96, canales: [
      { tipo: 'triangle', vol: 0.22, notas: 'E5 - C5 E5 A5 - G5 E5  F5 - E5 C5 A4 - - .  E5 - G5 E5 C5 - D5 E5  D5 - B4 G4 D5 - - -' },
      { tipo: 'square', vol: 0.05, notas: 'A3 E4 A4 E4 A3 E4 A4 E4  F3 C4 F4 C4 F3 C4 F4 C4  C4 G4 C5 G4 C4 G4 C5 G4  G3 D4 G4 D4 G3 D4 G4 B4' }
    ] },
    victoria: { bpm: 200, unaVez: true, canales: [
      { tipo: 'square', vol: 0.14, notas: 'C5 E5 G5 C6 - - E6 - G6 - - - . . . .' },
      { tipo: 'triangle', vol: 0.28, notas: 'C3 . . G2 C3 - - - C3 - - - . . . .' }
    ] }
  };
  var actual = null, temporizador = null, proxima = 0;
  function trocea(s) { return s.trim().split(/\s+/); }
  function toca(nombre) {
    if (actual && actual.nombre === nombre) { return; }
    para();
    var c = CANCIONES[nombre]; if (!c) { return; }
    var largo = 0;
    actual = { nombre: nombre, c: c, paso: 0, canales: c.canales.map(function (ch) { var n = trocea(ch.notas); largo = Math.max(largo, n.length); return { tipo: ch.tipo, vol: ch.vol, notas: n }; }) };
    actual.largo = largo;
    proxima = 0;
    temporizador = setInterval(programa, 25);
  }
  function para() { if (temporizador) { clearInterval(temporizador); } temporizador = null; actual = null; }
  function programa() {
    if (!actual || !activo()) { proxima = 0; return; }
    var c = actual.c, dur = 60 / c.bpm / 2;
    if (proxima < ac.currentTime) { proxima = ac.currentTime + 0.05; }
    while (proxima < ac.currentTime + 0.15) {
      var paso = actual.paso;
      actual.canales.forEach(function (ch) {
        var n = ch.notas[paso % ch.notas.length];
        if (n === '.' || n === '-') { return; }
        if (ch.tipo === 'ruido') {
          if (n === 'k') { nota(musica, 'sine', 150, proxima, 0.12, 0.5, 40); }
          else if (n === 'x') { golpe(musica, proxima, 0.04, 0.12, 7000, 'highpass'); }
          return;
        }
        var k = 1; while (k < 16 && ch.notas[(paso + k) % ch.notas.length] === '-') { k++; }
        nota(musica, ch.tipo, frec(n), proxima, dur * k * 0.92, ch.vol);
      });
      actual.paso++;
      proxima += dur;
      if (c.unaVez && actual.paso >= actual.largo) { para(); return; }
    }
  }
  function ponMudo(v) {
    mudo = v;
    try { localStorage.setItem(CLAVE_MUDO, v ? '1' : '0'); } catch (e) {}
    if (maestro) { maestro.gain.value = v ? 0 : 0.55; }
  }

  GB.Sonido = { desbloquea: desbloquea, activo: activo, sfx: sfx, toca: toca, para: para, mudo: function () { return mudo; }, ponMudo: ponMudo };
})();
