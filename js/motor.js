// Reglas del juego: puro y serializable. Ninguna función modifica sus argumentos.
import { CIUDADES, CIUDAD } from './datos/ciudades.js';
import { BANDA, LADRON, RASGOS } from './datos/banda.js';
import {
  RANGOS, LUGARES, FRASES_PISTA, FRASES_MONEDA, FRASES_IDIOMA, FRASES_BANDERA,
  ENTRADAS, NADIE, CERCA, ESPECIALES, AVISOS,
} from './datos/textos.js';

const VUELOS = [3, 4, 4, 5, 5, 6, 6, 7, 7, 8];
const VUELOS_FINAL = 9;
// Dificultad por rango: plazo sobre la ruta ideal y proporción de pistas fáciles.
const MARGEN = [1.9, 1.75, 1.6, 1.5, 1.45, 1.4, 1.36, 1.33, 1.3, 1.27];
const PROB_FACIL = [0.85, 0.7, 0.55, 0.42, 0.32, 0.24, 0.18, 0.13, 0.09, 0.05];
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const HORAS_VISITA = 2;
const HORAS_ORDEN = 2;
const JEFA = 'urraca';
const MIN_LIBRES = 6;
const PLUMA = 'Por cierto: se le cayó una pluma al suelo. Ahí la tiene.';
const ORDEN_ESPECIALES = [['golpe1', 5], ['golpe2', 11], ['final', 18]];

// ---------- utilidades ----------
const elegir = (lista, rng) => lista[Math.floor(rng() * lista.length)];
function barajar(lista, rng) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sinTildes = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function nombra(texto, ciudad) {
  const t = ` ${sinTildes(texto).replace(/[^a-z0-9]+/g, ' ')} `;
  const nombres = [ciudad.nombre, ciudad.pais];
  if (ciudad.pais.startsWith('Emiratos')) nombres.push('Emiratos');
  return nombres.some((n) => t.includes(` ${sinTildes(n)} `));
}

// ---------- carrera ----------
export function carreraNueva(nombre) {
  return { nombre, resueltos: 0, perdidos: 0, presos: [], museo: [], hechos: [], racha: 0 };
}

export function rangoDe(carrera) {
  let r = 0;
  RANGOS.forEach((x, i) => { if (carrera.resueltos >= x.casos) r = i; });
  return r;
}

export function siguienteRango(carrera) {
  const s = RANGOS[rangoDe(carrera) + 1];
  return s ? { nombre: s.nombre, faltan: s.casos - carrera.resueltos } : null;
}

const libres = (presos) => BANDA.filter((l) => l.id !== JEFA && !presos.includes(l.id));

// ---------- tiempo ----------
export function reloj(t) {
  const abs = 8 + t;
  const hora = ((abs % 24) + 24) % 24;
  return { dia: DIAS[Math.floor(abs / 24) % 7], hora, noche: hora >= 20 || hora < 7 };
}

export function restante(caso) {
  return Math.max(0, caso.plazo - caso.t);
}

