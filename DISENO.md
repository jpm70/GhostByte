# GhostByte — documento de diseño

Juego de plataformas **original** de Un Fantasma en el Sistema, pensado para jugar en la tele con mando (y en el PC con teclado). Personajes, niveles, gráficos y música son propios; no copia ningún juego concreto.

## Historia
El fantasma de la casa se ha colado dentro de un ordenador infectado y lo recorre de punta a punta para limpiarlo. Los enemigos son el malware de los otros juegos de Ghost Academy.

## Controles
| Mando | Teclado | Tele | Acción |
|---|---|---|---|
| Cruceta / stick | Flechas / A-D | Flechas | Correr |
| A | Espacio / Z / Enter | OK | Saltar (más alto cuanto más se mantiene) |
| B (o X, RB, RT) | X / Mayús | Botón rojo | **Modo fantasma**: 1 s atravesando cortafuegos y balas; se recarga solo |
| START | P / Esc | Atrás | Pausa |
| SELECT | Retroceso | — | Salir a GhostJuegos (desde el título o el mapa) |

Caer encima de un enemigo lo elimina. El modo fantasma **no** protege de los picos de tensión ni de caer al vacío.

## Reglas
- 3 corazones. Al perderlos todos («¡Sistema caído!») se vuelve al último **punto de restauración** con los corazones llenos. No hay fin de partida.
- Cada nivel tiene **paquetes de datos** (puntuación) y **3 claves de cifrado** escondidas.
- El progreso (niveles abiertos, claves y mejor tiempo) se guarda en el navegador.

## Mundo 1 — Placa base
| Nivel | Nombre | Qué enseña |
|---|---|---|
| 1-1 | Arranque | Correr, saltar, pisar malware, huecos, picos |
| 1-2 | Bus de datos | Modo fantasma, plataformas móviles |
| 1-3 | Sobretensión | Torretas espía, cortafuegos en pleno salto |
| 1-4 | El Gusano (jefe) | Se arrastra por el suelo: atraviésalo en modo fantasma y salta sobre su cabeza (6 golpes). Cada golpe suelta un gusano pequeño |

## Mundos siguientes (más adelante)
2. **La red** (cintas de paquetes, routers) — jefe: el Troyano.
3. **La nube** (plataformas que se desvanecen, viento) — jefe: el Spyware.
4. **El núcleo** (suelo que quema) — jefe final: el Ransomware.

## Técnica
- Lienzo de 480×270 ampliado a pantalla completa (pixel art). Textos en una segunda capa nítida.
- Sin ficheros externos: dibujos generados en código y música chiptune con Web Audio.
- Mando: Gamepad API; si existe, usa el traductor de mandos de GhostJuegos (`/GhostJuegos/js/mando.js`), así vale cualquier mando USB ya configurado allí.
- Niveles escritos con funciones sencillas en [`js/niveles.js`](js/niveles.js) (`suelo`, `bloque`, `plat`, `fuego`, `picos`, `dato`, `llave`, `gusano`, `virus`, `torreta`, `movil`, `control`, `salida`…).
