import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/motor.js';
import { CIUDADES, CIUDAD } from '../js/datos/ciudades.js';
import { BANDA, LADRON, RASGOS } from '../js/datos/banda.js';
import { LUGARES, RANGOS } from '../js/datos/textos.js';

const VUELOS = [3, 4, 4, 5, 5, 6, 6, 7, 7, 8];
const CASOS_POR_RANGO = 220; // 10 rangos: 2200 casos

function semilla(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const barajar = (l, rng) => l.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const elegir = (l, rng) => l[Math.floor(rng() * l.length)];
function congelar(o) {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.values(o).forEach(congelar); Object.freeze(o); }
  return o;
}
// Carrera «natural» en un rango: con los golpes anteriores ya hechos.
function carreraEn(rango, extra = {}) {
  const resueltos = RANGOS[rango].casos;
  const hechos = [['golpe1', 5], ['golpe2', 11], ['final', 18]].filter(([, n]) => resueltos >= n).map(([t]) => t);
  return { ...M.carreraNueva('Prueba'), resueltos, hechos, ...extra };
}
const sinTildes = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const nombra = (texto, nombre) => new RegExp(`(^|[^a-z])${sinTildes(nombre)}([^a-z]|$)`).test(sinTildes(texto));

// ----- lo que un jugador puede leer -----
function leerRasgos(texto, rasgos) {
  for (const [clave, r] of Object.entries(RASGOS)) {
    for (const [valor, frases] of Object.entries(r.valores)) {
      if (frases.some((f) => texto.includes(f))) rasgos[clave] = valor;
    }
  }
}
function leerDestino(texto, destinos) {
  return destinos.filter((id) => [...CIUDAD[id].faciles, ...CIUDAD[id].dificiles].some((p) => texto.includes(p)));
}

// Jugador que acierta siempre: 3 visitas por ciudad y deduce solo por lo visible.
function jugarBien(caso, carrera, rng, alActuar = (c) => c) {
  let c = caso;
  const rasgos = {};
  const recorrido = [c.ciudad];
  const textos = [];
  while (c.estado === 'abierto') {
    const ciudad = c.ciudad;
    let destino = null;
    let huella = null;
    for (const lugar of barajar(c.lugares[ciudad], rng).slice(0, 3)) {
      const r = M.visitar(c, lugar, rng);
      c = alActuar(r.caso);
      textos.push({ ciudad, clase: r.clase, texto: r.texto });
      if (c.estado !== 'abierto') break;
      leerRasgos(r.texto, rasgos);
      const d = leerDestino(r.texto, c.destinos[ciudad]);
      if (d.length) { assert.equal(d.length, 1, r.texto); destino ??= d[0]; assert.equal(d[0], destino); }
      if (r.clase === 'cerca') {
        huella = c.lugares[ciudad].filter((l) => r.texto.includes(LUGARES[l].huella));
        assert.equal(huella.length, 1);
        break;
      }
    }
    if (c.estado !== 'abierto') break;
    if (!c.orden && M.candidatos(rasgos, carrera).length === 1) c = alActuar(M.pedirOrden(c, rasgos, carrera).caso);
    if (c.estado !== 'abierto') break;
    if (huella) {
      const r = M.visitar(c, huella[0], rng);
      c = alActuar(r.caso);
      assert.equal(r.clase, 'arresto');
    } else {
      assert.ok(destino, `sin pista de destino en ${ciudad}`);
      c = alActuar(M.viajar(c, destino).caso);
      recorrido.push(destino);
    }
  }
  return { caso: c, recorrido, textos, rasgos };
}

test('datos: pistas únicas, sin nombres, y combinaciones de rasgos únicas', () => {
  const pistas = CIUDADES.flatMap((c) => [...c.faciles, ...c.dificiles]);
  assert.equal(new Set(pistas).size, pistas.length);
  for (const c of CIUDADES) {
    for (const p of [...c.faciles, ...c.dificiles]) {
      assert.ok(!nombra(p, c.nombre) && !nombra(p, c.pais), `${c.id}: ${p}`);
      assert.equal(pistas.filter((q) => q.includes(p)).length, 1, p);
    }
  }
  const combos = BANDA.map((l) => Object.keys(RASGOS).map((k) => l.rasgos[k]).join());
  assert.equal(new Set(combos).size, BANDA.length); // incluida la Urraca
});

