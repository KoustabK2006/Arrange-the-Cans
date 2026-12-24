const $ = (id) => document.getElementById(id);

const ICONS = {
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m23 9-6 6M17 9l6 6"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  checks: '<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>',
  restore: '<path d="M1 4v6h6"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  play: '<path d="m7 4 13 8-13 8V4z"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

function fillIcons(root = document) {
  for (const el of root.querySelectorAll("i[data-icon]")) {
    el.outerHTML = icon(el.dataset.icon);
  }
}

function buildShelf(shelf, cans, options = {}) {
  shelf.innerHTML = "";
  shelf.classList.remove("revealed", "locked", "won");
  const rows = splitRows(cans);
  shelf.style.setProperty("--per-row", Math.max(...rows));
  let index = 0;
  for (const count of rows) {
    const row = document.createElement("div");
    row.className = "shelf-row";
    for (let k = 0; k < count; k++, index++) {
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.slot = index;
      const box = options.boxes
        ? `<div class="cover" style="--i:${index}">
             <span class="flap flap-l"></span><span class="flap flap-r"></span>
             <span class="stamp">?</span>
           </div>`
        : "";
      const tag = options.numbers === false ? "" : `<span class="slot-num">${index + 1}</span>`;
      slot.innerHTML = `<div class="well">${box}</div>${tag}`;
      row.appendChild(slot);
    }
    shelf.appendChild(row);
  }
}

const slotEl = (shelf, i) => shelf.querySelector(`.slot[data-slot="${i}"]`);
const wellAt = (shelf, i) => slotEl(shelf, i).querySelector(".well");
const canIn = (shelf, i) => wellAt(shelf, i).querySelector(".can");
const slotOf = (can) => Number(can.closest(".slot").dataset.slot);

function landBounce(can) {
  const body = can.querySelector(".can-body");
  body.classList.remove("land");
  void body.offsetWidth;
  body.classList.add("land");
}

function animateFrom(can, from, hop, onDone) {
  const to = can.getBoundingClientRect();
  const dx = from.left - to.left;
  const dy = from.top - to.top;
  const slot = can.closest(".slot");
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
    if (onDone) onDone();
    return;
  }
  slot.classList.add("moving");
  const anim = can.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: `translate(${dx / 2}px, ${dy / 2 + hop}px)`, offset: 0.5 },
      { transform: "none" }
    ],
    { duration: motionMs(340), easing: "cubic-bezier(0.3, 0.7, 0.3, 1)" }
  );
  anim.onfinish = () => {
    slot.classList.remove("moving");
    landBounce(can);
    if (onDone) onDone();
  };
}

function flipToArrangement(shelf, arrangement) {
  const byId = new Map();
  for (const can of shelf.querySelectorAll(".can")) {
    byId.set(Number(can.dataset.id), { can, rect: can.getBoundingClientRect() });
  }
  arrangement.forEach((id, i) => wellAt(shelf, i).appendChild(byId.get(id).can));
  let first = true;
  for (const { can, rect } of byId.values()) {
    animateFrom(can, rect, -18, () => {
      if (first) Sound.clink();
      first = false;
    });
  }
}

function motionMs(ms) {
  return document.documentElement.classList.contains("reduce-motion") ? 1 : ms;
}

let toastTimer = null;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function launchConfetti(colours) {
  if (document.documentElement.classList.contains("reduce-motion")) return;

  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  canvas.hidden = false;

  const palette = colours.concat("#ffd75e", "#ffffff");
  const bits = Array.from({ length: 200 }, (_, i) => ({
    x: i % 2 ? w * 0.15 : w * 0.85,
    y: h * 0.75,
    vx: (i % 2 ? 1 : -1) * (4 + Math.random() * 9),
    vy: -Math.random() * 15 - 8,
    size: 6 + Math.random() * 7,
    rot: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.35,
    colour: palette[Math.floor(Math.random() * palette.length)]
  }));

  const DURATION = 3200;
  const start = performance.now();
  function frame(now) {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = Math.min(1, Math.max(0, 1.4 - t / DURATION));
    for (const b of bits) {
      b.vy += 0.32;
      b.vx *= 0.985;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.spin;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.scale(1, Math.cos(b.rot * 2));
      ctx.fillStyle = b.colour;
      ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      ctx.restore();
    }
    if (t < DURATION) requestAnimationFrame(frame);
    else canvas.hidden = true;
  }
  requestAnimationFrame(frame);
}
