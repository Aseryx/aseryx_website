/**
 * The pointer's light on the home hero's grid. The grid itself is a CSS background (LandingPage.jsx): 1px lines at the
 * left and top of every CELL px, from the hero's corner. This draws over those lines, and tints the cell under the
 * pointer, lighter than the cube so the words stay easy to read. Lines light in short pieces, so the light fades along
 * them with distance.
 */
import { nearness, stepGlows } from './glow.js';

export const CELL = 60;
const PIECE = 10;
const RADIUS = 110;
const LINE_ALPHA = 0.4;
const TINT_ALPHA = 0.06;

/** A dark grid for a hero of this size, in CSS px: every line piece and cell as [x, y, width, height]. */
export const createGridGlow = (width, height) => {
  const pieces = [];
  const along = (length, add) => {
    for (let at = 0; at < length; at += PIECE) add(at, Math.min(PIECE, length - at));
  };
  for (let x = 0; x < width; x += CELL) along(height, (y, h) => pieces.push([x, y, 1, h]));
  for (let y = 0; y < height; y += CELL) along(width, (x, w) => pieces.push([x, y, w, 1]));
  const cells = [];
  for (let y = 0; y < height; y += CELL) for (let x = 0; x < width; x += CELL) cells.push([x, y, CELL, CELL]);
  return { width, height, pieces, cells, lines: new Float64Array(pieces.length), tints: new Float64Array(cells.length) };
};

/** Moves the grid's light on by dt seconds. `at` is the pointer in the hero, or null. Returns whether anything changed. */
export const stepGridGlow = ({ pieces, cells, lines, tints }, at, dt) => {
  const linesChanged = stepGlows(lines, dt, (n) => {
    if (!at) return 0;
    const [x, y, width, height] = pieces[n];
    return nearness(x + width / 2 - at.x, y + height / 2 - at.y, RADIUS);
  });
  const tintsChanged = stepGlows(tints, dt, (n) => {
    if (!at) return 0;
    const [x, y, width, height] = cells[n];
    return at.x >= x && at.x < x + width && at.y >= y && at.y < y + height ? 1 : 0;
  });
  return linesChanged || tintsChanged;
};

/** Draws the light behind whatever is on the canvas already. ctx is in CSS px over the hero. */
export const drawGridGlow = (ctx, { pieces, cells, lines, tints }, brand) => {
  ctx.save();
  // Behind the cube, and seen through its keyhole: the lines go down first, the tint under them
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = brand;
  const fill = (rects, glows, strength) => {
    for (let n = 0; n < glows.length; n++) {
      if (!glows[n]) continue;
      ctx.globalAlpha = glows[n] * strength;
      ctx.fillRect(...rects[n]);
    }
  };
  fill(pieces, lines, LINE_ALPHA);
  fill(cells, tints, TINT_ALPHA);
  ctx.restore();
};
