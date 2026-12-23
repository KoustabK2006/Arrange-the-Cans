const MIN_CANS = 3;
const MAX_CANS = 12;
const PALETTE_SIZE = 12;

const MODES = {
  easy:   { key: "easy",   label: "Easy",   cans: 4, unlimited: true },
  medium: { key: "medium", label: "Medium", cans: 6, unlimited: false },
  hard:   { key: "hard",   label: "Hard",   cans: 8, unlimited: false }
};

const GRADES = [
  [0.20, "A++"],
  [0.35, "A+"],
  [0.50, "A"],
  [0.65, "B"],
  [0.80, "C"]
];
const GRADE_ORDER = ["A++", "A+", "A", "B", "C", "D", "F"];

function checkLimit(cans) {
  return 5 * cans - 10;
}

function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rand = Math.random) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function countCorrect(player, secret) {
  return player.filter((id, i) => id === secret[i]).length;
}

function createRound(cans, rand = Math.random) {
  const ids = Array.from({ length: cans }, (_, i) => i);
  const palette = Array.from({ length: PALETTE_SIZE }, (_, i) => i);
  const colours = shuffle(palette, rand).slice(0, cans);
  const secret = shuffle(ids, rand);
  let player;
  do {
    player = shuffle(ids, rand);
  } while (countCorrect(player, secret) !== 0);
  return { colours, secret, player };
}

function gradeFor(checksUsed, limit, won) {
  if (!won) return "F";
  const ratio = checksUsed / limit;
  for (const [max, grade] of GRADES) {
    if (ratio <= max) return grade;
  }
  return "D";
}

function splitRows(cans) {
  if (cans <= 6) return [cans];
  const top = Math.floor(cans / 2);
  return [top, cans - top];
}

function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function shareText(result) {
  const title = `Arrange the Cans · ${result.label} (${result.cans} cans)`;
  const limit = result.unlimited ? "" : `/${result.limit}`;
  const trail = result.scores.slice(-12).join("→");
  const more = result.scores.length > 12 ? "…" : "";
  return [
    title,
    `🥫 ${result.grade} · ${result.checks}${limit} checks · ⏱ ${formatTime(result.timeMs)}`,
    `${result.won ? "✅" : "❌"} ${more}${trail}`
  ].join("\n");
}

if (typeof module !== "undefined") {
  module.exports = {
    MIN_CANS, MAX_CANS, PALETTE_SIZE, MODES, GRADES, GRADE_ORDER,
    checkLimit, seededRandom, shuffle, countCorrect, createRound, gradeFor,
    splitRows, formatTime, shareText
  };
}
