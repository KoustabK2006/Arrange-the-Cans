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
