const CAN_COLOURS = [
  { name: "Cherry",    hex: "#e63946", deep: "#8f1622", symbol: "★", pattern: "polka" },
  { name: "Tangerine", hex: "#ff8c1a", deep: "#a85000", symbol: "●", pattern: "rays" },
  { name: "Lemon",     hex: "#ffd21f", deep: "#9c7a00", symbol: "▲", pattern: "zigzag" },
  { name: "Lime",      hex: "#86d12a", deep: "#467a0a", symbol: "◆", pattern: "leaves" },
  { name: "Emerald",   hex: "#16b062", deep: "#0a6337", symbol: "■", pattern: "checker" },
  { name: "Teal",      hex: "#14bfae", deep: "#076e64", symbol: "✚", pattern: "waves" },
  { name: "Sky",       hex: "#33b9f5", deep: "#0b6697", symbol: "♥", pattern: "bubbles" },
  { name: "Cobalt",    hex: "#3464f0", deep: "#17308f", symbol: "♠", pattern: "stripes" },
  { name: "Violet",    hex: "#9466f8", deep: "#4f25b5", symbol: "♣", pattern: "chevron" },
  { name: "Magenta",   hex: "#de4cf2", deep: "#86139a", symbol: "✿", pattern: "splash" },
  { name: "Rose",      hex: "#ff5f9e", deep: "#b3215a", symbol: "☾", pattern: "petals" },
  { name: "Coffee",    hex: "#a4703f", deep: "#553517", symbol: "✦", pattern: "bands" }
];

const CAN_BODY = "M12,12 C12,17 6,19 6,25 L6,104 L58,104 L58,25 C58,19 52,17 52,12 Z";
const CAN_SHOULDER = "M12,12 C12,17 6,19 6,25 L58,25 C58,19 52,17 52,12 Z";
const CAN_BASE = "M6,104 L58,104 C58,109 55,113 50,114 L14,114 C9,113 6,109 6,104 Z";

const f1 = (n) => n.toFixed(1);

const PATTERNS = {
  polka(c) {
    let out = "";
    for (let row = 0, y = 27; y < 104; row++, y += 8.5) {
      for (let x = row % 2 ? 9 : 4.5; x < 62; x += 9) {
        out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.3" fill="${c.deep}" opacity="0.5"/>`;
      }
    }
    return out;
  },

  rays(c) {
    let out = "";
    const n = 18;
    for (let i = 0; i < n; i += 2) {
      const a1 = (i / n) * Math.PI * 2;
      const a2 = ((i + 1) / n) * Math.PI * 2;
      out += `<path d="M32,63 L${f1(32 + Math.cos(a1) * 80)},${f1(63 + Math.sin(a1) * 80)} L${f1(32 + Math.cos(a2) * 80)},${f1(63 + Math.sin(a2) * 80)} Z" fill="#fff" opacity="0.17"/>`;
    }
    return out;
  },

  zigzag(c) {
    let out = "";
    for (const y of [29, 37, 89, 97]) {
      let pts = "";
      for (let x = -2, k = 0; x <= 66; x += 5, k++) pts += `${x},${k % 2 ? y - 2.6 : y + 2.6} `;
      out += `<polyline points="${pts}" fill="none" stroke="${c.deep}" stroke-width="1.8" opacity="0.6"/>`;
    }
    return out;
  },

  leaves(c, rand) {
    let out = "";
    for (let i = 0; i < 22; i++) {
      const x = f1(4 + rand() * 56);
      const y = f1(26 + rand() * 78);
      const a = Math.round(rand() * 180);
      out += `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.4" transform="rotate(${a} ${x} ${y})" fill="${c.deep}" opacity="0.45"/>`;
    }
    return out;
  },

  checker(c) {
    let out = "";
    for (const top of [25, 92]) {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 16; col++) {
          if ((row + col) % 2) continue;
          out += `<rect x="${col * 4}" y="${top + row * 4}" width="4" height="4" fill="${c.deep}" opacity="0.6"/>`;
        }
      }
    }
    return out;
  },

  waves(c) {
    return `
      <path d="M0,44 C20,34 44,56 64,40 L64,52 C44,66 20,44 0,56 Z" fill="${c.deep}" opacity="0.45"/>
      <path d="M0,76 C20,66 44,88 64,72 L64,84 C44,98 20,76 0,88 Z" fill="#fff" opacity="0.3"/>`;
  },
  bubbles(c, rand) {
    let out = "";
    for (let i = 0; i < 16; i++) {
      const x = f1(6 + rand() * 52);
      const y = f1(26 + rand() * 76);
      const r = f1(1.4 + rand() * 3.6);
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity="0.08" stroke="#fff" stroke-opacity="0.55" stroke-width="0.7"/>`;
    }
    return out;
  },

  stripes(c) {
    let out = "";
    for (let x = -70; x < 70; x += 11) {
      out += `<path d="M${x},120 l60,-120 h5 l-60,120 Z" fill="${c.deep}" opacity="0.42"/>`;
    }
    return out;
  },

  chevron(c) {
    let out = "";
    for (let y = 32; y < 110; y += 11) {
      out += `<polyline points="-2,${y} 32,${y - 9} 66,${y}" fill="none" stroke="#fff" stroke-width="2.6" opacity="0.26"/>`;
    }
    return out;
  },

  splash(c) {
    return `
      <path d="M0,24 L64,24 L64,38 C54,46 50,34 40,42 C32,48 26,36 18,44 C10,50 6,40 0,44 Z" fill="#fff" opacity="0.85"/>
      <path d="M0,104 L64,104 L64,86 C56,80 50,92 40,84 C30,78 24,90 14,84 C8,80 4,86 0,88 Z" fill="${c.deep}" opacity="0.5"/>
      <circle cx="47" cy="48" r="1.8" fill="#fff" opacity="0.85"/>
      <circle cx="11" cy="50" r="1.2" fill="#fff" opacity="0.85"/>`;
  },

  petals(c, rand) {
    let out = "";
    for (let i = 0; i < 9; i++) {
      const x = 6 + rand() * 52;
      const y = 28 + rand() * 74;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        out += `<circle cx="${f1(x + Math.cos(a) * 2)}" cy="${f1(y + Math.sin(a) * 2)}" r="1.3" fill="#fff" opacity="0.38"/>`;
      }
    }
    return out;
  },

  bands(c) {
    return `
      <rect x="0" y="26" width="64" height="5" fill="${c.deep}" opacity="0.65"/>
      <rect x="0" y="33" width="64" height="1.6" fill="#f3e6d2" opacity="0.6"/>
      <rect x="0" y="91" width="64" height="1.6" fill="#f3e6d2" opacity="0.6"/>
      <rect x="0" y="95" width="64" height="9" fill="${c.deep}" opacity="0.65"/>`;
  }
};

function canDrops(rand) {
  let drops = "";
  for (let i = 0; i < 11; i++) {
    const x = f1(10 + rand() * 44);
    const y = f1(28 + rand() * 72);
    const r = 0.45 + rand() * 1.1;
    drops += `<ellipse class="drop" cx="${x}" cy="${y}" rx="${r.toFixed(2)}" ry="${(r * 1.35).toFixed(2)}"/>`;
  }
  return drops;
}
