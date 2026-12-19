import { byId } from "../lib/dom.js";

// The yellow disc and the photo frame move slightly while scrolling the top of the page.
export function setupParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const disc = byId("sun-disc");
  const frame = byId("frame-box");
  let waiting = false;

  function move() {
    waiting = false;
    const scrolled = window.scrollY;
    if (scrolled > 900) return;
    disc.style.transform = `translateY(${scrolled * 0.14}px)`;
    frame.style.transform = `translateY(${scrolled * -0.05}px)`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!waiting) {
        waiting = true;
        requestAnimationFrame(move);
      }
    },
    { passive: true },
  );
}
