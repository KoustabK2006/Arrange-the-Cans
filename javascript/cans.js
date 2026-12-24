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