export function horasVuelo(a, b) {
  const p = CIUDAD[a];
  const q = CIUDAD[b];
  const rad = Math.PI / 180;
  const h = Math.sin(((q.lat - p.lat) * rad) / 2) ** 2
    + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin(((q.lon - p.lon) * rad) / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  return Math.round(3 + km / 800);
}

// Suma horas y, si cae de noche, duerme hasta las 7:00.
function avanzar(t, horas) {
  let n = t + horas;
  const { hora } = reloj(n);
  const durmio = hora >= 23 || hora < 7;
  if (durmio) n += (7 - hora + 24) % 24;
  return { t: n, durmio };
}

function gastar(caso, horas) {
  const { t, durmio } = avanzar(caso.t, horas);
  caso.t = t;
  return durmio;
}

function comprobarPlazo(caso) {
  if (caso.estado === 'abierto' && caso.t >= caso.plazo) {
    caso.estado = 'perdido';
    caso.motivo = 'tiempo';
  }
}

function calcularPlazo(ruta, rango) {
  let t = 0;
  const hacer = (h) => { t = avanzar(t, h).t; };
  ruta.forEach((ciudad, i) => {
    for (let v = 0; v < 3; v++) hacer(HORAS_VISITA);
    if (i === ruta.length - 2) hacer(HORAS_ORDEN);
    if (i < ruta.length - 1) hacer(horasVuelo(ciudad, ruta[i + 1]));
  });
  return Math.ceil(t * MARGEN[rango]);
}

// ---------- creación del caso ----------
function testigoDe(lugar, rng) {
  return elegir(LUGARES[lugar].testigos, rng);
}

const entrada = (rng) => elegir(ENTRADAS[elegir(Object.keys(ENTRADAS), rng)], rng);

function frasesUnicas(destino, probFacil, rng) {
  const faciles = barajar(destino.faciles, rng);
  const dificiles = barajar(destino.dificiles, rng);
  return [0, 1].map(() => {
    const quiereFacil = rng() < probFacil;
    const pila = (quiereFacil && faciles.length) || !dificiles.length ? faciles : dificiles;
    return elegir(FRASES_PISTA, rng).replace('{P}', pila.pop());
  });
}

function fraseAutomatica(destino, rng) {
  const opciones = [
    [destino.moneda, FRASES_MONEDA],
    [destino.idioma, FRASES_IDIOMA],
    [destino.bandera, FRASES_BANDERA],
  ].filter(([valor]) => !nombra(valor, destino));
  const [valor, frases] = elegir(opciones, rng);
  return elegir(frases, rng).replace('{X}', valor);
}

// Empieza por la pareja de rasgos que comparte con más compañeros de banda, para que no baste con ella.
function ordenarRasgos(ladron, rng) {
  const suyos = LADRON[ladron].rasgos;
  const claves = barajar(Object.keys(RASGOS), rng);
  const parecidos = (ks) => BANDA.filter((l) => l.id !== JEFA && ks.every((k) => l.rasgos[k] === suyos[k])).length;
  const parejas = claves.flatMap((a, i) => claves.slice(i + 1).map((b) => [a, b]));
  const mejor = parejas.reduce((m, p) => (parecidos(p) > parecidos(m) ? p : m));
  const resto = claves.filter((k) => !mejor.includes(k));
  // Cualquiera de los decisivos, junto a la pareja, debe señalar a una sola persona si es posible.
  const quedan = (k) => BANDA.filter((l) => [...mejor, k].every((x) => l.rasgos[x] === suyos[x])).length;
  return [...mejor, ...resto.sort((x, y) => quedan(x) - quedan(y))];
}

// Textos de todos los testigos de la ruta, decididos de antemano.
function escribirGuion(ruta, lugares, escondite, ladron, rango, rng) {
  const textos = {};
  const probFacil = PROB_FACIL[rango];
  const conPista = ruta.length - 1;
  const [primero, segundo, ...decisivos] = ordenarRasgos(ladron, rng);

  ruta.forEach((ciudad, i) => {
    const cuatro = lugares[ciudad];
    if (i === ruta.length - 1) {
      for (const lugar of cuatro) {
        if (lugar === escondite) continue;
        const frase = elegir(CERCA, rng).replace('{H}', LUGARES[escondite].huella);
        textos[`${ciudad}:${lugar}`] = { testigo: testigoDe(lugar, rng), texto: `${entrada(rng)} ${frase}`, clase: 'cerca' };
      }
      return;
    }
    const destino = CIUDAD[ruta[i + 1]];
    const [a, b, auto, soloRasgo] = barajar(cuatro, rng);
    const [p1, p2] = frasesUnicas(destino, probFacil, rng);
    const pistas = { [a]: p1, [b]: p2, [auto]: fraseAutomatica(destino, rng), [soloRasgo]: '' };
    // Tres tramos: los dos primeros dejan varios sospechosos; el último decide.
    const tramo = Math.floor((i * 3) / conPista);
    const claves = tramo === 2 ? decisivos
      : Array(2).fill(tramo === 0 ? primero : segundo);
    const conRasgo = [soloRasgo, ...barajar([a, b, auto], rng)];
    const rasgoDe = {};
    const giro = rng() < 0.5 ? 1 : 0;
    claves.forEach((clave, j) => {
      const frases = RASGOS[clave].valores[LADRON[ladron].rasgos[clave]];
      rasgoDe[conRasgo[j]] = frases[(j + giro) % frases.length];
    });
    for (const lugar of cuatro) {
      const texto = [entrada(rng), pistas[lugar], rasgoDe[lugar]].filter(Boolean).join(' ');
      textos[`${ciudad}:${lugar}`] = { testigo: testigoDe(lugar, rng), texto, clase: 'pista' };
    }
  });
  return textos;
}

export function nuevoCaso(carrera, rng = Math.random) {
  const rango = rangoDe(carrera);
  const especial = ORDEN_ESPECIALES.find(([tipo, n]) => carrera.resueltos >= n && !carrera.hechos.includes(tipo));
  const tipo = especial ? especial[0] : 'normal';

  let disponibles = libres(carrera.presos);
  if (disponibles.length < MIN_LIBRES) disponibles = libres([]);
  const ladron = tipo === 'final' ? JEFA : elegir(disponibles, rng).id;

  const vuelos = tipo === 'final' ? VUELOS_FINAL : VUELOS[rango] + (tipo === 'normal' ? 0 : 1);
  const todas = CIUDADES.map((c) => c.id);
  const ruta = barajar(todas, rng).slice(0, vuelos + 1);
  const fueraDeRuta = todas.filter((id) => !ruta.includes(id));
  const nDestinos = rango <= 5 ? 4 : 5;

  const idsLugares = Object.keys(LUGARES);
  const lugares = {};
  for (const id of todas) lugares[id] = barajar(idsLugares, rng).slice(0, 4);
  const escondite = elegir(lugares[ruta[ruta.length - 1]], rng);

  const destinos = {};
  ruta.forEach((id, i) => {
    const fijos = [ruta[i + 1], ruta[i - 1]].filter(Boolean);
    const senuelos = barajar(fueraDeRuta, rng).slice(0, nDestinos - fijos.length);
    destinos[id] = [...fijos, ...senuelos].sort();
  });
  const senuelos = {};
  for (const id of fueraDeRuta) {
    senuelos[id] = barajar(fueraDeRuta.filter((x) => x !== id), rng).slice(0, nDestinos);
  }

  const objeto = especial ? ESPECIALES[tipo].objeto : CIUDAD[ruta[0]].objeto;
  const titulo = especial ? ESPECIALES[tipo].titulo : `Robo en ${CIUDAD[ruta[0]].nombre}`;
  const texto = especial ? ESPECIALES[tipo].texto : elegir(AVISOS, rng).replace('{O}', objeto);

  return {
    tipo, titulo, texto, objeto, ladron, ruta, rango,
    t: 0, plazo: calcularPlazo(ruta, rango),
    ciudad: ruta[0], anterior: null,
    lugares, destinos, visitados: {}, escondite, orden: null, notas: [],
    estado: 'abierto', motivo: null,
    guion: {
      nDestinos,
      senuelos,
      rastro: [], // camino de vuelta a la ruta mientras se está fuera de ella
      textos: escribirGuion(ruta, lugares, escondite, ladron, rango, rng),
    },
  };
}

// ---------- acciones ----------
// Copia solo lo que las acciones modifican; el resto se comparte sin tocarlo.
function copiar(caso) {
  return {
    ...caso,
    visitados: { ...caso.visitados },
    notas: [...caso.notas],
    destinos: { ...caso.destinos },
    guion: { ...caso.guion },
  };
}

function exigirAbierto(caso) {
  if (caso.estado !== 'abierto') throw new Error('El caso ya está cerrado');
}

function arrestar(caso) {
  if (caso.orden === caso.ladron) {
    caso.estado = 'ganado';
    const { nombre, alias } = LADRON[caso.ladron];
    return `¡Alto ahí! Era ${nombre}, ${alias}. Con la orden en la mano, queda bajo arresto y se recupera el botín.`;
  }
  caso.estado = 'perdido';
  if (!caso.orden) {
    caso.motivo = 'sin-orden';
    return 'El escondite era este, pero sin orden de arresto no se puede detener a nadie. La Bandada vuelve a volar.';
  }
  caso.motivo = 'orden-equivocada';
  return 'La orden está a nombre de otra persona. Quien se escondía aquí se marcha haciendo una reverencia.';
}

export function visitar(caso, lugar, rng = Math.random) {
  const { ciudad } = caso;
  const clave = `${ciudad}:${lugar}`;
  const hecho = caso.visitados[clave];
  if (hecho) return { caso, ...hecho, durmio: false };
  exigirAbierto(caso);
  if (!caso.lugares[ciudad].includes(lugar)) throw new Error(`No hay «${lugar}» en ${ciudad}`);

  const c = copiar(caso);
  const durmio = gastar(c, HORAS_VISITA);
  let dicho;
  if (ciudad === c.ruta[c.ruta.length - 1] && lugar === c.escondite) {
    const testigo = testigoDe(lugar, rng);
    dicho = { testigo, texto: arrestar(c), clase: 'arresto' };
  } else if (c.guion.textos[clave]) {
    dicho = { ...c.guion.textos[clave] };
    const yaHayPista = Object.entries(c.visitados)
      .some(([k, v]) => k.startsWith(`${ciudad}:`) && v.clase === 'pista');
    if (dicho.clase === 'pista' && !yaHayPista) dicho.texto += ` ${PLUMA}`;
  } else {
    dicho = { testigo: testigoDe(lugar, rng), texto: elegir(NADIE, rng), clase: 'nadie' };
  }
  c.visitados[clave] = dicho;
  c.notas.push({ ciudad, lugar, testigo: dicho.testigo, t: c.t, texto: dicho.texto, clase: dicho.clase });
  comprobarPlazo(c);
  return { caso: c, ...dicho, durmio };
}

export function viajar(caso, ciudad) {
  exigirAbierto(caso);
  if (!caso.destinos[caso.ciudad].includes(ciudad)) throw new Error(`No hay vuelo a ${ciudad}`);

  const c = copiar(caso);
  const desde = c.ciudad;
  const horas = horasVuelo(desde, ciudad);
  const durmio = gastar(c, horas);
  c.anterior = desde;
  c.ciudad = ciudad;

  if (c.ruta.includes(ciudad)) {
    c.guion.rastro = [];
  } else {
    let rastro = c.guion.rastro.length ? c.guion.rastro : [desde];
    const i = rastro.indexOf(ciudad);
    rastro = i >= 0 ? rastro.slice(0, i + 1) : [...rastro, ciudad];
    c.guion.rastro = rastro;
    // Vuelta: la ciudad de la que se viene y la que acerca a la ruta.
    const vuelta = [desde, rastro[rastro.length - 2]];
    c.destinos[ciudad] = [...new Set([...vuelta, ...c.guion.senuelos[ciudad]])]
      .slice(0, c.guion.nDestinos).sort();
  }
  comprobarPlazo(c);
  return { caso: c, horas, durmio };
}

export function candidatos(rasgosParciales, carrera) {
  const pedidos = Object.entries(rasgosParciales || {}).filter(([, v]) => v);
  const conJefa = carrera.resueltos >= 18;
  return BANDA.filter((l) => (conJefa || l.id !== JEFA) && pedidos.every(([k, v]) => l.rasgos[k] === v));
}

// Rasgos que algún testigo ha contado ya en este caso.
export function rasgosProbados(caso) {
  const dicho = caso.notas.filter((n) => n.clase === 'pista').map((n) => n.texto).join(' ');
  return Object.keys(RASGOS).filter((k) => Object.values(RASGOS[k].valores).flat().some((f) => dicho.includes(f)));
}
export const rasgosExigidos = (caso) => (caso.rango < 2 ? 3 : 4);

export function pedirOrden(caso, rasgosParciales, carrera) {
  exigirAbierto(caso);
  const lista = candidatos(rasgosParciales, carrera);
  // Sin candidato único no hay trámite: no cuesta horas. Repetir la misma orden, tampoco.
  if (lista.length !== 1) return { caso, ok: false, candidatos: lista };
  if (caso.orden === lista[0].id) return { caso, ok: true, candidatos: lista };
  // Una sospecha no basta: tienen que respaldarla suficientes testimonios.
  if (rasgosProbados(caso).length < rasgosExigidos(caso)) return { caso, ok: false, candidatos: lista };
  const c = copiar(caso);
  gastar(c, HORAS_ORDEN);
  c.orden = lista[0].id;
  comprobarPlazo(c);
  return { caso: c, ok: true, candidatos: lista };
}

export function cerrarCaso(carrera, caso) {
  if (caso.estado === 'abierto') throw new Error('El caso sigue abierto');
  const c = structuredClone(carrera);
  if (caso.estado === 'perdido') {
    c.perdidos += 1;
    c.racha = 0;
    return { carrera: c, ascenso: null };
  }
  const antes = rangoDe(c);
  c.resueltos += 1;
  c.racha += 1;
  if (!c.presos.includes(caso.ladron)) c.presos.push(caso.ladron);
  c.museo.push({ objeto: caso.objeto, ciudad: caso.ruta[0], ladron: caso.ladron });
  if (caso.tipo !== 'normal' && !c.hechos.includes(caso.tipo)) c.hechos.push(caso.tipo);
  // Fuga: si quedan pocos libres, todos vuelven a las andadas (menos la jefa).
  if (libres(c.presos).length < MIN_LIBRES) c.presos = c.presos.filter((id) => id === JEFA);
  const ahora = rangoDe(c);
  return { carrera: c, ascenso: ahora > antes ? RANGOS[ahora].nombre : null };
}
