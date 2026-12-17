/* GhostByte · niveles.js — los niveles, escritos con funciones sencillas.
 * Coordenadas en CASILLAS de 16 px: x desde la izquierda, y desde arriba (0..16). El suelo normal empieza en y=14.
 * Saltando se sube como mucho 3 casillas y se cruzan huecos de hasta 4-5 casillas.
 *   suelo(x0, x1[, y])          suelo macizo desde y hasta abajo
 *   bloque(x, y, w, h)           bloque macizo (chips)
 *   plat(x, y, w)                plataforma que se atraviesa desde abajo
 *   fuego(x, y, h[, w])          cortafuegos: solo se cruza en modo fantasma
 *   picos(x0, x1[, y])           picos de tensión (y=13: sobre el suelo)
 *   dato(x, y) · datos(x0, x1, y) · arco(x0, n, y)     paquetes de datos
 *   llave(x, y)                  clave de cifrado (3 por nivel)
 *   gusano(x[, y]) · virus(x, y, amplitud) · torreta(x[, y])
 *   movil(x, y, w, dx, dy, recorrido, velocidad)   plataforma móvil (dx/dy: 1, 0 o -1)
 *   inicio(x) · control(x) · salida(x) · pista(x, texto)
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function () {
  'use strict';
  var GB = window.GB = window.GB || {};
  var FILAS = 17;

  function Nivel(id, nombre, ancho) {
    this.n = { id: id, nombre: nombre, ancho: ancho, mapa: [], ents: [], pistas: [], inicio: 3, jefe: false, llaves: 0, datos: 0 };
    for (var y = 0; y < FILAS; y++) { var f = []; for (var x = 0; x < ancho; x++) { f.push('.'); } this.n.mapa.push(f); }
  }
  var P = Nivel.prototype;
  P.pon = function (x, y, c) { if (x >= 0 && x < this.n.ancho && y >= 0 && y < FILAS) { this.n.mapa[y][x] = c; } return this; };
  P.suelo = function (x0, x1, y) { y = y === undefined ? 14 : y; for (var x = x0; x <= x1; x++) { for (var j = y; j < FILAS; j++) { this.pon(x, j, '#'); } } return this; };
  P.bloque = function (x, y, w, h) { for (var i = 0; i < w; i++) { for (var j = 0; j < h; j++) { this.pon(x + i, y + j, 'B'); } } return this; };
  P.plat = function (x, y, w) { for (var i = 0; i < w; i++) { this.pon(x + i, y, '='); } return this; };
  P.fuego = function (x, y, h, w) { w = w || 1; for (var i = 0; i < w; i++) { for (var j = 0; j < h; j++) { this.pon(x + i, y + j, 'F'); } } return this; };
  P.picos = function (x0, x1, y) { y = y === undefined ? 13 : y; for (var x = x0; x <= x1; x++) { this.pon(x, y, '^'); } return this; };
  P.dato = function (x, y) { this.n.ents.push({ t: 'dato', x: x * 16 + 4, y: y * 16 + 4 }); this.n.datos++; return this; };
  P.datos = function (x0, x1, y) { for (var x = x0; x <= x1; x++) { this.dato(x, y); } return this; };
  P.arco = function (x0, n, y) { for (var i = 0; i < n; i++) { this.dato(x0 + i, y - Math.round(Math.sin(i / (n - 1) * Math.PI) * 2)); } return this; };
  P.llave = function (x, y) { this.n.ents.push({ t: 'llave', i: this.n.llaves++, x: x * 16 + 3, y: y * 16 + 5 }); return this; };
  P.gusano = function (x, y) { this.n.ents.push({ t: 'gusano', x: x * 16 + 1, y: (y === undefined ? 13 : y) * 16 + 7 }); return this; };
  P.virus = function (x, y, amp) { this.n.ents.push({ t: 'virus', x0: x * 16 + 2, y0: y * 16 + 2, amp: (amp || 2) * 16 }); return this; };
  P.torreta = function (x, y) { this.n.ents.push({ t: 'torreta', x: x * 16 + 1, y: (y === undefined ? 13 : y) * 16 + 2 }); return this; };
  P.movil = function (x, y, w, dx, dy, rango, vel) { this.n.ents.push({ t: 'movil', x0: x * 16, y0: y * 16, w: w * 16, dx: dx, dy: dy, rango: rango * 16, vel: vel || 0.02 }); return this; };
  P.inicio = function (x) { this.n.inicio = x; return this; };
  P.control = function (x) { this.n.ents.push({ t: 'control', x: x * 16 + 2 }); return this; };
  P.salida = function (x) { this.n.ents.push({ t: 'salida', x: x * 16 - 4 }); return this; };
  P.pista = function (x, texto) { this.n.pistas.push({ x: x * 16, texto: texto }); return this; };
  P.fin = function () { return this.n; };

  /* ================= MUNDO 1 · PLACA BASE ================= */

  // 1-1 Arranque: correr, saltar, pisar malware, huecos y picos
  function n11() {
    var n = new Nivel('1-1', 'Arranque', 210);
    n.inicio(3).suelo(0, 29)
      .pista(2, 'Cruceta o stick para moverte · A para saltar (mantén para saltar más)')
      .datos(7, 11, 11).bloque(14, 12, 2, 2).datos(14, 15, 10).bloque(19, 11, 2, 3).datos(19, 20, 9)
      .arco(28, 7, 10)                                          // hueco 30-32
      .suelo(33, 62)
      .pista(36, 'Salta encima del malware para eliminarlo')
      .gusano(41).gusano(56)
      .plat(44, 11, 4).plat(49, 8, 4).datos(49, 52, 7).llave(51, 5)
      .control(60)
      .suelo(66, 90)                                            // hueco 63-65
      .arco(62, 5, 11)
      .virus(73, 9, 2)
      .bloque(78, 11, 3, 3).bloque(81, 8, 3, 6).datos(81, 83, 7)
      .gusano(87)
      .plat(92, 11, 2).datos(92, 93, 10)                        // hueco 91-94
      .suelo(95, 125)
      .pista(97, 'Cuidado con los picos de tensión')
      .picos(100, 102).datos(100, 102, 10)
      .gusano(108).gusano(116)
      .plat(118, 11, 3).plat(121, 8, 3).llave(122, 6)
      .control(124)
      .suelo(129, 150)                                          // hueco 126-128
      .virus(132, 9, 2)
      .bloque(136, 12, 1, 2).bloque(137, 10, 1, 4).bloque(138, 8, 1, 6).datos(139, 141, 9)
      .gusano(146)
      .arco(150, 6, 11)                                         // hueco 151-154
      .suelo(155, 175)
      .bloque(161, 11, 7, 1).llave(164, 13).gusano(162).datos(161, 167, 10)
      .picos(170, 171)
      .suelo(179, 209)                                          // hueco 176-178
      .gusano(186).datos(186, 190, 11)
      .salida(200);
    return n.fin();
  }

  // 1-2 Bus de datos: modo fantasma y plataformas móviles
  function n12() {
    var n = new Nivel('1-2', 'Bus de datos', 220);
    n.inicio(3).suelo(0, 22)
      .pista(4, 'B: modo fantasma · atraviesa los cortafuegos (se recarga solo)')
      .fuego(10, 0, 14, 2).datos(13, 16, 13).gusano(19)
      // hueco 23-40 con plataformas del bus
      .movil(24, 11, 3, 1, 0, 4, 0.025).movil(34, 9, 3, 1, 0, 3, 0.03)
      .datos(25, 29, 9).datos(34, 37, 7)
      .suelo(41, 70).control(43)
      .bloque(50, 9, 6, 1).fuego(50, 10, 4).fuego(55, 10, 4).llave(52, 13).datos(52, 53, 11)
      .virus(60, 9, 3)
      .pista(64, 'Los cortafuegos también se cruzan corriendo en modo fantasma')
      .fuego(66, 0, 14).gusano(68)
      // hueco 71-90: subir con la plataforma vertical y cruzar
      .movil(72, 12, 2, 0, -1, 5, 0.025).bloque(75, 8, 5, 1).datos(75, 79, 7)
      .movil(81, 8, 3, 1, 0, 4, 0.03).virus(84, 5, 2)
      .suelo(91, 130).control(93)
      .bloque(96, 11, 2, 3).bloque(98, 8, 2, 6).plat(101, 5, 3).llave(102, 3).datos(98, 99, 7)
      .gusano(105).virus(112, 8, 3).gusano(118)
      .fuego(122, 6, 8).datos(121, 124, 13)
      .suelo(135, 219)                                          // hueco 131-134
      .arco(130, 6, 11)
      .picos(138, 150).movil(139, 11, 3, 1, 0, 8, 0.02).datos(140, 148, 9)
      .bloque(153, 9, 5, 1).fuego(153, 10, 4).fuego(157, 10, 4).llave(155, 13)
      .gusano(166).virus(172, 9, 2).control(176)
      .fuego(185, 0, 14, 2).datos(183, 189, 13)
      .gusano(195).gusano(201)
      .salida(210);
    return n.fin();
  }

  // 1-3 Sobretensión: torretas espía y cortafuegos en pleno salto
  function n13() {
    var n = new Nivel('1-3', 'Sobretensión', 230);
    n.inicio(3).suelo(0, 20)
      .pista(4, 'Las torretas espía disparan: salta las balas o atraviésalas en modo fantasma')
      .torreta(16)
      .suelo(25, 50)                                            // hueco 21-24
      .arco(20, 6, 11)
      .picos(29, 31).virus(33, 9, 2).picos(37, 39)
      .plat(35, 11, 2).plat(38, 8, 2).llave(39, 6)
      .bloque(42, 11, 2, 3).torreta(46)
      .control(49)
      .pista(50, 'Usa el modo fantasma en pleno salto')
      .fuego(53, 8, 4)                                          // hueco 51-54 con cortafuegos en el aire
      .suelo(55, 85)
      .gusano(60).plat(62, 11, 3).plat(66, 8, 3).llave(67, 6)
      .bloque(65, 12, 1, 2).torreta(70).picos(74, 76).datos(74, 76, 10).virus(80, 8, 3)
      .control(84)
      .suelo(90, 92)                                            // huecos 86-89 y 93-96
      .fuego(94, 9, 5)
      .suelo(97, 130)
      .gusano(100).gusano(106).picos(110, 113).datos(110, 113, 10)
      .torreta(116).bloque(120, 12, 2, 2).bloque(122, 10, 4, 4).torreta(124, 9)
      .control(128)
      // hueco 131-151 con dos plataformas móviles
      .movil(131, 11, 3, 1, 0, 6, 0.03).movil(142, 9, 3, 1, 0, 5, 0.035).virus(141, 5, 3)
      .datos(133, 137, 9).datos(144, 148, 7)
      .suelo(152, 229)
      .bloque(158, 9, 10, 1).fuego(158, 10, 4).fuego(167, 10, 4).llave(163, 13).datos(160, 165, 13)
      .torreta(172)
      .gusano(178).virus(184, 8, 3).picos(188, 190)
      .fuego(195, 0, 14).gusano(200).torreta(208)
      .datos(212, 216, 11)
      .salida(220);
    return n.fin();
  }

  // 1-4 Jefe: el Gusano
  function n14() {
    var n = new Nivel('1-4', 'El Gusano', 30);
    n.inicio(4).suelo(0, 29).bloque(0, 0, 1, 14).bloque(29, 0, 1, 14);
    var r = n.fin(); r.jefe = true;
    return r;
  }

  GB.MUNDOS = [{ nombre: 'Mundo 1 · Placa base', niveles: [n11, n12, n13, n14] }];
  GB.FILAS = FILAS;
})();
