// Bustos vectoriales (viewBox 240x280) e iconos (24x24). Todo se compone por piezas.

const PIEL = {
  marfil: ['#f4d0ae', '#dfa983'], rosada: ['#f0bd9f', '#d79278'], arena: ['#e2b184', '#c48a5f'],
  oliva: ['#cf9d6c', '#ad7a4d'], canela: ['#b5784e', '#93583a'], cacao: ['#8a5637', '#6a3d27'], ebano: ['#66402c', '#4a2b1e'],
};
const PELO = {
  negro: ['#2a2530', '#15121b'], rubio: ['#eec25c', '#c99535'], pelirrojo: ['#c9552b', '#9c3a1d'],
  canoso: ['#d3cfc7', '#a29e99'], azul: ['#3189c9', '#1f5f93'], castano: ['#7a4a2b', '#57321d'],
};
const TINTA = '#2b1d22';
let serie = 0;

const P = (d, f, extra = '') => `<path d="${d}" fill="${f}"${extra}/>`;
const L = (d, c, w = 3, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const C = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${extra}/>`;
const E = (x, y, rx, ry, f, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${extra}/>`;
const R = (x, y, w, h, f, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${extra}/>`;

// ---------- cabeza ----------
const CARAS = {
  oval: ['M74,108 C74,74 94,56 120,56 C146,56 166,74 166,108 C166,152 145,184 120,184 C95,184 74,152 74,108Z',
    'M150,66 C161,76 166,90 166,108 C166,152 145,184 120,184 C139,172 154,148 155,116 C156,94 155,78 150,66Z'],
  redonda: ['M70,112 C70,76 92,58 120,58 C148,58 170,76 170,112 C170,152 148,180 120,180 C92,180 70,152 70,112Z',
    'M152,68 C164,79 170,94 170,112 C170,152 148,180 120,180 C142,170 157,148 158,118 C159,96 157,80 152,68Z'],
  cuadrada: ['M73,104 C73,72 94,58 120,58 C146,58 167,72 167,104 L165,146 C162,168 142,182 120,182 C98,182 78,168 75,146Z',
    'M152,68 C162,77 167,88 167,104 L165,146 C162,168 142,182 120,182 C138,172 153,160 154,140 C156,108 156,84 152,68Z'],
  larga: ['M77,104 C77,70 96,54 120,54 C144,54 163,70 163,104 C163,142 154,190 120,190 C86,190 77,142 77,104Z',
    'M148,63 C158,73 163,87 163,104 C163,142 154,190 120,190 C137,180 150,150 151,116 C152,94 152,76 148,63Z'],
};

// Devuelve [detrás de la cabeza, delante de la cabeza]
function peinado(tipo, c, s) {
  const casco = 'M70,116 C62,66 90,42 120,42 C150,42 178,66 170,116 C166,100 164,90 158,80 C140,88 104,88 84,78 C78,90 74,100 70,116Z';
  switch (tipo) {
    case 'largo': return [
      P('M120,40 C68,40 58,84 62,126 C66,168 50,190 44,220 C62,232 88,226 96,208 L144,208 C152,226 178,232 196,220 C190,190 174,168 178,126 C182,84 172,40 120,40Z', c)
      + L('M62,160 C62,188 56,204 52,214 M178,160 C178,188 184,204 188,214', s, 4),
      P('M72,122 C66,70 90,46 122,46 C156,46 176,72 169,122 C164,96 152,80 138,70 C126,88 100,98 78,98 C75,105 73,112 72,122Z', c)
      + L('M136,68 C122,82 104,90 86,93', s, 3)];
    case 'mono': return [
      C(120, 38, 27, c) + L('M102,36 C108,22 134,20 140,38', s, 4) + E(120, 100, 52, 56, c),
      P(casco, c) + L('M108,48 C98,54 90,64 86,76 M134,48 C146,56 154,66 157,78', s, 3) + E(120, 56, 20, 5, s)];
    case 'rizado': {
      const rizos = [[70,86,22],[76,62,23],[98,46,24],[124,40,25],[150,48,24],[167,66,22],[172,90,21],[68,110,18],[173,112,18],[66,132,15],[174,134,15]];
      const frente = [[92,66,15],[112,60,16],[134,61,16],[152,70,14],[82,80,12]];
      return [rizos.map(([x, y, r]) => C(x, y, r, c)).join(''),
        frente.map(([x, y, r]) => C(x, y, r, c)).join('')
        + L('M88,66 a8,8 0 0 1 12,-4 M122,56 a9,9 0 0 1 13,2 M146,68 a7,7 0 0 1 9,6 M70,88 a9,9 0 0 1 8,-9 M164,94 a8,8 0 0 1 9,8 M100,42 a10,10 0 0 1 14,-3', s, 3)];
    }
    case 'cresta': return [
      P('M76,104 C74,70 94,56 120,56 C146,56 166,70 164,104Z', s),
      P('M74,104 C74,70 94,54 120,54 C146,54 166,70 166,104 C158,80 144,70 120,70 C96,70 82,80 74,104Z', s, ' opacity=".55"')
      + P('M98,78 C90,58 92,42 100,30 C102,40 106,42 108,42 C106,26 114,14 128,8 C124,18 126,28 130,30 C134,20 144,16 156,18 C146,24 146,36 148,42 C158,42 164,46 168,52 C154,52 152,66 144,76 C132,66 112,68 98,78Z', c)
      + L('M108,68 C106,54 108,46 108,42 M126,64 C124,46 126,36 130,30 M140,68 C142,56 146,46 148,42', s, 3)];
    case 'flequillo': return [
      P('M120,42 C74,42 64,80 66,118 C67,142 62,158 66,166 C80,170 92,160 94,148 L146,148 C148,160 160,170 174,166 C178,158 173,142 174,118 C176,80 166,42 120,42Z', c),
      P('M70,118 C62,66 90,42 120,42 C152,42 178,66 170,118 C167,104 165,98 162,94 C150,98 138,97 130,90 C118,101 96,104 78,97 C74,103 72,110 70,118Z', c)
      + L('M130,90 C132,76 138,66 148,60 M104,97 C106,80 112,68 124,58', s, 3)];
    case 'calvo-corona': return [
      C(76, 108, 17, c) + C(164, 108, 17, c) + C(72, 128, 13, c) + C(168, 128, 13, c) + C(80, 92, 12, c) + C(160, 92, 12, c),
      L('M108,60 C112,50 124,48 130,54', c, 4) + E(100, 76, 9, 5, '#fff', ' opacity=".35" transform="rotate(-30 100 76)"')];
    default: return [ // corto
      E(120, 92, 50, 48, c),
      P('M71,120 C62,66 90,43 122,43 C154,43 178,68 169,120 C166,100 162,88 154,80 C150,68 140,66 140,66 C128,82 100,86 82,82 C76,92 73,106 71,120Z', c)
      + L('M140,66 C126,76 108,80 92,79', s, 3)];
  }
}

function ojos(tipo, x1 = 101, x2 = 139, y = 119) {
  const ojo = x => E(x, y, 10, 7.5, '#fffaf0') + C(x + 1, y, 4.6, TINTA) + C(x + 2.6, y - 1.8, 1.5, '#fff') + L(`M${x - 11},${y - 4} Q${x},${y - 12} ${x + 11},${y - 4}`, TINTA, 2.6);
  if (tipo === 'alegre') return [x1, x2].map(x => L(`M${x - 9},${y + 2} Q${x},${y - 9} ${x + 9},${y + 2}`, TINTA, 4)).join('');
  if (tipo === 'picaro') return [x1, x2].map(x => P(`M${x - 10},${y - 1} L${x + 10},${y - 1} Q${x + 7},${y + 8} ${x},${y + 8} Q${x - 7},${y + 8} ${x - 10},${y - 1}Z`, '#fffaf0') + C(x + 3, y + 2.5, 3.8, TINTA) + L(`M${x - 11},${y - 1} L${x + 11},${y - 2}`, TINTA, 3)).join('');
  if (tipo === 'dormido') return [x1, x2].map(x => E(x, y + 1, 9, 6, '#fffaf0') + C(x, y + 3, 4, TINTA) + L(`M${x - 11},${y} L${x + 11},${y}`, TINTA, 3.4)).join('');
  return ojo(x1) + ojo(x2);
}

const CEJAS = {
  neutras: ['M89,103 Q101,97 112,102', 'M128,102 Q139,97 151,103'],
  alzada: ['M89,104 Q101,99 112,103', 'M128,97 Q139,89 151,97'],
  fruncidas: ['M89,99 Q101,100 112,107', 'M128,107 Q139,100 151,99'],
  tristes: ['M89,105 Q100,100 112,96', 'M128,96 Q140,100 151,105'],
};

function boca(tipo, labio) {
  if (tipo === 'abierta') return P('M104,155 Q120,160 136,155 Q133,173 120,173 Q107,173 104,155Z', '#7c2c31') + P('M107,157 Q120,161 133,157 L132,161 Q120,164 108,161Z', '#fffaf0') + E(120, 168, 8, 4, '#d96a63');
  if (tipo === 'picara') return L('M106,161 Q122,168 137,153', labio, 4) + L('M137,149 Q141,153 138,158', labio, 2.5);
  if (tipo === 'seria') return L('M108,162 Q120,159 132,162', labio, 4);
  if (tipo === 'o') return E(120, 163, 6, 7.5, '#7c2c31');
  if (tipo === 'fruncida') return L('M108,165 Q120,156 132,165', labio, 4);
  return L('M105,157 Q120,171 135,157', labio, 4);
}

function cabeza({ cara = 'oval', piel, pelo, tono, ojo = 'abiertos', ceja = 'neutras', gesto = 'sonrisa', mujer, nariz = 0 }) {
  const [base, sombra] = PIEL[piel];
  const [d, ds] = CARAS[cara];
  const cejaColor = tono === 'canoso' ? '#8d8884' : pelo[1];
  const narices = ['M121,122 Q128,140 122,145 L114,145', 'M121,121 L130,143 L115,146', 'M113,143 Q120,150 128,143', 'M120,124 C122,136 130,138 127,144 Q122,149 114,144'];
  return E(75, 126, 9, 13, base) + E(165, 126, 9, 13, sombra) + L('M76,121 q-4,5 0,11', sombra, 2.5)
    + P(d, base) + P(ds, sombra, ' opacity=".75"')
    + E(93, 145, 10, 6, '#e0655a', ' opacity=".3"') + E(147, 145, 10, 6, '#e0655a', ' opacity=".3"')
    + CEJAS[ceja].map(c => L(c, cejaColor, mujer ? 3.6 : 5)).join('')
    + ojos(ojo) + (mujer && ojo !== 'alegre' ? L('M90,116 l-5,-3 M150,116 l5,-3', TINTA, 2.4) : '')
    + L(narices[nariz], sombra, 3.4) + boca(gesto, mujer ? '#b23a48' : '#8a3b35');
}

const cuello = piel => P('M102,162 L102,206 Q120,220 138,206 L138,162Z', PIEL[piel][0]) + P('M102,170 Q120,196 138,170 L138,186 Q120,200 102,184Z', PIEL[piel][1], ' opacity=".7"');

// Hombros y ropa básica; `escote` puede ser 'v', 'redondo' o 'alto'.
function torso(color, sombra, escote = 'redondo') {
  const cuelloD = { v: 'L96,198 L120,238 L144,198', redondo: 'L96,198 C100,218 140,218 144,198', alto: 'L98,190 C104,200 136,200 142,190 L144,198' }[escote];
  return P(`M28,280 C30,236 52,212 ${96},198 ${cuelloD.slice(cuelloD.indexOf(' ') + 1)} C188,212 210,236 212,280Z`, color)
    + P('M172,213 C198,226 210,248 212,280 L176,280 C180,252 178,232 172,213Z', sombra)
    + L('M62,280 C62,262 66,250 72,242', sombra, 4);
}

// ---------- detalles ----------
function pajaro(x, y, s, { cuerpo, ala, pico = '#f2a93b', tipo = 'normal' }) {
  const colas = { normal: 'M-10,0 L-22,-5 L-20,5Z', horquilla: 'M-9,0 L-26,-10 L-17,0 L-26,10Z', abanico: 'M-8,2 C-26,4 -30,-14 -20,-24 C-10,-20 -8,-10 -4,-4Z', larga: 'M-8,0 L-30,8 L-26,13 L-4,7Z' };
  let pk = P('M11,-9 L19,-7 L11,-4Z', pico);
  if (tipo === 'aguja') pk = L('M12,-7 L27,-9', pico, 2.2);
  if (tipo === 'bolsa') pk = P('M10,-10 L27,-6 C22,4 14,4 9,-3Z', pico);
  let largo = '';
  if (tipo === 'zancuda') largo = L('M-2,8 L-4,21 M4,8 L5,21', pico, 2) + L('M4,-3 C16,-6 2,-16 10,-18', cuerpo, 4);
  const cab = tipo === 'zancuda' ? C(11, -18, 5, cuerpo) + P('M14,-20 L24,-15 L14,-15Z', pico) + C(12, -19, 1.3, TINTA)
    : C(7, -8, 7, cuerpo) + pk + C(9, -9, 1.6, TINTA);
  const cola = colas[{ horquilla: 'horquilla', abanico: 'abanico', larga: 'larga' }[tipo] || 'normal'];
  return `<g transform="translate(${x} ${y}) scale(${s})">${largo}${P(cola, ala)}${E(0, 0, 11, 9, cuerpo)}${cab}${P('M-8,-2 C-2,-8 8,-2 4,4 C-2,7 -8,3 -8,-2Z', ala)}</g>`;
}
const insignia = (x, y, opts, fondo = '#f6e7c8', s = 0.9) => C(x, y, 17, '#f2a93b') + C(x, y, 14.5, fondo) + pajaro(x + 1, y + 2, s * 0.75, opts);
const pluma = (x, y, a, l, c, nervio = '#f6e7c8') => `<g transform="translate(${x} ${y}) rotate(${a})">${P(`M0,0 C${l * 0.3},${-l * 0.2} ${l * 0.8},${-l * 0.18} ${l},0 C${l * 0.8},${l * 0.18} ${l * 0.3},${l * 0.2} 0,0Z`, c)}${L(`M0,0 L${l * 0.85},0`, nervio, 1.2, ' opacity=".7"')}</g>`;

const ancla = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${L('M0,-6 V11 M-6,-2 H6 M-10,4 C-9,13 9,13 10,4 M-10,4 l-1,5 M-10,4 l5,2 M10,4 l1,5 M10,4 l-5,2', '#1d4f6b', 2.6)}${C(0, -9, 3, 'none', ' stroke="#1d4f6b" stroke-width="2.4"')}</g>`;

// Antebrazo desnudo levantado delante del pecho, con el ancla bien visible.
function brazoTatuado(piel, manga, mangaS) {
  const [b, s] = PIEL[piel];
  const borde = ` stroke="${s}" stroke-width="2.5" stroke-linejoin="round"`;
  return P('M30,262 L36,186 C36,176 66,176 68,186 L78,262Z', b, borde)
    // puño cerrado
    + P('M34,188 C30,170 36,158 50,156 C62,152 74,160 72,172 C78,178 74,190 66,190 L38,192Z', b, borde)
    + L('M44,166 h20 M43,175 h24', s, 2.5) + L('M70,178 C62,176 58,182 60,188', s, 2.5)
    // manga remangada
    + P('M22,280 L24,250 C40,242 70,242 86,252 L92,280Z', manga, ' stroke="#000" stroke-opacity=".18" stroke-width="2"')
    + R(24, 246, 62, 16, mangaS, 7)
    + ancla(53, 222, 1.3);
}

// Mano enguantada de blanco, abierta, delante del pecho.
function guante(manga, x = 176, y = 232) {
  const dedo = (dx, dy, h, a) => R(-6, -h, 12, h + 8, '#fffdf6', 6, ` stroke="#b9b2a4" stroke-width="2" transform="translate(${dx} ${dy}) rotate(${a})"`);
  return P(`M${x - 8},${y + 18} L${x + 26},${y + 12} L${x + 42},280 L${x},280Z`, manga, ' stroke="#000" stroke-opacity=".18" stroke-width="2"')
    + `<g transform="translate(${x} ${y})">${dedo(-12, -10, 24, -18)}${dedo(-1, -14, 28, -5)}${dedo(11, -13, 26, 8)}${dedo(21, -7, 20, 22)}${dedo(-15, 8, 17, -62)}`
    + R(-17, -14, 42, 32, '#fffdf6', 13) + L('M-6,-6 L-4,8 M5,-8 L5,8 M15,-6 L13,8', '#c9c2b2', 2)
    + R(-13, 15, 38, 11, '#e9e2d0', 4, ' transform="rotate(-8)"') + C(17, 18, 2.6, '#f2a93b') + '</g>';
}

const gafas = (color = '#3a2c2a') => C(101, 119, 15, '#cfe8ee', ' fill-opacity=".22"') + C(139, 119, 15, '#cfe8ee', ' fill-opacity=".22"')
  + `<g fill="none" stroke="${color}" stroke-width="3.6"><circle cx="101" cy="119" r="15"/><circle cx="139" cy="119" r="15"/><path d="M116,118 q4,-5 8,0 M86,117 L75,121 M154,117 L165,121"/></g>`
  + L('M93,112 l6,-4 M131,112 l6,-4', '#fff', 2.4);
const cicatriz = piel => L('M147,89 L135,114', PIEL[piel][0], 6.5) + L('M147,89 L135,114', '#a6404a', 2.6) + L('M141,93 l8,4 M137,102 l8,4', '#a6404a', 1.8);
const lunar = () => C(148, 152, 4.2, '#4a2418');

// ---------- ladrones ----------
const FICHAS = {
  vencejo: { m: 1, piel: 'oliva', cara: 'oval', ojo: 'picaro', ceja: 'alzada', gesto: 'picara', ropa: ['#3d5a80', '#2c4260'], fondo: '#9fc7bd', nariz: 0 },
  buho: { piel: 'rosada', cara: 'redonda', ojo: 'dormido', ceja: 'alzada', gesto: 'seria', ropa: ['#7a5a3a', '#5b4029'], fondo: '#8b86b3', nariz: 3 },
  flamenco: { m: 1, piel: 'marfil', cara: 'larga', ojo: 'alegre', ceja: 'alzada', gesto: 'abierta', ropa: ['#e98aa0', '#c9667f'], fondo: '#f6cf8b', nariz: 2 },
  pinguino: { piel: 'arena', cara: 'redonda', ojo: 'abiertos', ceja: 'neutras', gesto: 'seria', ropa: ['#1f2630', '#10151d'], fondo: '#a9d3e0', nariz: 2 },
  colibri: { m: 1, piel: 'canela', cara: 'redonda', ojo: 'abiertos', ceja: 'alzada', gesto: 'abierta', ropa: ['#2a8c82', '#1d6b63'], fondo: '#f4b7a0', nariz: 2 },
  avestruz: { piel: 'rosada', cara: 'larga', ojo: 'alegre', ceja: 'tristes', gesto: 'o', ropa: ['#8c5a7c', '#6b415f'], fondo: '#f2c566', nariz: 1 },
  garza: { m: 1, piel: 'arena', cara: 'larga', ojo: 'dormido', ceja: 'neutras', gesto: 'seria', ropa: ['#7d93a6', '#5e7385'], fondo: '#e9b98c', nariz: 1 },
  gallo: { piel: 'oliva', cara: 'cuadrada', ojo: 'picaro', ceja: 'alzada', gesto: 'abierta', ropa: ['#f2a93b', '#cc8420'], fondo: '#7fb4a6', nariz: 1 },
  cuco: { piel: 'marfil', cara: 'oval', ojo: 'picaro', ceja: 'neutras', gesto: 'picara', ropa: ['#5c3358', '#432340'], fondo: '#b9d08f', nariz: 0 },
  loro: { m: 1, piel: 'cacao', cara: 'redonda', ojo: 'alegre', ceja: 'alzada', gesto: 'abierta', ropa: ['#3f9b4f', '#2c763a'], fondo: '#f6d27e', nariz: 2 },
  pelicano: { piel: 'canela', cara: 'cuadrada', ojo: 'dormido', ceja: 'fruncidas', gesto: 'picara', ropa: ['#c9b79a', '#a39074'], fondo: '#7fa9c4', nariz: 3, barba: 1 },
  golondrina: { m: 1, piel: 'marfil', cara: 'oval', ojo: 'abiertos', ceja: 'tristes', gesto: 'sonrisa', ropa: ['#233a5e', '#172843'], fondo: '#f3bd8d', nariz: 0 },
  pavo: { piel: 'ebano', cara: 'oval', ojo: 'picaro', ceja: 'alzada', gesto: 'picara', ropa: ['#17606b', '#0f444c'], fondo: '#d9b3d0', nariz: 0, perilla: 1 },
  carpintero: { m: 1, piel: 'rosada', cara: 'cuadrada', ojo: 'abiertos', ceja: 'fruncidas', gesto: 'picara', ropa: ['#6b4a33', '#4c3322'], fondo: '#a8cf9d', nariz: 1, pecas: 1 },
  gaviota: { piel: 'arena', cara: 'oval', ojo: 'alegre', ceja: 'neutras', gesto: 'picara', ropa: ['#f4efe2', '#d3ccb9'], fondo: '#6fb3c9', nariz: 3, pecas: 1 },
  canario: { m: 1, piel: 'cacao', cara: 'oval', ojo: 'alegre', ceja: 'alzada', gesto: 'o', ropa: ['#f4cf3e', '#d3a920'], fondo: '#7fb0aa', nariz: 2 },
  condor: { piel: 'canela', cara: 'larga', ojo: 'dormido', ceja: 'fruncidas', gesto: 'seria', ropa: ['#2d2b33', '#1a1920'], fondo: '#e79a6b', nariz: 1, barba: 1 },
  lechuza: { m: 1, piel: 'marfil', cara: 'redonda', ojo: 'abiertos', ceja: 'alzada', gesto: 'seria', ropa: ['#8a6f9e', '#69527c'], fondo: '#33536b', nariz: 0 },
  petirrojo: { piel: 'arena', cara: 'redonda', ojo: 'abiertos', ceja: 'tristes', gesto: 'sonrisa', ropa: ['#6d6257', '#50473e'], fondo: '#bcd7c3', nariz: 2 },
  martinpescador: { m: 1, piel: 'ebano', cara: 'oval', ojo: 'picaro', ceja: 'neutras', gesto: 'sonrisa', ropa: ['#1c8fb0', '#126a84'], fondo: '#f7d9a4', nariz: 2 },
  urraca: { m: 1, piel: 'marfil', cara: 'larga', ojo: 'picaro', ceja: 'alzada', gesto: 'picara', ropa: ['#14525c', '#0d3840'], fondo: '#5c3358', nariz: 0 },
};

// Ropa de cada uno con su guiño al ave del alias.
function vestuario(id, f, gid) {
  const [c, s] = f.ropa;
  const solapas = col => P('M96,198 L120,238 L100,252 L82,212Z', col) + P('M144,198 L120,238 L140,252 L158,212Z', col);
  const camisa = col => P('M98,200 L120,240 L142,200 C136,214 104,214 98,200Z', col);
  switch (id) {
    case 'vencejo': return torso(c, s, 'v') + camisa('#f6e7c8') + solapas(s) + L('M120,240 V280', '#c9c2b2', 3) + insignia(70, 248, { cuerpo: '#2a2530', ala: '#15121b', tipo: 'horquilla' });
    case 'buho': return torso(c, s, 'v') + camisa('#f6e7c8') + solapas('#8f6c48') + P('M108,206 L120,214 L132,206 L132,224 L120,216 L108,224Z', '#2a8c82') + insignia(166, 248, { cuerpo: '#8a5a34', ala: '#5d3b21' }, '#f6e7c8') + C(167, 244, 3.4, '#f2a93b') + C(174, 244, 3.4, '#f2a93b') + C(167, 244, 1.5, TINTA) + C(174, 244, 1.5, TINTA) + pluma(70, 262, -70, 34, '#c9a06a', TINTA);
    case 'flamenco': return torso(c, s, 'redondo') + L('M98,204 C112,226 132,224 146,202', '#f6e7c8', 9) + insignia(72, 246, { cuerpo: '#ef6f8e', ala: '#c94b6b', pico: '#3a2c2a', tipo: 'zancuda' }, '#f6e7c8', 0.85) + [0, 1, 2, 3].map(i => pluma(40 + i * 7, 236 - i * 8, 100 + i * 8, 30, '#f7a9bb')).join('') + [0, 1, 2, 3].map(i => pluma(200 - i * 7, 236 - i * 8, 80 - i * 8, 30, '#f7a9bb')).join('');
    case 'pinguino': return torso(c, s, 'v') + P('M98,200 L120,268 L142,200 C136,214 104,214 98,200Z', '#fbf7ec') + P('M96,198 C90,232 100,258 120,272 L86,246 L82,212Z M144,198 C150,232 140,258 120,272 L154,246 L158,212Z', '#38414f') + P('M104,208 L120,216 L136,208 L136,228 L120,220 L104,228Z', TINTA) + C(120, 218, 5, '#f2a93b') + C(120, 244, 2.6, TINTA) + C(120, 256, 2.6, TINTA);
    case 'colibri': return torso(c, s, 'alto') + pajaro(78, 244, 1.4, { cuerpo: '#4fd1a5', ala: '#e4572e', pico: TINTA, tipo: 'aguja' }) + C(120, 236, 6, '#e4572e') + [0, 72, 144, 216, 288].map(a => E(120, 227, 5, 7, '#f6e7c8', ` transform="rotate(${a} 120 236)"`)).join('') + C(120, 236, 4, '#f2a93b');
    case 'avestruz': return torso(c, s, 'redondo') + [[60,222,20],[80,212,18],[96,214,16],[112,220,15],[130,220,15],[146,214,16],[162,212,18],[180,222,20]].map(([x, y, r], i) => C(x, y, r, i % 2 ? '#f6e7c8' : '#e6d5b3')).join('') + insignia(160, 258, { cuerpo: '#3a2c2a', ala: '#f6e7c8', tipo: 'zancuda' }, '#f2c566', 0.8);
    case 'garza': return torso(c, s, 'alto') + P('M98,196 C104,208 136,208 142,196 L142,210 C132,222 108,222 98,210Z', '#f6e7c8') + C(120, 214, 7, '#2a8c82') + insignia(74, 250, { cuerpo: '#8fb4cc', ala: '#4f7791', tipo: 'zancuda' }, '#f6e7c8', 0.85) + L('M150,226 L166,280', s, 4);
    case 'gallo': return torso(c, s, 'v') + camisa('#f6e7c8') + solapas('#fbc75f') + P('M100,206 C112,214 128,214 140,206 L134,232 C128,224 124,230 120,246 C116,230 112,224 106,232Z', '#c43d2b') + pajaro(166, 250, 1.3, { cuerpo: '#f6e7c8', ala: '#2a8c82', tipo: 'abanico' }) + P('M171,235 q3,-8 6,-2 q4,-6 6,2Z', '#c43d2b');
    case 'cuco': return torso(c, s, 'v') + camisa('#f6e7c8') + solapas('#77466f') + P('M116,214 L124,214 L130,262 L120,276 L110,262Z', '#2a8c82') + R(58, 240, 34, 30, '#8a5a34', 3) + P('M54,242 L75,222 L96,242Z', '#5b3a22') + C(75, 256, 9, '#f6e7c8') + L('M75,256 V250 M75,256 H80', TINTA, 2) + pajaro(74, 236, 0.55, { cuerpo: '#f2a93b', ala: '#e4572e' });
    case 'loro': return torso(c, s, 'redondo') + L('M96,206 C102,240 138,240 144,206', '#f6e7c8', 3) + pluma(102, 224, 110, 34, '#e4572e') + pluma(120, 232, 90, 38, '#f2a93b') + pluma(138, 224, 70, 34, '#2f7fc4') + pajaro(178, 232, 1.25, { cuerpo: '#e4572e', ala: '#2f7fc4', pico: '#f2a93b', tipo: 'larga' });
    case 'pelicano': return torso(c, s, 'v') + camisa('#f6efe0') + [214, 232, 250].map(() => '').join('') + L('M100,212 Q120,222 140,212 M106,226 Q120,234 134,226', '#2f5d8c', 4) + R(48, 236, 48, 40, s, 6) + P('M46,238 h52 l-6,14 h-40Z', '#8d7a5e') + pajaro(72, 232, 1, { cuerpo: '#fbf7ec', ala: '#8fa0ab', pico: '#f2a93b', tipo: 'bolsa' }) + C(168, 244, 4, '#3a2c2a') + C(172, 264, 4, '#3a2c2a');
    case 'golondrina': return torso(c, s, 'redondo') + P('M96,198 C100,216 112,218 120,218 L98,256 L96,226 L74,240Z M144,198 C140,216 128,218 120,218 L142,256 L144,226 L166,240Z', '#f6efe0') + pajaro(120, 232, 0.95, { cuerpo: '#1d2b4a', ala: '#e4572e', tipo: 'horquilla' });
    case 'pavo': { const ojo = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})">${E(x, y, 13, 19, '#4f9a5c')}${E(x, y - 2, 9, 13, '#f2a93b')}${E(x, y - 1, 7, 9, '#1c8fb0')}${C(x, y, 4, '#233a5e')}</g>`; return ojo(48, 214, -40) + ojo(72, 196, -22) + ojo(192, 214, 40) + ojo(168, 196, 22) + torso(c, s, 'v') + camisa('#f6e7c8') + solapas('#5c3358') + C(120, 244, 8, '#f2a93b') + C(120, 244, 4, '#1c8fb0') + pajaro(66, 254, 0.95, { cuerpo: '#1c8fb0', ala: '#4f9a5c', tipo: 'abanico' }); }
    case 'carpintero': return torso(c, s, 'v') + camisa('#d9a066') + solapas('#8a6144') + L('M70,226 L96,280 M170,226 L144,280', '#f2a93b', 6) + insignia(160, 244, { cuerpo: '#f6efe0', ala: '#2a2530', pico: '#3a2c2a', tipo: 'aguja' }, '#a8cf9d', 0.85) + P('M162,233 l8,-8 l2,10Z', '#c43d2b');
    case 'gaviota': return torso(c, s, 'redondo') + [[228, 'M58,228 H92 M148,228 H182'], [248, 'M40,248 H200'], [268, 'M32,268 H208']].map(([, d]) => L(d, '#2f5d8c', 8)).join('') + insignia(164, 240, { cuerpo: '#ffffff', ala: '#8fa0ab' }, '#e4572e') + L('M94,204 Q120,236 146,204', '#8a5a34', 3) + P('M112,226 h16 l-8,14Z', '#f2a93b');
    case 'canario': return torso(c, s, 'redondo') + L('M96,200 C102,222 138,222 144,200', '#f6e7c8', 7) + [0, 1, 2].map(i => pluma(70, 262, -112 + i * 24, 34, i === 1 ? '#f2a93b' : '#fff0a0', '#b98a10')).join('') + C(70, 262, 6, '#2a8c82') + pajaro(122, 238, 1, { cuerpo: '#fff0a0', ala: '#d3a920', pico: '#e4572e' }) + L('M122,247 v8 M110,255 h24', '#2a8c82', 3);
    case 'condor': return torso(c, s, 'redondo') + [[72,218,14],[86,210,15],[100,208,14],[114,214,14],[128,214,14],[140,208,14],[154,210,15],[168,218,14]].map(([x, y, r]) => C(x, y, r, '#fbf7ec')).join('') + pajaro(160, 254, 1.2, { cuerpo: '#15121b', ala: '#f6efe0', pico: '#f2a93b', tipo: 'abanico' }) + L('M108,230 L120,246 L132,230', '#e4572e', 4);
    case 'lechuza': return torso(c, s, 'alto') + P('M98,196 L120,232 L142,196 C136,206 104,206 98,196Z', '#f6efe0') + P('M120,268 C92,250 94,226 108,226 C115,226 119,230 120,235 C121,230 125,226 132,226 C146,226 148,250 120,268Z', '#fbf7ec', ' stroke="#c9a06a" stroke-width="3"') + C(111, 240, 4.5, TINTA) + C(129, 240, 4.5, TINTA) + P('M117,246 h6 l-3,9Z', '#f2a93b');
    case 'petirrojo': return torso(c, s, 'v') + P('M98,200 L120,238 L142,200 C152,228 146,264 120,280 C94,264 88,228 98,200Z', '#e8682f') + camisa('#f6e7c8') + C(120, 250, 3, '#8a3b17') + C(120, 264, 3, '#8a3b17') + pajaro(172, 244, 1.1, { cuerpo: '#7a6a58', ala: '#5a4a3a', pico: TINTA }) + E(175, 246, 6, 5, '#e8682f');
    case 'martinpescador': return torso(c, s, 'v') + camisa('#e8782f') + solapas('#44bcd0') + L('M54,232 C80,222 96,232 100,252', '#44bcd0', 5) + insignia(164, 248, { cuerpo: '#1c8fb0', ala: '#e8782f', pico: TINTA, tipo: 'aguja' }, '#f6e7c8') + P('M66,256 q10,-10 22,0 q-12,10 -22,0 m22,0 l8,-7 v14Z', '#f2a93b');
    case 'urraca': {
      // Hombreras de plumas que sobresalen de la silueta.
      const hombrera = k => [[0, 150, 62], [1, 128, 66], [2, 108, 66], [3, 90, 58]].map(([i, a, largo]) =>
        pluma(120 - k * (44 + i * 8), 208 + i * 5, k === 1 ? a + 12 : 168 - a, largo, `url(#${gid})`, '#9ff0e0')).join('')
        + [0, 1, 2].map(i => pluma(120 - k * (40 + i * 13), 208 + i * 7, k === 1 ? 118 - i * 6 : 62 + i * 6, 40, i === 1 ? '#f6efe0' : '#2f9e9a', '#0d3840')).join('');
      return torso(c, s, 'v') + camisa('#f6efe0') + P('M96,198 L120,240 L104,262 L80,206Z', s) + P('M144,198 L120,240 L136,262 L160,206Z', s) + hombrera(1) + hombrera(-1)
        + C(120, 246, 12, '#f2a93b') + C(120, 246, 7.5, '#bff4ff') + P('M120,229 l3,13 13,4 -13,4 -3,13 -3,-13 -13,-4 13,-4Z', '#fffdf0');
    }
    default: return torso(c, s);
  }
}

// El mechón blanco de la Urraca, sobre el flequillo ladeado.
const MECHON = P('M122,47 C146,48 164,66 169,98 C172,128 168,158 176,182 C180,198 188,208 194,216 C184,222 176,220 172,216 C160,192 160,158 160,126 C158,98 152,80 140,68 C134,60 128,52 122,47Z', '#fbf7ee')
  + L('M140,60 C154,72 162,92 164,112 C165,150 166,180 180,208', '#c9c6cf', 2);

export function retratoLadron(ladron, { silueta = false } = {}) {
  const f = FICHAS[ladron.id] || FICHAS.vencejo;
  const { pelo: color, sena } = ladron.rasgos;
  const svg = cuerpo => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" aria-hidden="true">${cuerpo}</svg>`;
  if (silueta) {
    const t = '#17414c';
    const [atras, delante] = peinado(ladron.peinado, t, t);
    return svg(`<g>${atras}${torso(t, t)}${P('M102,162 L102,210 L138,210 L138,162Z', t)}${E(75, 126, 9, 13, t)}${E(165, 126, 9, 13, t)}${P(CARAS[f.cara][0], t)}${delante.replace(/#fff\b/g, t)}</g>`);
  }
  const gid = `irid${++serie}`;
  const pelo = PELO[color];
  const [atras, delante] = peinado(ladron.peinado, pelo[0], pelo[1]);
  const [piel, sombraPiel] = PIEL[f.piel];
  let s = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#1b7f8c"/><stop offset=".45" stop-color="#0f4a5e"/><stop offset=".75" stop-color="#2f9e82"/><stop offset="1" stop-color="#4b3a7a"/></linearGradient></defs>`
    + R(8, 8, 224, 272, f.fondo, 18) + C(120, 116, 96, '#fff', ' opacity=".22"') + C(120, 116, 72, '#fff', ' opacity=".2"')
    + atras + cuello(f.piel) + vestuario(ladron.id, f, gid)
    + cabeza({ cara: f.cara, piel: f.piel, pelo, tono: color, ojo: f.ojo, ceja: f.ceja, gesto: f.gesto, mujer: f.m, nariz: f.nariz });
  if (f.pecas) s += [[88,140],[95,137],[97,145],[143,137],[150,140],[141,145]].map(([x, y]) => C(x, y, 1.8, sombraPiel)).join('');
  if (f.barba) s += P('M78,146 C84,160 98,152 120,152 C142,152 156,160 162,146 C160,178 142,192 120,192 C98,192 80,178 78,146Z', pelo[0]) + boca(f.gesto, '#5a2a24') + P('M104,152 Q112,146 120,151 Q128,146 136,152 Q128,156 120,154 Q112,156 104,152Z', pelo[1]);
  if (f.perilla) s += P('M108,172 Q120,168 132,172 Q128,188 120,190 Q112,188 108,172Z', pelo[0]);
  s += delante;
  if (ladron.id === 'urraca') s += MECHON + C(75, 141, 4.5, '#bff4ff') + C(165, 141, 4.5, '#bff4ff');
  if (ladron.id === 'colibri') s += pajaro(172, 150, 0.6, { cuerpo: '#4fd1a5', ala: '#1d6b63', pico: TINTA, tipo: 'aguja' });
  if (ladron.id === 'flamenco') s += C(75, 142, 4, '#f6efe0') + C(165, 142, 4, '#f6efe0');
  if (sena === 'gafas') s += gafas();
  if (sena === 'cicatriz') s += cicatriz(f.piel);
  if (sena === 'lunar') s += lunar();
  if (sena === 'tatuaje') s += brazoTatuado(f.piel, f.ropa[0], f.ropa[1]);
  if (sena === 'guantes') s += guante(f.ropa[1], ladron.id === 'urraca' || ladron.id === 'canario' ? 180 : 172, 232);
  return svg(s);
}

// ---------- testigos ----------
// g: f, m o n (el nombre no marca género y decide la semilla)
const OFICIOS = {
  'Recepcionista': { g: 'n', ropa: ['#5c3358', '#432340'] }, 'Botones': { g: 'm', ropa: ['#2a8c82', '#1d6b63'] },
  'Frutera': { g: 'f', ropa: ['#8db255', '#6d8e3c'] }, 'Vendedor de especias': { g: 'm', ropa: ['#c9743a', '#a35828'] },
  'Vigilante': { g: 'n', ropa: ['#2f4a6b', '#203450'] }, 'Restauradora': { g: 'f', ropa: ['#e8dcc0', '#c6b896'] },
  'Bibliotecario': { g: 'm', ropa: ['#7a5a3a', '#5b4029'] }, 'Estudiante': { g: 'n', ropa: ['#e4572e', '#bc3f1c'] },
  'Piloto': { g: 'n', ropa: ['#1d3a57', '#12283d'] }, 'Azafata de tierra': { g: 'f', ropa: ['#3d7ea6', '#2c617f'] },
  'Revisora': { g: 'f', ropa: ['#17414c', '#0f2a33'] }, 'Maquinista': { g: 'n', ropa: ['#4a6b8a', '#35516b'] },
  'Camarero': { g: 'm', ropa: ['#f4efe2', '#d3ccb9'] }, 'Clienta habitual': { g: 'f', ropa: ['#9a4f78', '#773a5b'] },
  'Cajera': { g: 'f', ropa: ['#6a9c95', '#4f7c76'] }, 'Director de la sucursal': { g: 'm', ropa: ['#3c4049', '#282b33'] },
  'Apuntador': { g: 'm', ropa: ['#3a2c3f', '#271d2b'] }, 'Taquillera': { g: 'f', ropa: ['#c0475a', '#9c3345'] },
  'Jardinera': { g: 'f', ropa: ['#4f8a5b', '#3a6c45'] }, 'Paseante': { g: 'n', ropa: ['#d9a441', '#b5832a'] },
};

function hash(t) {
  let h = 2166136261;
  for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

const gorra = (c, s, visera = TINTA) => P('M74,82 C72,42 96,30 120,30 C144,30 168,42 166,82Z', c) + P('M144,36 C160,46 168,60 166,82 L148,82 C152,62 150,46 144,36Z', s) + R(72, 72, 96, 16, s, 4) + P('M76,86 C96,96 144,96 164,86 C158,104 82,104 76,86Z', visera);
const camisaV = col => P('M98,200 L120,240 L142,200 C136,214 104,214 98,200Z', col);
const taza = (x, y) => P(`M${x},${y} h30 v18 c0,16 -30,16 -30,0Z`, '#fbf7ec') + L(`M${x + 30},${y + 4} c14,0 12,16 -1,16`, '#fbf7ec', 4) + E(x + 15, y, 15, 3.5, '#6b3f26') + L(`M${x + 9},${y - 8} q-5,-7 0,-13 M${x + 20},${y - 8} q-5,-7 0,-13`, '#fbf7ec', 3, ' opacity=".8"') + R(x - 6, y + 30, 42, 5, '#d9d0ba', 2);
const mano = (x, y, piel) => E(x, y, 11, 9, PIEL[piel][0]) + L(`M${x - 6},${y - 3} h13 M${x - 6},${y + 3} h13`, PIEL[piel][1], 2);

// Devuelve [ropa y objetos, tocado y complementos de la cabeza]
function atrezo(nombre, [c, s], piel) {
  switch (nombre) {
    case 'Recepcionista': return [torso(c, s, 'v') + camisaV('#f6e7c8') + P('M108,208 L120,216 L132,208 L132,226 L120,218 L108,226Z', '#f2a93b') + P('M42,268 a28,26 0 0 1 56,0Z', '#f2a93b') + R(36, 266, 68, 9, '#b5832a', 4) + C(70, 240, 6, '#f2a93b') + C(166, 244, 9, 'none', ' stroke="#f2a93b" stroke-width="5"') + L('M172,250 L188,266 M182,260 l6,-5 M188,266 l5,-5', '#f2a93b', 5), ''];
    case 'Botones': return [torso(c, s, 'alto') + [224, 244, 264].map(y => C(100, y, 5, '#f2a93b') + C(140, y, 5, '#f2a93b') + L(`M100,${y} H140`, '#f2a93b', 2.5)).join(''),
      P('M84,66 L88,26 C108,18 134,18 152,26 L156,66 C134,56 106,56 84,66Z', c) + L('M85,60 C106,50 134,50 155,60', '#f2a93b', 7) + C(120, 38, 6, '#f2a93b') + L('M156,62 C170,96 166,150 140,184', '#f2a93b', 2.5)];
    case 'Frutera': return [torso(c, s, 'redondo') + P('M84,236 H156 L164,280 H76Z', '#f6e7c8') + L('M84,236 L98,202 M156,236 L142,202', '#f6e7c8', 6) + C(176, 252, 17, '#d9452f') + C(194, 258, 15, '#f2a93b') + L('M176,235 q2,-9 9,-10', '#5b3a22', 3) + pluma(178, 232, -20, 18, '#4f8a5b') + mano(180, 268, piel),
      P('M70,96 C66,46 98,36 120,36 C146,36 176,48 170,96 C150,70 92,68 70,96Z', '#e4572e') + [[96,56],[120,48],[146,58],[108,68],[136,70]].map(([x, y]) => C(x, y, 3.5, '#f6e7c8')).join('') + P('M162,66 l28,-12 -8,24 16,12 -30,-6Z', '#e4572e')];
    case 'Vendedor de especias': return [torso(c, s, 'v') + camisaV('#f6e7c8') + L('M66,232 L104,280 M174,232 L136,280', '#8a3b17', 6) + P('M36,250 h52 l-7,30 h-38Z', '#d9c39a') + E(62, 250, 26, 7, '#e8b13a') + P('M44,249 q18,-30 36,0Z', '#e8b13a') + P('M172,256 q20,-22 36,0 q-18,14 -36,0Z', '#b23a2b') + L('M190,260 l18,18', '#8a5a34', 6),
      P('M70,92 C62,46 96,30 120,30 C148,30 180,46 170,92 C146,70 94,70 70,92Z', '#f6e7c8') + L('M76,76 C100,48 140,42 166,66 M72,88 C92,70 130,62 152,44', '#2a8c82', 6) + C(120, 62, 7, '#f2a93b')];
    case 'Vigilante': return [torso(c, s, 'v') + camisaV('#c9dbe6') + P('M116,212 h8 l5,44 -9,12 -9,-12Z', TINTA) + P('M58,236 h28 v14 c0,14 -14,20 -14,20 s-14,-6 -14,-20Z', '#f2a93b') + C(72, 250, 5, '#b5832a') + R(170, 236, 18, 40, '#20242c', 4) + L('M179,236 v-18', '#20242c', 4),
      gorra(c, s) + C(120, 58, 10, '#f2a93b') + C(120, 58, 4, '#b5832a')];
    case 'Restauradora': return [torso(c, s, 'redondo') + [['#e4572e',86,240],['#2a8c82',148,262],['#f2a93b',160,232],['#5c3358',96,266]].map(([k, x, y]) => C(x, y, 7, k) + C(x + 8, y + 5, 3, k)).join('') + L('M178,276 L194,218', '#8a5a34', 7) + P('M190,222 l2,-22 c8,-6 12,4 10,12 l-6,12Z', '#2b1d22') + mano(182, 260, piel) + C(58, 240, 18, '#cfe8ee', ' stroke="#f2a93b" stroke-width="6"') + L('M48,256 L36,276', '#8a5a34', 8),
      L('M76,78 C100,62 140,62 164,78', '#2a8c82', 8) + C(148, 68, 12, '#cfe8ee', ' stroke="#3a2c2a" stroke-width="4"')];
    case 'Bibliotecario': return [torso(c, s, 'v') + camisaV('#f6e7c8') + P('M106,208 L120,215 L134,208 L134,224 L120,217 L106,224Z', '#2a8c82') + R(150, 230, 50, 50, '#e4572e', 4) + R(156, 230, 6, 50, '#bc3f1c') + L('M168,244 h22 M168,254 h16', '#f6e7c8', 3) + mano(154, 260, piel), gafas('#8a5a34')];
    case 'Estudiante': return [torso(c, s, 'redondo') + L('M74,212 C66,236 70,260 74,280 M166,212 C174,236 170,260 166,280', '#17414c', 13) + R(98, 244, 44, 36, '#f2a93b', 4) + L('M106,254 h28 M106,264 h20', '#8a3b17', 3),
      L('M70,124 C62,32 178,32 170,124', '#2b1d22', 7) + R(62, 112, 18, 34, '#2a8c82', 9) + R(160, 112, 18, 34, '#2a8c82', 9)];
    case 'Piloto': return [torso(c, s, 'v') + camisaV('#fbf7ec') + P('M116,212 h8 l5,44 -9,12 -9,-12Z', TINTA) + L('M42,246 l30,-10 M44,256 l30,-10 M198,246 l-30,-10 M196,256 l-30,-10', '#f2a93b', 5) + P('M54,268 q18,-10 26,0 q8,-10 26,0 q-14,2 -18,8 h-16 q-4,-6 -18,-8Z', '#f2a93b'),
      gorra('#f4efe2', '#1d3a57') + P('M92,60 q18,-8 28,4 q10,-12 28,-4 q-14,4 -18,10 h-20 q-4,-6 -18,-10Z', '#f2a93b') + C(120, 66, 7, '#1d3a57')];
    case 'Azafata de tierra': return [torso(c, s, 'v') + camisaV('#fbf7ec') + P('M100,196 C112,212 128,212 140,196 L142,212 L122,222 L134,254 L116,226 L106,248 L112,222 L98,212Z', '#f2a93b') + R(56, 242, 34, 16, '#fbf7ec', 3) + L('M62,250 h22', '#3d7ea6', 3),
      P('M90,54 C92,24 138,16 156,38 L158,56 C136,46 110,46 90,54Z', c) + L('M91,52 C112,42 138,42 157,52', '#f2a93b', 5)];
    case 'Revisora': return [torso(c, s, 'v') + camisaV('#f6e7c8') + [236, 256].map(y => C(106, y + 8, 4, '#f2a93b') + C(134, y + 8, 4, '#f2a93b')).join('') + `<g transform="rotate(-18 176 244)">${R(150, 232, 46, 26, '#f6e7c8', 3)}${L('M158,240 h26 M158,249 h18', '#8a5a34', 2.5)}${C(190, 245, 4, c)}</g>` + mano(176, 262, piel),
      gorra(c, s) + L('M76,80 H164', '#f2a93b', 5) + C(120, 58, 9, '#f2a93b')];
    case 'Maquinista': return [torso(c, s, 'redondo') + L('M84,214 L100,280 M156,214 L140,280', '#1d3a57', 12) + C(94, 252, 6, '#f2a93b') + C(146, 252, 6, '#f2a93b') + P('M96,196 C112,210 128,210 144,196 L134,224 L120,238 L106,224Z', '#e4572e'),
      gorra('#f4efe2', '#4a6b8a', '#35516b') + L('M92,42 L90,72 M108,33 L107,72 M132,33 L133,72 M148,42 L150,72', '#4a6b8a', 5)];
    case 'Camarero': return [torso(c, s, 'v') + P('M60,220 L96,200 L108,280 H44Z M180,220 L144,200 L132,280 H196Z', '#2b2a33') + P('M104,206 L120,214 L136,206 L136,226 L120,218 L104,226Z', TINTA) + P('M150,206 l30,10 -12,56 -22,-6Z', '#fbf7ec') + L('M160,230 l14,4 M156,248 l14,4', '#e4572e', 3) + E(52, 262, 34, 8, '#c9c2b2') + taza(34, 226) + mano(56, 272, piel), ''];
    case 'Clienta habitual': return [torso(c, s, 'redondo') + Array.from({ length: 11 }, (_, i) => C(96 + i * 4.8, 204 + Math.sin(i / 10 * Math.PI) * 18, 4, '#fbf7ec')).join('') + taza(160, 232) + mano(164, 264, piel),
      C(75, 144, 5, '#f2a93b') + C(165, 144, 5, '#f2a93b') + C(160, 70, 9, '#f2a93b') + [0, 72, 144, 216, 288].map(a => E(160, 58, 6, 9, '#f6e7c8', ` transform="rotate(${a} 160 70)"`)).join('') + C(160, 70, 6, '#f2a93b')];
    case 'Cajera': return [torso(c, s, 'v') + camisaV('#fbf7ec') + R(52, 244, 62, 32, '#8db255', 4) + C(83, 260, 9, '#f6e7c8') + L('M60,252 v16 M106,252 v16', '#f6e7c8', 3) + C(172, 258, 15, '#f2a93b') + C(172, 258, 9, 'none', ' stroke="#b5832a" stroke-width="3"') + mano(178, 272, piel),
      P('M72,88 C90,68 150,68 168,88 L178,100 C150,86 90,86 62,100Z', '#2f8f5b', ' opacity=".85"') + L('M72,88 C96,70 144,70 168,88', '#1f6b42', 6)];
    case 'Director de la sucursal': return [torso(c, s, 'v') + camisaV('#fbf7ec') + P('M116,212 h8 l6,50 -10,14 -10,-14Z', '#b23a48') + P('M96,198 L118,246 L90,234 L80,214Z M144,198 L122,246 L150,234 L160,214Z', '#50555f') + P('M62,246 l10,-6 6,8 8,-8 v18 h-24Z', '#f6e7c8') + L('M140,262 q20,16 36,-4', '#f2a93b', 3) + C(176, 258, 7, '#f2a93b'),
      P('M100,150 Q110,143 120,149 Q130,143 140,150 Q132,160 120,154 Q108,160 100,150Z', '#4a3a34') + C(139, 119, 14, '#cfe8ee', ' fill-opacity=".25" stroke="#f2a93b" stroke-width="3"') + L('M150,129 C160,150 158,180 148,204', '#f2a93b', 1.8)];
    case 'Apuntador': return [torso(c, s, 'alto') + `<g transform="rotate(8 70 252)">${R(42, 228, 56, 52, '#fbf7ec', 3)}${L('M50,240 h40 M50,250 h34 M50,260 h40 M50,270 h24', '#8a7a6a', 2.5)}</g>` + mano(92, 266, piel) + L('M176,276 L196,230', '#f2a93b', 7),
      L('M72,116 C68,40 172,40 168,116', '#f2a93b', 5) + R(64, 110, 15, 28, '#f2a93b', 7) + L('M72,134 C76,162 92,168 104,164', '#f2a93b', 3.5) + E(107, 163, 8, 6, TINTA)];
    case 'Taquillera': return [torso(c, s, 'redondo') + L('M96,200 C102,220 138,220 144,200', '#f6e7c8', 8) + [-16, 6].map(a => `<g transform="rotate(${a} 170 262)">${R(148, 228, 44, 24, '#f2a93b', 3)}${L('M156,240 h18', '#8a3b17', 3)}${L('M182,230 v20', '#8a3b17', 2, ' stroke-dasharray="3 4"')}</g>`).join('') + mano(170, 260, piel),
      C(75, 145, 7, 'none', ' stroke="#f2a93b" stroke-width="3"') + C(165, 145, 7, 'none', ' stroke="#f2a93b" stroke-width="3"')];
    case 'Jardinera': return [torso(c, s, 'v') + camisaV('#f6e7c8') + P('M84,240 H156 L162,280 H78Z', '#8a5a34') + L('M84,240 L96,204 M156,240 L144,204', '#8a5a34', 6) + P('M164,250 h34 l-6,30 h-22Z', '#c9653a') + pluma(180, 250, -125, 36, '#3a6c45') + pluma(182, 250, -55, 36, '#6fae54') + pluma(181, 250, -90, 42, '#4f8a5b'),
      E(120, 70, 82, 17, '#e8c877') + P('M82,68 C82,24 158,24 158,68 C136,78 104,78 82,68Z', '#f0d68f') + L('M83,62 C104,72 136,72 157,62', '#4f8a5b', 9) + pluma(150, 60, -40, 30, '#6fae54')];
    default: return [torso(c, s, 'v') + camisaV('#f6e7c8') + P('M94,196 C110,214 130,214 146,196 L148,214 L134,218 L140,262 L122,262 L118,220 L94,212Z', '#2a8c82') + L('M178,280 V232 C178,218 198,218 198,232', '#8a5a34', 7) + mano(178, 258, piel) + C(72, 240, 7, '#e4572e') + C(72, 240, 3, '#f2a93b'),
      P('M80,74 C80,30 160,30 160,74Z', '#e8d5a8') + E(120, 74, 62, 10, '#d8c08c') + R(81, 60, 78, 10, '#17414c')];
  }
}

export function retratoTestigo(nombreTestigo, semilla = 0) {
  const f = OFICIOS[nombreTestigo] || OFICIOS.Paseante;
  const r = hash(`${nombreTestigo}|${semilla}`);
  const de = lista => lista[Math.floor(r() * lista.length)];
  const mujer = f.g === 'f' || (f.g === 'n' && r() < 0.5);
  const piel = de(Object.keys(PIEL));
  const tono = de(['negro', 'castano', 'castano', 'rubio', 'pelirrojo', 'canoso', 'negro']);
  const tipo = mujer ? de(['largo', 'mono', 'rizado', 'flequillo', 'corto']) : de(['corto', 'corto', 'rizado', 'calvo-corona']);
  const cara = de(Object.keys(CARAS));
  const pelo = PELO[tono];
  const [atras, delante] = peinado(tipo, pelo[0], pelo[1]);
  const [ropa, tocado] = atrezo(nombreTestigo, f.ropa, piel);
  const fondo = de(['#bcd7c3', '#f6d9a0', '#f4bfa6', '#b9d3df', '#d9c3da', '#e9e0b8']);
  const extra = !mujer && r() < 0.3 && nombreTestigo !== 'Director de la sucursal'
    ? P('M102,151 Q111,144 120,150 Q129,144 138,151 Q129,158 120,154 Q111,158 102,151Z', pelo[1]) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" aria-hidden="true">`
    + R(8, 8, 224, 272, fondo, 18) + C(120, 116, 90, '#fff', ' opacity=".3"')
    + atras + cuello(piel) + ropa
    + cabeza({ cara, piel, pelo, tono, mujer, nariz: Math.floor(r() * 4), ojo: de(['abiertos', 'abiertos', 'alegre', 'dormido']), ceja: de(['neutras', 'alzada', 'tristes']), gesto: de(['sonrisa', 'sonrisa', 'seria', 'abierta', 'picara']) })
    + extra + delante + tocado + '</svg>';
}

// ---------- iconos ----------
const ICONOS = {
  llave: '<circle cx="7.5" cy="12" r="4.5"/><path d="M12 12h9M18 12v4M21 12v3"/>',
  cesta: '<path d="M3 10h18l-2 10H5zM8 10l3-6M16 10l-3-6M9 13v4M15 13v4M12 13v4"/>',
  columna: '<path d="M4 4h16M6 7h12M8 7v11M12 7v11M16 7v11M5 18h14M3 21h18"/>',
  libro: '<path d="M12 6c-2-2-5-2-9-1v13c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v13"/>',
  avion: '<path d="M10.5 9V4.5a1.5 1.5 0 0 1 3 0V9l7.5 4.5v2l-7.5-2.3V18l2.5 2v1.5L12 20.5l-4 1V20l2.5-2v-4.8L3 15.500v-2z"/>',
  tren: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 14h.01M15 14h.01M8 17l-3 4M16 17l3 4"/>',
  taza: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M8 3v3M12 3v3M4 22h14"/>',
  moneda: '<circle cx="12" cy="12" r="9"/><path d="M15 9a4 4 0 1 0 0 6M7 11h6M7 13.500h5"/>',
  mascara: '<path d="M4 4c5 2 11 2 16 0v7c0 6-4 10-8 10s-8-4-8-10zM8 10h2M14 10h2M8.500 15c2 2 5 2 7 0"/>',
  hoja: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM4 21c3-6 7-9 11-11"/>',
  mapa: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  cuaderno: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M11 8h5M11 12h5"/>',
  orden: '<path d="M14 3H5v18h9M14 3l4 4v4M14 3v4h4M8 9h4M8 13h3"/><circle cx="16.500" cy="15.500" r="3.500"/><path d="M15 18.500V22l1.500-1 1.500 1v-3.500"/>',
  almanaque: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 5-6 13 0 18M12 3c6 5 6 13 0 18"/>',
  museo: '<path d="M3 9l9-6 9 6zM5 12v6M10 12v6M14 12v6M19 12v6M3 21h18"/>',
  banda: '<path d="M20 4C11 4 6 9 6 18l-2 3M6 18c8 0 13-5 14-14M6 18l9-9M9 15h6M12 12h5"/>',
  sonido: '<path d="M4 9h4l5-5v16l-5-5H4zM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',
  silencio: '<path d="M4 9h4l5-5v16l-5-5H4zM16 9l6 6M22 9l-6 6"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  volver: '<path d="M10 6l-6 6 6 6M4 12h11a5 5 0 0 1 5 5v2"/>',
};
const ALIAS_LUGAR = { hotel: 'llave', mercado: 'cesta', biblioteca: 'libro', aeropuerto: 'avion', estacion: 'tren', cafe: 'taza', banco: 'moneda', teatro: 'mascara', jardin: 'hoja' };

export function icono(nombre) {
  const d = ICONOS[nombre] || ICONOS[ALIAS_LUGAR[nombre]] || '<circle cx="12" cy="12" r="8"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}
