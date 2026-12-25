// Mapamundi equirrectangular (lat 80 a -60) con destinos, rutas y animación de vuelo.
import { CIUDAD } from './datos/ciudades.js';

const W = 1000, H = 480;
const X = lon => (lon + 180) / 360 * W;
const Y = lat => (80 - lat) / 140 * H;

// Costas simplificadas: "lon,lat lon,lat …"
const TIERRAS = [
  // América del Norte y Central
  '-168,66 -156,71 -141,70 -128,70 -115,68 -96,68 -86,70 -82,67 -94,60 -92,57 -82,55 -79,52 -77,62 -70,61 -64,60 -56,52 -60,47 -66,49 -71,47 -65,45 -70,43 -74,40 -76,35 -81,31 -80,26 -82,25 -84,30 -90,29 -97,27 -97,22 -94,18 -91,19 -87,21 -88,16 -83,15 -83,10 -79,9 -77,8 -81,7 -86,11 -92,15 -96,16 -105,20 -110,26 -115,31 -109,23 -112,26 -117,33 -122,37 -124,42 -124,48 -130,54 -137,58 -146,61 -152,59 -158,57 -165,55 -158,59 -165,61',
  '-62,82 -72,78 -60,76 -54,70 -53,65 -48,61 -43,60 -40,65 -32,68 -22,70 -20,76 -18,81 -40,83', // Groenlandia
  '-90,73 -80,74 -68,70 -62,66 -72,64 -78,66 -85,70', '-118,71 -105,73 -102,70 -115,69', '-95,80 -80,82 -65,82 -78,77 -90,76', '-125,72 -116,76 -108,75 -115,72', // islas árticas
  '-59,48 -53,47 -56,52', // Terranova
  '-85,22 -80,23 -74,20 -77,20 -82,22', '-74,20 -68,19 -71,18 -74,18', '-78,18.5 -76,18 -78,17.6', '-67,18.5 -65.6,18.3 -67,17.9', '-79,27 -77,26 -78,24', // Caribe
  // América del Sur
  '-79,9 -72,12 -62,11 -52,5 -50,0 -44,-3 -35,-5 -38,-13 -41,-22 -48,-26 -53,-34 -58,-35 -57,-38 -62,-39 -65,-43 -68,-50 -68,-55 -72,-53 -75,-50 -73,-42 -71,-30 -70,-18 -76,-14 -81,-6 -80,-3 -80,1 -77,4',
  '-69,-53 -65,-55 -70,-55.5',
  // Europa y Asia
  '-9,37 -9,43 -2,43.5 -1,46 -5,48.5 2,51 5,53 9,54 8,57 10,58 11,55 14,54 19,54.5 21,57 24,59.5 30,60 22,60 21,63 25,65.5 22,66 18,63 18,60 16,56 12,56 11,59 6,58 5,62 12,66 18,70 26,71 41,67 33,66 38,64 45,68 60,69 68,73 73,71 80,73 100,77 113,74 130,71 140,72 160,70 180,69 180,65 170,60 163,60 162,55 156,51 156,58 163,62 155,59 142,59 135,55 141,52 140,48 131,43 129,40 129,35 126,35 125,39 121,40 118,38 122,37 119,35 122,31 120,26 114,22 108,21 106,18 109,13 105,9 103,10 100,13 99,9 103,6 104,1.5 101,3 98,8 98,16 94,16 90,22 86,20 80,15 80,9 77,8 73,16 72,21 67,24 57,26 50,30 48,30 51,25 56,26 59,22 52,17 43,13 39,21 35,29 32.5,30 34,28 34,32 36,36 30,36 27,37 26,40 29,41 41,41 37,45 30,46 28,44 28,41 23,40 24,38 23,36.5 21,37 19,42 13,45.5 12,44 18,40 16,38 15,40 10,44 3,43 0,39 -2,37 -6,36',
  '46,47 51,47 53,41 54,37 49,38 48,43', // (mar Caspio, se pinta como agua)
  '-6,50 1.5,51 1,53 -2,56 -2,58 -6,58 -5,55 -3,54 -5,52', '-10,52 -6,52 -6,55 -10,54', // Gran Bretaña e Irlanda
  '-24,65.5 -22,66.5 -16,66.6 -14,65 -19,63.4 -22,64', // Islandia
  '12,38 15.5,38 15,37 12.5,37.6', '8,41 9.5,41 9.5,39 8.5,39', '23,35.5 26,35.3 24,35', '32,35.2 34.5,35.5 33,34.6', // islas del Mediterráneo
  '12,79 22,80 24,78 17,77', '54,74 58,76 68,77 60,75 55,71', '138,76 148,76 142,74', // Ártico
  // África
  '-6,36 3,37 10,37 11,34 20,31 25,32 32,31.5 34,28 37,21 43,12 51,12 48,5 42,-2 39,-6 40,-15 35,-20 33,-26 28,-33 20,-35 18,-32 12,-18 14,-11 9,-1 9,4 4,6 -8,4 -13,9 -17,15 -16,21 -10,29 -10,31',
  '49.3,-12 50.5,-15.5 47,-25 45,-25.5 43.5,-22 44,-17 48,-13', // Madagascar
  '80,9.8 82,7 80,6',
  // Japón, Taiwán y Sakhalin
  '130,31 132,34 136,34.5 140,35 142,39 141,41.5 140,40 137,37 133,35.5 129.5,33', '140.5,42 141,45.5 145.5,43.5 143,42', '132,34 134.5,34 133,33', '121,25 122,25 121,22 120,23', '142,54 143,49 142,46 141.5,50',
  // Sudeste Asiático
  '95,5.5 98,4 104,-2 106,-6 102,-4 99,0', '105,-6 108,-6.5 114,-7.5 114,-8.7 106,-7.5', '109,1 114,5 117,7 119,5 118,1 116,-4 110,-3', '120,1 125,1.5 121,-1 123,-4 120,-5 119,-1', '120,18 122,18 122,14 124,13 121,14', '122,8 126,9 126,6 122,7', '117,-8.5 124,-8.5 127,-8 124,-10',
  '131,-1 135,-3 141,-3 147,-6 150,-10 143,-8 138,-8 137,-5 132,-3',
  // Oceanía
  '114,-22 122,-18 129,-15 131,-12 136,-12 136,-15 140,-17 142,-11 146,-19 153,-25 153,-30 150,-37 144,-38 138,-35 134,-33 126,-32 115,-34 113,-26',
  '145,-41 148,-41 147,-43.5', '173,-34.5 175,-36.5 178.5,-37.7 176,-41 174,-41.3 175,-39 173,-39', '172.5,-40.5 174,-41.5 171,-44 169,-46.5 166.5,-46 170,-43',
];
const CASPIO = 23; // posición del polígono que es agua

