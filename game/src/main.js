// MARBLE HEAT — boot, input, screens, sound.
// Keyboard and mouse, no network, no library. Screens: menu (setup + grid),
// race (chase camera), codex (atlas), results (photo-finish ledger), pause.
// Screenshot states come from ?shot=cover|blister|codex|finish&seed=N and
// stage the same race state the live game reaches; they never fork the rules.

import { CONDITIONS, SCALE, TRACKS } from './data.js';
import { Race } from './engine.js';
import { drawCodex, drawMenu, drawRace, drawResults, H, W } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let trackIndex = 0;
let conditionIndex = 0;
let selection = 'track';
let screen = 'menu';
let race = null;
let paused = false;
let lastTime = performance.now();
let elapsed = 0;

const keys = new Set();
const mouse = { down: false, x: W / 2, y: H / 2 };

function newRace() {
  race = new Race({
    trackId: TRACKS[trackIndex].id,
    conditionId: CONDITIONS[conditionIndex].id,
    seed,
  });
  return race;
}

function startRace() {
  newRace();
  screen = 'race';
  paused = false;
  blip(660, 0.09);
}

// --- tiny WebAudio bleeps: drift hiss is noise, boost is a rising chirp ---
let audio = null;
function ensureAudio() {
  if (audio) return audio;
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    audio = null;
  }
  return audio;
}
function blip(freq, seconds, type = 'sine', gain = 0.05) {
  const ac = ensureAudio();
  if (!ac || shot) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 1.6), ac.currentTime + seconds);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}
function thud() {
  blip(110, 0.16, 'triangle', 0.09);
}

let lastEventCount = 0;
let lastTempBand = '';
function reactToEvents() {
  if (!race) return;
  if (race.events.length > lastEventCount) {
    const fresh = race.events.slice(lastEventCount);
    for (const event of fresh) {
      if (event.includes('BLISTERING')) thud();
      else if (event.includes('boost')) blip(880, 0.14, 'sawtooth', 0.035);
      else if (event.includes('OWN marble')) thud();
      else if (event.includes('LIGHTS OUT')) blip(990, 0.2, 'square', 0.04);
    }
    lastEventCount = race.events.length;
  }
  const band = race.player.tempC >= 118 ? 'blister' : race.player.tempC >= 110 ? 'sweet' : 'ok';
  if (band !== lastTempBand) {
    if (band === 'sweet') blip(740, 0.08);
    lastTempBand = band;
  }
}

function playerInput() {
  const left = keys.has('ArrowLeft') || keys.has('a');
  const right = keys.has('ArrowRight') || keys.has('d');
  let steer = (right ? 1 : 0) - (left ? 1 : 0);
  if (mouse.down && screen === 'race') {
    steer = mouse.x < W * 0.42 ? -1 : mouse.x > W * 0.58 ? 1 : 0;
  }
  return {
    steer,
    throttle: keys.has('ArrowUp') || keys.has('w') || (mouse.down && mouse.y < H * 0.6) ? 1 : 0.35,
    brake: keys.has('ArrowDown') || keys.has('s') ? 1 : 0,
    drift: keys.has('Shift') || keys.has(' ') || keys.has('x'),
  };
}

