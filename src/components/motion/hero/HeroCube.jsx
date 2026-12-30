import { useEffect, useRef } from 'react';
import { prefersReducedMotion, useReducedMotion } from '../../../hooks/useMediaQuery.jsx';
import { watchPointerOver } from '../watchPointerOver.js';
import { FALL_DURATION, VIEW, createGlow, drawFall, stepGlow } from './aseryx-cube.js';

const MAX_PIXEL_RATIO = 2;

/**
 * The Aseryx cube falling into place in the home hero, once, as the page opens. Its box keeps the mark's proportions
 * and holds its place in the layout; size it with className. The dots start across the whole hero, so the canvas fills
 * the nearest positioned ancestor, behind its content: that ancestor needs `relative isolate`, and nothing between it
 * and this box may be positioned.
 *
 * Colour is the site's --ink, read again when the theme changes. The keyhole is cut out, so the hero's ground shows
 * through it. Once the fall is over, dots near a mouse or pen over the cube turn --brand and fade back after it; frames
 * run only while a dot is changing. Under prefers-reduced-motion the finished cube is drawn at once and nothing moves.
 */
const HeroCube = ({ className = '' }) => {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const glow = createGlow();
    let pointer = null; // in mark units from the mark's centre
    let settled = false;
    let raf = 0;
    let last = 0;
    let ink = '';
    let brand = '';

    const readColours = () => {
      const style = getComputedStyle(box);
      ink = style.getPropertyValue('--ink').trim();
      brand = style.getPropertyValue('--brand').trim();
    };

    const draw = (t) => {
      const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      const hero = canvas.getBoundingClientRect();
      const slot = box.getBoundingClientRect();
      const width = Math.round(hero.width * ratio);
      const height = Math.round(hero.height * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, hero.width, hero.height);
      drawFall(ctx, t, {
        ink,
        brand,
        glow,
        width: hero.width,
        cx: slot.left - hero.left + slot.width / 2,
        cy: slot.top - hero.top + slot.height / 2,
        scale: slot.width / VIEW.w,
      });
    };

    const drawAtRest = () => {
      if (settled) draw(FALL_DURATION);
    };

    const light = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = 0;
      raf = 0;
      if (!stepGlow(glow, pointer, dt)) return;
      draw(FALL_DURATION);
      last = now;
      raf = requestAnimationFrame(light);
    };
    const wake = () => {
      if (settled && !raf) raf = requestAnimationFrame(light);
    };

    readColours();
    let unwatch = () => {};
    // The hook catches up a render later, so read the setting here too: the fall never starts under reduced motion
    if (reducedMotion || prefersReducedMotion()) {
      settled = true;
      drawAtRest();
    } else {
      const start = performance.now();
      const tick = (now) => {
        const t = Math.max(0, now - start) / 1000;
        draw(Math.min(t, FALL_DURATION));
        if (t < FALL_DURATION) {
          raf = requestAnimationFrame(tick);
          return;
        }
        settled = true;
        raf = 0;
        wake();
      };
      raf = requestAnimationFrame(tick);

      const out = () => {
        if (!pointer) return;
        pointer = null;
        wake();
      };
      unwatch = watchPointerOver(
        box,
        (x, y, event) => {
          // A finger has no hover
          if (event.pointerType === 'touch') return;
          pointer = { x: (x / box.clientWidth - 0.5) * VIEW.w, y: (y / box.clientHeight - 0.5) * VIEW.h };
          wake();
        },
        out,
      );
    }

    const resize = new ResizeObserver(drawAtRest);
    resize.observe(canvas);
    resize.observe(box);
    const theme = new MutationObserver(() => {
      readColours();
      drawAtRest();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      cancelAnimationFrame(raf);
      unwatch();
      resize.disconnect();
      theme.disconnect();
    };
  }, [reducedMotion]);

  return (
    <div ref={boxRef} role="img" aria-label="The Aseryx cube" className={className} style={{ aspectRatio: `${VIEW.w} / ${VIEW.h}` }}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
    </div>
  );
};

export default HeroCube;