const puntos = t => t.split(' ').map(p => { const [lon, lat] = p.split(',').map(Number); return `${X(lon).toFixed(1)},${Y(lat).toFixed(1)}`; }).join(' ');

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pos = id => ({ x: X(CIUDAD[id].lon), y: Y(CIUDAD[id].lat) });

// Arco entre dos ciudades. Si el camino corto cruza el antimeridiano, el final
// queda fuera del mapa (x<0 o x>W) y se dibuja una copia desplazada.
function arco(a, b) {
  const p = pos(a), q = pos(b);
  if (Math.abs(CIUDAD[a].lon - CIUDAD[b].lon) > 180) q.x += q.x < p.x ? W : -W;
  const dist = Math.hypot(q.x - p.x, q.y - p.y);
  const c = { x: (p.x + q.x) / 2, y: Math.max(8, (p.y + q.y) / 2 - Math.min(90, dist * 0.28)) };
  return { p, c, q, desplazo: q.x > W ? -W : q.x < 0 ? W : 0 };
}
const trazo = ({ p, c, q }, dx = 0) => `M${(p.x + dx).toFixed(1)},${p.y.toFixed(1)} Q${(c.x + dx).toFixed(1)},${c.y.toFixed(1)} ${(q.x + dx).toFixed(1)},${q.y.toFixed(1)}`;
function ruta(a, b, attrs) {
  const k = arco(a, b);
  return `<path d="${trazo(k)}" ${attrs}/>` + (k.desplazo ? `<path d="${trazo(k, k.desplazo)}" ${attrs}/>` : '');
}