test('tiempo: reloj, vuelos, sueño y plazo', () => {
  assert.deepEqual(M.reloj(0), { dia: 'lunes', hora: 8, noche: false });
  assert.deepEqual(M.reloj(16), { dia: 'martes', hora: 0, noche: true });
  assert.equal(M.horasVuelo('madrid', 'madrid'), 3);
  assert.equal(M.horasVuelo('madrid', 'paris'), 4); // ~1050 km
  const caso = M.nuevoCaso(M.carreraNueva('a'), semilla(1));
  const tarde = { ...caso, t: 13, plazo: 500 }; // 21:00
  const r = M.visitar(tarde, tarde.lugares[tarde.ciudad][0], semilla(2));
  assert.equal(r.durmio, true);
  assert.equal(M.reloj(r.caso.t).hora, 7);
  const justo = { ...caso, plazo: 2 };
  const s = M.visitar(justo, justo.lugares[justo.ciudad][0], semilla(2)).caso;
  assert.deepEqual([s.estado, s.motivo, M.restante(s)], ['perdido', 'tiempo', 0]);
});

test('arresto: con y sin orden, y resuelve aunque se agote el plazo', () => {
  const carrera = M.carreraNueva('a');
  const base = M.nuevoCaso(carrera, semilla(3));
  const fin = { ...base, ciudad: base.ruta.at(-1), plazo: 1 };
  const otro = BANDA.find((l) => l.id !== base.ladron && l.id !== 'urraca').id;
  for (const [orden, estado, motivo] of [[base.ladron, 'ganado', null], [null, 'perdido', 'sin-orden'], [otro, 'perdido', 'orden-equivocada']]) {
    const r = M.visitar({ ...fin, orden }, base.escondite, semilla(4));
    assert.deepEqual([r.clase, r.caso.estado, r.caso.motivo], ['arresto', estado, motivo]);
  }
  const no = M.pedirOrden(base, {}, carrera);
  assert.equal(no.ok, false);
  assert.equal(no.caso.t, 0);
});

test('orden: ni con el nombre basta sin testimonios suficientes', () => {
  for (const [rango, exigidos] of [[0, 3], [1, 3], [2, 4], [9, 4]]) {
    const carrera = carreraEn(rango);
    for (let n = 0; n < 60; n++) {
      const rng = semilla(900 + n);
      let c = { ...M.nuevoCaso(carrera, rng), plazo: 1e9 };
      const suyos = LADRON[c.ladron].rasgos;
      assert.equal(M.rasgosExigidos(c), exigidos);
      let ciudadOrden = null;
      c.ruta.slice(0, -1).forEach((ciudad, i) => {
        for (const lugar of c.lugares[ciudad]) {
          c = M.visitar({ ...c, ciudad }, lugar, rng).caso;
          const r = M.pedirOrden(c, suyos, carrera);
          assert.equal(r.ok, M.rasgosProbados(c).length >= exigidos);
          if (!r.ok) assert.equal(r.caso, c);
          else ciudadOrden ??= i;
        }
      });
      // Nunca antes del último tercio de la ruta, y siempre antes de la ciudad final.
      assert.ok(ciudadOrden !== null && ciudadOrden * 3 >= 2 * (c.ruta.length - 1) - 2, `${rango}: ${ciudadOrden}`);
    }
  }
});

