// Animaciones propias de La Bandada. Solo adornan: nunca bloquean la partida ni cambian su estado.
const quieto = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Un ladrón cualquiera de La Bandada: capucha con pico, capa de plumas y un saquito que brilla.
// No revela ningún rasgo: es igual para todos.
const SOMBRA = `<svg viewBox="0 0 220 240" aria-hidden="true">
  <g class="s-pata s-detras"><path d="M104 158 L92 196 L70 214" fill="none" stroke="#0a1a21" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="s-capa">
    <path d="M128 78 C92 78 52 104 14 98 C28 112 40 116 50 116 C36 130 26 134 12 136 C30 146 46 144 56 140 C48 154 40 162 30 168 C56 172 92 172 126 164Z" fill="#17414c"/>
    <path d="M118 92 C92 100 70 112 44 114 M116 112 C96 122 78 134 52 140 M116 134 C98 146 76 158 46 166" fill="none" stroke="#2a8c82" stroke-width="5" stroke-linecap="round"/>
  </g>
  <path d="M98 100 C100 74 148 74 150 104 L144 164 L98 164Z" fill="#0f2a33"/>
  <g class="s-pata s-delante"><path d="M126 158 L142 194 L168 206" fill="none" stroke="#0f2a33" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="s-cabeza">
    <path d="M98 74 C92 34 128 18 152 34 C164 42 168 54 168 60 L206 72 L166 80 C152 96 104 98 98 74Z" fill="#0f2a33"/>
    <path d="M168 60 L206 72 L166 80Z" fill="#f2a93b"/>
    <path d="M112 28 L96 6 L126 20 L122 0 L142 24Z" fill="#17414c"/>
    <ellipse class="s-ojo" cx="148" cy="58" rx="9" ry="8" fill="#f6e7c8"/><circle class="s-ojo" cx="151" cy="58" r="4" fill="#0f2a33"/>
  </g>
  <g class="s-saco"><path d="M140 118 L172 126" stroke="#0f2a33" stroke-width="11" stroke-linecap="round"/>
    <path d="M160 130 C150 150 156 170 178 170 C200 170 204 148 190 130Z" fill="#e4572e"/><path d="M162 130 H190" stroke="#f6e7c8" stroke-width="5" stroke-linecap="round"/>
    <path class="s-brillo" d="M176 106 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4Z" fill="#f2a93b"/></g>
</svg>`;
const PLUMA = `<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M20 98 C18 70 18 50 20 8" stroke="#f6e7c8" stroke-width="3" fill="none"/><path d="M20 4 C36 22 38 52 21 80 Z" fill="#0f2a33"/><path d="M20 4 C4 22 2 52 19 80 Z" fill="#2a8c82"/><path d="M20 80 L9 64 M20 60 L6 44 M21 70 L33 54" stroke="#f6e7c8" stroke-width="2"/></svg>`;

function lienzo(sitio, dura) {
  if (!sitio || quieto()) return null;
  sitio.querySelector(':scope > .animacion')?.remove();
  const e = document.createElement('div');
  e.className = 'animacion';
  e.setAttribute('aria-hidden', 'true');
  sitio.append(e);
  setTimeout(() => e.remove(), dura);
  return e;
}
const plumas = (n, clase) => Array.from({ length: n }, (_, i) =>
  `<span class="a-pluma ${clase}" style="--i:${i};--x:${(i * 37 + 11) % 100};--g:${(i * 83) % 360}deg">${PLUMA}</span>`).join('');

const HUIDAS = ['salta', 'asoma', 'planea'];
/** El ladrón se escabulle por el cartel. Devuelve los milisegundos que dura. */
export function escabullirse(cartel, vez = 0) {
  const modo = HUIDAS[vez % HUIDAS.length];
  const e = lienzo(cartel, 3200);
  if (!e) return 0;
  e.innerHTML = `<div class="sombra ${modo}"><div class="s-bote"><div class="s-giro">${SOMBRA}</div></div></div>${modo === 'asoma' ? '' : plumas(4, 'estela')}`;
  return 3000;
}
/** Una pluma cae meciéndose: vas por buen camino. */
export function caePluma(cartel) {
  const e = lienzo(cartel, 3000);
  if (e) e.innerHTML = plumas(1, 'suelta');
}
/** Detención: baja la jaula y golpea el sello. Huida: el retrato sale volando entre plumas y queda el hueco. */
export function desenlace(raiz, ganado) {
  const marco = raiz.querySelector('.marco-retrato');
  if (!marco || quieto()) return;
  marco.classList.add(ganado ? 'a-detenido' : 'a-fugado');
  const e = lienzo(marco, 2600);
  e.innerHTML = ganado ? `<div class="jaula">${'<i></i>'.repeat(7)}</div>` : plumas(12, 'estallido');
}

const PAJARITA = `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M8 52 L58 44 L44 78Z" fill="#e9d6ae"/><path d="M58 44 L112 30 L60 72 L44 78Z" fill="#f6e7c8"/><path class="o-ala" d="M44 58 L34 4 L78 46Z" fill="#fffaf0" stroke="#e9d6ae"/><path d="M112 30 L96 28 L92 36Z" fill="#f2a93b"/></svg>`;
/** La Oficina tramita la orden: brújula, papel impreso, sello y pajarita que sale a entregarla. Un toque la salta. */
export function tramitarOrden(capa, { retrato, nombre, alSellar } = {}) {
  if (!capa || quieto()) return;
  capa.querySelector(':scope > .tramite')?.remove();
  const e = document.createElement('div');
  e.className = 'tramite';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `<div class="o-mesa">
    <svg class="o-brujula" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#17414c" stroke="#f2a93b" stroke-width="7"/><path d="M60 14v10M60 96v10M14 60h10M96 60h10" stroke="#f6e7c8" stroke-width="5" stroke-linecap="round"/><g class="o-aguja"><path d="M60 20 L70 60 H50Z" fill="#e4572e"/><path d="M60 100 L50 60 H70Z" fill="#f6e7c8"/></g><circle cx="60" cy="60" r="6" fill="#f2a93b"/></svg>
    <div class="o-ranura"></div>
    <div class="o-salida"><div class="o-papel"><b>Orden de detención</b><div class="o-cara">${retrato}</div><strong></strong><i></i><i></i><span class="o-sello">Concedida</span></div></div>
    <div class="o-pajarita">${PAJARITA}</div></div>`;
  e.querySelector('strong').textContent = nombre;
  capa.append(e);
  const sello = setTimeout(() => { if (e.isConnected) alSellar?.(); }, 1750);
  const fin = () => { clearTimeout(sello); e.remove(); };
  e.addEventListener('click', fin);
  setTimeout(fin, 3500);
}
