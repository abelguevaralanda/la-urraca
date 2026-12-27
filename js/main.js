// Pantallas y guardado. Las reglas viven en motor.js.
import { CIUDADES, CIUDAD } from './datos/ciudades.js';
import { BANDA, LADRON, RASGOS } from './datos/banda.js';
import { LUGARES, RANGOS, ESPECIALES } from './datos/textos.js';
import * as M from './motor.js';
import { escena } from './escenas.js';
import { retratoLadron, retratoTestigo, icono } from './retratos.js';
import { mapa, animarVuelo } from './mapa.js';
import { escabullirse, caePluma, desenlace, tramitarOrden } from './animaciones.js';
import * as Audio from './audio.js';

const CLAVE = 'urraca:partida';
const VERSION = 1;
const app = document.getElementById('app');
const capa = document.getElementById('capa');
const modal = document.getElementById('modal');
const aviso = document.getElementById('avisos');

const vacio = () => ({ v: VERSION, carrera: null, caso: null, ui: { vista: 'portada', capa: null, lugar: null, apuntes: '', rasgos: {}, resultado: null } });
let S = cargar();
let ocupado = false;
let audioListo = false;
let destinoElegido = null;
let filtro = { continente: 'Todos', texto: '', ficha: null };

function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && d.v === VERSION && d.ui) return { ...vacio(), ...d, ui: { ...vacio().ui, ...d.ui } };
  } catch { /* sin almacenamiento o datos rotos: se empieza de cero */ }
  return vacio();
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); }
  catch { anunciar('No se ha podido guardar la partida en este navegador.'); }
}

/* ---------- utilidades ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mayus = s => s ? s[0].toLocaleUpperCase('es') + s.slice(1) : '';
const sinTildes = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es');
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
const nombreCiudad = id => CIUDAD[id]?.nombre ?? id;
const ETIQUETA = { opera: 'ópera' };
const valor = v => mayus(ETIQUETA[v] ?? v);
const horas = n => `${Math.round(n * 10) / 10} h`;
const ico = n => `<span class="ico" aria-hidden="true">${icono(n)}</span>`;
const efecto = n => { try { if (audioListo) Audio.efecto(n); } catch { /* el sonido nunca bloquea el juego */ } };

let temporizador;
function anunciar(texto) {
  aviso.textContent = texto;
  aviso.classList.add('visible');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => aviso.classList.remove('visible'), 4200);
}
function encajarEscenas(raiz) {
  raiz.querySelectorAll('.escena > svg').forEach(s => s.setAttribute('preserveAspectRatio', 'xMidYMid slice'));
}
const cuadroEscena = (id, noche = false) => escena(id, { noche });
const boton = (accion, texto, { clase = '', dato = '', extra = '' } = {}) =>
  `<button type="button" class="btn ${clase}" data-accion="${accion}" ${dato !== '' ? `data-dato="${esc(dato)}"` : ''} ${extra}>${texto}</button>`;
const botonSonido = () => boton('sonido', ico(Audio.estaSilenciado() ? 'silencio' : 'sonido'), { clase: 'redondo', extra: `aria-label="${Audio.estaSilenciado() ? 'Activar sonido' : 'Silenciar'}"` });

/* ---------- pintar ---------- */
function pintar() {
  const v = S.ui.vista;
  if ((v === 'aviso' || v === 'investigar') && !S.caso) S.ui.vista = 'portada';
  if (v === 'resultado' && !S.ui.resultado) S.ui.vista = 'portada';
  document.body.dataset.vista = S.ui.vista;
  ({ portada: pPortada, aviso: pAviso, investigar: pInvestigar, resultado: pResultado, museo: pMuseo, banda: pBanda })[S.ui.vista]?.();
  encajarEscenas(app);
}
function ir(vista) {
  aviso.classList.remove('visible');
  S.ui.vista = vista;
  guardar();
  pintar();
  scrollTo(0, 0);
  app.querySelector('h1, h2')?.focus({ preventScroll: true });
}

