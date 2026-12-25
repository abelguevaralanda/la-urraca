// Escena de cada ciudad: ilustración si existe y, si no, un cartel vectorial según el paisaje.
import { ILUSTRADAS } from './datos/ilustradas.js';

const PAISAJES = {
  montana: ['katmandu','cusco','ulanbator','ciudaddelcabo'],
  desierto: ['elcairo','marrakech','tombuctu','petra','dubai','samarcanda'],
  costa: ['atenas','estambul','lisboa','lahabana','cartagena','riodejaneiro','sanfrancisco','sidney','auckland','isladepascua'],
  nieve: ['reikiavik','moscu','ushuaia'],
  selva: ['bangkok','siemreap','antananarivo','nairobi','singapur'],
};
const paisajeDe = id => Object.keys(PAISAJES).find(k => PAISAJES[k].includes(id)) || 'ciudad';

let serie = 0;

// Generador pseudoaleatorio fijado por el id: cada ciudad se dibuja siempre igual.
function azar(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const DIA = {
  cielo: ['#2f7f86','#f2a93b','#f9d98f'], astro: '#fbe9b6',
  lejos: '#5f9a8f', medio: '#2a8c82', cerca: '#17414c', suelo: '#0f2a33',
  claro: '#f6e7c8', calido: '#e4572e', oro: '#f2a93b', ciruela: '#5c3358',
  agua: '#2a8c82', brillo: '#f9d98f', nube: '#fbe3ac', nieve: '#f6efe0', ventana: '#5c3358',
};
const NOCHE = {
  cielo: ['#0b1d2a','#17334a','#5c3358'], astro: '#f6e7c8',
  lejos: '#27485a', medio: '#1d3f4c', cerca: '#112f3a', suelo: '#081a22',
  claro: '#8c93a0', calido: '#7d3b3c', oro: '#a9793f', ciruela: '#2f2140',
  agua: '#153644', brillo: '#8fa9b0', nube: '#3b4764', nieve: '#aebccb', ventana: '#f2c15b',
};

const rect = (x, y, w, h, f, extra = '') => `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${f}"${extra}/>`;
const path = (d, f, extra = '') => `<path d="${d}" fill="${f}"${extra}/>`;
const circ = (x, y, r, f, extra = '') => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${f}"${extra}/>`;

function nube(x, y, s, c) {
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" fill="${c}" opacity=".85"><rect x="-90" y="0" width="180" height="22" rx="11"/><rect x="-50" y="-16" width="100" height="22" rx="11"/><rect x="-20" y="16" width="130" height="16" rx="8"/></g>`;
}

function edificios(r, p, { y, n, min, max, color, ventanas, tejados }) {
  let s = '', x = -20;
  const w0 = 1240 / n;
  while (x < 1220) {
    const w = w0 * (0.7 + r() * 0.7), h = min + r() * (max - min), top = y - h;
    s += rect(x, top, w, h + 4, color);
    s += rect(x + w * 0.7, top, w * 0.3, h + 4, '#000', ' opacity=".12"');
    const t = tejados ? Math.floor(r() * 4) : 3;
    if (t === 0) s += path(`M${x - 6},${top} L${x + w / 2},${top - w * 0.34} L${x + w + 6},${top}Z`, p.calido);
    else if (t === 1) s += path(`M${x + w * 0.2},${top} a${w * 0.3},${w * 0.3} 0 0 1 ${w * 0.6},0Z`, p.medio) + rect(x + w / 2 - 2, top - w * 0.3 - 22, 4, 24, p.medio);
    else if (t === 2) s += rect(x + w * 0.25, top - 24, w * 0.14, 26, color);
    if (ventanas) {
      for (let vy = top + 16; vy < y - 24; vy += 30)
        for (let vx = x + 10; vx < x + w - 16; vx += 24)
          if (r() < 0.6) s += rect(vx, vy, 9, 15, p.ventana, ' opacity=".8"');
    }
    x += w + 2;
  }
  return s;
}

function palmera(x, y, s, p) {
  const hojas = ['M0,0 C-20,-40 -70,-38 -96,-6 C-62,-22 -32,-12 0,6Z', 'M0,0 C20,-44 74,-42 100,-8 C66,-24 34,-14 0,6Z',
    'M0,0 C-42,-12 -68,14 -72,50 C-50,20 -28,10 4,8Z', 'M0,0 C42,-14 70,14 74,52 C52,22 28,10 -4,8Z', 'M0,0 C-8,-34 6,-62 36,-74 C20,-52 14,-30 8,2Z'];
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${p.suelo}"><path d="M-6,2 C-2,60 -16,120 -34,190 L-12,190 C4,124 14,60 7,2Z"/>${hojas.map(d => `<path d="${d}"/>`).join('')}<circle cx="-6" cy="10" r="9"/><circle cx="9" cy="12" r="9"/></g>`;
}

const PINTORES = {
  ciudad(r, p) {
    return path('M0,520 C200,450 380,500 560,470 C760,436 960,500 1200,450 L1200,800 L0,800Z', p.lejos)
      + edificios(r, p, { y: 600, n: 13, min: 70, max: 230, color: p.medio, tejados: true })
      + edificios(r, p, { y: 690, n: 9, min: 60, max: 180, color: p.claro, ventanas: true, tejados: true })
      + rect(0, 686, 1200, 114, p.cerca) + path('M470,800 L570,690 L630,690 L730,800Z', p.suelo)
      + [120, 330, 880, 1080].map(x => rect(x - 3, 620, 6, 90, p.suelo) + circ(x, 614, 13, p.oro)).join('');
  },
  montana(r, p) {
    const pico = (x, y, w, base, c, nieve) => path(`M${x - w},${base} L${x},${y} L${x + w},${base}Z`, c)
      + path(`M${x},${y} L${x + w},${base} L${x + w * 0.25},${base}Z`, '#000', ' opacity=".14"')
      + (nieve ? path(`M${x - w * 0.24},${y + (base - y) * 0.24} L${x},${y} L${x + w * 0.24},${y + (base - y) * 0.24} l${-w * 0.1},${-8} l${-w * 0.08},${26} l${-w * 0.09},${-22} l${-w * 0.1},${18}Z`, p.nieve) : '');
    return pico(230, 260 + r() * 40, 360, 640, p.lejos, true) + pico(940, 290 + r() * 40, 390, 640, p.lejos, true)
      + pico(600, 170 + r() * 50, 400, 660, p.medio, true)
      + path('M0,600 C180,540 330,640 520,600 C760,548 960,640 1200,570 L1200,800 L0,800Z', p.cerca)
      + [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 60 + i * 34 + r() * 16, y = 640 + r() * 40; return rect(x, y - 30, 40, 40, p.claro) + path(`M${x - 6},${y - 30} L${x + 20},${y - 54} L${x + 46},${y - 30}Z`, p.calido) + rect(x + 15, y - 18, 9, 14, p.ventana); }).join('')
      + path('M0,720 C300,670 640,760 1200,690 L1200,800 L0,800Z', p.suelo)
      + path('M760,640 q100,50 210,6', 'none', ` stroke="${p.claro}" stroke-width="3"`)
      + [0, 1, 2, 3, 4, 5].map(i => path(`M${778 + i * 32},${652 + Math.sin(i / 5 * Math.PI) * 14} l22,2 l-11,24Z`, [p.calido, p.oro, p.claro][i % 3])).join('');
  },
  desierto(r, p, id) {
    const cupula = (x, y, w) => rect(x, y, w, 690 - y, p.claro) + rect(x + w * 0.65, y, w * 0.35, 690 - y, '#000', ' opacity=".14"')
      + path(`M${x},${y} C${x - 8},${y - w * 0.55} ${x + w * 0.4},${y - w * 0.55} ${x + w / 2},${y - w * 0.82} C${x + w * 0.6},${y - w * 0.55} ${x + w + 8},${y - w * 0.55} ${x + w},${y}Z`, p.medio)
      + path(`M${x + w * 0.34},690 v-52 a${w * 0.16},${w * 0.2} 0 0 1 ${w * 0.32},0 v52Z`, p.ciruela);
    let fondo, centro;
    if (id === 'petra') {
      // pared de roca rosa con una fachada tallada
      fondo = path('M230,700 L260,330 L340,300 L400,340 L500,270 L640,290 L720,250 L820,330 L900,310 L960,700Z', p.calido)
        + path('M720,250 L820,330 L900,310 L960,700 L760,700Z', '#000', ' opacity=".16"');
      centro = path('M480,420 L590,362 L700,420Z', p.claro) + rect(480, 420, 220, 16, p.claro) + rect(470, 530, 240, 20, p.claro)
        + [492, 540, 624, 672].map(x => rect(x, 436, 18, 94, p.claro) + rect(x, 550, 18, 110, p.claro)).join('')
        + rect(568, 440, 44, 90, p.claro) + path('M562,440 L590,412 L618,440Z', p.claro) + rect(566, 575, 48, 90, p.ciruela);
    } else if (id === 'tombuctu') {
      // mezquita de adobe erizada de vigas
      const torre = (x, y, w) => path(`M${x},690 L${x + w * 0.16},${y} L${x + w / 2},${y - 34} L${x + w * 0.84},${y} L${x + w},690Z`, p.claro)
        + [0, 1, 2, 3].map(i => rect(x - 4, y + 24 + i * 44, w + 8, 7, p.ciruela)).join('');
      fondo = '';
      centro = rect(390, 560, 420, 130, p.claro) + [400, 450, 500, 690, 740].map(x => path(`M${x},562 l14,-30 14,30Z`, p.claro)).join('')
        + torre(545, 400, 110) + torre(400, 480, 80) + torre(720, 480, 80) + rect(580, 620, 40, 70, p.ciruela);
    } else if (id === 'dubai') {
      fondo = [[760, 180], [830, 260], [960, 220], [1040, 150]].map(([x, h]) => rect(x, 640 - h, 50, h, p.medio) + rect(x + 34, 640 - h, 16, h, '#000', ' opacity=".18"')).join('');
      centro = path('M572,660 L590,420 L600,330 L606,210 L612,330 L624,420 L646,660Z', p.claro) + path('M606,210 L612,330 L624,420 L646,660 L612,660Z', '#000', ' opacity=".16"')
        + cupula(390, 580, 100) + rect(490, 636, 90, 60, p.claro);
    } else {
      fondo = id === 'elcairo'
        ? path('M760,620 L960,370 L1160,620Z M660,610 L780,470 L900,610Z', p.calido) + path('M960,370 L1160,620 L1010,620Z M780,470 L900,610 L810,610Z', '#000', ' opacity=".18"')
        : path('M760,600 L830,450 L1010,440 L1090,600Z', p.calido) + path('M1010,440 L1090,600 L990,600Z', '#000', ' opacity=".18"');
      centro = rect(330, 520, 24, 170, p.claro) + circ(342, 514, 18, p.medio) + rect(326, 556, 32, 8, p.calido)
        + cupula(390, 560 + r() * 20, 130) + cupula(525, 610, 80) + rect(605, 636, 190, 60, p.claro)
        + [620, 660, 700, 740].map(x => rect(x, 652, 12, 22, p.ciruela)).join('');
    }
    return path('M0,540 C220,460 420,560 640,500 C860,440 1040,520 1200,470 L1200,800 L0,800Z', p.oro) + fondo + centro
      + path('M0,660 C260,590 500,720 780,680 C960,654 1100,620 1200,650 L1200,800 L0,800Z', p.calido)
      + path('M0,740 C300,690 620,790 1200,710 L1200,800 L0,800Z', p.ciruela)
      + palmera(170, 540, 1, p) + palmera(70, 600, 0.7, p);
  },
  costa(r, p) {
    let ondas = '';
    for (let i = 0; i < 26; i++) { const y = 530 + i * 8 + r() * 5, w = 20 + r() * 60; ondas += rect(850 - w / 2 + (r() - 0.5) * 200, y, w, 4, p.brillo, ' rx="2" opacity=".7"'); }
    let casas = '';
    for (let i = 0; i < 30; i++) {
      const col = i % 10, fila = Math.floor(i / 10);
      const x = col * 52 + r() * 20 - 20, y = 500 + fila * 62 + col * 12 + r() * 16, w = 44 + r() * 20;
      casas += rect(x, y, w, 110, [p.claro, p.claro, p.oro][Math.floor(r() * 3)]) + path(`M${x - 5},${y} L${x + w / 2},${y - 24} L${x + w + 5},${y}Z`, p.calido) + rect(x + w * 0.25, y + 14, 9, 15, p.ventana) + rect(x + w * 0.62, y + 14, 9, 15, p.ventana);
    }
    return path('M620,510 C700,450 780,470 850,510Z M960,510 C1040,430 1120,440 1200,480 L1200,510Z', p.lejos)
      + rect(0, 505, 1200, 295, p.agua) + ondas
      + path('M780,590 h86 l-14,18 h-58Z', p.claro) + path('M820,586 v-80 l40,72Z', p.claro) + path('M814,586 v-60 l-30,56Z', p.calido)
      + path('M0,430 C140,400 300,470 420,560 C500,620 560,700 600,800 L0,800Z', p.medio) + casas
      + path('M0,740 C200,700 420,760 620,800 L0,800Z M1200,640 C1100,650 1010,720 960,800 L1200,800Z', p.suelo)
      + palmera(1100, 500, 1, p);
  },
  nieve(r, p) {
    const abeto = (x, y, s) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})"><path d="M0,-110 L30,-60 L16,-60 L42,-22 L24,-22 L52,18 L-52,18 L-24,-22 L-42,-22 L-16,-60 L-30,-60Z" fill="${p.cerca}"/><path d="M0,-110 L16,-83 L0,-90 L-16,-83Z" fill="${p.nieve}"/><rect x="-6" y="18" width="12" height="18" fill="${p.suelo}"/></g>`;
    let s = path('M0,560 L220,300 L360,450 L520,260 L760,540 L930,330 L1200,570 L1200,800 L0,800Z', p.lejos)
      + path('M220,300 L272,356 L240,344 L222,372 L196,340 L172,357Z M520,260 L590,342 L544,326 L520,362 L494,322 L458,338Z M930,330 L992,386 L952,376 L932,404 L906,372 L880,392Z', p.nieve)
      + path('M0,590 C240,520 430,640 700,580 C920,532 1080,600 1200,560 L1200,800 L0,800Z', p.nieve);
    [0, 1, 2, 3].forEach(i => { const x = 440 + i * 90, h = 70 + r() * 50, c = [p.calido, p.oro, p.medio, p.ciruela][i]; s += rect(x, 660 - h, 70, h, c) + path(`M${x - 8},${660 - h} L${x + 35},${620 - h} L${x + 78},${660 - h}Z`, p.suelo) + path(`M${x - 8},${660 - h} L${x + 35},${620 - h} L${x + 78},${660 - h} L${x + 35},${636 - h}Z`, p.nieve) + rect(x + 14, 678 - h, 14, 18, p.ventana) + rect(x + 42, 678 - h, 14, 18, p.ventana); });
    s += [80, 170, 270, 900, 1010, 1130].map((x, i) => abeto(x, 650 + (i % 3) * 22, 0.8 + r() * 0.6)).join('')
      + path('M0,720 C300,670 640,770 1200,700 L1200,800 L0,800Z', p.claro);
    for (let i = 0; i < 70; i++) s += circ(r() * 1200, r() * 700, 1.5 + r() * 2.5, p.nieve, ' opacity=".8"');
    return s;
  },
  selva(r, p, id) {
    const hoja = (x, y, a, l, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C${l * 0.25},${-l * 0.3} ${l * 0.75},${-l * 0.26} ${l},0 C${l * 0.75},${l * 0.26} ${l * 0.25},${l * 0.3} 0,0Z" fill="${c}"/><path d="M0,0 L${l * 0.86},0" stroke="${p.claro}" stroke-width="3" opacity=".35"/></g>`;
    const torre = (x, h, w) => { let s = ''; for (let i = 0; i < 5; i++) { const a = w * (1 - i * 0.17), y = 620 - (i + 1) * h / 5; s += rect(x - a / 2, y, a, h / 5 + 2, p.oro) + rect(x - a / 2 - 6, y + h / 5 - 8, a + 12, 8, p.calido); } return s + path(`M${x - w * 0.1},${620 - h} L${x},${620 - h - 50} L${x + w * 0.1},${620 - h}Z`, p.calido); };
    let copas = '';
    for (let x = -20; x < 1240; x += 70) copas += circ(x, 600 + r() * 40, 55 + r() * 35, p.medio);
    const acacia = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">${path('M-7,0 L-4,-90 L-50,-130 L-38,-134 L0,-104 L40,-138 L52,-132 L8,-90 L10,0Z', p.suelo)}${path('M-110,-130 C-90,-170 -20,-160 0,-176 C30,-190 100,-164 116,-132Z', p.cerca)}</g>`;
    const baobab = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">${path('M-34,0 C-18,-60 -24,-120 -18,-170 L-56,-206 L-44,-212 L-8,-182 L-6,-224 L8,-224 L10,-182 L46,-214 L58,-206 L18,-168 C24,-120 18,-60 34,0Z', p.ciruela)}${[-52, -2, 52].map((cx, i) => circ(cx, i === 1 ? -230 : -212, 26, p.cerca)).join('')}</g>`;
    const superarbol = (x, h) => path(`M${x - 14},620 L${x - 6},${620 - h} L${x + 6},${620 - h} L${x + 14},620Z`, p.ciruela) + path(`M${x - 62},${600 - h} Q${x},${660 - h} ${x + 62},${600 - h} L${x + 34},${590 - h} Q${x},${626 - h} ${x - 34},${590 - h}Z`, p.calido);
    const hito = {
      antananarivo: () => baobab(470, 630, 1) + baobab(620, 625, 1.3) + baobab(750, 632, 0.8),
      nairobi: () => [[430, 210], [500, 290], [570, 240], [800, 180]].map(([x, h]) => rect(x, 620 - h, 52, h, p.claro) + rect(x + 36, 620 - h, 16, h, '#000', ' opacity=".15"')).join('') + acacia(360, 630, 1) + acacia(700, 640, 1.25),
      singapur: () => superarbol(470, 190) + superarbol(600, 270) + superarbol(730, 220),
    }[id] || (() => torre(470, 180, 100) + torre(600, 270, 130) + torre(730, 180, 100));
    let s = path('M0,520 C160,400 300,520 460,470 C640,410 800,520 960,440 C1060,390 1140,440 1200,420 L1200,800 L0,800Z', p.lejos)
      + hito() + copas + rect(0, 620, 1200, 180, p.medio)
      + path('M520,620 C640,660 480,700 620,800 L820,800 C640,710 740,660 640,620Z', p.agua)
      + path('M0,700 C260,640 420,780 560,800 L0,800Z M1200,690 C1000,650 900,760 820,800 L1200,800Z', p.cerca);
    [[-20, 800, -70, 330], [-20, 800, -40, 360], [-20, 800, -12, 300], [1220, 800, 250, 320], [1220, 800, 218, 370], [1220, 800, 190, 280], [-30, -10, 8, 230], [-30, -10, 36, 270], [-30, -10, 68, 210], [1230, -10, 172, 240], [1230, -10, 143, 280], [1230, -10, 112, 200]]
      .forEach(([x, y, a, l], i) => { s += hoja(x, y, a, l, i % 2 ? p.cerca : p.suelo); });
    s += [190, 250, 960, 1030].map((x, i) => path(`M${x},0 q${i % 2 ? 26 : -26},${70 + i * 14} 0,${150 + i * 22}`, 'none', ` stroke="${p.cerca}" stroke-width="6"`) + hoja(x, 150 + i * 22, 90, 54, p.cerca)).join('');
    return s;
  },
};

