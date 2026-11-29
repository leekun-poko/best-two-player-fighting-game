// The fight itself: movement, attacks with real ranges, blocking,
// meter, projectiles, particles, rounds and the timer. This module is
// pure simulation — rendering reads it, input feeds it, and the staged
// screenshot scenes drive it forward without a human at the keys.

import { STAGE, PHYSICS, ROUND, METER, seededRandom } from './config.js';
import { createFighter } from './fighters.js';

export const PHASE = { TITLE: 'title', INTRO: 'intro', FIGHT: 'fight', ROUND_END: 'roundEnd', MATCH_END: 'matchEnd' };

export function createWorld(seed = 7) {
  const rng = seededRandom(seed);
  const world = {
    rng,
    phase: PHASE.TITLE,
    mode: 'versus', // 'versus' (2P) or 'cpu' (1P)
    fighters: [createFighter(0, STAGE.width / 2 - ROUND.startDistance, 1), createFighter(1, STAGE.width / 2 + ROUND.startDistance, -1)],
    projectiles: [],
    particles: [],
    petals: [],
    timer: ROUND.timeSeconds,
    phaseTime: 0,
    roundNumber: 1,
    banner: '',
    hitStop: 0,
    shake: 0,
    lastHit: null,
    time: 0,
  };
  for (let i = 0; i < 42; i++) world.petals.push({ x: rng() * STAGE.width, y: rng() * STAGE.height, s: 0.5 + rng(), ph: rng() * 6.28, size: 5 + rng() * 6 });
  world.resetRound = () => {
    const wins = world.fighters.map((f) => f.wins);
    world.fighters = [createFighter(0, STAGE.width / 2 - ROUND.startDistance, 1), createFighter(1, STAGE.width / 2 + ROUND.startDistance, -1)];
    world.fighters[0].wins = wins[0]; world.fighters[1].wins = wins[1];
    world.projectiles = []; world.particles = []; world.lastHit = null;
    world.timer = ROUND.timeSeconds; world.phase = PHASE.INTRO; world.phaseTime = 0; world.banner = 'ROUND ' + world.roundNumber;
  };
  world.startMatch = (mode) => { world.mode = mode; world.roundNumber = 1; world.fighters[0].wins = 0; world.fighters[1].wins = 0; world.resetRound(); };
  return world;
}

function startAttack(world, f, foe, kind, audio) {
  const move = f.def.moves[kind];
  if (kind === 'special') {
    if (f.meter < METER.specialCost) return;
    f.meter -= METER.specialCost;
    if (audio) audio.special();
  } else if (audio) { kind === 'heavy' ? audio.heavySwing() : audio.swing(); }
  f.state = 'attack'; f.stateTime = 0; f.attackHasHit = false;
  // The move's `active` is a duration in seconds; the runtime flag that
  // says "the swing is live right now" is kept in its own field so the
  // duration is never overwritten by the boolean.
  f.attack = { kind, ...move, elapsed: 0, activeWindow: move.active, isLive: false };
  if (move.dash) f.vx = f.facing * move.dash;
  if (move.wave) {
    world.projectiles.push({ x: f.x + f.facing * 70, y: STAGE.floorY, vx: f.facing * 430, owner: f, damage: move.damage, life: 1.6, kind: 'wave' });
  }
}

function spawnHit(world, x, y, big) {
  for (let i = 0; i < (big ? 22 : 12); i++) {
    const a = world.rng() * 6.28, sp = 90 + world.rng() * (big ? 460 : 260);
    world.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.32 + world.rng() * 0.3, max: 0.6, size: big ? 5 : 3.5, colour: world.rng() < 0.5 ? '#ffd166' : '#fff3d6' });
  }
  world.shake = big ? 9 : 5; world.hitStop = big ? 0.09 : 0.045;
}

