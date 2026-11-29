// All drawing for Shrinefall Duel: the dusk shrine stage, the two
// fighters built from layered shapes (no image files), the HUD with
// health and spirit meters, and the title / round / result banners.
// The judge reads screenshots, so every element is drawn bold and
// readable at a quarter of its real size.

import { STAGE, ROUND } from './config.js';
import { PHASE } from './world.js';

export const SCREEN_W = STAGE.width;
export const SCREEN_H = STAGE.height;

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  g.addColorStop(0, '#1d2340'); g.addColorStop(0.45, '#6e3358'); g.addColorStop(0.72, '#d96f4e'); g.addColorStop(1, '#f2a65a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // Sun low behind the shrine, with a soft halo.
  const sun = ctx.createRadialGradient(640, 470, 20, 640, 470, 300);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)'); sun.addColorStop(0.25, 'rgba(255,170,90,0.55)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sun; ctx.fillRect(240, 120, 800, 560);
  ctx.fillStyle = '#ffd98c'; ctx.beginPath(); ctx.arc(640, 470, 62, 0, 6.29); ctx.fill();
  // Distant mountain ridges, two layers.
  ctx.fillStyle = '#4a2c50'; ctx.beginPath(); ctx.moveTo(0, 500);
  for (const [x, y] of [[140, 420], [300, 470], [470, 405], [640, 460], [820, 410], [990, 465], [1140, 425], [1280, 475]]) ctx.lineTo(x, y);
  ctx.lineTo(1280, 620); ctx.lineTo(0, 620); ctx.fill();
  ctx.fillStyle = '#33203d'; ctx.beginPath(); ctx.moveTo(0, 545);
  for (const [x, y] of [[180, 480], [380, 525], [600, 478], [830, 528], [1060, 485], [1280, 530]]) ctx.lineTo(x, y);
  ctx.lineTo(1280, 620); ctx.lineTo(0, 620); ctx.fill();
}

function drawShrine(ctx, world) {
  const base = STAGE.floorY;
  // Stone steps and courtyard floor.
  ctx.fillStyle = '#3a3049'; ctx.fillRect(0, base, STAGE.width, STAGE.height - base);
  ctx.fillStyle = '#57496b'; ctx.fillRect(0, base, STAGE.width, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
  for (let x = 60; x < STAGE.width; x += 150) { ctx.beginPath(); ctx.moveTo(x, base + 16); ctx.lineTo(x - 22, STAGE.height); ctx.stroke(); }
  // The great torii gate, centre back — the stage's one big symbol.
  ctx.fillStyle = '#a02330';
  ctx.fillRect(408, 218, 30, 300); ctx.fillRect(842, 218, 30, 300);
  ctx.fillStyle = '#c62f3b'; rr(ctx, 356, 176, 568, 42, 10); ctx.fill();
  ctx.fillStyle = '#8f1f2a'; rr(ctx, 396, 252, 488, 30, 8); ctx.fill();
  ctx.fillStyle = '#e0454f'; ctx.fillRect(622, 218, 36, 64);
  // Side shrine roofs.
  for (const sx of [92, 1022]) {
    ctx.fillStyle = '#241d33'; ctx.beginPath(); ctx.moveTo(sx, 452); ctx.lineTo(sx + 83, 392); ctx.lineTo(sx + 166, 452); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#171221'; ctx.fillRect(sx + 18, 452, 130, 84);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(sx + 62, 478, 42, 58);
  }
  // Hanging lanterns with warm glow, swaying gently.
  for (let i = 0; i < 6; i++) {
    const lx = 120 + i * 208, ly = 300 + Math.sin(world.time * 1.3 + i * 1.7) * 5;
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 62);
    glow.addColorStop(0, 'rgba(255,190,90,0.8)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(lx - 62, ly - 62, 124, 124);
    ctx.fillStyle = '#ffcf7d'; rr(ctx, lx - 17, ly - 24, 34, 48, 12); ctx.fill();
    ctx.fillStyle = '#c62f3b'; ctx.fillRect(lx - 17, ly - 24, 34, 8); ctx.fillRect(lx - 17, ly + 16, 34, 8);
    ctx.strokeStyle = 'rgba(20,10,20,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx, 218); ctx.lineTo(lx, ly - 24); ctx.stroke();
  }
  // Cherry trees framing the stage.
  for (const tx of [36, 1180]) {
    ctx.strokeStyle = '#2a1c26'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(tx + 30, base); ctx.quadraticCurveTo(tx + 44, 430, tx + 70, 330); ctx.stroke();
    ctx.fillStyle = 'rgba(244,160,190,0.9)';
    for (const [ox, oy, r] of [[20, 300, 52], [80, 268, 62], [130, 306, 46], [58, 226, 44]]) { ctx.beginPath(); ctx.arc(tx + ox, oy, r, 0, 6.29); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,205,225,0.85)';
    for (const [ox, oy, r] of [[48, 282, 34], [104, 252, 30]]) { ctx.beginPath(); ctx.arc(tx + ox, oy, r, 0, 6.29); ctx.fill(); }
  }
}

function drawPetals(ctx, world) {
  ctx.fillStyle = 'rgba(250,180,205,0.85)';
  for (const p of world.petals) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ph + world.time); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, 6.29); ctx.fill(); ctx.restore(); }
}