// ---------- rótulos sin solapes ----------
const LETRA = 23, ALTO = 30;
// Ancho aproximado de una condensada: las letras estrechas y anchas pesan distinto.
const anchoTexto = t => [...t].reduce((s, c) => s + (/[iíljIÍ .']/.test(c) ? 0.25 : /[mwMW]/.test(c) ? 0.68 : /[rtf]/.test(c) ? 0.34 : /[A-ZÁÉÓÚ]/.test(c) ? 0.53 : 0.46), 0) * LETRA + 18;
const cruce = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

function colocar(chinchetas) {
  const ocupado = chinchetas.map(c => ({ x: c.x - 10, y: c.y - 10, w: 20, h: 20 }));
  for (const c of chinchetas) {
    const w = anchoTexto(c.nombre), candidatos = [];
    for (const d of [0, 22, 46, 72, 104, 140]) {
      const g = 14 + d;
      candidatos.push(
        { x: c.x + g, y: c.y - ALTO / 2 }, { x: c.x - g - w, y: c.y - ALTO / 2 },
        { x: c.x - w / 2, y: c.y - g - ALTO }, { x: c.x - w / 2, y: c.y + g },
        { x: c.x + g * 0.7, y: c.y - g - ALTO * 0.7 }, { x: c.x - g * 0.7 - w, y: c.y - g - ALTO * 0.7 },
        { x: c.x + g * 0.7, y: c.y + g * 0.7 }, { x: c.x - g * 0.7 - w, y: c.y + g * 0.7 });
    }
    let mejor = null, coste = Infinity;
    for (const [i, k] of candidatos.entries()) {
      const caja = { x: k.x, y: k.y, w, h: ALTO };
      const fuera = w * ALTO - cruce(caja, { x: 2, y: 2, w: W - 4, h: H - 4 });
      // Un rótulo más cercano a otra chincheta que a la suya se presta a confusión.
      const lejania = p => Math.hypot(Math.max(caja.x - p.x, 0, p.x - caja.x - caja.w), Math.max(caja.y - p.y, 0, p.y - caja.y - caja.h));
      const mia = lejania(c);
      const confuso = chinchetas.filter(o => o !== c && lejania(o) < mia + 6).length;
      const total = ocupado.reduce((s, o) => s + cruce(caja, o), 0) * 10 + fuera * 20 + confuso * 2500 + mia * 20 + i;
      if (total < coste) { coste = total; mejor = caja; }
    }
    ocupado.push(mejor);
    c.caja = mejor;
  }
}

// Acerca el mapa a la zona de los destinos cuando están juntos.
function encuadre(ps) {
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.max(1, Math.min(5, W / (x1 - x0 + 220), H / (y1 - y0 + 90)));
  const lim = (v, max) => Math.max(0, Math.min(max, v));
  return { k, x: lim((x0 + x1) / 2 - W / k / 2, W - W / k), y: lim((y0 + y1) / 2 - H / k / 2, H - H / k) };
}

export function mapa({ actual, destinos = [], visitadas = [] } = {}) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="mapamundi" role="group" aria-label="Mapamundi">`
    + `<rect width="${W}" height="${H}" fill="#17414c"/>`;
  const v = encuadre([actual, ...destinos].filter(id => CIUDAD[id]).map(pos));
  s += `<g class="mundo" data-k="${v.k}" transform="scale(${v.k.toFixed(4)}) translate(${(-v.x).toFixed(2)} ${(-v.y).toFixed(2)})">`;
  for (let lon = -150; lon < 180; lon += 30) s += `<path d="M${X(lon).toFixed(1)},0V${H}" stroke="#f6e7c8" stroke-opacity=".08"/>`;
  for (let lat = -30; lat < 80; lat += 30) s += `<path d="M0,${Y(lat).toFixed(1)}H${W}" stroke="#f6e7c8" stroke-opacity="${lat === 0 ? '.2' : '.08'}"/>`;
  s += `<g fill="#e8d3a6" stroke="#c9a86c" stroke-width="1" stroke-linejoin="round">`
    + TIERRAS.map((t, i) => `<polygon points="${puntos(t)}"${i === CASPIO ? ' fill="#17414c"' : ''}/>`).join('') + '</g>';

  const recorrido = visitadas.filter(id => CIUDAD[id]);
  if (CIUDAD[actual] && recorrido.at(-1) !== actual) recorrido.push(actual);
  for (let i = 1; i < recorrido.length; i++)
    if (recorrido[i] !== recorrido[i - 1]) s += ruta(recorrido[i - 1], recorrido[i], 'fill="none" stroke="#5c3358" stroke-width="' + (3 / v.k).toFixed(2) + '" stroke-linecap="round"');

  const lista = destinos.filter(id => CIUDAD[id] && id !== actual);
  if (CIUDAD[actual]) for (const id of lista) s += ruta(actual, id, 'class="ruta" fill="none" stroke="#e4572e" stroke-width="' + (3 / v.k).toFixed(2) + '" stroke-dasharray="' + (3 / v.k).toFixed(2) + ' ' + (8 / v.k).toFixed(2) + '" stroke-linecap="round"');

  for (const id of new Set(recorrido)) {
    if (id === actual || lista.includes(id)) continue;
    const p = pos(id);
    s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(5 / v.k).toFixed(2)}" fill="#5c3358" stroke="#f6e7c8" stroke-width="${(2 / v.k).toFixed(2)}"><title>${esc(CIUDAD[id].nombre)}</title></circle>`;
  }

  const chinchetas = [...(CIUDAD[actual] ? [actual] : []), ...lista].map(id => {
    const p = pos(id);
    return { id, nombre: CIUDAD[id].nombre, x: (p.x - v.x) * v.k, y: (p.y - v.y) * v.k, aqui: id === actual };
  });
  s += '</g>';
  colocar(chinchetas);
  // El radio táctil se recorta para no invadir la chincheta vecina.
  for (const c of chinchetas) c.radio = Math.max(8, Math.min(36, ...chinchetas.filter(o => o !== c).map(o => Math.hypot(o.x - c.x, o.y - c.y) / 2)));

  const guia = c => {
    const x = Math.max(c.caja.x, Math.min(c.x, c.caja.x + c.caja.w)), y = Math.max(c.caja.y, Math.min(c.y, c.caja.y + c.caja.h));
    return Math.hypot(x - c.x, y - c.y) > 18 ? `<path d="M${c.x.toFixed(1)},${c.y.toFixed(1)}L${x.toFixed(1)},${y.toFixed(1)}" stroke="#f6e7c8" stroke-width="2"/>` : '';
  };
  s += chinchetas.map(guia).join('');
  for (const c of chinchetas) {
    const { x, y, w, h } = c.caja;
    const fondo = c.aqui ? '#f2a93b' : '#f6e7c8';
    const punto = c.aqui ? '#f2a93b' : recorrido.includes(c.id) ? '#5c3358' : '#e4572e';
    const abre = c.aqui ? `<g class="chincheta actual" aria-label="Estás en ${esc(c.nombre)}">` : `<g class="chincheta" data-ciudad="${c.id}" tabindex="0" role="button" aria-label="Volar a ${esc(c.nombre)}" style="cursor:pointer">`;
    s += abre
      + (c.aqui ? '' : `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${c.radio.toFixed(1)}" fill="transparent"/>`)
      + `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${c.aqui ? 10 : 8}" fill="${punto}" stroke="#0f2a33" stroke-width="3"/>`
      + `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="6" fill="${fondo}" stroke="#0f2a33" stroke-width="2"/>`
      + `<text x="${(x + w / 2).toFixed(1)}" y="${(y + h / 2 + LETRA * 0.35).toFixed(1)}" text-anchor="middle" font-family="'Barlow Condensed','Arial Narrow',sans-serif" font-weight="600" font-size="${LETRA}" fill="#0f2a33" textLength="${(w - 16).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${esc(c.nombre)}</text></g>`;
  }
  return s + '</svg>';
}

export function animarVuelo(contenedor, desde, hasta) {
  if (!contenedor || !CIUDAD[desde] || !CIUDAD[hasta]) return Promise.resolve();
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  let svg = contenedor.querySelector('svg.mapamundi');
  if (!svg) { contenedor.innerHTML = mapa({ actual: desde, destinos: [hasta] }); svg = contenedor.querySelector('svg.mapamundi'); }

  const mundo = svg.querySelector('.mundo') ?? svg;
  const k = Number(mundo.dataset?.k) || 1;
  const { p, c, q } = arco(desde, hasta);
  const punto = t => ({ x: (1 - t) ** 2 * p.x + 2 * (1 - t) * t * c.x + t * t * q.x, y: (1 - t) ** 2 * p.y + 2 * (1 - t) * t * c.y + t * t * q.y });
  const envolver = x => ((x % W) + W) % W;
  const crear = (tag, attrs) => {
    const e = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return mundo.appendChild(e);
  };
  const estela = crear('path', { fill: 'none', stroke: '#f6e7c8', 'stroke-width': 4 / k, 'stroke-linecap': 'round', 'stroke-dasharray': `${2 / k} ${9 / k}`, 'pointer-events': 'none' });
  const avion = crear('path', { d: 'M22,0 C22,3 18,4 14,4 L5,4 L-6,20 L-11,20 L-6,4 L-14,4 L-19,10 L-22,10 L-19,0 L-22,-10 L-19,-10 L-14,-4 L-6,-4 L-11,-20 L-6,-20 L5,-4 L14,-4 C18,-4 22,-3 22,0Z', fill: '#f2a93b', stroke: '#0f2a33', 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'pointer-events': 'none' });

  const pintar = t => {
    const s = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    let d = '', previo = null;
    for (let i = 0; i <= 40; i++) {
      const m = punto(s * i / 40), x = envolver(m.x);
      d += `${previo === null || Math.abs(x - previo) > W / 2 ? 'M' : 'L'}${x.toFixed(1)},${m.y.toFixed(1)}`;
      previo = x;
    }
    estela.setAttribute('d', d);
    const a = punto(s), b = punto(Math.min(1, s + 0.01)), z = punto(Math.max(0, s - 0.01));
    const giro = Math.atan2(b.y - z.y, b.x - z.x) * 180 / Math.PI;
    avion.setAttribute('transform', `translate(${envolver(a.x).toFixed(1)} ${a.y.toFixed(1)}) rotate(${giro.toFixed(1)}) scale(${(1 / k).toFixed(3)})`);
  };

  return new Promise(resolve => {
    const DURACION = 1600;
    let inicio = null, hecho = false;
    const fin = () => { if (hecho) return; hecho = true; pintar(1); resolve(); };
    const paso = ahora => {
      if (hecho) return;
      inicio ??= ahora;
      const t = Math.min(1, (ahora - inicio) / DURACION);
      pintar(t);
      if (t < 1) requestAnimationFrame(paso); else fin();
    };
    pintar(0);
    requestAnimationFrame(paso);
    setTimeout(fin, DURACION + 400); // por si la pestaña está oculta y no hay fotogramas
  });
}