/* 1. Portada */
function pPortada() {
  const c = S.carrera;
  const abierto = S.caso && S.caso.estado === 'abierto';
  const sig = c && M.siguienteRango(c);
  app.innerHTML = `
  <main class="portada">
    <div class="portada-cartel">${cuadroEscena('lisboa')}</div>
    <div class="portada-texto">
      <p class="sello-oficina">Oficina Meridiano</p>
      <h1 tabindex="-1">La Urraca</h1>
      <p class="subtitulo">Una persecución alrededor del mundo</p>
      ${c ? `<p class="ficha-agente"><strong>Agente ${esc(c.nombre)}</strong><span>${esc(rango(c))}</span>
              <span>${c.resueltos} ${c.resueltos === 1 ? 'caso resuelto' : 'casos resueltos'}${sig ? ` · ${sig.faltan === 1 ? 'falta' : 'faltan'} ${sig.faltan} para ${esc(sig.nombre)}` : ''}</span></p>`
          : `<label class="campo" for="nombre">Tu nombre de agente<input id="nombre" name="nombre" maxlength="24" autocomplete="off" enterkeyhint="go" placeholder="Agente nuevo"></label>`}
      <div class="acciones-portada">
        ${abierto || S.ui.resultado ? boton('continuar', 'Continuar', { clase: 'primario' }) : ''}
        ${boton('nuevo', 'Nuevo caso', { clase: abierto || S.ui.resultado ? '' : 'primario' })}
      </div>
      <nav class="menu-portada" aria-label="Más">
        ${boton('museo', `${ico('museo')}Museo`, { clase: 'plano' })}
        ${boton('banda', `${ico('banda')}La Bandada`, { clase: 'plano' })}
        ${boton('ayuda', 'Cómo se juega', { clase: 'plano' })}
        ${botonSonido()}
      </nav>
      ${c ? boton('borrar', 'Borrar partida', { clase: 'enlace' }) : ''}
    </div>
  </main>`;
}
const rango = c => RANGOS[M.rangoDe(c)].nombre;

/* 2. Aviso del caso */
function pAviso() {
  const k = S.caso;
  app.innerHTML = `
  <main class="telegrama">
    <div class="telegrama-cartel">${cuadroEscena(k.ruta[0])}</div>
    <article class="telegrama-hoja">
      <p class="sello-oficina">Aviso urgente · Oficina Meridiano</p>
      <h1 tabindex="-1">${esc(k.titulo)}</h1>
      <p class="entradilla">${esc(k.texto)}</p>
      <dl>
        <div><dt>Objeto</dt><dd>${esc(mayus(k.objeto))}</dd></div>
        <div><dt>Ciudad</dt><dd>${esc(nombreCiudad(k.ruta[0]))}</dd></div>
        <div><dt>Plazo</dt><dd>${horas(k.plazo)}</dd></div>
      </dl>
      <div class="fila">
        ${boton('empezar', 'Empezar la investigación', { clase: 'primario' })}
        ${boton('portada', 'Volver', { clase: 'plano' })}
      </div>
    </article>
  </main>`;
}

