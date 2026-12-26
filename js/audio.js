// Música y efectos sintetizados con WebAudio. Nada se descarga ni se toca hasta iniciarAudio().
const CLAVE = 'urraca:silencio';
let ctx = null, general = null, musica = null, eco = null, reloj = null;
let silencio = null, siguiente = 0, compas = 0, ultima = 4, motivo = [];

function leerSilencio() {
  if (silencio === null) {
    try { silencio = globalThis.localStorage?.getItem(CLAVE) === '1'; } catch { silencio = false; }
  }
  return silencio;
}

export const estaSilenciado = () => leerSilencio();

export function silenciar(valor) {
  silencio = !!valor;
  try { globalThis.localStorage?.setItem(CLAVE, silencio ? '1' : '0'); } catch { /* sin almacenamiento */ }
  if (ctx) general.gain.setTargetAtTime(silencio ? 0 : 1, ctx.currentTime, 0.05);
}

const hz = midi => 440 * 2 ** ((midi - 69) / 12);

function nota(midi, cuando, dura, { tipo = 'triangle', vol = 0.12, ataque = 0.01, destino = general, hasta } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(hz(midi), cuando);
  if (hasta !== undefined) o.frequency.exponentialRampToValueAtTime(hz(hasta), cuando + dura);
  g.gain.setValueAtTime(0, cuando);
  g.gain.linearRampToValueAtTime(vol, cuando + ataque);
  g.gain.exponentialRampToValueAtTime(0.0008, cuando + dura);
  o.connect(g).connect(destino);
  o.start(cuando);
  o.stop(cuando + dura + 0.05);
}

// Melodía propia: acordes en re dórico y una línea que pasea por notas cercanas,
// a veces repite el motivo anterior transpuesto y a veces calla.
const ESCALA = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81];
const ACORDES = [[50, 57, 65], [55, 59, 62], [53, 57, 64], [48, 55, 64], [57, 60, 64], [46, 53, 62]];
const RITMOS = [[0, 1.5, 2, 3], [0, 0.5, 1, 2.5], [0.5, 1.5, 3], [0, 2, 2.5, 3, 3.5], [1, 3], [0, 1, 1.5, 2]];
const PULSO = 0.66; // segundos por tiempo

let acorde = 0;
function tocarCompas(t) {
  if (compas % 2 === 0) acorde = compas % 16 === 0 ? 0 : (acorde + 1 + Math.floor(Math.random() * (ACORDES.length - 1))) % ACORDES.length;
  const [bajo, ...resto] = ACORDES[acorde];
  nota(bajo, t, PULSO * 2.6, { tipo: 'sine', vol: 0.14, ataque: 0.04, destino: musica });
  nota(bajo + 7, t + PULSO * 2, PULSO * 1.8, { tipo: 'sine', vol: 0.08, destino: musica });
  resto.forEach((m, i) => nota(m, t + PULSO * (1 + i * 0.08), PULSO * 1.6, { tipo: 'triangle', vol: 0.035, ataque: 0.08, destino: musica }));

  if (compas % 8 !== 7) {
    let frase;
    if (motivo.length && Math.random() < 0.3) {
      const salto = Math.random() < 0.5 ? -1 : 1;
      frase = motivo.map(([b, i]) => [b, Math.max(0, Math.min(ESCALA.length - 1, i + salto))]);
    } else {
      frase = RITMOS[Math.floor(Math.random() * RITMOS.length)].map(b => {
        const paso = [-2, -1, -1, 1, 1, 2, 3, -3][Math.floor(Math.random() * 8)];
        ultima += paso;
        if (ultima < 0 || ultima >= ESCALA.length) ultima -= 2 * paso;
        return [b, ultima];
      });
    }
    motivo = frase;
    for (const [b, i] of frase) {
      nota(ESCALA[i], t + b * PULSO, PULSO * 1.4, { vol: 0.075, destino: musica });
      nota(ESCALA[i] + 12, t + b * PULSO, PULSO * 0.5, { tipo: 'sine', vol: 0.02, destino: musica });
    }
  }
  compas++;
}

function programar() {
  if (!ctx || ctx.state !== 'running') return;
  if (siguiente < ctx.currentTime) siguiente = ctx.currentTime + 0.1;
  while (siguiente < ctx.currentTime + 1) {
    tocarCompas(siguiente);
    siguiente += PULSO * 4;
  }
}

export function iniciarAudio() {
  if (ctx) { if (ctx.state === 'suspended' && !globalThis.document?.hidden) ctx.resume(); return; }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  general = ctx.createGain();
  general.gain.value = leerSilencio() ? 0 : 1;
  general.connect(ctx.destination);
  musica = ctx.createGain();
  musica.gain.value = 0.55;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 2400;
  musica.connect(filtro).connect(general);
  eco = ctx.createDelay(1);
  eco.delayTime.value = PULSO * 0.75;
  const resto = ctx.createGain();
  resto.gain.value = 0.28;
  filtro.connect(eco).connect(resto).connect(eco);
  resto.connect(general);
  ctx.resume();
  siguiente = ctx.currentTime + 0.2;
  reloj = setInterval(programar, 250);
  globalThis.document?.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
}

export function efecto(nombre) {
  if (!ctx || leerSilencio()) return;
  if (ctx.state === 'suspended' && !globalThis.document?.hidden) ctx.resume();
  const t = ctx.currentTime + 0.01;
  switch (nombre) {
    case 'clic': nota(84, t, 0.06, { tipo: 'square', vol: 0.05, ataque: 0.002 }); break;
    case 'pista': [74, 81, 86].forEach((m, i) => nota(m, t + i * 0.09, 0.35, { vol: 0.14 })); break;
    case 'vuelo':
      nota(45, t, 1.5, { tipo: 'sawtooth', vol: 0.05, ataque: 0.5, hasta: 57 });
      nota(52, t, 1.5, { tipo: 'triangle', vol: 0.08, ataque: 0.5, hasta: 64 });
      break;
    case 'orden': [67, 67, 74].forEach((m, i) => nota(m, t + i * 0.13, i === 2 ? 0.5 : 0.11, { tipo: 'square', vol: 0.07 })); break;
    case 'exito': [62, 66, 69, 74, 78].forEach((m, i) => nota(m, t + i * 0.12, i === 4 ? 1 : 0.3, { vol: 0.16 })); break;
    case 'fracaso': [65, 64, 61, 53].forEach((m, i) => nota(m, t + i * 0.22, i === 3 ? 1 : 0.3, { tipo: 'sawtooth', vol: 0.07 })); break;
    case 'huida': // aleteo: golpes graves cada vez más rápidos y un destello al final
      [0, 0.4, 0.75, 1.05, 1.3, 1.5].forEach((d, i) => nota(43 + i * 2, t + d, 0.12, { tipo: 'triangle', vol: 0.16, ataque: 0.004, hasta: 36 + i }));
      nota(93, t + 1.75, 0.5, { tipo: 'sine', vol: 0.07 });
      break;
    case 'sello':
      nota(40, t, 0.18, { tipo: 'sine', vol: 0.45, ataque: 0.003, hasta: 28 });
      nota(64, t, 0.05, { tipo: 'square', vol: 0.08, ataque: 0.002, hasta: 40 });
      break;
  }
}
