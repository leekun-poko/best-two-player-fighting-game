// Keyboard input for two players sharing one keyboard, plus a simple
// CPU brain that fills the second seat in single-player mode.
//
// Player 1: A/D move, W jump, S crouch/block, F light, G heavy, H special
// Player 2: Arrows move/jump/crouch, K light, L heavy, ; special (P also works)

export function createInput() {
  const down = new Set();
  const pressed = new Set();
  addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  });
  addEventListener('keyup', (e) => down.delete(e.code));

  function frame(p1) {
    const map = p1
      ? { left: 'KeyA', right: 'KeyD', up: 'KeyW', downKey: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' }
      : { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', downKey: 'ArrowDown', light: 'KeyK', heavy: 'KeyL', special: 'Semicolon' };
    const out = {
      move: (down.has(map.right) ? 1 : 0) - (down.has(map.left) ? 1 : 0),
      jump: pressed.has(map.up),
      crouch: down.has(map.downKey),
      block: down.has(map.downKey),
      light: pressed.has(map.light),
      heavy: pressed.has(map.heavy),
      special: pressed.has(map.special) || (!p1 && pressed.has('KeyP')),
    };
    return out;
  }
  return {
    forPlayer: (p1) => frame(p1),
    anyStart: () => pressed.has('Enter') || pressed.has('Space'),
    endFrame: () => pressed.clear(),
    clear: () => { down.clear(); pressed.clear(); },
  };
}

// A CPU opponent with a readable rhythm: it approaches until it is in
// range of the move it wants, guards sometimes when the rival swings,
// and spends its meter when it has a clear opening.
export function cpuInput(me, foe, rng) {
  const out = { move: 0, jump: false, crouch: false, block: false, light: false, heavy: false, special: false };
  const dx = foe.x - me.x;
  const dist = Math.abs(dx);
  const facing = Math.sign(dx) || 1;
  if (me.state === 'hit' || me.state === 'ko') return out;
  if (foe.attack && foe.attack.active && dist < foe.attack.range + 60 && rng() < 0.55) { out.block = true; out.crouch = rng() < 0.4; return out; }
  if (dist > me.def.moves.heavy.range) { out.move = facing; if (dist > 420 && rng() < 0.01) out.jump = true; return out; }
  const roll = rng();
  if (me.meter >= 50 && dist < 300 && roll < 0.3) out.special = true;
  else if (roll < 0.45) out.light = true;
  else if (roll < 0.7) out.heavy = true;
  else if (roll < 0.8) out.move = -facing;
  return out;
}
