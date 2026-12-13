// Scroll the page between stacked lanes, leaving each lane's own scroll position alone.
export default function scrollDuringDrag(drake) {
  let frame = null;
  let lastTime;
  let x;
  let y;
  let speed;

  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
  }

  function scroll(time) {
    const elapsed = Math.min(50, Math.max(0, time - lastTime));
    lastTime = time;
    const before = window.scrollY;
    window.scrollBy(0, speed * elapsed / 1000);
    if (window.scrollY === before && elapsed >= 3) {
      stop();
      return;
    }

    // Dragula only updates the drop placeholder on movement. Refresh it under
    // a stationary finger as new cards and lanes scroll into view.
    document.documentElement.dispatchEvent(new MouseEvent('mousemove', {
      clientX: x, clientY: y, buttons: 1, cancelable: true
    }));
    frame = requestAnimationFrame(scroll);
  }

  function track(event) {
    const point = event.touches ? event.touches[0] : event;
    x = point.clientX;
    y = point.clientY;
    const height = window.innerHeight;
    const edge = Math.min(64, height * 0.1);
    const distance = Math.min(y, height - y);
    if (distance >= edge) {
      stop();
      return;
    }

    const direction = y < edge ? -1 : 1;
    speed = direction * (220 + 480 * (1 - Math.max(0, distance) / edge));
    if (frame === null) {
      lastTime = performance.now();
      frame = requestAnimationFrame(scroll);
    }
  }

  drake.on('drag', () => {
    const [first, second] = drake.containers;
    if (first.getBoundingClientRect().top === second.getBoundingClientRect().top) return;
    window.addEventListener('touchmove', track, { passive: true });
    window.addEventListener('mousemove', track);
  });

  drake.on('dragend', () => {
    stop();
    window.removeEventListener('touchmove', track);
    window.removeEventListener('mousemove', track);
  });
}
