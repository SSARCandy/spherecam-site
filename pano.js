// Drag the panorama round 360° (it wraps), or use the arrow keys. A slow drift until touched,
// none with reduced motion.
for (const view of document.querySelectorAll(".pano-view")) {
  let offset = 0;
  let width = 0;
  let drift = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = 0;

  const image = new Image();
  image.src = view.dataset.src;
  image.decode().then(() => {
    view.style.backgroundImage = `url("${view.dataset.src}")`;
    measure();
    requestAnimationFrame(tick);
  });

  // Width of one turn as drawn: the image is scaled to 150% of the view's height.
  function measure() {
    width = (image.naturalWidth / image.naturalHeight) * view.clientHeight * 1.5;
  }
  function place() {
    if (width) offset = ((offset % width) + width) % width;
    view.style.backgroundPositionX = `${-offset}px`;
  }
  function tick(now) {
    if (drift && last) offset += (now - last) * 0.012;  // ~12 px a second
    last = now;
    place();
    if (drift) requestAnimationFrame(tick);
  }

  let startX = 0;
  let startOffset = 0;
  view.addEventListener("pointerdown", (event) => {
    drift = false;
    startX = event.clientX;
    startOffset = offset;
    view.setPointerCapture(event.pointerId);
    view.classList.add("dragging");
  });
  view.addEventListener("pointermove", (event) => {
    if (!view.hasPointerCapture(event.pointerId)) return;
    offset = startOffset - (event.clientX - startX);
    place();
  });
  const release = () => view.classList.remove("dragging");
  view.addEventListener("pointerup", release);
  view.addEventListener("pointercancel", release);
  view.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    drift = false;
    offset += (event.key === "ArrowRight" ? 1 : -1) * view.clientWidth * 0.15;
    place();
  });
  addEventListener("resize", () => {
    measure();
    place();
  });
}