/* 3. Investigación */
function cabecera(k) {
  const r = M.reloj(k.t), quedan = M.restante(k);
  return `
    ${boton('portada', ico('volver'), { clase: 'redondo', extra: 'aria-label="Volver a la portada"' })}
    <dl class="panel-salidas">
      <div class="col-ciudad"><dt>Ciudad</dt><dd>${esc(nombreCiudad(k.ciudad))}</dd></div>
      <div><dt>${esc(mayus(r.dia))}</dt><dd>${String(r.hora).padStart(2, '0')}:00</dd></div>
      <div class="${quedan < 12 ? 'apurado' : ''}"><dt>${quedan < 12 ? '¡Quedan!' : 'Quedan'}</dt><dd>${horas(Math.max(0, quedan))}</dd></div>
    </dl>
    ${botonSonido()}`;
}
function pInvestigar() {
  const k = S.caso, ciudad = CIUDAD[k.ciudad], noche = M.reloj(k.t).noche;
  const clave = `${k.ciudad}|${noche}`;
  if (!app.querySelector('.investigar')) {
    app.innerHTML = `
    <div class="investigar">
      <header class="cabecera"></header>
      <figure class="cartel"></figure>
      <main class="despacho">
        <h2 class="rotulo">¿Dónde preguntas? <span>2 h por visita</span></h2>
        <div class="lugares"></div>
        <div class="testimonio" aria-live="polite" aria-atomic="true"></div>
      </main>
      <nav class="barra" aria-label="Acciones"></nav>
    </div>`;
  }
  const raiz = app.querySelector('.investigar');
  raiz.querySelector('.cabecera').innerHTML = cabecera(k);
  const cartel = raiz.querySelector('.cartel');
  if (cartel.dataset.clave !== clave) {
    cartel.dataset.clave = clave;
    cartel.innerHTML = `${cuadroEscena(k.ciudad, noche)}<figcaption><h1 tabindex="-1">${esc(ciudad.nombre)}</h1><p>${esc(ciudad.pais)}</p></figcaption>`;
  }
  raiz.querySelector('.lugares').innerHTML = k.lugares[k.ciudad].map(id => {
    const visto = k.visitados[`${k.ciudad}:${id}`];
    return `<button type="button" class="lugar${visto ? ' visto' : ''}" data-accion="visitar" data-dato="${id}" aria-pressed="${S.ui.lugar === id}">
      ${ico(LUGARES[id].icono)}<span class="lugar-nombre">${esc(LUGARES[id].nombre)}</span><span class="lugar-estado">${visto ? 'Visitado · releer' : '2 h'}</span></button>`;
  }).join('');
  const t = raiz.querySelector('.testimonio');
  const nota = S.ui.lugar && k.visitados[`${k.ciudad}:${S.ui.lugar}`];
  const marca = nota ? `${k.ciudad}:${S.ui.lugar}` : '';
  if (t.dataset.marca !== marca || !t.innerHTML) {
    t.dataset.marca = marca;
    t.innerHTML = nota
      ? `<div class="retrato">${retratoTestigo(nota.testigo, hash(marca))}</div>
         <blockquote class="bocadillo ${esc(nota.clase)}"><p>${esc(nota.texto)}</p><cite>${esc(nota.testigo)} · ${esc(LUGARES[S.ui.lugar].nombre)}</cite></blockquote>`
      : `<p class="pista-vacia">Elige un lugar. Lo que te cuenten quedará apuntado en el cuaderno.</p>`;
  }
  raiz.querySelector('.barra').innerHTML = [['volar', 'mapa', 'Volar'], ['cuaderno', 'cuaderno', 'Cuaderno'], ['orden', 'orden', 'Orden'], ['almanaque', 'almanaque', 'Almanaque']]
    .map(([a, i, n]) => boton('capa', `${ico(i)}<span>${n}</span>`, { dato: a, clase: a === 'volar' ? 'primario' : '' })).join('');
}

/* 8. Resultado */
function pResultado() {
  const { caso: k, ascenso } = S.ui.resultado;
  const l = LADRON[k.ladron], ganado = k.estado === 'ganado';
  const final = ganado && k.ladron === 'urraca';
  const titulo = final ? 'La Urraca, enjaulada' : ganado ? '¡Detención!' : k.motivo === 'tiempo' ? 'Se acabó el tiempo' : 'Ha volado';
  const motivo = ganado ? `Has detenido a ${l.nombre}, ${l.alias}.`
    : k.motivo === 'tiempo' ? `El plazo ha terminado y ${l.alias} ya está muy lejos.`
    : k.motivo === 'sin-orden' ? `Encontraste ${('a ' + l.alias).replace(/^a el /, 'al ')}, pero sin orden de detención no se puede hacer nada.`
    : `La orden estaba a nombre de otra persona. Era ${l.nombre}, ${l.alias}.`;
  app.innerHTML = `
  <main class="resultado ${ganado ? 'ganado' : 'perdido'} ${final ? 'final' : ''}">
    <div class="marco-retrato">${retratoLadron(l)}<span class="tampon">${ganado ? 'Detenido' : 'Fugado'}</span></div>
    <article>
      <h1 tabindex="-1">${esc(titulo)}</h1>
      <p class="entradilla">${esc(motivo)}</p>
      ${final ? '<p>La primera brújula vuelve a la Oficina Meridiano. La Bandada se ha quedado sin jefa y tú ya eres leyenda. El mundo sigue dando vueltas, y siempre habrá quien quiera llevarse un trozo.</p>' : ''}
      <p class="bio">${esc(l.bio)}</p>
      ${k.notas.at(-1)?.clase === 'arresto' ? `<blockquote class="parte">${esc(k.notas.at(-1).texto)}</blockquote>` : ''}
      ${ganado ? `<p class="recuperado"><strong>Recuperado:</strong> ${esc(k.objeto)}</p>` : ''}
      ${ascenso ? `<p class="ascenso"><span>Ascenso</span>${esc(ascenso)}</p>` : ''}
      <div class="fila">
        ${boton('nuevo', 'Siguiente caso', { clase: 'primario' })}
        ${boton('museo', 'Museo', { clase: 'plano' })}
        ${boton('portada', 'Portada', { clase: 'plano' })}
      </div>
    </article>
  </main>`;
}

