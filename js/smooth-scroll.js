(() => {
  const root = document.scrollingElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const smoothingTime = 85;
  let frame = 0;
  let position = 0;
  let target = 0;
  let lastScroll = 0;
  let lastTime = 0;

  function stop() {
    window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function clampPosition(value) {
    return Math.max(0, Math.min(value, root.scrollHeight - root.clientHeight));
  }

  function animate(time) {
    if (Math.abs(window.scrollY - lastScroll) > 1) {
      stop();
      return;
    }

    target = clampPosition(target);
    const elapsed = Math.max(0, time - lastTime);
    position += (target - position) * (1 - Math.exp(-elapsed / smoothingTime));
    const finished = Math.abs(target - position) < 0.5;
    // The page's CSS animates anchor jumps. Each wheel animation frame scrolls immediately.
    window.scrollTo({ top: finished ? target : position, behavior: "instant" });
    lastScroll = window.scrollY;
    lastTime = time;
    frame = finished ? 0 : window.requestAnimationFrame(animate);
  }

  function usesNativeScroll(element) {
    if (!(element instanceof Element) || element === root || element === document.body) return false;
    if (element.matches("input, select, textarea, [contenteditable]")) return true;
    return element.scrollHeight > element.clientHeight &&
      /^(auto|scroll)$/.test(window.getComputedStyle(element).overflowY);
  }

  function onWheel(event) {
    const mode = event.deltaMode;
    const delta = event.deltaY;
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || Math.abs(event.deltaX) >= Math.abs(delta) ||
        document.querySelector("dialog[open]") || event.composedPath().some(usesNativeScroll)) {
      stop();
      return;
    }

    const current = window.scrollY;
    if (frame && Math.abs(current - lastScroll) > 1) stop();

    const scale = mode === WheelEvent.DOM_DELTA_LINE ? 24 :
      mode === WheelEvent.DOM_DELTA_PAGE ? root.clientHeight : 1;
    const reversing = (target - current) * delta < 0;
    const base = frame && !reversing ? target : current;
    target = clampPosition(base + delta * scale);
    if (!frame && target === current) return;

    event.preventDefault();
    if (!frame) {
      position = current;
      lastScroll = current;
      lastTime = performance.now();
      frame = window.requestAnimationFrame(animate);
    }
  }

  function updateMotion() {
    if (reducedMotion.matches) {
      window.removeEventListener("wheel", onWheel);
      stop();
    } else {
      window.addEventListener("wheel", onWheel, { passive: false });
    }
  }

  for (const event of ["pointerdown", "keydown", "hashchange", "pagehide"]) {
    window.addEventListener(event, stop, { passive: true });
  }
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();
})();
