const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../javascript/logic.js");

test("check limit follows 5N − 10 for every can count", () => {
  const expected = { 3: 5, 4: 10, 5: 15, 6: 20, 7: 25, 8: 30, 9: 35, 10: 40, 11: 45, 12: 50 };
  for (const [n, limit] of Object.entries(expected)) {
    assert.equal(L.checkLimit(Number(n)), limit);
  }
});

test("a new round never starts with a can in its correct slot", () => {
  for (let n = L.MIN_CANS; n <= L.MAX_CANS; n++) {
    for (let k = 0; k < 3000; k++) {
      const { secret, player, colours } = L.createRound(n);
      assert.equal(L.countCorrect(player, secret), 0);
      assert.equal(new Set(player).size, n, "player row has every can once");
      assert.equal(new Set(secret).size, n, "secret row has every can once");
      assert.equal(new Set(colours).size, n, "no duplicate colours");
    }
  }
});

test("shuffle produces every order of 3 items with roughly equal frequency", () => {
  const counts = {};
  const runs = 60000;
  for (let i = 0; i < runs; i++) {
    const key = L.shuffle([0, 1, 2]).join("");
    counts[key] = (counts[key] || 0) + 1;
  }
  assert.equal(Object.keys(counts).length, 6);
  for (const c of Object.values(counts)) {
    assert.ok(Math.abs(c - runs / 6) < runs * 0.02, `unbalanced shuffle: ${c}`);
  }
});

test("grades follow the approved percentages", () => {
  const limit = 20;
  const cases = [[1, "A++"], [4, "A++"], [5, "A+"], [7, "A+"], [8, "A"], [10, "A"],
    [11, "B"], [13, "B"], [14, "C"], [16, "C"], [17, "D"], [20, "D"]];
  for (const [used, grade] of cases) assert.equal(L.gradeFor(used, limit, true), grade);
  assert.equal(L.gradeFor(3, limit, false), "F");
  assert.equal(L.gradeFor(45, limit, true), "D", "unlimited games over the limit get D, never F");
});

test("rows split as floor(N/2) on top and ceil(N/2) below after 6 cans", () => {
  assert.deepEqual(L.splitRows(6), [6]);
  assert.deepEqual(L.splitRows(7), [3, 4]);
  assert.deepEqual(L.splitRows(8), [4, 4]);
  assert.deepEqual(L.splitRows(11), [5, 6]);
  assert.deepEqual(L.splitRows(12), [6, 6]);
});

test("time formatting", () => {
  assert.equal(L.formatTime(0), "0:00");
  assert.equal(L.formatTime(65_000), "1:05");
  assert.equal(L.formatTime(3_725_000), "1:02:05");
});

test("share text is spoiler-free: grades, counts and times only", () => {
  const text = L.shareText({
    label: "Hard", cans: 8, unlimited: false, limit: 30,
    grade: "A", checks: 9, timeMs: 161_000, won: true, scores: [0, 2, 3, 3, 5, 7]
  });
  assert.match(text, /Hard \(8 cans\)/);
  assert.match(text, /A · 9\/30 checks · ⏱ 2:41/);
  assert.match(text, /0→2→3→3→5→7/);
});
