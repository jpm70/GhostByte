# GhostByte

Juego de plataformas original de **[Un Fantasma en el Sistema](https://unfantasmaenelsistema.com)**: el fantasma de la casa se cuela en un ordenador infectado y va limpiándolo de malware, mundo a mundo.

**Jugar:** https://jpm70.github.io/GhostByte/

Hecho para jugarse en la tele con un mando USB (desde [GhostJuegos](https://jpm70.github.io/GhostJuegos/)), pero también funciona en el PC con teclado o mando.

## Controles

| Acción | Mando | Teclado | Mando de la tele |
|---|---|---|---|
| Moverse | Cruceta o stick | Flechas o A / D | Flechas |
| Saltar (mantén para saltar más) | A | Espacio, Z o Intro | OK |
| Modo fantasma | B (también X, RB, RT) | X o Mayús | Botón rojo |
| Pausa | START | P o Esc | Atrás |
| Salir a GhostJuegos | SELECT | Retroceso | — |

El **modo fantasma** dura un segundo: atraviesas cortafuegos, balas y malware. Después se recarga solo (barra azul de arriba).

## Reglas

- 3 corazones. Si los pierdes todos, el sistema «se cae» y vuelves al último **punto de restauración** con la vida llena. No hay fin de partida.
- Cada nivel tiene 3 **claves de cifrado** escondidas y muchos **paquetes de datos**. El progreso, las claves y el mejor tiempo se guardan en el navegador.
- Se elimina el malware saltándole encima. Los picos de tensión hacen daño incluso en modo fantasma.

## Los cuatro mundos

Cada mundo tiene 3 niveles y un jefe. Al vencer al jefe se abre el mundo siguiente (en el mapa: arriba / abajo para cambiar de mundo).

| Mundo | Novedad | Jefe |
|---|---|---|
| **1 · Placa base** | correr, saltar, modo fantasma, plataformas móviles, torretas | **El Gusano**: se arrastra, se alza y escupe. Pisa su cabeza 6 veces. |
| **2 · La red** | cintas de datos que empujan, paquetes trampa (troyanos disfrazados) | **El Troyano**: un regalo que salta y hace temblar el suelo. Písalo cuando se abra. |
| **3 · La nube** | trampolines, nubes que se deshacen, drones espía que te persiguen | **El Spyware**: un ojo que vigila desde arriba. Písalo cuando baje a mirarte. |
| **4 · El núcleo** | láseres por turnos (queman incluso en modo fantasma), cifradores saltarines | **El Ransomware**: cifra archivos desde arriba. Coge la clave de descifrado y písalo aturdido. |

En total hay 36 claves de cifrado escondidas.

## Técnica

- HTML + JavaScript sin dependencias ni ficheros externos: los gráficos se dibujan en código (pixel art a 480×270) y la música y los efectos se generan con Web Audio.
- Funciona en navegadores antiguos (como el de las teles LG con webOS 4.5).
- Si está disponible, usa el traductor de mandos de GhostJuegos para que cualquier mando USB configurado allí funcione igual.
- Los niveles están en `js/niveles.js`, escritos con funciones sencillas (`suelo`, `plat`, `fuego`, `cinta`, `nube`, `laser`, `gusano`…), y el diseño completo en [DISENO.md](DISENO.md).
- Para probar un nivel directamente: `?nivel=2-3` (mundo 2, nivel 3); `?nivel=1` … `?nivel=4` son los del mundo 1.

## Licencia

MIT © Un Fantasma en el Sistema
