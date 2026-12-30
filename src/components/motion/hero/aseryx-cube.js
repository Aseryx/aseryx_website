/**
 * The Aseryx cube falling into place: geometry and drawing for the home hero (HeroCube.jsx).
 *
 * Measured from the logo pack (Aseryx Cube Logo canvas, page 19): a 7 x 7 x 7 lattice on a 100-unit grid, turned
 * 22.92 deg and tilted 24.06 deg, every lattice point a 35-unit square with rounded corners. The keyhole sits on the
 * front face, and a band runs round it, the keyhole grown by 14.27 units.
 *
 * The mark's box is VIEW, in mark units, centred on 0, 0.
 */

const GRID = 100;
const DOT = 35;
const DOT_RADIUS = 5.95 / DOT;
const BAND = 14.27;
export const VIEW = { w: 821.29, h: 903.47 };

const ALPHA = (22.9181 * Math.PI) / 180;
const PHI = (24.0644 * Math.PI) / 180;

// Screen vectors of one grid step along the cube's three axes
const ACROSS_TOP = [GRID * Math.sin(ALPHA), -GRID * Math.cos(ALPHA) * Math.sin(PHI)];
const DOWN = [0, GRID * Math.cos(PHI)];
const ACROSS_FRONT = [GRID * Math.cos(ALPHA), GRID * Math.sin(ALPHA) * Math.sin(PHI)];

const project = (i, j, k) => [0, 1].map((n) => i * ACROSS_TOP[n] + j * DOWN[n] + k * ACROSS_FRONT[n]);

// Keyhole, in front-face units (100 = one grid step); its head's centre on the front face
const KEYHOLE = { r: 85, halfWidth: 51, bottom: 199.76, corner: 20.4 };
const KEYHOLE_HEAD = project(-3, -0.80405, 0.02002);

// The same "random" numbers on every visit, so the fall always looks the same
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

// Every dot: its place in the mark, where it starts (0 to 1 across and down the strip under the nav), and its delay in
// seconds. The bottom layer is first, so the cube fills from the ground up.
const DOTS = (() => {
  const random = seeded(29);
  const steps = [-3, -2, -1, 0, 1, 2, 3];
  return [...steps].reverse().flatMap((j) =>
    steps.flatMap((i) =>
      steps.map((k) => {
        const [x, y] = project(i, j, k);
        return { x, y, startX: random(), startY: random(), delay: (3 - j) * 0.2 + random() * 0.22 };
      }),
    ),
  );
})();

// Dots that overlap at rest read as one bar, so they light as one; x, y is the bar's middle
const BARS = DOTS.reduce((bars, dot) => {
  const touches = (other) => Math.abs(other.x - dot.x) < DOT && Math.abs(other.y - dot.y) < DOT;
  const joined = bars.filter((bar) => bar.some(touches));
  return [...bars.filter((bar) => !joined.includes(bar)), [dot, ...joined.flat()]];
}, []).map((dots) => {
  const middle = (axis) => dots.reduce((sum, dot) => sum + dot[axis], 0) / dots.length;
  return { dots, x: middle('x'), y: middle('y') };
});

// Where the dots start, in CSS px from the top of the hero: a strip just under the nav
const STRIP = { top: 78, height: 44 };

/** Seconds from the first dot showing to the finished mark. */
export const FALL_DURATION = 3.45;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, f) => a + (b - a) * f;

/** How far down a dot is, 0 to 1, for its fall's progress f: it speeds up, lands, and gives one small bounce. */
const dropAt = (f) => (f < 0.72 ? (f / 0.72) ** 2 : 1 - 0.05 * Math.sin(((f - 0.72) / 0.28) * Math.PI));

// The pointer's glow: its reach in mark units, and the seconds a dot takes to fade once the pointer has moved on
const GLOW_RADIUS = 0.18 * VIEW.w;
const GLOW_FADE = 0.5;

/** A dark glow for every bar, to hand to stepGlow and drawFall. */
export const createGlow = () => new Float64Array(BARS.length);

