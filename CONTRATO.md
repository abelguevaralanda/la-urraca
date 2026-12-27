# Contratos entre módulos

Datos: leer `js/datos/*.js` (no modificar). Módulos ES nativos, sin dependencias ni compilación. Todo texto visible, en español. Las rutas, siempre relativas (`./`): se publica en un subdirectorio.
Juego ORIGINAL: nada de nombres, personajes, frases, pantallas, trazos ni música de juegos existentes (en particular, ni gabardina ni sombrero rojos).

## js/motor.js (puro: sin DOM, sin Date, sin Math.random salvo como rng por defecto)
Carrera: `{nombre, resueltos, perdidos, presos:[id], museo:[{objeto,ciudad,ladron}], hechos:['golpe1'...], racha}`
Caso (JSON serializable): `{tipo:'normal'|'golpe1'|'golpe2'|'final', titulo, texto, objeto, ladron, ruta:[ids], rango, t, plazo, ciudad, anterior, lugares:{ciudad:[4 ids]}, destinos:{ciudad:[ids]}, visitados:{'ciudad:lugar':{testigo,texto,clase}}, escondite, orden:null|ladronId, notas:[{ciudad,lugar,testigo,t,texto,clase}], estado:'abierto'|'ganado'|'perdido', motivo:null|'tiempo'|'sin-orden'|'orden-equivocada'}`
- `carreraNueva(nombre)`; `rangoDe(carrera)` -> índice 0..9; `siguienteRango(carrera)` -> {nombre,faltan}|null
- `nuevoCaso(carrera, rng?)` -> caso
- `visitar(caso, lugar, rng?)` -> `{caso, testigo, texto, clase:'pista'|'nadie'|'cerca'|'arresto', durmio}`; repetir visita devuelve lo guardado sin coste
- `horasVuelo(a, b)`; `viajar(caso, ciudad)` -> `{caso, horas, durmio}`
- `candidatos(rasgosParciales, carrera)` -> [ladrones]; la Urraca solo figura si el caso final está desbloqueado (18 resueltos)
- `pedirOrden(caso, rasgosParciales, carrera)` -> `{caso, ok, candidatos}`; cuesta 2 h; ok solo con un único candidato y `rasgosProbados(caso)` >= `rasgosExigidos(caso)`
- `cerrarCaso(carrera, caso)` -> `{carrera, ascenso:null|nombreRango}`
- `reloj(t)` -> `{dia:'lunes'.., hora:0-23, noche:boolean}`; t = horas desde el lunes 8:00
- `restante(caso)`
Las funciones no mutan sus argumentos. Reglas completas en PLAN.md, apartado 2.

## js/escenas.js
- `escena(ciudadId, {noche})` -> string HTML: `<img>` si el id está en `ILUSTRADAS` (export de `js/datos/ilustradas.js`, `./img/ciudades/<id>.jpg`), y si no, SVG de reserva genérico según el tipo de paisaje
## js/retratos.js
- `retratoLadron(ladron, {silueta}?)` y `retratoTestigo(nombreTestigo, semilla)` -> string SVG, viewBox 0 0 240 280
- `icono(nombre)` -> SVG 24x24 con currentColor: los de LUGARES más mapa, cuaderno, orden, almanaque, museo, banda, sonido, silencio, reloj, volver
## js/mapa.js
- `mapa({actual, destinos:[ids], visitadas:[ids]})` -> string SVG viewBox 0 0 1000 480, con `<g data-ciudad="id">` por destino
- `animarVuelo(contenedor, desde, hasta)` -> Promise (1,6 s; inmediato con prefers-reduced-motion)
## js/audio.js
- `iniciarAudio()`, `efecto('clic'|'pista'|'vuelo'|'orden'|'exito'|'fracaso'|'sello')`, `silenciar(bool)`, `estaSilenciado()`

## Estética
Cartel de viajes de mediados del siglo XX. Variables CSS: --noche #0f2a33, --petroleo #17414c, --papel #f6e7c8, --tomate #e4572e, --calendula #f2a93b, --verdemar #2a8c82, --ciruela #5c3358. Fuentes: Shrikhand (títulos), Barlow Condensed (botones y rótulos), Barlow (texto).
