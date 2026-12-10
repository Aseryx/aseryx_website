import { useEffect, useRef, useState } from 'react';

/**
 * The rendered width of an element, kept current as it resizes, so a chart can draw in real pixels and keep its
 * labels the same size at every screen width. Before the first measure it is the fallback.
 */
export const useWidth = (fallback) => {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
};