function cycleSelection(dir) {
  if (selection === 'track') {
    trackIndex = (trackIndex + dir + TRACKS.length) % TRACKS.length;
  } else {
    conditionIndex = (conditionIndex + dir + CONDITIONS.length) % CONDITIONS.length;
  }
  newRace();
  blip(520, 0.05);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  keys.add(key);
  ensureAudio();
  if (screen === 'menu') {
    if (key === 'ArrowLeft' || key === 'a') cycleSelection(-1);
    else if (key === 'ArrowRight' || key === 'd') cycleSelection(1);
    else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'w' || key === 's') {
      selection = selection === 'track' ? 'condition' : 'track';
    } else if (key === 'Enter') startRace();
    else if (key === 'c') { screen = 'codex'; }
  } else if (screen === 'race') {
    if (key === 'e') race.useItem(race.player);
    else if (key === 'p' || key === 'Escape') paused = !paused;
    else if (key === 'c') screen = 'codex';
    else if (key === 'r') startRace();
    else if (key === 'm') { screen = 'menu'; newRace(); }
  } else if (screen === 'codex') {
    if (key === 'c' || key === 'Escape' || key === 'Enter') screen = race && race.state === 'racing' ? 'race' : 'menu';
  } else if (screen === 'results') {
    if (key === 'r' || key === 'Enter') startRace();
    else if (key === 'c') screen = 'codex';
    else if (key === 'm' || key === 'Escape') { screen = 'menu'; newRace(); }
  }
});
window.addEventListener('keyup', (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.delete(key);
});

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const pos = canvasPos(event);
  mouse.down = true;
  mouse.x = pos.x;
  mouse.y = pos.y;
  ensureAudio();
  if (screen === 'menu') {
    if (pos.x > 440 && pos.x < 840 && pos.y > 492 && pos.y < 556) startRace();
    else if (pos.x < 454 && pos.y > 224 && pos.y < 474) {
      selection = pos.y < 350 ? 'track' : 'condition';
      cycleSelection(pos.x < 240 ? -1 : 1);
    }
  } else if (screen === 'results') {
    startRace();
  } else if (screen === 'codex') {
    screen = 'menu';
  }
});
canvas.addEventListener('pointermove', (event) => {
  const pos = canvasPos(event);
  mouse.x = pos.x;
  mouse.y = pos.y;
});
window.addEventListener('pointerup', () => { mouse.down = false; });

// --- staged screenshot states -------------------------------------------
function stageShot() {
  if (shot === 'cover') {
    trackIndex = TRACKS.findIndex((t) => t.id === 'pasar-lantern');
    conditionIndex = CONDITIONS.findIndex((c) => c.id === 'dry-dusk');
    newRace();
    race.stage('cover');
    screen = 'race';
  } else if (shot === 'blister') {
    trackIndex = TRACKS.findIndex((t) => t.id === 'bromo-ash');
    conditionIndex = CONDITIONS.findIndex((c) => c.id === 'volcanic');
    newRace();
    race.stage('blister');
    screen = 'race';
  } else if (shot === 'codex') {
    trackIndex = TRACKS.findIndex((t) => t.id === 'senja-harbour');
    conditionIndex = CONDITIONS.findIndex((c) => c.id === 'heatwave');
    newRace();
    race.stage('cover');
    screen = 'codex';
  } else if (shot === 'finish') {
    trackIndex = TRACKS.findIndex((t) => t.id === 'marble-quarry');
    conditionIndex = CONDITIONS.findIndex((c) => c.id === 'night-neon');
    newRace();
    race.stage('finish');
    screen = 'results';
  }
}

newRace();
if (shot) stageShot();
console.log(`MARBLE HEAT ready — ${SCALE.setups} setups, ${SCALE.corners} corners, ${SCALE.items} items`);

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  elapsed += dt;
  const input = playerInput();

  if (!shot) {
    if (screen === 'race' && !paused) {
      // Two physics substeps keep marble hits honest at low frame rates.
      race.step(dt / 2, input);
      race.step(dt / 2, input);
      reactToEvents();
      if (race.state === 'finished') {
        screen = 'results';
        blip(1174, 0.3, 'triangle', 0.06);
      }
    }
  }

  ctx.clearRect(0, 0, W, H);
  if (screen === 'menu') drawMenu(ctx, race, selection, elapsed);
  else if (screen === 'codex') drawCodex(ctx, race);
  else if (screen === 'results') drawResults(ctx, race);
  else {
    const mode = shot === 'cover' ? 'cover' : shot === 'blister' ? 'blister' : 'play';
    drawRace(ctx, race, mode, shot ? { steer: 0.4, throttle: 1, brake: 0, drift: true } : input, elapsed);
    if (paused) {
      ctx.fillStyle = 'rgba(7,9,20,0.62)';
      ctx.fillRect(0, 0, W, H);
      ctx.font = '900 54px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('PAUSED — tires cooling…', W / 2, 400);
      ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('P resume · R restart · M menu · C codex', W / 2, 440);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
