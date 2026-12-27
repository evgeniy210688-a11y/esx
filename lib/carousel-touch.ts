// Leave native touch scrolling and its momentum in control of scrollLeft.
export function guardCarouselTouch(track: HTMLElement, pause: () => void, now = () => performance.now()) {
  let touching = false;
  let settleAt = 0;
  const isActive = () => touching || now() < settleAt;
  const hold = () => { settleAt = now() + 250; pause(); };
  const start = () => { touching = true; hold(); };
  const reset = () => { touching = false; hold(); };
  const end = (event: TouchEvent) => {
    // Fingers can start on different tiles within the same track.
    touching = Array.from(event.touches).some(touch => track.contains(touch.target as Node));
    hold();
  };
  const scroll = () => { if (isActive()) hold(); };
  // Mobile browsers may suspend the page without delivering touchend.
  const doc = track.ownerDocument;
  const view = doc?.defaultView;
  doc?.addEventListener('visibilitychange', reset);
  view?.addEventListener('blur', reset);
  view?.addEventListener('pageshow', reset);
  track.addEventListener('touchstart', start, { passive: true });
  track.addEventListener('touchend', end, { passive: true });
  track.addEventListener('touchcancel', end, { passive: true });
  track.addEventListener('scroll', scroll, { passive: true });
  return { isActive, dispose() {
    doc?.removeEventListener('visibilitychange', reset);
    view?.removeEventListener('blur', reset);
    view?.removeEventListener('pageshow', reset);
    track.removeEventListener('touchstart', start);
    track.removeEventListener('touchend', end);
    track.removeEventListener('touchcancel', end);
    track.removeEventListener('scroll', scroll);
  } };
}
