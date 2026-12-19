import { getCountdown, isAvailable, nextAvailableFrom } from "../lib/availability.js";
import { byId } from "../lib/dom.js";
import { getChristmasBadgeText, isChristmasSeason } from "../lib/season.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function pad(number) {
  return String(number).padStart(2, "0");
}

// ---- falling snow ----
function createSnow(canvas) {
  const context = canvas.getContext("2d");
  let flakes = [];
  let running = false;

  function createFlakes() {
    const amount = Math.min(70, Math.round(window.innerWidth / 14));
    flakes = Array.from({ length: amount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: 1.5 + Math.random() * 3,
      speed: 0.15 + Math.random() * 0.4,
      sway: Math.random() * Math.PI * 2,
    }));
  }

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    createFlakes();
  }

  function draw() {
    if (!running) return;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    context.fillStyle = "rgba(255,255,255,0.95)";
    context.strokeStyle = "rgba(110,140,180,0.45)";
    context.lineWidth = 1;
    for (const flake of flakes) {
      flake.y += flake.speed;
      flake.sway += 0.012;
      flake.x += Math.sin(flake.sway) * 0.3;
      if (flake.y > window.innerHeight + 5) {
        flake.y = -5;
        flake.x = Math.random() * window.innerWidth;
      }
      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
    requestAnimationFrame(draw);
  }

  return {
    start() {
      if (running || prefersReducedMotion || document.hidden) return;
      running = true;
      resize();
      draw();
    },
    stop() {
      running = false;
      context.clearRect(0, 0, canvas.width, canvas.height);
    },
    resize() {
      if (running) resize();
    },
    pause() {
      running = false;
    },
  };
}

// ---- theme and offer section ----

// Turns the Christmas theme on or off and keeps the snow in sync.
export function setupChristmasTheme(now) {
  const snow = createSnow(byId("snow"));
  const active = isChristmasSeason(now);

  document.body.classList.toggle("theme-christmas", active);
  if (active) {
    byId("christmas-days").textContent = getChristmasBadgeText(now);
    snow.start();
  }

  window.addEventListener("resize", () => snow.resize());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) snow.pause();
    else if (active) snow.start();
  });
}

// Countdown to the moment the Christmas product can be ordered.
// Calls onAvailabilityChange when that moment arrives.
export function startOfferCountdown(product, onAvailabilityChange) {
  const countdown = byId("countdown");
  const note = byId("offer-note");
  let wasAvailable = null;

  function tick() {
    const now = new Date();
    const available = isAvailable(product, now);

    if (available) {
      countdown.hidden = true;
      note.textContent = "¡Ya puedes pedirlo!";
    } else {
      const parts = getCountdown(now, nextAvailableFrom(product, now));
      countdown.hidden = false;
      byId("countdown-days").textContent = pad(parts.days);
      byId("countdown-hours").textContent = pad(parts.hours);
      byId("countdown-minutes").textContent = pad(parts.minutes);
      byId("countdown-seconds").textContent = pad(parts.seconds);
      note.textContent = "Se habilita cuando termine la cuenta regresiva.";
    }

    if (wasAvailable !== null && wasAvailable !== available) onAvailabilityChange();
    wasAvailable = available;
  }

  tick();
  setInterval(tick, 1000);
}