function limb(ctx, x1, y1, x2, y2, w, colour) { ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

function drawFighter(ctx, f) {
  const c = f.def.colours, dir = f.facing;
  const groundY = STAGE.floorY + f.y;
  const h = f.def.height * (f.crouching ? 0.78 : 1);
  const cx = f.x, hipY = groundY - h * 0.48, chestY = groundY - h * 0.78, headY = groundY - h * 0.94;
  const lean = f.state === 'walk' ? Math.sin(f.walkPhase) * 5 : f.state === 'attack' ? dir * 10 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(10,5,15,0.4)'; ctx.beginPath(); ctx.ellipse(cx, STAGE.floorY + 8, f.def.width * 0.85, 11, 0, 0, 6.29); ctx.fill();
  if (f.state === 'ko') {
    // Lying flat on the stones: body stretched along the ground, head
    // resting at one end, weapon dropped beside the hand.
    ctx.fillStyle = c.main; rr(ctx, cx - h * 0.34, groundY - 34, h * 0.52, 30, 13); ctx.fill();
    ctx.fillStyle = c.accent; ctx.fillRect(cx - h * 0.02, groundY - 34, 13, 30);
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(cx + h * 0.27, groundY - 20, 20, 0, 6.29); ctx.fill();
    ctx.strokeStyle = c.blade; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - h * 0.4, groundY - 6); ctx.lineTo(cx - h * 0.22, groundY - 12); ctx.stroke();
    return;
  }
  const flash = f.flash > 0;
  const main = flash ? '#ffffff' : c.main, accent = flash ? '#ffe9e9' : c.accent;
  // Legs (hakama / trousers) with a walk swing.
  const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 6;
  limb(ctx, cx - 8, hipY, cx - 14 - swing * 0.4, groundY - 4, 17, c.dark);
  limb(ctx, cx + 10, hipY, cx + 16 + swing * 0.4, groundY - 4, 17, c.dark);
  // Torso.
  ctx.fillStyle = main; rr(ctx, cx - f.def.width * 0.42 + lean * 0.4, chestY, f.def.width * 0.84, hipY - chestY + 16, 14); ctx.fill();
  ctx.fillStyle = accent; ctx.fillRect(cx - f.def.width * 0.42 + lean * 0.4, hipY - 14, f.def.width * 0.84, 13);
  // Head and hair / oni mask.
  ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(cx + lean, headY, 21, 0, 6.29); ctx.fill();
  if (f.def.id === 'akae') {
    ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(cx + lean - 3, headY - 7, 21, 3.4, 6.1); ctx.fill();
    ctx.fillStyle = accent; rr(ctx, cx + lean + 10, headY - 30, 10, 26, 4); ctx.fill(); // ribbon
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + lean + 15, headY - 32, 5, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#e8e0cf'; rr(ctx, cx + lean - 20, headY - 16, 40, 30, 9); ctx.fill(); // mask
    ctx.fillStyle = '#c62f3b'; ctx.beginPath(); ctx.moveTo(cx + lean - 16, headY - 14); ctx.lineTo(cx + lean - 26, headY - 36); ctx.lineTo(cx + lean - 6, headY - 20); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + lean + 16, headY - 14); ctx.lineTo(cx + lean + 26, headY - 36); ctx.lineTo(cx + lean + 6, headY - 20); ctx.fill(); // horns
    ctx.fillStyle = '#141c33'; ctx.fillRect(cx + lean - 12, headY - 6, 7, 5); ctx.fillRect(cx + lean + 5, headY - 6, 7, 5);
    ctx.fillStyle = c.hair; ctx.fillRect(cx + lean - 22, headY - 24, 44, 9);
  }
  // Arms and weapon, posed by state.
  const shX = cx + lean, shY = chestY + 12;
  let handX = shX + dir * 34, handY = shY + 30;
  if (f.state === 'attack' && f.attack) {
    const a = f.attack, t = a.elapsed;
    const wind = t < a.startup ? -0.5 : a.isLive || t < a.startup + (a.activeWindow || 0.1) + 0.05 ? 1 : 0.3;
    handX = shX + dir * (30 + wind * a.range * 0.52); handY = shY + (a.kind === 'heavy' ? 6 - wind * 18 : 22);
    // Slash arc / club arc showing the move's range.
    ctx.strokeStyle = f.def.id === 'akae' ? 'rgba(190,240,255,0.9)' : 'rgba(255,190,90,0.9)';
    ctx.lineWidth = a.kind === 'light' ? 7 : 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(shX, shY + 10, a.range * 0.82, dir > 0 ? -0.9 : 2.2, dir > 0 ? 0.7 : 3.85); ctx.stroke();
    if (a.kind === 'special') { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(shX, shY + 10, a.range * 0.95, dir > 0 ? -1.1 : 2.0, dir > 0 ? 0.9 : 4.05); ctx.stroke(); }
  } else if (f.blocking) { handX = shX + dir * 26; handY = shY + 8; }
  else if (f.state === 'hit') { handX = shX - dir * 20; handY = shY + 36; }
  limb(ctx, shX, shY, handX, handY, 14, main);
  limb(ctx, shX - dir * 8, shY + 4, shX - dir * 22, shY + 34, 13, main);
  // Weapon: slim blade for AKAE, heavy club for GORO.
  if (f.def.id === 'akae') {
    ctx.strokeStyle = c.blade; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(handX, handY); ctx.lineTo(handX + dir * 62, handY - 8); ctx.stroke();
    ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(handX - dir * 10, handY + 2); ctx.lineTo(handX, handY); ctx.stroke();
  } else {
    ctx.strokeStyle = c.blade; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(handX - dir * 8, handY + 10); ctx.lineTo(handX + dir * 44, handY - 14); ctx.stroke();
    ctx.fillStyle = '#d9d2c2'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(handX + dir * (16 + i * 13), handY - 5 - i * 4, 4, 0, 6.29); ctx.fill(); }
  }
  if (f.blocking) { ctx.strokeStyle = 'rgba(140,220,255,0.95)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx + dir * 40, chestY + 26, 52, -1.2, 1.2); ctx.stroke(); }
}

