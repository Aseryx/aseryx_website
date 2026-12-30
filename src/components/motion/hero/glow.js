/** The pointer's light on the home hero, shared by the cube's dots (aseryx-cube.js) and its grid (hero-grid.js). */
import { clamp01, smooth } from './ease.js';

// Seconds a glow takes to fade once the pointer has moved on
const FADE = 0.5;

/** How strongly the pointer lights something dx, dy from it: 1 close by, 0 from `radius` out. */
export const nearness = (dx, dy, radius) => smooth(clamp01(1.5 * (1 - Math.hypot(dx, dy) / radius)));

/**
 * Moves each glow, 0 to 1, on by dt seconds: up to what `target(n)` gives it now, or down towards dark. Returns whether
 * any glow changed.
 */
export const stepGlows = (glows, dt, target) => {
  let changed = false;
  for (let n = 0; n < glows.length; n++) {
    const next = Math.max(target(n), glows[n] - dt / FADE);
    if (next === glows[n]) continue;
    glows[n] = next;
    changed = true;
  }
  return changed;
};
