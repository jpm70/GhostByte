/* GhostByte · entrada.js — mando (Gamepad API), teclado del PC y mando de la tele, unificados en acciones:
 * izq, der, arriba, abajo, a (saltar / aceptar), b (modo fantasma / volver), start (pausa), select (salir).
 * Si está el traductor de GhostJuegos (/GhostJuegos/js/mando.js), cualquier mando USB configurado allí
 * llega ya en la distribución estándar.
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var GB = window.GB = window.GB || {};
  var ACCIONES = ['izq', 'der', 'arriba', 'abajo', 'a', 'b', 'start', 'select'];
  var POR_TECLA = {
    ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der',
    ArrowUp: 'arriba', w: 'arriba', W: 'arriba', ArrowDown: 'abajo', s: 'abajo', S: 'abajo',
    ' ': 'a', z: 'a', Z: 'a', k: 'a', K: 'a', Enter: 'a',
    x: 'b', X: 'b', Shift: 'b', j: 'b', J: 'b',
    p: 'start', P: 'start', Escape: 'start', Backspace: 'select'
  };
  // mando de la tele LG: flechas, OK (13), Atrás (461), botón rojo (403)
  var POR_CODIGO = { 37: 'izq', 38: 'arriba', 39: 'der', 40: 'abajo', 13: 'a', 461: 'start', 403: 'b', 27: 'start' };

  var teclas = {}, actual = {}, previo = {}, ultimoPad = false;

  if (window.GJMando) { window.GJMando.instala(window); }

  window.addEventListener('keydown', function (e) {
    var acc = POR_TECLA[e.key] || POR_CODIGO[e.keyCode];
    if (GB.Sonido) { GB.Sonido.desbloquea(); }
    if (acc) { teclas[acc] = true; e.preventDefault(); ultimoPad = false; }
  });
  window.addEventListener('keyup', function (e) {
    var acc = POR_TECLA[e.key] || POR_CODIGO[e.keyCode];
    if (acc) { teclas[acc] = false; e.preventDefault(); }
  });
  window.addEventListener('blur', function () { teclas = {}; });
  window.addEventListener('pointerdown', function () { if (GB.Sonido) { GB.Sonido.desbloquea(); } });

  function leePad() {
    var l = navigator.getGamepads ? navigator.getGamepads() : [], e = {};
    for (var i = 0; i < l.length; i++) {
      var p = l[i];
      if (!p) { continue; }
      var b = function (n) { var x = p.buttons[n]; return !!(x && (x.pressed || x.value > 0.5)); };
      var ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      e.izq = e.izq || b(14) || ax < -0.4;
      e.der = e.der || b(15) || ax > 0.4;
      e.arriba = e.arriba || b(12) || ay < -0.5;
      e.abajo = e.abajo || b(13) || ay > 0.5;
      e.a = e.a || b(0) || b(3);
      e.b = e.b || b(1) || b(2) || b(5) || b(7);
      e.start = e.start || b(9);
      e.select = e.select || b(8);
    }
    return e;
  }

  function actualiza() {
    previo = actual;
    var p = leePad(), algo = false;
    actual = {};
    ACCIONES.forEach(function (k) {
      actual[k] = !!(teclas[k] || p[k]);
      if (p[k]) { algo = true; }
    });
    if (algo) { ultimoPad = true; if (GB.Sonido) { GB.Sonido.desbloquea(); } }
  }

  GB.Entrada = {
    actualiza: actualiza,
    pulsa: function (k) { return !!actual[k]; },
    recien: function (k) { return !!actual[k] && !previo[k]; },
    suelta: function (k) { return !actual[k] && !!previo[k]; },
    conPad: function () { return ultimoPad; }
  };
})();
