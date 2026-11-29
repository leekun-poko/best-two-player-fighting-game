// Shrinefall Duel — entry point in the browser. Owns the canvas, the
// fixed-step loop, the title-screen keys, and the hand-off between
// human input, the CPU brain, and the staged screenshot scenes.

import { createWorld, stepWorld, PHASE } from './world.js';
import { createInput, cpuInput } from './input.js';
import { createAudio } from './audio.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const world = createWorld(seed);
const input = createInput();
const audio = createAudio();

const shotMode = Boolean(params.get('shot'));
if (shotMode) stageShot(world, params.get('shot'));

addEventListener('keydown', (e) => {
  audio.unlock();
  if (world.phase === PHASE.TITLE) {
    if (e.code === 'Digit1') world.startMatch('cpu');
    if (e.code === 'Digit2') world.startMatch('versus');
  } else if (world.phase === PHASE.MATCH_END) {
    if (e.code === 'Enter') world.startMatch(world.mode);
    if (e.code === 'KeyT') { world.phase = PHASE.TITLE; const w = createWorld(seed); world.fighters = w.fighters; }
  }
});

let last = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  while (acc >= STEP) {
    acc -= STEP;
    if (shotMode) break; // A staged scene holds its pose for the capture.
    if (world.phase === PHASE.FIGHT || world.phase === PHASE.INTRO || world.phase === PHASE.ROUND_END) {
      const p1 = input.forPlayer(true);
      const p2 = world.mode === 'cpu' ? cpuInput(world.fighters[1], world.fighters[0], world.rng) : input.forPlayer(false);
      stepWorld(world, [p1, p2], STEP, audio);
    } else {
      stepWorld(world, [{}, {}], STEP, null);
    }
    input.endFrame();
  }
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