function applyHit(world, attacker, defender, move, audio) {
  const blocking = defender.blocking && defender.onGround && defender.state !== 'attack';
  const dmg = blocking ? Math.max(1, Math.round(move.damage * 0.12)) : move.damage;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.flash = 0.14;
  attacker.meter = Math.min(METER.max, attacker.meter + METER.gainOnHit);
  defender.meter = Math.min(METER.max, defender.meter + (blocking ? METER.gainOnBlock : METER.gainOnTake));
  defender.vx = attacker.facing * move.push / defender.def.weight;
  if (!blocking) { defender.state = defender.hp <= 0 ? 'ko' : 'hit'; defender.stateTime = 0; if (defender.hp <= 0) defender.vy = -320; }
  spawnHit(world, defender.x - attacker.facing * defender.def.width * 0.4, STAGE.floorY - defender.def.height * 0.62, move.damage >= 14);
  // The move-name label floats well clear of the defender's head, so
  // it never sits on a face or a mask in real play either.
  world.lastHit = { text: move.name, x: defender.x, y: STAGE.floorY - defender.def.height - 78, life: 0.9, blocked: blocking };
  if (audio) blocking ? audio.block() : audio.hit();
}

function stepFighter(world, f, foe, input, dt, audio) {
  f.stateTime += dt; f.flash = Math.max(0, f.flash - dt);
  const busy = f.state === 'attack' || f.state === 'hit' || f.state === 'ko';
  f.blocking = !!input.block && !busy && f.onGround;
  f.crouching = !!input.crouch && f.onGround && !busy;
  if (!busy) {
    if (input.light) startAttack(world, f, foe, 'light', audio);
    else if (input.heavy) startAttack(world, f, foe, 'heavy', audio);
    else if (input.special) startAttack(world, f, foe, 'special', audio);
    else {
      if (input.jump && f.onGround) { f.vy = PHYSICS.jumpVelocity; f.onGround = false; }
      const target = input.crouch || input.block ? 0 : input.move * f.def.speed;
      f.vx += Math.max(-PHYSICS.walkAccel * dt, Math.min(PHYSICS.walkAccel * dt, target - f.vx));
      if (input.move !== 0 && f.onGround) f.walkPhase += dt * 11;
      f.state = !f.onGround ? 'jump' : input.move !== 0 ? 'walk' : f.crouching ? 'crouch' : f.blocking ? 'block' : 'idle';
    }
  }
  if (f.state === 'attack' && f.attack) {
    const a = f.attack; a.elapsed += dt;
    a.isLive = a.elapsed >= a.startup && a.elapsed <= a.startup + a.activeWindow;
    if (a.isLive && !f.attackHasHit) {
      const reach = f.x + f.facing * a.range;
      const inFront = f.facing > 0 ? foe.x + foe.def.width / 2 > Math.min(f.x, reach) && foe.x - foe.def.width / 2 < Math.max(f.x, reach)
                                   : foe.x - foe.def.width / 2 < Math.max(f.x, reach) && foe.x + foe.def.width / 2 > Math.min(f.x, reach);
      const heightOk = Math.abs((STAGE.floorY - foe.y) - (STAGE.floorY - f.y)) < 190;
      if (inFront && heightOk && foe.state !== 'ko') { f.attackHasHit = true; applyHit(world, f, foe, a, audio); }
    }
    if (a.elapsed >= a.startup + a.activeWindow + a.recover) { f.attack = null; f.state = 'idle'; }
  }
  if (f.state === 'hit' && f.stateTime > 0.28) f.state = 'idle';
  // Physics and stage bounds, and fighters may not pass through each other.
  const wasAirborne = !f.onGround, fallSpeed = f.vy;
  f.vy += PHYSICS.gravity * dt; f.x += f.vx * dt; f.y += f.vy * dt;
  if (f.onGround) f.vx *= Math.pow(PHYSICS.friction, dt * 60 * 0.16);
  if (f.y >= 0) {
    f.y = 0; f.vy = 0; f.onGround = true;
    if (wasAirborne && fallSpeed > 480) { // a landing kicks up shrine dust
      for (let i = 0; i < 6; i++) world.particles.push({ x: f.x + (world.rng() - 0.5) * f.def.width * 1.3, y: STAGE.floorY - 5, vx: (world.rng() - 0.5) * 190, vy: -30 - world.rng() * 70, life: 0.34 + world.rng() * 0.22, max: 0.55, size: 5.5 + world.rng() * 3.5, colour: '#cbb59a' });
    }
  } else f.onGround = false;
  f.x = Math.max(STAGE.leftWall + f.def.width / 2, Math.min(STAGE.rightWall - f.def.width / 2, f.x));
  const minGap = (f.def.width + foe.def.width) / 2 + 6;
  if (Math.abs(foe.x - f.x) < minGap && Math.abs(foe.y - f.y) < 120) f.x = foe.x - Math.sign(f.x - foe.x || f.facing) * minGap;
  if (world.phase === PHASE.FIGHT) f.facing = foe.x >= f.x ? 1 : -1;
}

