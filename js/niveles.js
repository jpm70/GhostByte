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
 * Mundos 2-4:
 *   cinta(x0, x1, dir[, y])      cinta de datos (suelo que empuja: dir 1 → derecha, -1 → izquierda)
 *   trampolin(x[, y]) · nube(x, y, w)   (la nube se deshace al pisarla y vuelve al rato)
 *   laser(x, y0, y1, desfase)    láser vertical que se enciende por turnos (ciclo de 200 pasos)
 *   caja(x[, y]) · espia(x, y) · cifrador(x[, y])
 *   jefe(tipo)                   nivel de jefe: gusano, troyano, spyware, ransomware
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
  P.cinta = function (x0, x1, dir, y) { y = y === undefined ? 14 : y; for (var x = x0; x <= x1; x++) { this.pon(x, y, dir > 0 ? '>' : '<'); } return this; };
  P.trampolin = function (x, y) { this.n.ents.push({ t: 'trampolin', x: x * 16, y: (y === undefined ? 13 : y) * 16 + 8 }); return this; };
  P.nube = function (x, y, w) { this.n.ents.push({ t: 'nube', x0: x * 16, y0: y * 16, w: w * 16 }); return this; };
  P.laser = function (x, y0, y1, desfase) { this.n.ents.push({ t: 'laser', x: x * 16 + 6, y0: y0 * 16, y1: (y1 + 1) * 16, desfase: desfase || 0 }); return this; };
  P.caja = function (x, y) { this.n.ents.push({ t: 'caja', x: x * 16 + 1, y: (y === undefined ? 13 : y) * 16 + 4 }); return this; };
  P.espia = function (x, y) { this.n.ents.push({ t: 'espia', x: x * 16 + 2, y: y * 16 + 2 }); return this; };
  P.cifrador = function (x, y) { this.n.ents.push({ t: 'cifrador', x: x * 16 + 2, y: (y === undefined ? 13 : y) * 16 + 3 }); return this; };
  P.jefe = function (tipo) { this.n.jefe = tipo; return this; };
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
    return n.jefe('gusano').fin();
  }

  /* ================= MUNDO 2 · LA RED ================= */

  // 2-1 Router: cintas de datos y paquetes trampa
  function n21() {
    var n = new Nivel('2-1', 'Router', 210);
    n.inicio(3).suelo(0, 30)
      .pista(3, 'Las cintas de datos te empujan: aprovéchalas para saltar más lejos')
      .cinta(8, 15, 1).datos(9, 14, 11)
      .pista(19, 'Ojo: algunos paquetes son troyanos disfrazados')
      .caja(21).dato(24, 13).dato(25, 13)
      .bloque(27, 11, 3, 3).datos(27, 29, 10)
      .suelo(35, 64)                                            // hueco 31-34
      .cinta(38, 44, -1).plat(40, 11, 3).llave(41, 9)
      .virus(50, 9, 2).caja(54).control(57)
      .pista(59, 'Salto largo: coge carrerilla con la cinta')
      .cinta(60, 64, 1)
      .arco(64, 7, 10)                                          // hueco 65-69 (con la cinta)
      .suelo(70, 100)
      .bloque(74, 12, 2, 2).caja(78).bloque(80, 10, 2, 4).bloque(82, 8, 2, 6).llave(83, 7)
      .gusano(90).gusano(96)
      .suelo(105, 140)                                          // hueco 101-104
      .cinta(108, 120, 1).virus(114, 9, 3).caja(124)
      .plat(128, 11, 3).plat(132, 8, 3).datos(132, 134, 7)
      .control(138)
      .suelo(144, 175)                                          // hueco 141-143
      .cinta(146, 155, -1).gusano(150)
      .bloque(158, 9, 6, 1).fuego(158, 10, 4).fuego(163, 10, 4).llave(160, 13).datos(161, 162, 13)
      .caja(168).virus(172, 9, 2)
      .suelo(179, 209)                                          // hueco 176-178
      .caja(185).datos(188, 193, 11)
      .salida(200);
    return n.fin();
  }

  // 2-2 Fibra óptica: plataformas del bus sobre huecos largos y torretas
  function n22() {
    var n = new Nivel('2-2', 'Fibra óptica', 220);
    n.inicio(3).suelo(0, 18)
      .datos(6, 10, 13).cinta(12, 18, 1)
      .arco(18, 7, 11)                                          // hueco 19-23 (con la cinta)
      .suelo(24, 45).torreta(36).caja(40)
      .plat(28, 11, 2).plat(31, 8, 2).llave(32, 6)
      .control(43)
      .movil(47, 11, 3, 1, 0, 5, 0.03).movil(57, 9, 3, 1, 0, 5, 0.03).virus(56, 5, 2)   // hueco 46-65
      .datos(48, 52, 9).datos(58, 62, 7)
      .suelo(66, 100)
      .cinta(70, 80, -1).gusano(74).gusano(78)
      .plat(83, 11, 3).plat(87, 8, 3).plat(91, 5, 3).llave(92, 3)
      .torreta(97).control(99)
      .suelo(105, 135)                                          // hueco 101-104
      .fuego(110, 0, 14).caja(114).cinta(118, 126, 1).picos(127, 129).datos(126, 130, 10)
      .torreta(133)
      .arco(135, 6, 11)
      .suelo(140, 170)                                          // hueco 136-139
      .caja(145).caja(150).bloque(154, 11, 3, 3).torreta(155, 10)
      .bloque(160, 9, 6, 1).fuego(160, 10, 4).fuego(165, 10, 4).llave(162, 13)
      .control(168)
      .suelo(175, 219)                                          // hueco 171-174
      .cinta(178, 190, 1).virus(186, 9, 3).gusano(195).caja(200).datos(202, 206, 11)
      .salida(210);
    return n.fin();
  }

  // 2-3 Cortafuegos de red: de todo un poco antes del Troyano
  function n23() {
    var n = new Nivel('2-3', 'Cortafuegos de red', 230);
    n.inicio(3).suelo(0, 22)
      .pista(4, 'Con un solo modo fantasma cruzas los dos cortafuegos')
      .fuego(10, 0, 14).fuego(14, 0, 14).datos(11, 13, 13)
      .caja(19)
      .suelo(27, 60)                                            // hueco 23-26
      .cinta(30, 40, -1).torreta(38).virus(44, 9, 2)
      .plat(46, 11, 3).plat(50, 8, 3).llave(51, 6)
      .gusano(56).control(58)
      .fuego(62, 8, 4)                                          // hueco 61-64 con cortafuegos en el aire
      .suelo(65, 100)
      .cinta(68, 76, 1).torreta(80).caja(84)
      .bloque(88, 11, 2, 3).bloque(90, 8, 2, 6).llave(91, 7)
      .virus(96, 9, 2).control(99)
      .suelo(105, 140)                                          // hueco 101-104
      .fuego(108, 0, 14, 2).gusano(112).cinta(115, 125, -1).torreta(122).caja(128)
      .plat(131, 11, 3).plat(135, 8, 3).llave(136, 6)
      .control(139)
      .movil(142, 11, 3, 1, 0, 6, 0.03).movil(153, 9, 3, 1, 0, 4, 0.035)   // hueco 141-160
      .datos(143, 147, 9).datos(153, 156, 7)
      .suelo(161, 229)
      .caja(165).caja(170).torreta(176).cinta(180, 190, 1).picos(191, 192).datos(190, 193, 10)
      .gusano(198).fuego(204, 0, 14).virus(210, 9, 2).datos(212, 216, 11)
      .salida(220);
    return n.fin();
  }

  function n24() {
    var n = new Nivel('2-4', 'El Troyano', 30);
    n.inicio(4).suelo(0, 29).bloque(0, 0, 1, 14).bloque(29, 0, 1, 14);
    return n.jefe('troyano').fin();
  }

  /* ================= MUNDO 3 · LA NUBE ================= */

  // 3-1 Subida: trampolines, nubes que se deshacen y drones espía
  function n31() {
    var n = new Nivel('3-1', 'Subida', 210);
    n.inicio(3).suelo(0, 20)
      .pista(4, 'Los trampolines te lanzan muy alto')
      .trampolin(12).plat(11, 8, 4).datos(11, 14, 7)
      .suelo(25, 30)                                            // hueco 21-24
      .pista(26, 'Las nubes se deshacen al pisarlas: no te pares')
      .nube(32, 12, 3).nube(37, 11, 3)                          // hueco 31-42
      .suelo(43, 70)
      .pista(46, 'El spyware te persigue: písalo o atraviésalo con B')
      .espia(52, 8)
      .trampolin(56).plat(54, 8, 5).llave(56, 6)
      .gusano(62).control(68)
      .suelo(74, 100)                                           // hueco 71-73
      .espia(80, 7).trampolin(85).plat(84, 8, 3).plat(88, 5, 3).datos(88, 90, 4).llave(89, 3)
      .virus(95, 9, 2).control(98)
      .nube(102, 12, 3).nube(107, 10, 3).nube(112, 12, 3).espia(108, 5)   // hueco 101-115
      .suelo(116, 150)
      .gusano(120).trampolin(126).plat(124, 8, 5).datos(124, 128, 7)
      .espia(135, 8).picos(138, 141).datos(138, 141, 10).control(147)
      .movil(152, 11, 3, 1, 0, 5, 0.03).nube(161, 10, 3).nube(166, 12, 3).llave(162, 8)   // hueco 151-170
      .suelo(171, 209)
      .espia(180, 8).virus(186, 9, 2).gusano(192).datos(194, 198, 11)
      .salida(200);
    return n.fin();
  }

  // 3-2 Tormenta de datos: torretas y escaleras de nubes
  function n32() {
    var n = new Nivel('3-2', 'Tormenta de datos', 220);
    n.inicio(3).suelo(0, 16)
      .datos(6, 10, 13).espia(14, 8)
      .nube(18, 12, 3).nube(23, 11, 3).nube(28, 12, 2)         // hueco 17-30
      .suelo(31, 60)
      .torreta(40).trampolin(46).plat(44, 8, 4).llave(46, 5)
      .gusano(52).control(58)
      .movil(62, 12, 2, 0, -1, 5, 0.025).nube(66, 7, 3).nube(71, 9, 3).nube(76, 11, 3).espia(70, 4)   // hueco 61-80
      .suelo(81, 110)
      .torreta(88).picos(92, 94).trampolin(97).plat(96, 8, 3).plat(100, 5, 3).llave(101, 3).datos(96, 98, 7)
      .virus(105, 9, 3).control(108)
      .suelo(115, 150)                                          // hueco 111-114
      .espia(122, 7).gusano(126).espia(132, 7).torreta(140).bloque(143, 11, 3, 3).control(148)
      .nube(152, 12, 3).nube(157, 10, 3).nube(162, 8, 3).nube(167, 10, 3).llave(163, 6).datos(157, 159, 9)   // hueco 151-172
      .suelo(173, 219)
      .torreta(180).espia(188, 8).trampolin(194).plat(193, 8, 3).datos(193, 195, 7).gusano(200).datos(204, 207, 11)
      .salida(210);
    return n.fin();
  }

  // 3-3 Servidor en la nube: cortafuegos, nubes y torretas
  function n33() {
    var n = new Nivel('3-3', 'Servidor en la nube', 230);
    n.inicio(3).suelo(0, 24)
      .fuego(9, 0, 14).espia(16, 8).trampolin(20).plat(19, 8, 4).llave(21, 5)
      .arco(24, 6, 11)
      .suelo(29, 55)                                            // hueco 25-28
      .torreta(36).gusano(40).virus(46, 9, 2).fuego(50, 0, 14).control(53)
      .plat(57, 12, 3).movil(62, 11, 3, 1, 0, 4, 0.03).nube(71, 10, 3).nube(76, 12, 3).espia(68, 5).llave(72, 8)   // hueco 56-79
      .suelo(80, 115)
      .trampolin(84).plat(83, 8, 4).datos(83, 86, 7).torreta(95).espia(100, 7).picos(104, 107).datos(104, 107, 10)
      .gusano(110).control(113)
      .fuego(117, 8, 4)                                         // hueco 116-119 con cortafuegos en el aire
      .suelo(120, 160)
      .espia(126, 7).bloque(130, 11, 2, 3).bloque(132, 8, 2, 6).bloque(134, 5, 2, 9).llave(135, 3)
      .torreta(140).gusano(146).virus(152, 9, 2).control(158)
      .nube(162, 12, 2).nube(166, 10, 2).nube(170, 8, 2).nube(174, 10, 2).nube(178, 12, 2).espia(172, 4)   // hueco 161-180
      .datos(170, 171, 7)
      .suelo(181, 229)
      .torreta(188).trampolin(194).plat(193, 8, 4).datos(193, 196, 7).espia(200, 8).fuego(206, 0, 14).gusano(212).datos(214, 218, 11)
      .salida(222);
    return n.fin();
  }

  function n34() {
    var n = new Nivel('3-4', 'El Spyware', 30);
    n.inicio(4).suelo(0, 29).bloque(0, 0, 1, 14).bloque(29, 0, 1, 14).plat(3, 10, 5).plat(22, 10, 5);
    return n.jefe('spyware').fin();
  }

  /* ================= MUNDO 4 · EL NÚCLEO ================= */

  // 4-1 Kernel: láseres y cifradores
  function n41() {
    var n = new Nivel('4-1', 'Kernel', 210);
    n.inicio(3).suelo(0, 30)
      .pista(4, 'Los láseres queman incluso en modo fantasma: pasa cuando estén apagados')
      .laser(12, 0, 13, 0).laser(18, 0, 13, 60).datos(13, 17, 13)
      .pista(25, 'Los cifradores saltan hacia ti: písalos cuando caigan')
      .cifrador(28)
      .suelo(35, 70)                                            // hueco 31-34
      .cifrador(42).laser(48, 0, 13, 100).plat(51, 11, 3).plat(55, 8, 3).llave(56, 6).torreta(62).control(68)
      .arco(70, 6, 11)
      .suelo(75, 110)                                           // hueco 71-74
      .cifrador(80).cifrador(86).picos(90, 92).datos(90, 92, 10).laser(96, 0, 13, 0).laser(98, 0, 13, 100)
      .virus(103, 9, 2).control(108)
      .movil(112, 11, 3, 1, 0, 5, 0.03).movil(122, 9, 3, 1, 0, 5, 0.03).llave(126, 7)   // hueco 111-130
      .suelo(131, 170)
      .cifrador(136).trampolin(142).plat(141, 8, 4).datos(141, 144, 7).laser(150, 0, 13, 50).torreta(156)
      .bloque(160, 9, 6, 1).fuego(160, 10, 4).fuego(165, 10, 4).llave(162, 13).control(168)
      .suelo(175, 209)                                          // hueco 171-174
      .cifrador(182).laser(188, 0, 13, 0).virus(194, 9, 2).datos(196, 199, 11)
      .salida(202);
    return n.fin();
  }

  // 4-2 Memoria corrupta: cintas, láseres y nubes
  function n42() {
    var n = new Nivel('4-2', 'Memoria corrupta', 220);
    n.inicio(3).suelo(0, 25)
      .cinta(8, 16, 1).laser(19, 0, 13, 0).cifrador(22)
      .suelo(30, 60)                                            // hueco 26-29
      .datos(31, 35, 13).espia(36, 8).cinta(38, 48, -1).cifrador(44).plat(40, 11, 3).plat(44, 8, 3).llave(45, 6)
      .laser(52, 0, 13, 80).torreta(56).control(59)
      .plat(62, 12, 3).movil(67, 10, 3, 1, 0, 4, 0.03).nube(76, 12, 3).espia(72, 5)   // hueco 61-80
      .suelo(81, 115)
      .datos(82, 85, 13).cifrador(86).cifrador(92).trampolin(96).plat(95, 8, 4).plat(99, 5, 3).llave(100, 3)
      .laser(105, 0, 13, 40).caja(110).control(113)
      .fuego(117, 8, 4)                                         // hueco 116-119
      .suelo(120, 160)
      .cinta(124, 136, 1).laser(130, 0, 13, 0).laser(134, 0, 13, 100)
      .torreta(142).espia(148, 7).gusano(152).datos(150, 156, 13).control(158)
      .suelo(165, 219)                                          // hueco 161-164
      .datos(166, 169, 13).cifrador(170).bloque(174, 9, 6, 1).fuego(174, 10, 4).fuego(179, 10, 4).llave(176, 13)
      .laser(186, 0, 13, 0).cifrador(192).torreta(198).virus(204, 9, 2).datos(206, 210, 11)
      .salida(212);
    return n.fin();
  }

  // 4-3 Último sector: todo junto
  function n43() {
    var n = new Nivel('4-3', 'Último sector', 230);
    n.inicio(3).suelo(0, 20)
      .laser(10, 0, 13, 0).laser(14, 0, 13, 70)
      .suelo(25, 60)                                            // hueco 21-24
      .datos(26, 29, 13).cifrador(30).fuego(36, 0, 14).espia(42, 8)
      .cinta(44, 52, 1).plat(46, 11, 3).llave(47, 9).picos(53, 54).datos(52, 55, 10)
      .control(56).torreta(59)
      .fuego(62, 8, 4)                                          // hueco 61-64
      .suelo(65, 100)
      .datos(66, 69, 13).cifrador(70).cifrador(74).laser(78, 0, 13, 0).trampolin(82).plat(81, 8, 4).plat(85, 5, 3).llave(86, 3)
      .virus(92, 9, 3).control(98)
      .plat(102, 12, 3).movil(107, 10, 3, 1, 0, 4, 0.035).nube(115, 8, 3).nube(120, 11, 2).espia(112, 5)   // hueco 101-122
      .suelo(123, 160)
      .cinta(126, 134, -1).cifrador(130).laser(138, 0, 13, 0).laser(140, 0, 13, 100)
      .datos(142, 145, 13).bloque(146, 11, 2, 3).bloque(148, 8, 2, 6).llave(149, 7).torreta(154).control(158)
      .movil(162, 11, 3, 1, 0, 6, 0.03).movil(172, 9, 3, 1, 0, 5, 0.035).espia(170, 5)   // hueco 161-180
      .suelo(181, 229)
      .datos(182, 185, 13).fuego(186, 0, 14).cifrador(190).laser(196, 0, 13, 0).cifrador(200).torreta(206).espia(210, 8).datos(214, 218, 11)
      .salida(222);
    return n.fin();
  }

  function n44() {
    var n = new Nivel('4-4', 'El Ransomware', 30);
    n.inicio(4).suelo(0, 29).bloque(0, 0, 1, 14).bloque(29, 0, 1, 14).plat(5, 10, 4).plat(21, 10, 4);
    return n.jefe('ransomware').fin();
  }

  /* ================= TEMAS (colores) Y MUNDOS ================= */
  // suelo / bloque: [relleno, sombra, pistas, borde de arriba, borde oscuro(, lateral del bloque)]
  var TEMAS = {
    placa: { suelo: ['#0c3b2c', '#0a3226', '#c8a24a', '#22c55e', '#15803d'], bloque: ['#1e293b', '#172033', '#475569', '#38bdf8', '#0369a1', '#334155'],
      fondo: { a: '#050914', b: '#0a2230', chip: 'rgba(15,23,42,0.85)', pin: 'rgba(148,163,184,0.16)', linea: 'rgba(56,189,248,0.10)', punto: 'rgba(56,189,248,0.22)' } },
    red: { suelo: ['#1e1b4b', '#17153a', '#818cf8', '#c084fc', '#7e22ce'], bloque: ['#312e81', '#272466', '#6366f1', '#f0abfc', '#a21caf', '#4338ca'],
      fondo: { a: '#0b0620', b: '#1e0b3a', chip: 'rgba(30,27,75,0.8)', pin: 'rgba(192,132,252,0.18)', linea: 'rgba(232,121,249,0.10)', punto: 'rgba(232,121,249,0.25)' } },
    nube: { suelo: ['#334155', '#1e293b', '#38bdf8', '#f8fafc', '#94a3b8'], bloque: ['#475569', '#334155', '#22d3ee', '#e0f2fe', '#7dd3fc', '#64748b'],
      fondo: { a: '#0c4a6e', b: '#38bdf8', nubes: true, linea: 'rgba(255,255,255,0.10)', punto: 'rgba(255,255,255,0.25)' } },
    nucleo: { suelo: ['#292524', '#1c1917', '#f97316', '#ef4444', '#991b1b'], bloque: ['#3f1d1d', '#2b1111', '#fb923c', '#fca5a5', '#b91c1c', '#7f1d1d'],
      fondo: { a: '#1a0505', b: '#3b0a0a', chip: 'rgba(41,10,10,0.85)', pin: 'rgba(248,113,113,0.18)', linea: 'rgba(239,68,68,0.10)', punto: 'rgba(251,146,60,0.28)' } }
  };

  GB.MUNDOS = [
    { nombre: 'Mundo 1 · Placa base', tema: TEMAS.placa, musica: 'nivel', niveles: [n11, n12, n13, n14],
      fin: ['¡Placa base desinfectada!', 'El malware ha huido por los cables hacia la red…'] },
    { nombre: 'Mundo 2 · La red', tema: TEMAS.red, musica: 'red', niveles: [n21, n22, n23, n24],
      fin: ['¡Red desinfectada!', 'El malware ha escapado a la nube…'] },
    { nombre: 'Mundo 3 · La nube', tema: TEMAS.nube, musica: 'nube', niveles: [n31, n32, n33, n34],
      fin: ['¡Nube desinfectada!', 'Queda el último escondite: el núcleo del sistema…'] },
    { nombre: 'Mundo 4 · El núcleo', tema: TEMAS.nucleo, musica: 'nucleo', niveles: [n41, n42, n43, n44],
      fin: ['¡Sistema limpio!', 'Has eliminado todo el malware del ordenador. ¡Gracias por jugar!'] }
  ];
  GB.FILAS = FILAS;
})();