test('casos con semilla en todos los rangos: estructura, pistas, rasgos y jugador que acierta', (t) => {
  const tasas = [];
  for (let rango = 0; rango < 10; rango++) {
    let ganados = 0;
    const motivos = {};
    let conTodos = 0;
    for (let n = 0; n < CASOS_POR_RANGO; n++) {
      const rng = semilla(rango * 10000 + n + 7);
      const carrera = carreraEn(rango);
      const caso = M.nuevoCaso(carrera, rng);
      assert.equal(caso.rango, rango);
      assert.equal(caso.tipo, 'normal');
      assert.equal(caso.ruta.length, VUELOS[rango] + 1);
      assert.equal(new Set(caso.ruta).size, caso.ruta.length);
      assert.ok(caso.ladron !== 'urraca');
      const nDestinos = rango <= 5 ? 4 : 5;
      caso.ruta.forEach((id, i) => {
        const d = caso.destinos[id];
        assert.equal(new Set(d).size, nDestinos);
        assert.ok(!d.includes(id));
        if (i + 1 < caso.ruta.length) assert.ok(d.includes(caso.ruta[i + 1]));
        if (i > 0) assert.ok(d.includes(caso.ruta[i - 1]));
        for (const x of d) assert.ok(caso.ruta.indexOf(x) <= i + 1);
        assert.equal(new Set(caso.lugares[id]).size, 4);
      });
      assert.ok(caso.lugares[caso.ruta.at(-1)].includes(caso.escondite));

      // Todos los testigos de cada ciudad de la ruta.
      const repartidos = {};
      caso.ruta.slice(0, -1).forEach((id, i) => {
        const destino = CIUDAD[caso.ruta[i + 1]];
        const textos = caso.lugares[id].map((l) => M.visitar({ ...caso, ciudad: id, plazo: 1e9 }, l, rng).texto);
        const unicas = textos.flatMap((x) => [...destino.faciles, ...destino.dificiles].filter((p) => x.includes(p)));
        assert.equal(unicas.length, 2);
        assert.equal(new Set(unicas).size, 2);
        assert.ok(textos.some((x) => [destino.moneda, destino.idioma, destino.bandera].some((v) => x.includes(v))));
        for (const x of textos) {
          assert.ok(!nombra(x, destino.nombre) && !nombra(x, destino.pais), `${destino.id}: ${x}`);
          leerRasgos(x, repartidos);
        }
      });
      assert.deepEqual(M.candidatos(repartidos, carrera).map((l) => l.id), [caso.ladron]);

      const fin = jugarBien(caso, carrera, rng);
      if (Object.keys(fin.rasgos).length === 5) conTodos++;
      if (fin.caso.estado === 'ganado') { ganados++; assert.deepEqual(fin.recorrido, caso.ruta); }
      else motivos[fin.caso.motivo] = (motivos[fin.caso.motivo] || 0) + 1;
    }
    const tasa = (100 * ganados) / CASOS_POR_RANGO;
    tasas.push(tasa);
    t.diagnostic(`rango ${rango}: gana ${tasa.toFixed(1)} % · 5 rasgos ${(100 * conTodos / CASOS_POR_RANGO).toFixed(1)} % · derrotas ${JSON.stringify(motivos)}`);
  }
  tasas.forEach((x, r) => assert.ok(x >= 97, `rango ${r}: ${x} %`));
});

test('jugador errático: nunca queda atrapado', () => {
  for (let n = 0; n < 500; n++) {
    const rng = semilla(90000 + n);
    let c = { ...M.nuevoCaso(carreraEn(n % 10), rng), plazo: 1e9 };
    for (let paso = 0; paso < 40 && c.estado === 'abierto'; paso++) {
      if (rng() < 0.25) c = M.visitar(c, elegir(c.lugares[c.ciudad], rng), rng).caso;
      else c = M.viajar(c, elegir(c.destinos[c.ciudad], rng)).caso;
      assert.ok(c.anterior === null || c.destinos[c.ciudad].includes(c.anterior), 'no puede volver atrás');
      // Desde aquí tiene que existir un camino de vuelta a la ruta.
      const cola = [c];
      const vistas = new Set([c.ciudad]);
      let vuelve = false;
      while (cola.length && !vuelve) {
        const x = cola.shift();
        if (x.ruta.includes(x.ciudad)) { vuelve = true; break; }
        for (const d of x.destinos[x.ciudad]) {
          if (!vistas.has(d)) { vistas.add(d); cola.push(M.viajar(x, d).caso); }
        }
      }
      assert.ok(vuelve, `atrapado en ${c.ciudad}`);
    }
  }
});

