// The two fighters of Shrinefall Duel. They are deliberately uneven:
// AKAE is quick with a mid-range blade, GORO is slow with a long club
// and a heavier step. Their specials are different kinds of threat —
// a dashing iaido flash against a shockwave that walks the ground.

export const FIGHTER_DEFS = [
  {
    id: 'akae',
    name: 'AKAE',
    title: 'Shrine Blade',
    speed: 395,
    weight: 1,
    width: 100,
    height: 296,
    colours: { main: '#e8e3d8', accent: '#c62f3b', dark: '#5d1f26', skin: '#f2c9a4', hair: '#2b2320', blade: '#dfe9ee' },
    moves: {
      light: { name: 'Quick Cut', damage: 6, range: 108, startup: 0.09, active: 0.1, recover: 0.16, push: 130, meter: 1 },
      heavy: { name: 'Crimson Arc', damage: 11, range: 134, startup: 0.19, active: 0.12, recover: 0.3, push: 240, meter: 1 },
      special: { name: 'Iaido Flash', damage: 16, range: 232, startup: 0.16, active: 0.16, recover: 0.42, push: 330, meter: 0, dash: 880 },
    },
  },
  {
    id: 'goro',
    name: 'GORO',
    title: 'Oni of the Steps',
    speed: 305,
    weight: 1.35,
    width: 154,
    height: 340,
    colours: { main: '#26355e', accent: '#1fa8a0', dark: '#141c33', skin: '#d99a68', hair: '#101010', blade: '#8a5a33' },
    moves: {
      light: { name: 'Club Jab', damage: 7, range: 118, startup: 0.12, active: 0.11, recover: 0.2, push: 170, meter: 1 },
      heavy: { name: 'Stone Breaker', damage: 14, range: 144, startup: 0.26, active: 0.13, recover: 0.4, push: 330, meter: 1 },
      special: { name: 'Earthsplit Wave', damage: 15, range: 92, startup: 0.22, active: 0.12, recover: 0.46, push: 220, meter: 0, wave: true },
    },
  },
];

export function createFighter(defIndex, x, facing) {
  const def = FIGHTER_DEFS[defIndex];
  return {
    def, defIndex, x, y: 0, vx: 0, vy: 0, facing,
    hp: 100, meter: 0, wins: 0,
    state: 'idle', stateTime: 0, attack: null, attackHasHit: false,
    crouching: false, blocking: false, onGround: true, flash: 0, walkPhase: 0,
  };
}
