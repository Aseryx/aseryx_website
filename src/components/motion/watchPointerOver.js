/**
 * Follows the pointer over an element that takes no events of its own, from the window. `onOver` gets the pointer's
 * place in the element, in CSS px, and the event; `onOut` runs when the pointer is elsewhere or leaves the page, or the
 * window loses focus. Returns the function that stops following.
 */
export const watchPointerOver = (element, onOver, onOut) => {
  const move = (event) => {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) onOut();
    else onOver(x, y, event);
  };
  window.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', onOut);
  window.addEventListener('blur', onOut);
  return () => {
    window.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', onOut);
    window.removeEventListener('blur', onOut);
  };
};