/* 9. Museo y La Bandada */
const barraTitulo = (titulo, sub) => `<header class="titulo-pagina">${boton('portada', ico('volver'), { clase: 'redondo', extra: 'aria-label="Volver a la portada"' })}<div><h1 tabindex="-1">${titulo}</h1><p>${sub}</p></div></header>`;
function pMuseo() {
  const museo = S.carrera?.museo ?? [];
  const piezas = [
    ...CIUDADES.map(c => ({ objeto: c.objeto, ciudad: c.id })),
    ...Object.values(ESPECIALES).map(e => ({ objeto: e.objeto, especial: e.titulo })),
  ].map(p => ({ ...p, hallada: museo.find(m => m.objeto === p.objeto) }));
  const n = piezas.filter(p => p.hallada).length;
  app.innerHTML = `<main class="pagina">${barraTitulo('Museo', `${n} de ${piezas.length} objetos recuperados`)}
    <ul class="sellos">${piezas.map(p => {
      if (!p.hallada) return `<li class="sello hueco"><div class="sello-papel"><div class="sello-imagen" aria-hidden="true">?</div><p>Sin descubrir</p></div></li>`;
      const ciudad = p.hallada.ciudad ?? p.ciudad;
      return `<li class="sello${p.especial ? ' especial' : ''}"><div class="sello-papel"><div class="sello-imagen">${CIUDAD[ciudad] ? cuadroEscena(ciudad) : ''}</div>
        <p>${esc(mayus(p.objeto))}</p><small>${esc(nombreCiudad(ciudad) ?? '')}${p.hallada.ladron ? ` · ${esc(LADRON[p.hallada.ladron]?.alias ?? '')}` : ''}</small></div></li>`;
    }).join('')}</ul></main>`;
}
function pBanda() {
  const presos = new Set(S.carrera?.presos ?? []);
  const desbloqueada = (S.carrera?.resueltos ?? 0) >= 18 || presos.has('urraca');
  app.innerHTML = `<main class="pagina">${barraTitulo('La Bandada', `El fichero · ${presos.size} de ${BANDA.length} detenidos`)}
    <ul class="fichas">${BANDA.map(l => {
      const oculta = l.id === 'urraca' && !desbloqueada;
      return `<li class="ficha${presos.has(l.id) ? ' presa' : ''}">
        <div class="ficha-cara">${retratoLadron(l, { silueta: oculta })}${presos.has(l.id) ? '<span class="tampon">Detenido</span>' : ''}</div>
        <h2>${oculta ? '¿La Urraca?' : esc(mayus(l.alias))}</h2>
        ${oculta ? '<p>Nadie la ha visto de cerca. Todavía.</p>' : `<p class="nombre-real">${esc(l.nombre)}</p>
          <dl>${Object.entries(l.rasgos).map(([k, v]) => `<div><dt>${esc(RASGOS[k].nombre)}</dt><dd>${esc(valor(v))}</dd></div>`).join('')}</dl>
          <p class="bio">${esc(l.bio)}</p>`}
      </li>`;
    }).join('')}</ul></main>`;
}

/* ---------- capas (4 a 7) ---------- */
const TITULOS = { volar: 'Volar', orden: 'Orden de detención', cuaderno: 'Cuaderno', almanaque: 'Almanaque' };
function abrirCapa(nombre) {
  S.ui.capa = nombre;
  guardar();
  destinoElegido = null;
  if (nombre === 'almanaque') filtro = { continente: 'Todos', texto: '', ficha: null };
  pintarCapa();
}
function pintarCapa() {
  const nombre = S.ui.capa;
  if (!nombre || !S.caso || S.ui.vista !== 'investigar') { S.ui.capa = null; if (capa.open) capa.close(); return; }
  capa.className = `capa capa-${nombre}`;
  capa.innerHTML = `<div class="capa-cabeza"><h2 id="titulo-capa">${TITULOS[nombre]}</h2>${boton('cerrar-capa', '✕', { clase: 'redondo', extra: 'aria-label="Cerrar"' })}</div><div class="capa-cuerpo"></div>`;
  ({ volar: cVolar, orden: cOrden, cuaderno: cCuaderno, almanaque: cAlmanaque })[nombre](capa.querySelector('.capa-cuerpo'));
  if (!capa.open) capa.showModal();
}
function cerrarCapa() {
  if (ocupado) return;
  S.ui.capa = null;
  guardar();
  if (capa.open) capa.close();
}