export function stepWorld(world, inputs, dt, audio) {
  world.time += dt;
  for (const p of world.petals) { p.y += 22 * p.s * dt; p.x += Math.sin(world.time * 0.9 + p.ph) * 18 * dt; if (p.y > STAGE.height) { p.y = -10; p.x = world.rng() * STAGE.width; } }
  for (const pt of world.particles) { pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 900 * dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  if (world.lastHit) { world.lastHit.life -= dt; if (world.lastHit.life <= 0) world.lastHit = null; }
  world.shake = Math.max(0, world.shake - dt * 26);
  if (world.hitStop > 0) { world.hitStop -= dt; return; }
  world.phaseTime += dt;
  if (world.phase === PHASE.INTRO && world.phaseTime >= ROUND.introSeconds) { world.phase = PHASE.FIGHT; world.phaseTime = 0; world.banner = 'FIGHT!'; if (audio) audio.bell(); }
  if (world.phase === PHASE.ROUND_END && world.phaseTime >= ROUND.endSeconds) {
    const winner = world.fighters.find((f) => f.wins >= ROUND.winsNeeded);
    if (winner) { world.phase = PHASE.MATCH_END; world.phaseTime = 0; }
    else { world.roundNumber += 1; world.resetRound(); }
    return;
  }
  if (world.phase !== PHASE.FIGHT && world.phase !== PHASE.INTRO) return;
  if (world.phase === PHASE.FIGHT) {
    world.timer -= dt;
    stepFighter(world, world.fighters[0], world.fighters[1], inputs[0], dt, audio);
    stepFighter(world, world.fighters[1], world.fighters[0], inputs[1], dt, audio);
    for (const pr of world.projectiles) {
      pr.x += pr.vx * dt; pr.life -= dt;
      const foe = world.fighters.find((f) => f !== pr.owner);
      if (foe && Math.abs(foe.x - pr.x) < foe.def.width / 2 + 26 && foe.state !== 'ko') { applyHit(world, pr.owner, foe, { damage: pr.damage, push: 300, name: 'Earthsplit Wave' }, audio); pr.life = 0; }
    }
    world.projectiles = world.projectiles.filter((p) => p.life > 0 && p.x > 20 && p.x < STAGE.width - 20);
    const ko = world.fighters.find((f) => f.hp <= 0);
    if (ko || world.timer <= 0) {
      const winner = ko ? world.fighters.find((f) => f !== ko) : world.fighters.reduce((a, b) => (a.hp >= b.hp ? a : b));
      winner.wins += 1; world.phase = PHASE.ROUND_END; world.phaseTime = 0;
      world.banner = ko ? 'K.O.!' : 'TIME UP — ' + winner.def.name + ' TAKES THE ROUND';
      if (audio && ko) audio.ko();
    }
  }
}
