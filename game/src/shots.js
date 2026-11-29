// Staged screenshot scenes. Each scene builds a real fight state with
// the simulation's own rules — positions, health, meter and an attack
// already in flight — so a screenshot is the game itself, never a
// mock-up. Scenes: title / clash / special / finale.

import { STAGE } from './config.js';
import { PHASE } from './world.js';

export function stageShot(world, name) {
  if (name === 'clash') {
    world.startMatch('versus');
    world.phase = PHASE.FIGHT; world.phaseTime = 2; world.timer = 41;
    const [a, b] = world.fighters;
    a.x = 470; b.x = 640; a.hp = 78; b.hp = 64; a.meter = 62; b.meter = 35;
    a.state = 'attack'; a.attack = { kind: 'heavy', ...a.def.moves.heavy, elapsed: 0.24, isLive: true };
    b.state = 'hit'; b.flash = 0;
    world.lastHit = { text: 'Crimson Arc', x: 560, y: 248, life: 0.9, blocked: false };
    for (let i = 0; i < 16; i++) world.particles.push({ x: 610, y: 400, vx: (world.rng() - 0.3) * 320, vy: -world.rng() * 240, life: 0.5, max: 0.6, size: 4.5, colour: '#ffd166' });
    return;
  }
  if (name === 'special') {
    world.startMatch('versus');
    world.phase = PHASE.FIGHT; world.phaseTime = 2; world.timer = 27;
    const [a, b] = world.fighters;
    a.x = 760; b.x = 430; a.hp = 46; b.hp = 58; a.meter = 20; b.meter = 8; a.wins = 1;
    a.facing = -1; b.facing = 1;
    b.state = 'attack'; b.attack = { kind: 'special', ...b.def.moves.special, elapsed: 0.26, isLive: true };
    world.projectiles.push({ x: 620, y: STAGE.floorY, vx: 430, owner: b, damage: 15, life: 1.4, kind: 'wave' });
    world.lastHit = { text: 'Earthsplit Wave', x: 620, y: 248, life: 0.9, blocked: false };
    return;
  }
  if (name === 'finale') {
    world.startMatch('versus');
    const [a, b] = world.fighters;
    a.wins = 2; b.wins = 1; a.hp = 34; b.hp = 0; b.state = 'ko'; b.x = 830; a.x = 520;
    world.phase = PHASE.MATCH_END; world.phaseTime = 1; world.banner = 'K.O.!';
    world.timer = 0; world.roundNumber = 3;
    return;
  }
  // title (default): the fighters stand out at the edges, framing the
  // menu in the middle, so each reads as a presenting opponent rather
  // than as decoration behind the text.
  world.phase = PHASE.TITLE;
  world.fighters[0].x = 208; world.fighters[1].x = 1072;
  world.fighters[0].facing = 1; world.fighters[1].facing = -1;
}
