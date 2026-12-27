# La Urraca: plan de implementación

Juego web de persecución y geografía, en español, para móvil y Mac. Uso personal, sin ánimo de lucro.

## 1. Qué es

Eres agente de la **Oficina Meridiano**. **La Bandada**, un grupo de ladrones con alias de pájaro, roba objetos disparatados por todo el mundo. Los dirige **la Urraca**, que solo se lleva cosas que brillan.

Es un juego original del género que te gustaba. Nombre, personajes, dibujos, textos, pantallas y música son propios.

## 2. Reglas

**Caso**
1. Aviso: qué han robado, dónde y cuántas horas hay.
2. En cada ciudad hay 4 lugares para investigar. Cada visita cuesta 2 h.
3. Los testigos dan pistas del siguiente destino y rasgos del ladrón.
4. Se vuela a uno de 4 destinos (5 en rangos altos). El vuelo cuesta 3 h + 1 h por cada 800 km.
5. Se rellenan los rasgos en el fichero de la Oficina. Con un único candidato, y 3 rasgos contados por testigos (4 desde el tercer rango), se puede pedir la orden (2 h).
6. En la última ciudad hay que deducir en qué lugar se esconde el ladrón.
7. Con la orden correcta, se detiene. Sin orden, o con la equivocada, escapa y el caso se pierde.

**Tiempo:** empieza el lunes a las 8:00. De 23:00 a 7:00 se duerme automáticamente. El plazo se calcula simulando la ruta ideal y multiplicándola por un margen: 1,90 en el primer rango y 1,27 en el último.

**Ciudad equivocada:** nadie ha visto nada. Siempre se puede volver a la ciudad anterior.

**Pistas:** fáciles, difíciles y automáticas (moneda, idioma, bandera). El rango decide la mezcla. Cada ciudad de la ruta garantiza al menos 2 pistas que solo valen para un destino.

**Campaña:** 10 rangos, que se alcanzan con 0, 1, 2, 4, 6, 8, 10, 12, 15 y 18 casos resueltos. Las rutas pasan de 3 a 8 vuelos. Hay 2 golpes especiales (tras 5 y 11 casos) y el caso final de la Urraca (tras 18). Después se puede seguir jugando sin fin.

## 3. Contenido

| Contenido | Cantidad |
|---|---:|
| Ciudades, cada una con su escena | 43 |
| Pistas escritas (5 por ciudad) | ~215, más las automáticas |
| Miembros de La Bandada | 20 + la Urraca |
| Objetos robados (museo) | 43 + 3 especiales |
| Tipos de lugar, con sus testigos | 10 |

**Ciudades**
- Europa: Madrid, París, Londres, Roma, Atenas, Estambul, Moscú, Berlín, Ámsterdam, Lisboa, Viena, Reikiavik.
- África: El Cairo, Marrakech, Nairobi, Ciudad del Cabo, Tombuctú, Antananarivo.
- Asia: Tokio, Pekín, Agra, Katmandú, Bangkok, Siem Reap, Singapur, Samarcanda, Petra, Seúl, Ulán Bator, Dubái.
- América: Nueva York, San Francisco, Toronto, Ciudad de México, La Habana, Cartagena, Cusco, Río de Janeiro, Buenos Aires, Ushuaia, Isla de Pascua.
- Oceanía: Sídney, Auckland.

**Rasgos de cada ladrón:** pelo, afición, antojo, seña y vehículo. La combinación es única por persona.

**Almanaque:** ficha de cada ciudad con país, moneda, idioma, bandera y qué se va a hacer allí. Toda pista debe poder resolverse leyéndolo. No tiene buscador dentro de los textos, para no regalar la respuesta.

## 4. Aspecto

- Cartel de viajes de mediados del siglo XX: formas planas, colores cálidos sobre azul petróleo.
- Escritorio: cartel de la ciudad a la izquierda, panel de investigación a la derecha.
- Móvil: cartel arriba, lugares en cuadrícula, barra de acciones fija abajo.
- Cabecera tipo panel de salidas de aeropuerto con ciudad, hora y tiempo restante.
- La escena cambia de día a noche según el reloj del juego.
- Retratos de ladrones y testigos compuestos por piezas.
- Música y efectos sintetizados en el navegador, con botón de silencio.

**Imágenes:** cada ciudad busca `img/ciudades/<id>.jpg`, según una lista de imágenes disponibles. Si no está, se usa la escena vectorial. Así el juego está completo desde el primer día y se puede ilustrar poco a poco.

## 5. Técnica

HTML, CSS y JavaScript con módulos nativos. Sin framework, sin compilación, sin servidor y sin IA en marcha. La partida se guarda en el navegador de cada dispositivo (no se sincroniza entre móvil y Mac). Se puede instalar en la pantalla de inicio y funciona sin conexión.

```
index.html · estilos.css · manifest.webmanifest · sw.js
js/datos/ciudades.js   ciudades, pistas y objetos
js/datos/banda.js      ladrones y rasgos
js/datos/textos.js     lugares, testigos, rangos, casos especiales
js/motor.js            reglas puras, sin pantalla, estado serializable
js/escenas.js          escenas vectoriales de las ciudades
js/retratos.js         caras
js/mapa.js             mapamundi y animación de vuelo
js/audio.js            música y efectos
js/main.js             pantallas y guardado
pruebas/motor.test.mjs
```

## 6. Reparto del trabajo

| Fase | Quién | Entrega |
|---|---|---|
| A. Contratos: forma de los datos y funciones del motor | Opus | Archivos de datos con 2 ciudades de ejemplo |
| B1. Contenido completo | Sonnet | `js/datos/*` |
| B2. Motor y pruebas | Sonnet | `motor.js`, `pruebas/` |
| B3. Escenas, retratos y mapa | Sonnet | `escenas.js`, `retratos.js`, `mapa.js` |
| C. Pantallas, estilos, audio, instalación | Sonnet | Resto de archivos |
| D. Revisión de datos geográficos, arte y código | Opus | Correcciones |
| E. Pruebas en navegador y publicación | Opus | Web en línea |

B1, B2 y B3 van en paralelo porque no comparten archivos.

## 7. Cuándo está terminado

- Miles de casos simulados: todos tienen solución y siempre se puede volver a la ruta.
- Los rasgos disponibles en cada caso identifican a un solo ladrón.
- Un jugador automático que acierta siempre llega a tiempo en todos los rangos.
- Ninguna pista nombra su ciudad o su país, y todas están en el almanaque.
- Un caso ganado y uno perdido, jugados en el navegador a tamaño móvil y escritorio, sin errores de consola.
- Recargar a mitad de caso conserva la partida.
- La web publicada carga y se puede jugar.

## 8. Publicación

- Cuenta: `abelguevaralanda`. No se toca la del trabajo ni se usa el correo de empresa en los commits.
- Repositorio público `la-urraca`, porque GitHub Pages gratuito lo exige.
- Dirección prevista: https://abelguevaralanda.github.io/la-urraca/
- La web pide a los buscadores que no la indexen, pero cualquiera con el enlace puede entrar.