function cVolar(el) {
  const k = S.caso, d = k.destinos[k.ciudad];
  const visitadas = [...new Set(Object.keys(k.visitados).map(x => x.split(':')[0]))];
  el.innerHTML = `<div class="mapa">${mapa({ actual: k.ciudad, destinos: d, visitadas })}</div>
    <ul class="destinos">${d.map(id => `<li class="${destinoElegido === id ? 'elegido' : ''}">
      <button type="button" class="destino" data-accion="elegir" data-dato="${id}" aria-pressed="${destinoElegido === id}">
        <span>${esc(nombreCiudad(id))}<small>${esc(CIUDAD[id].pais)}${id === k.anterior ? ' · de vuelta' : ''}</small></span><b>${horas(M.horasVuelo(k.ciudad, id))}</b></button>
      ${destinoElegido === id ? boton('volar', `Volar a ${esc(nombreCiudad(id))}`, { clase: 'primario', dato: id }) : ''}</li>`).join('')}</ul>`;
  el.querySelectorAll('[data-ciudad]').forEach(g => {
    if (!d.includes(g.dataset.ciudad)) return;
    g.dataset.accion = 'elegir';
    g.dataset.dato = g.dataset.ciudad;
    g.style.cursor = 'pointer';
  });
}

function rasgosElegidos() { return Object.fromEntries(Object.entries(S.ui.rasgos).filter(([, v]) => v)); }
function cOrden(el) {
  el.innerHTML = `<p class="vigente"></p>
    <div class="rasgos">${Object.entries(RASGOS).map(([k, r]) => `<label class="campo">${esc(r.nombre)}
      <select data-rasgo="${k}"><option value="">No lo sé</option>${Object.keys(r.valores).map(v => `<option value="${v}" ${S.ui.rasgos[k] === v ? 'selected' : ''}>${esc(valor(v))}</option>`).join('')}</select></label>`).join('')}</div>
    <div class="candidatos"></div>`;
  pintarCandidatos(el);
}
function pintarCandidatos(el = capa) {
  const k = S.caso, c = M.candidatos(rasgosElegidos(), S.carrera);
  const vigente = LADRON[k.orden];
  el.querySelector('.vigente').innerHTML = vigente
    ? `Orden vigente: <strong>${esc(vigente.nombre)}, ${esc(vigente.alias)}</strong>. Puedes cambiarla pidiendo otra.`
    : 'Todavía no tienes orden. Sin ella no podrás detener a nadie.';
  const probados = M.rasgosProbados(k).length, exigidos = M.rasgosExigidos(k);
  const motivo = c.length === 0 ? 'Nadie encaja con esos rasgos: revisa alguno.'
    : c.length > 1 ? `Para pedir la orden tiene que quedar una sola persona. Quedan ${c.length}.`
    : c[0].id === k.orden ? 'Ya tienes la orden contra esta persona.'
    : probados < exigidos ? `Una sospecha no basta. Los testigos te han contado ${probados} de los ${exigidos} rasgos que exige la Oficina.` : '';
  el.querySelector('.candidatos').innerHTML = `
    <p class="cuenta" role="status"><b>${c.length}</b> ${c.length === 1 ? 'candidato' : 'candidatos'}</p>
    ${c.length && c.length <= 6 ? `<ul class="mini-fichas">${c.map(l => `<li>${retratoLadron(l)}<span>${esc(mayus(l.alias))}<small>${esc(l.nombre)}</small></span></li>`).join('')}</ul>` : ''}
    ${boton('pedir', 'Pedir orden (2 h)', { clase: 'primario', extra: motivo ? 'disabled aria-describedby="motivo"' : '' })}
    <p id="motivo" class="motivo">${esc(motivo)}</p>`;
}

