// Shrinefall Duel — shared tuning constants.
// One screen, one shrine courtyard, two fighters. Everything the other
// modules need to agree on (stage size, gravity, round rules) lives here
// so the balance can be changed in exactly one place.

export const STAGE = {
  width: 1280,
  height: 720,
  floorY: 664,
  leftWall: 56,
  rightWall: 1224,
};

export const PHYSICS = {
  gravity: 2600,
  jumpVelocity: -1080,
  walkAccel: 4200,
  airDrift: 0.86,
  friction: 0.8,
};

export const ROUND = {
  timeSeconds: 60,
  winsNeeded: 2,
  introSeconds: 1.6,
  endSeconds: 2.6,
  startDistance: 340,
};

export const METER = {
  max: 100,
  specialCost: 50,
  gainOnHit: 9,
  gainOnTake: 6,
  gainOnBlock: 4,
};

// Deterministic helper: the screenshot scenes and the petal drift use a
// seeded generator so the same seed always paints the same frame.
export function seededRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