function cartel(id, noche) {
  const tipo = paisajeDe(id), r = azar(id), p = noche ? NOCHE : DIA, g = `cielo${++serie}`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-paisaje="${tipo}">`
    + `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.cielo[0]}"/><stop offset=".5" stop-color="${p.cielo[1]}"/><stop offset=".75" stop-color="${p.cielo[2]}"/></linearGradient></defs>`
    + rect(0, 0, 1200, 800, `url(#${g})`);
  const sx = 330 + r() * 540, sy = 190 + r() * 90;
  if (noche) {
    for (let i = 0; i < 90; i++) s += circ(r() * 1200, r() * 430, 0.8 + r() * 1.8, p.astro, ` opacity="${(0.35 + r() * 0.6).toFixed(2)}"`);
    s += path(`M${sx},${sy - 50} a50,50 0 1 0 46,70 a40,40 0 0 1 -46,-70Z`, p.astro);
  } else {
    s += circ(sx, sy, 100, p.astro, ' opacity=".25"') + circ(sx, sy, 62, p.astro);
  }
  s += nube(140 + r() * 200, 110 + r() * 80, 0.9 + r() * 0.5, p.nube) + nube(850 + r() * 220, 90 + r() * 120, 0.6 + r() * 0.6, p.nube) + nube(520 + r() * 200, 60 + r() * 50, 0.4 + r() * 0.3, p.nube);
  return s + PINTORES[tipo](r, p, id) + '</svg>';
}

export function escena(ciudadId, { noche = false } = {}) {
  const dentro = ILUSTRADAS.includes(ciudadId)
    ? `<img src="./img/ciudades/${ciudadId}.jpg" alt="" decoding="async">`
    : cartel(String(ciudadId), noche);
  return `<div class="escena${noche ? ' noche' : ''}">${dentro}</div>`;
}