test('inmutabilidad, repetición de visita y serialización a mitad de caso', () => {
  for (let n = 0; n < 200; n++) {
    const carrera = congelar(carreraEn(n % 10));
    const caso = congelar(M.nuevoCaso(carrera, semilla(n)));
    const directo = jugarBien(caso, carrera, semilla(n + 1), congelar);
    const porJson = jugarBien(JSON.parse(JSON.stringify(caso)), carrera, semilla(n + 1), (c) => JSON.parse(JSON.stringify(c)));
    assert.deepEqual(porJson.caso, directo.caso);
    M.cerrarCaso(carrera, directo.caso);
    const lugar = caso.lugares[caso.ciudad][0];
    const uno = M.visitar(caso, lugar, semilla(1));
    const dos = M.visitar(uno.caso, lugar, semilla(2));
    assert.equal(dos.caso, uno.caso);
    assert.deepEqual([dos.texto, dos.testigo, dos.durmio], [uno.texto, uno.testigo, false]);
  }
});

test('campaña completa de 0 a 18 casos y final', () => {
  for (let n = 0; n < 30; n++) {
    const rng = semilla(5000 + n);
    let carrera = M.carreraNueva('Campaña');
    const especiales = [];
    const ascensos = [];
    let intentos = 0;
    while (!carrera.hechos.includes('final')) {
      assert.ok(++intentos < 60);
      const caso = M.nuevoCaso(carrera, rng);
      if (caso.tipo !== 'normal') {
        especiales.push([caso.tipo, carrera.resueltos]);
        const vuelos = caso.tipo === 'final' ? 9 : VUELOS[M.rangoDe(carrera)] + 1;
        assert.equal(caso.ruta.length, vuelos + 1);
      }
      assert.equal(caso.ladron === 'urraca', caso.tipo === 'final');
      const fin = jugarBien(caso, carrera, rng).caso;
      const r = M.cerrarCaso(carrera, fin);
      carrera = r.carrera;
      if (r.ascenso) ascensos.push(r.ascenso);
    }
    const ganados = [...new Map(especiales).entries()];
    assert.deepEqual(ganados, [['golpe1', 5], ['golpe2', 11], ['final', 18]]);
    assert.deepEqual(ascensos, RANGOS.slice(1).map((r) => r.nombre));
    assert.equal(carrera.resueltos, 19);
    assert.equal(carrera.museo.length, 19);
    assert.equal(M.siguienteRango(carrera), null);
    for (let k = 0; k < 20; k++) {
      const caso = M.nuevoCaso(carrera, rng);
      assert.equal(caso.tipo, 'normal');
      assert.notEqual(caso.ladron, 'urraca');
      carrera = M.cerrarCaso(carrera, jugarBien(caso, carrera, rng).caso).carrera;
      assert.ok(carrera.presos.includes('urraca'));
      assert.ok(BANDA.length - carrera.presos.length >= 6);
    }
  }
});

test('un golpe perdido se repite; la Urraca solo figura tras 18', () => {
  const carrera = { ...M.carreraNueva('a'), resueltos: 5, racha: 5 };
  const caso = M.nuevoCaso(carrera, semilla(1));
  assert.equal(caso.tipo, 'golpe1');
  const r = M.cerrarCaso(carrera, { ...caso, estado: 'perdido', motivo: 'tiempo' });
  assert.deepEqual([r.carrera.perdidos, r.carrera.racha, r.carrera.resueltos], [1, 0, 5]);
  assert.equal(M.nuevoCaso(r.carrera, semilla(2)).tipo, 'golpe1');
  assert.equal(M.candidatos({}, carrera).length, 20);
  assert.equal(M.candidatos({}, carreraEn(9)).length, 21);
  assert.deepEqual(M.siguienteRango(M.carreraNueva('a')), { nombre: RANGOS[1].nombre, faltan: 1 });
});