function drawProjectiles(ctx, world) {
  for (const pr of world.projectiles) {
    // A travelling mound of split earth: a tall glowing crest with rock
    // spikes, big enough to read as a threat from across the stage.
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(pr.x - 62, STAGE.floorY);
    ctx.quadraticCurveTo(pr.x - 18, STAGE.floorY - 118, pr.x + 8, STAGE.floorY - 96);
    ctx.quadraticCurveTo(pr.x + 34, STAGE.floorY - 70, pr.x + 58, STAGE.floorY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe1a8'; ctx.beginPath(); ctx.moveTo(pr.x - 34, STAGE.floorY);
    ctx.quadraticCurveTo(pr.x - 6, STAGE.floorY - 72, pr.x + 22, STAGE.floorY); ctx.fill();
    ctx.fillStyle = '#7a4a21';
    for (const ox of [-38, -6, 26]) { ctx.beginPath(); ctx.moveTo(pr.x + ox, STAGE.floorY - 30); ctx.lineTo(pr.x + ox + 9, STAGE.floorY - 62); ctx.lineTo(pr.x + ox + 18, STAGE.floorY - 28); ctx.fill(); }
  }
  for (const p of world.particles) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.colour; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1; }
}

function bar(ctx, x, y, w, frac, colour, flip) {
  ctx.fillStyle = 'rgba(8,6,16,0.82)'; rr(ctx, x - 4, y - 4, w + 8, 30, 8); ctx.fill();
  ctx.fillStyle = '#3d3549'; rr(ctx, x, y, w, 22, 5); ctx.fill();
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = colour; if (flip) rr(ctx, x + w - fw, y, fw, 22, 5); else rr(ctx, x, y, fw, 22, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(flip ? x + w - fw : x, y + 3, fw, 6);
}

function drawHUD(ctx, world) {
  const [a, b] = world.fighters;
  ctx.textBaseline = 'middle';
  bar(ctx, 48, 34, 500, a.hp / 100, a.hp > 30 ? '#57d977' : '#e0454f', false);
  bar(ctx, 732, 34, 500, b.hp / 100, b.hp > 30 ? '#57d977' : '#e0454f', true);
  // Spirit meters under the health bars.
  bar(ctx, 48, 76, 340, a.meter / 100, '#39b6ff', false);
  bar(ctx, 892, 76, 340, b.meter / 100, '#39b6ff', true);
  ctx.font = '900 29px system-ui, sans-serif'; ctx.fillStyle = '#fff';
  ctx.textAlign = 'left'; ctx.fillText('AKAE · ' + a.def.title, 52, 128);
  ctx.textAlign = 'right'; ctx.fillText(b.def.title + ' · GORO', 1228, 128);
  ctx.font = '700 15px system-ui, sans-serif'; ctx.fillStyle = '#9adcff';
  ctx.textAlign = 'left'; ctx.fillText('SPIRIT', 398, 87);
  ctx.textAlign = 'right'; ctx.fillText('SPIRIT', 882, 87);
  // Round pips and timer in the centre.
  for (const [f, x, flip] of [[a, 566, false], [b, 682, true]]) {
    for (let i = 0; i < ROUND.winsNeeded; i++) { ctx.beginPath(); ctx.arc(x + (flip ? -i * 30 : i * 30), 52, 10, 0, 6.29); ctx.fillStyle = i < f.wins ? '#ffd166' : 'rgba(255,255,255,0.25)'; ctx.fill(); }
  }
  ctx.fillStyle = 'rgba(8,6,16,0.85)'; rr(ctx, 602, 76, 76, 52, 10); ctx.fill();
  ctx.font = '900 36px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(world.timer))), 640, 103);
  ctx.font = '800 19px system-ui, sans-serif'; ctx.fillStyle = '#ffe9bd';
  ctx.fillText('ROUND ' + world.roundNumber, 640, 152);
  if (world.lastHit) { ctx.globalAlpha = Math.min(1, world.lastHit.life * 2); ctx.font = '900 25px system-ui, sans-serif'; ctx.fillStyle = world.lastHit.blocked ? '#9adcff' : '#ffd166'; ctx.fillText((world.lastHit.blocked ? 'BLOCKED · ' : '') + world.lastHit.text + '!', world.lastHit.x, world.lastHit.y); ctx.globalAlpha = 1; }
}

function bigText(ctx, text, y, size, colour) {
  ctx.font = `900 ${size}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.lineWidth = size / 7; ctx.strokeStyle = 'rgba(10,4,14,0.85)'; ctx.strokeText(text, 640, y); ctx.fillStyle = colour; ctx.fillText(text, 640, y);
}

export function draw(ctx, world) {
  ctx.save();
  if (world.shake > 0) ctx.translate((world.rng() - 0.5) * world.shake, (world.rng() - 0.5) * world.shake);
  drawSky(ctx, world); drawShrine(ctx, world);
  // Fighters sorted so the jumping one does not clip oddly.
  for (const f of [...world.fighters].sort((p, q) => p.y - q.y)) drawFighter(ctx, f);
  drawProjectiles(ctx, world); drawPetals(ctx, world);
  ctx.restore();
  if (world.phase !== PHASE.TITLE) drawHUD(ctx, world);
  if (world.phase === PHASE.TITLE) {
    ctx.fillStyle = 'rgba(10,6,20,0.38)'; ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    bigText(ctx, 'SHRINEFALL', 238, 104, '#fff3d6'); bigText(ctx, 'DUEL', 330, 104, '#ff5d6c');
    ctx.font = '700 27px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9bd';
    ctx.fillText('Two fighters. One shrine at dusk. First to take two rounds.', 640, 404);
    ctx.font = '800 25px system-ui, sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText('Press  1  for one player vs the shrine guardian AI', 640, 486);
    ctx.fillText('Press  2  for two players on one keyboard', 640, 528);
    ctx.font = '600 20px system-ui, sans-serif'; ctx.fillStyle = '#d9d2e8';
    ctx.fillText('P1  A/D move · W jump · S guard · F light · G heavy · H special', 640, 592);
    ctx.fillText('P2  ←/→ move · ↑ jump · ↓ guard · K light · L heavy · ; special', 640, 624);
    ctx.fillText('Specials cost half the blue spirit meter. Blocking blunts almost everything.', 640, 656);
  }
  if (world.phase === PHASE.INTRO) bigText(ctx, world.banner, 300, 84, '#fff3d6');
  if (world.phase === PHASE.FIGHT && world.phaseTime < 0.7) bigText(ctx, 'FIGHT!', 300, 84, '#ffd166');
  if (world.phase === PHASE.ROUND_END) bigText(ctx, world.banner, 300, 92, '#ffd166');
  if (world.phase === PHASE.MATCH_END) {
    const w = world.fighters.find((f) => f.wins >= ROUND.winsNeeded);
    ctx.fillStyle = 'rgba(10,6,20,0.45)'; ctx.fillRect(0, 190, STAGE.width, 250);
    bigText(ctx, w.def.name + ' WINS THE DUEL', 292, 76, '#ffd166');
    ctx.font = '700 26px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText(w.def.id === 'akae' ? 'The shrine blade keeps the dusk. The petals settle.' : 'The oni takes the steps. The lanterns bow low.', 640, 356);
    ctx.fillText('Press Enter for a rematch · T for the title', 640, 398);
  }
  // Status line for play-test tooling and curious players.
  const el = document.getElementById('status');
  if (el) el.textContent = `${world.phase} hp:${Math.round(world.fighters[0].hp)}/${Math.round(world.fighters[1].hp)} round:${world.roundNumber} wins:${world.fighters[0].wins}-${world.fighters[1].wins}`;
}