function cCuaderno(el) {
  const k = S.caso, grupos = new Map();
  for (const n of k.notas) (grupos.get(n.ciudad) ?? grupos.set(n.ciudad, []).get(n.ciudad)).push(n);
  el.innerHTML = `<label class="campo" for="apuntes">Tus anotaciones
      <textarea id="apuntes" rows="3" placeholder="Pelo, aficiones, sospechas…">${esc(S.ui.apuntes)}</textarea></label>
    ${grupos.size ? [...grupos].reverse().map(([ciudad, notas]) => `<section class="hoja"><h3>${esc(nombreCiudad(ciudad))}</h3>
      <ul>${notas.map(n => { const r = M.reloj(n.t); return `<li><p>${esc(n.texto)}</p><small>${esc(n.testigo)} · ${esc(LUGARES[n.lugar]?.nombre ?? '')} · ${esc(r.dia)} ${String(r.hora).padStart(2, '0')}:00</small></li>`; }).join('')}</ul></section>`).join('')
      : '<p class="pista-vacia">Aún no has preguntado a nadie.</p>'}`;
}

function cAlmanaque(el) {
  if (filtro.ficha) {
    const c = CIUDAD[filtro.ficha];
    const pistas = [...c.faciles, ...c.dificiles].sort((a, b) => hash(c.id + a) - hash(c.id + b));
    el.innerHTML = `${boton('indice', `${ico('volver')}Todas las ciudades`, { clase: 'plano' })}
      <article class="ciudad-ficha"><h3 tabindex="-1">${esc(c.nombre)}</h3>
      <dl><div><dt>País</dt><dd>${esc(c.pais)}</dd></div><div><dt>Moneda</dt><dd>${esc(mayus(c.moneda))}</dd></div>
      <div><dt>Idioma</dt><dd>${esc(mayus(c.idioma))}</dd></div><div><dt>Bandera</dt><dd>${esc(mayus(c.bandera))}</dd></div></dl>
      <h4>Qué se hace allí</h4><ul>${pistas.map(p => `<li>${esc(mayus(p))}.</li>`).join('')}</ul></article>`;
    return;
  }
  const continentes = ['Todos', ...new Set(CIUDADES.map(c => c.continente))];
  el.innerHTML = `<label class="campo" for="buscar">Buscar por ciudad, país, moneda o idioma<input id="buscar" type="search" autocomplete="off" value="${esc(filtro.texto)}"></label>
    <div class="continentes" role="group" aria-label="Continente">${continentes.map(c => boton('continente', c, { dato: c, clase: 'chip', extra: `aria-pressed="${filtro.continente === c}"` })).join('')}</div>
    <ul class="indice"></ul>`;
  pintarIndice(el);
}
function pintarIndice(el = capa) {
  const q = sinTildes(filtro.texto.trim());
  const lista = CIUDADES.filter(c => (filtro.continente === 'Todos' || c.continente === filtro.continente)
    && (!q || [c.nombre, c.pais, c.moneda, c.idioma].some(x => sinTildes(x).includes(q))))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  el.querySelector('.indice').innerHTML = lista.map(c => `<li><button type="button" data-accion="ficha" data-dato="${c.id}"><span>${esc(c.nombre)}</span><small>${esc(c.pais)}</small></button></li>`).join('')
    || '<li class="pista-vacia">Ninguna ciudad coincide.</li>';
}

/* ---------- ventanas breves ---------- */
let alConfirmar = null;
function preguntar(titulo, cuerpo, si, accion) {
  alConfirmar = accion;
  modal.innerHTML = `<h2 id="titulo-modal">${titulo}</h2>${cuerpo}<div class="fila">
    ${accion ? boton('confirmar', si, { clase: 'primario' }) : ''}${boton('cerrar-modal', accion ? 'Cancelar' : 'Entendido', { clase: accion ? 'plano' : 'primario' })}</div>`;
  modal.showModal();
}
const AYUDA = `<ol class="ayuda">
  <li><b>Pregunta.</b> Visita los lugares de cada ciudad (2 h cada uno). Los testigos cuentan a dónde huyó y cómo era.</li>
  <li><b>Vuela.</b> Con el Almanaque, deduce el destino. Si nadie ha visto nada, vuelve atrás.</li>
  <li><b>Pide la orden.</b> Apunta los rasgos hasta que quede una sola persona (2 h). La Oficina exige 3 rasgos contados por testigos, y 4 desde el tercer rango.</li>
  <li><b>Detén.</b> En la última ciudad, deduce en qué lugar se esconde. Sin la orden correcta, escapa.</li>
  <li><b>Vigila el reloj.</b> Por la noche se duerme, y el plazo sigue corriendo.</li></ol>`;

