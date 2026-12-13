const HOLD_MS = 400;
const MOVE_TOLERANCE = 8;

export default function longPressDrag(drake) {
  let pending = null;

  function clearPress() {
    if (pending) {
      clearTimeout(pending.timer);
      pending = null;
    }
  }

  function cancel() {
    clearPress();
    drake.cancel(true);
  }

  function start(event) {
    const card = event.target.closest('.Card');
    if (!card) return;

    // The desktop layout reserves card gestures for immediate dragging.
    if (getComputedStyle(card).touchAction === 'pinch-zoom') return;

    // Keep Dragula from claiming a swipe before the hold has completed.
    event.stopPropagation();
    if (event.touches.length !== 1 || drake.dragging) return;

    const { clientX: x, clientY: y } = event.touches[0];
    const timer = setTimeout(() => {
      pending = null;
      // Dragula's programmatic start skips its floating preview. Start its
      // normal mouse path, then let native touch moves and touchend take over.
      const point = { clientX: x, clientY: y, buttons: 1, cancelable: true };
      card.dispatchEvent(new MouseEvent('mousedown', { ...point, bubbles: true, clientY: y - 1 }));
      document.documentElement.dispatchEvent(new MouseEvent('mousemove', point));
    }, HOLD_MS);
    pending = { timer, x, y };
  }

  function move(event) {
    if (drake.dragging) {
      if (event.cancelable) event.preventDefault();
    } else if (pending) {
      const { clientX, clientY } = event.touches[0];
      if (Math.hypot(clientX - pending.x, clientY - pending.y) > MOVE_TOLERANCE) {
        clearPress();
      }
    }
  }

  function checkTouches(event) {
    if (event.touches.length > 1) cancel();
  }

  drake.containers.forEach(lane => {
    lane.addEventListener('touchstart', start, { passive: true });
    lane.addEventListener('touchmove', move, { passive: false });
  });
  window.addEventListener('touchstart', checkTouches, true);
  window.addEventListener('touchend', clearPress, true);
  window.addEventListener('touchcancel', cancel);
  window.addEventListener('blur', cancel);

  return () => {
    cancel();
    drake.containers.forEach(lane => {
      lane.removeEventListener('touchstart', start);
      lane.removeEventListener('touchmove', move);
    });
    window.removeEventListener('touchstart', checkTouches, true);
    window.removeEventListener('touchend', clearPress, true);
    window.removeEventListener('touchcancel', cancel);
    window.removeEventListener('blur', cancel);
  };
}
