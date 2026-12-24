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