/* ---------- acciones ---------- */
function crearCaso() {
  if (!S.carrera) {
    const nombre = document.getElementById('nombre')?.value.trim() || 'Anónimo';
    S.carrera = M.carreraNueva(nombre);
  }
  S.caso = M.nuevoCaso(S.carrera);
  Object.assign(S.ui, { capa: null, lugar: null, apuntes: '', rasgos: {}, resultado: null });
  efecto('sello');
  ir('aviso');
}
// Si el caso ha terminado, se cierra en el mismo guardado para no contarlo dos veces.
function cerrarSiTerminado() {
  if (S.caso.estado === 'abierto') return false;
  const { carrera, ascenso } = M.cerrarCaso(S.carrera, S.caso);
  efecto(S.caso.estado === 'ganado' ? 'exito' : 'fracaso');
  S.carrera = carrera;
  S.ui.resultado = { caso: S.caso, ascenso };
  S.caso = null;
  S.ui.capa = null;
  if (capa.open) capa.close();
  ir('resultado');
  desenlace(app, S.ui.resultado.caso.estado === 'ganado');
  return true;
}
const aDormir = 'Has dormido hasta las 7:00. El reloj no perdona.';

const ACCIONES = {
  nuevo() {
    if (S.caso?.estado === 'abierto') preguntar('¿Dejar el caso a medias?', '<p>El caso que tienes abierto se perderá.</p>', 'Empezar otro', crearCaso);
    else crearCaso();
  },
  continuar() { ir(S.ui.resultado ? 'resultado' : 'investigar'); pintarCapa(); },
  empezar() { ir('investigar'); },
  portada() { ir('portada'); },
  museo() { ir('museo'); },
  banda() { ir('banda'); },
  ayuda() { preguntar('Cómo se juega', AYUDA, '', null); },
  borrar() {
    preguntar('¿Borrar la partida?', '<p>Se pierden el rango, el museo y los detenidos. No se puede deshacer.</p>', 'Borrar', () => {
      S = vacio();
      try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
      ir('portada');
    });
  },
  confirmar() { const f = alConfirmar; modal.close(); f?.(); },
  'cerrar-modal'() { modal.close(); },
  sonido() {
    Audio.silenciar(!Audio.estaSilenciado());
    pintar();
    app.querySelector('[data-accion="sonido"]')?.focus();
  },
  visitar(lugar) {
    const k = S.caso, clave = `${k.ciudad}:${lugar}`;
    S.ui.lugar = lugar;
    let espera = 0, novedad = null;
    if (!k.visitados[clave]) {
      const r = M.visitar(k, lugar);
      S.caso = r.caso;
      if (cerrarSiTerminado()) return;
      novedad = r;
      efecto('pista');
      if (r.durmio) anunciar(aDormir);
    } else efecto('clic');
    guardar(); pintar();
    app.querySelector(`[data-accion="visitar"][data-dato="${lugar}"]`)?.focus({ preventScroll: true });
    const cartel = app.querySelector('.cartel');
    if (novedad?.clase === 'cerca') {
      scrollTo(0, 0);
      const vez = Object.entries(S.caso.visitados).filter(([c, v]) => c.startsWith(`${S.caso.ciudad}:`) && v.clase === 'cerca').length - 1;
      espera = escabullirse(cartel, vez);
      if (espera) efecto('huida');
    } else if (novedad?.clase === 'pista' && novedad.texto.includes('una pluma al suelo')) caePluma(cartel);
    const t = app.querySelector('.testimonio'), barra = app.querySelector('.barra');
    const tapado = t.getBoundingClientRect().bottom > (matchMedia('(min-width: 900px)').matches ? innerHeight : barra.getBoundingClientRect().top);
    if (tapado) setTimeout(() => {
      if (S.ui.vista === 'investigar' && S.ui.lugar === lugar) t.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, espera);
  },
  capa(nombre) { efecto('clic'); abrirCapa(nombre); },
  'cerrar-capa': cerrarCapa,
  elegir(id) {
    destinoElegido = id;
    efecto('clic');
    cVolar(capa.querySelector('.capa-cuerpo'));
    const b = capa.querySelector('[data-accion="volar"]');
    b?.focus({ preventScroll: true });
    b?.scrollIntoView({ block: 'nearest' });
  },
  async volar(ciudad) {
    const desde = S.caso.ciudad;
    const r = M.viajar(S.caso, ciudad);
    ocupado = true;
    S.caso = r.caso;
    S.ui.lugar = null;
    S.ui.capa = null;
    guardar(); // recargar durante el vuelo ya aterriza en destino
    efecto('vuelo');
    const cuerpo = capa.querySelector('.capa-cuerpo');
    cuerpo.querySelector('.destinos').innerHTML = `<li class="volando" role="status">Rumbo a ${esc(nombreCiudad(ciudad))}…</li>`;
    capa.scrollTop = 0; cuerpo.scrollTop = 0;
    try { await animarVuelo(cuerpo.querySelector('.mapa'), desde, ciudad); }
    catch (e) { console.error(e); }
    ocupado = false;
    if (cerrarSiTerminado()) return;
    capa.close();
    pintar();
    scrollTo(0, 0);
    app.querySelector('.cartel h1')?.focus({ preventScroll: true });
    anunciar(`Has aterrizado en ${nombreCiudad(ciudad)} tras ${horas(r.horas)} de vuelo.${r.durmio ? ' ' + aDormir : ''}`);
  },
  pedir() {
    const r = M.pedirOrden(S.caso, rasgosElegidos(), S.carrera);
    S.caso = r.caso;
    if (cerrarSiTerminado()) return;
    guardar(); pintar(); pintarCandidatos();
    if (r.ok) {
      const l = LADRON[S.caso.orden];
      efecto('orden');
      anunciarEnCapa(`Orden concedida contra ${l.alias}.`);
      tramitarOrden(capa, { retrato: retratoLadron(l), nombre: l.nombre, alSellar: () => efecto('sello') });
    }
  },
  continente(c) {
    filtro.continente = c;
    capa.querySelectorAll('[data-accion="continente"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dato === c));
    pintarIndice();
  },
  ficha(id) { filtro.ficha = id; const el = capa.querySelector('.capa-cuerpo'); cAlmanaque(el); el.scrollTop = 0; el.querySelector('h3').focus(); },
  indice() { const id = filtro.ficha; filtro.ficha = null; cAlmanaque(capa.querySelector('.capa-cuerpo')); capa.querySelector(`[data-dato="${id}"]`)?.focus(); },
};
// El aviso global queda detrás de un <dialog> modal: dentro de la capa se usa su propia región.
function anunciarEnCapa(texto) {
  const p = capa.querySelector('.motivo');
  if (p) { p.setAttribute('role', 'status'); p.textContent = texto; }
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-accion]');
  if (!el || el.disabled || ocupado) return;
  if (e.detail > 1) return; // segundo golpe de un doble toque
  if (!audioListo) {
    try { Audio.iniciarAudio(); audioListo = true; } catch (err) { console.warn(err); }
  }
  ACCIONES[el.dataset.accion]?.(el.dataset.dato);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'nombre') ACCIONES.nuevo();
  // Los destinos del mapa son <g>: que también respondan al teclado.
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-accion]')) { e.preventDefault(); ACCIONES[e.target.dataset.accion](e.target.dataset.dato); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'apuntes') { S.ui.apuntes = e.target.value; guardar(); }
  else if (e.target.id === 'buscar') { filtro.texto = e.target.value; pintarIndice(); }
  else if (e.target.dataset.rasgo) { S.ui.rasgos[e.target.dataset.rasgo] = e.target.value; guardar(); pintarCandidatos(); }
});
capa.addEventListener('cancel', e => { e.preventDefault(); cerrarCapa(); });
capa.addEventListener('close', () => {
  if (capa.open || ocupado || !S.ui.capa) return;
  S.ui.capa = null; guardar();
});

try {
  pintar();
  pintarCapa();
} catch (e) {
  console.error(e);
  app.innerHTML = `<main class="pagina"><h1>Algo se ha torcido</h1><p>La partida guardada no se puede abrir.</p>${boton('borrar', 'Borrar partida', { clase: 'primario' })}</main>`;
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