/**
 * Moves each bar's glow, 0 to 1, on by dt seconds: up to what the pointer gives it now, strongest under the pointer, or
 * down towards dark. `at` is the pointer in mark units from the mark's centre, or null. Returns whether any bar changed.
 */
export const stepGlow = (glow, at, dt) => {
  let changed = false;
  BARS.forEach((bar, n) => {
    const near = at ? smooth(clamp01(1.5 * (1 - Math.hypot(bar.x - at.x, bar.y - at.y) / GLOW_RADIUS))) : 0;
    const next = Math.max(near, glow[n] - dt / GLOW_FADE);
    if (next === glow[n]) return;
    glow[n] = next;
    changed = true;
  });
  return changed;
};

const addDot = (ctx, x, y, size) => ctx.roundRect(x - size / 2, y - size / 2, size, size, size * DOT_RADIUS);

/** Keyhole outline in face space, grown outward by `off`. */
const keyholePath = (ctx, off) => {
  const r = KEYHOLE.r + off;
  const w = KEYHOLE.halfWidth + off;
  const bottom = KEYHOLE.bottom + off;
  const corner = KEYHOLE.corner + off;
  const neck = Math.sqrt(r * r - w * w);
  const angle = Math.atan2(neck, w);
  ctx.beginPath();
  ctx.moveTo(w, neck);
  ctx.arc(0, 0, r, angle, Math.PI - angle, true);
  ctx.lineTo(-w, bottom - corner);
  ctx.arc(-w + corner, bottom - corner, corner, Math.PI, Math.PI / 2, true);
  ctx.lineTo(w - corner, bottom);
  ctx.arc(w - corner, bottom - corner, corner, Math.PI / 2, 0, true);
  ctx.closePath();
};

/** The band and the keyhole cut through it, so the page shows through. ctx is in mark units. */
const drawKeyhole = (ctx, alpha) => {
  ctx.save();
  ctx.transform(ACROSS_FRONT[0] / GRID, ACROSS_FRONT[1] / GRID, DOWN[0] / GRID, DOWN[1] / GRID, ...KEYHOLE_HEAD);
  ctx.globalAlpha = alpha;
  keyholePath(ctx, BAND);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  keyholePath(ctx, 0);
  ctx.fill();
  ctx.restore();
};

/**
 * One frame, t seconds in: the dots show in a strip across the top of the hero, slide over the mark's place, fall into
 * it, and the keyhole opens. From FALL_DURATION on, this is the mark at rest.
 *
 * ctx is in CSS px over the whole hero, `width` wide; the mark is centred on cx, cy at `scale` px a mark unit. A bar's
 * `glow` blends it from `ink` to `brand`, in its place in the mark.
 */
export const drawFall = (ctx, t, { ink, brand, glow, width, cx, cy, scale }) => {
  ctx.fillStyle = ink;
  for (const dot of DOTS) {
    const shown = clamp01((t - dot.startX * 0.25) / 0.3);
    if (!shown) continue;
    const across = smooth(clamp01((t - 0.45 - dot.delay * 0.5) / 0.75));
    const fall = clamp01((t - 1 - dot.delay) / 0.6);
    const x = lerp(dot.startX * width, cx + dot.x * scale, across);
    const y = lerp(STRIP.top + dot.startY * STRIP.height, cy + dot.y * scale, dropAt(fall));
    const size = DOT * scale * (0.5 + 0.5 * Math.max(across * 0.4, clamp01(fall * 1.6)));
    ctx.globalAlpha = shown * (0.35 + 0.65 * clamp01(fall * 2));
    ctx.beginPath();
    addDot(ctx, x, y, size);
    ctx.fill();
  }
  ctx.fillStyle = brand;
  BARS.forEach(({ dots }, n) => {
    if (!glow[n]) return;
    ctx.globalAlpha = glow[n];
    ctx.beginPath();
    for (const dot of dots) addDot(ctx, cx + dot.x * scale, cy + dot.y * scale, DOT * scale);
    ctx.fill();
  });
  ctx.fillStyle = ink;
  ctx.globalAlpha = 1;
  const keyhole = clamp01((t - 3.1) / 0.35);
  if (!keyhole) return;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  drawKeyhole(ctx, keyhole);
};
