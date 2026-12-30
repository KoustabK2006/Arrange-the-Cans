const puppeteer = require("puppeteer-core");
const path = require("path");

const URL = process.env.GAME_URL || "http://127.0.0.1:8765/";
const SHOTS = path.join(__dirname, "screenshots");
const EDGE = process.env.BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
require("fs").mkdirSync(SHOTS, { recursive: true });

const results = [];
const errors = [];
function ok(name, cond, extra = "") {
  results.push({ name, pass: !!cond, extra });
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function watch(page, label) {
  page.on("pageerror", (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[${label}] console: ${m.text()}`);
  });
}

const st = (page) => page.evaluate(() => ({
  player: game.player.slice(), secret: game.secret.slice(), moves: game.moves,
  checks: game.checksUsed, isOver: game.isOver, history: game.history.length, cans: game.cans
}));
const domOrder = (page) => page.evaluate(() =>
  [...document.querySelectorAll("#player-shelf .slot")].map((s) => Number(s.querySelector(".can").dataset.id)));
const canCenter = async (page, i) => {
  const h = await page.$(`#player-shelf .slot[data-slot="${i}"] .can`);
  await h.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await wait(150);
  const b = await h.boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function mouseDrag(page, from, to) {
  const a = await canCenter(page, from);
  const b = await page.evaluate((i) => {
    const r = document.querySelector(`#player-shelf .slot[data-slot="${i}"]`).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  for (let k = 1; k <= 20; k++) {
    await page.mouse.move(a.x + ((b.x - a.x) * k) / 20, a.y + ((b.y - a.y) * k) / 20);
    await wait(16);
  }
  await wait(250);
  await page.mouse.up();
  await wait(550);
}

async function tapSwap(page, i, j, tap) {
  for (const k of [i, j]) {
    const c = await canCenter(page, k);
    if (tap) await page.touchscreen.tap(c.x, c.y);
    else await page.mouse.click(c.x, c.y);
    await wait(120);
  }
  await wait(450);
}

async function solve(page, tap) {
  for (;;) {
    const s = await st(page);
    const i = s.player.findIndex((id, k) => id !== s.secret[k]);
    if (i < 0) break;
    const j = s.player.indexOf(s.secret[i]);
    await tapSwap(page, i, j, tap);
  }
  await page.click("#check-btn");
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: "new", args: ["--autoplay-policy=no-user-gesture-required"] });

  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await watch(page, "desktop");
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(URL, { waitUntil: "networkidle0" });

  ok("chiller is the default theme", await page.evaluate(() => document.documentElement.dataset.theme === "chiller"));
  await page.click("#help-btn");
  await wait(400);
  ok("How to play opens", await page.$eval("#help-dialog", (d) => d.open));
  await page.screenshot({ path: path.join(SHOTS, "01-help.png") });
  await page.click("#help-dialog .dialog-actions .primary-btn");
  await wait(300);
  ok("help closes", !(await page.$eval("#help-dialog", (d) => d.open)));
  ok("nothing is stored in the browser", await page.evaluate(() => localStorage.length === 0));

  ok("menu shelf has 5 cans", (await page.$$("#menu-shelf .can")).length === 5);
  ok("no daily puzzle on the menu", !(await page.$("#daily-card")));
  await page.screenshot({ path: path.join(SHOTS, "02-menu.png") });

  await page.click('.mode-btn[data-mode="custom"]');
  await wait(450);
  await page.$eval("#cans-range", (r) => { r.value = 9; r.dispatchEvent(new Event("input")); });
  ok("custom shows 35 checks for 9 cans", (await page.$eval("#custom-checks", (e) => e.textContent)).includes("35"));
  await page.screenshot({ path: path.join(SHOTS, "03-custom.png") });

  await page.click('.mode-btn[data-mode="hard"]');
  await wait(450);
  await page.click("#start-btn");
  await wait(500);
  let s = await st(page);
  ok("hard = 8 cans", s.cans === 8);
  ok("rows split 4 + 4", JSON.stringify(await page.$$eval("#player-shelf .shelf-row", (rs) => rs.map((r) => r.children.length))) === "[4,4]");
  ok("no can starts correct", s.player.every((id, i) => id !== s.secret[i]));
  ok("secret is not in the page", (await page.$$("#hidden-shelf .can")).length === 0);
  ok("first can has keyboard focus", await page.evaluate(() => document.activeElement.matches('#player-shelf .slot[data-slot="0"] .can')));

  let before = s.player.slice();
  await page.mouse.move(0, 0);
  const a = await canCenter(page, 1);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 40, a.y + 60, { steps: 6 });
  await wait(120);
  ok("drag lifts the can and marks its spot", await page.evaluate(() =>
    !!document.querySelector("#player-shelf .can.dragging") && !!document.querySelector("#player-shelf .slot.vacant")));
  await page.screenshot({ path: path.join(SHOTS, "04-dragging.png") });
  await page.mouse.move(a.x, a.y, { steps: 6 });
  await wait(250);
  await page.mouse.up();
  await wait(400);
  ok("letting go on its own spot changes nothing", (await st(page)).moves === 0);
  await wait(500);
  await mouseDrag(page, 1, 6);
  s = await st(page);
  ok("mouse drag swaps across rows", s.player[1] === before[6] && s.player[6] === before[1], JSON.stringify(s.player));
  ok("page order matches game state", JSON.stringify(await domOrder(page)) === JSON.stringify(s.player));
  ok("drag counted one move", s.moves === 1);

  before = s.player.slice();
  const c0 = await canCenter(page, 0);
  await page.mouse.move(c0.x, c0.y);
  await page.mouse.down();
  await page.mouse.move(c0.x - 400, c0.y - 300, { steps: 10 });
  await wait(200);
  await page.mouse.up();
  await wait(600);
  s = await st(page);
  ok("drop outside springs back", JSON.stringify(s.player) === JSON.stringify(before) && s.moves === 1);
  ok("no stray drag styles left", await page.evaluate(() => !document.querySelector(".can.dragging, .slot.vacant, .slot.lifting, .slot.drop-target")));

  before = s.player.slice();
  await tapSwap(page, 2, 3, false);
  s = await st(page);
  ok("click + click swaps", s.player[2] === before[3] && s.player[3] === before[2] && s.moves === 2);

  await page.click("#undo-btn");
  await wait(500);
  s = await st(page);
  ok("undo restores the previous order", JSON.stringify(s.player) === JSON.stringify(before));
  ok("page matches after undo", JSON.stringify(await domOrder(page)) === JSON.stringify(s.player));

  await page.click("#check-btn");
  await wait(300);
  s = await st(page);
  const correct = s.player.filter((id, i) => id === s.secret[i]).length;
  ok("check counts correctly", (await page.$eval("#score-led", (e) => e.textContent)) === `${correct}/8`);
  ok("check is disabled until something moves", await page.$eval("#check-btn", (b) => b.disabled));
  ok("checks left = 29", (await page.$eval("#checks-info", (e) => e.textContent)) === "29 left");

  await page.focus('#player-shelf .slot[data-slot="0"] .can');
  before = (await st(page)).player;
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await wait(500);
  s = await st(page);
  ok("keyboard swap (slot 2 ↔ 6)", s.player[1] === before[5] && s.player[5] === before[1], JSON.stringify([before, s.player]));
  await page.keyboard.press("c");
  await wait(300);
  ok("C key checks", (await st(page)).checks === 2);
  await page.keyboard.press("u");
  await wait(500);
  ok("U key undoes", JSON.stringify((await st(page)).player) === JSON.stringify(before));

  await page.click("#log summary");
  await wait(200);
  ok("log lists 2 checks", (await page.$$("#log-list .log-item")).length === 2);
  await page.screenshot({ path: path.join(SHOTS, "05-game-log.png"), fullPage: true });
  const firstArrangement = await page.evaluate(() => game.history[0].arrangement.slice());
  await page.click('.log-restore[data-index="1"]');
  await wait(500);
  await page.click('.log-restore[data-index="0"]');
  await wait(600);
  ok("log restore puts the shelf back", JSON.stringify((await st(page)).player) === JSON.stringify(firstArrangement));
  ok("page matches after restore", JSON.stringify(await domOrder(page)) === JSON.stringify(firstArrangement));

  await page.click("#back-btn");
  await wait(300);
  ok("menu asks to confirm", await page.$eval("#confirm-dialog", (d) => d.open));
  await page.screenshot({ path: path.join(SHOTS, "06-confirm.png") });
  await page.click("#confirm-cancel");
  await wait(300);
  ok("keep playing stays in the game", !(await page.$eval("#game-screen", (e) => e.hidden)));
  await page.click("#back-btn");
  await wait(300);
  await page.click("#confirm-ok");
  await wait(400);
  ok("leave returns to the menu", !(await page.$eval("#start-panel", (e) => e.hidden)));
  await page.click('.mode-btn[data-mode="hard"]');
  await page.click("#start-btn");
  await wait(500);

  await solve(page, false);
  await wait(2200);
  s = await st(page);
  ok("solving wins the game", s.isOver && !(await page.$eval("#result-panel", (e) => e.hidden)));
  ok("hidden shelf revealed", (await page.$$("#hidden-shelf .can")).length === 8);
  const grade = await page.$eval("#result-grade", (e) => e.textContent);
  ok("grade shown", /^(A\+\+|A\+|A|B|C|D)$/.test(grade), grade);
  await page.screenshot({ path: path.join(SHOTS, "08-win.png"), fullPage: true });

  ok("result shows Play again", !(await page.$eval("#play-again-btn", (b) => b.hidden)));
  await page.click("#share-btn");
  await wait(300);
  ok("share confirms with a toast", await page.$eval("#toast", (e) => e.classList.contains("show")));
  await page.click("#play-again-btn");
  await wait(500);
  s = await st(page);
  ok("play again starts a new Hard game", !s.isOver && s.cans === 8 && s.checks === 0);
  await page.evaluate(() => leaveGame());
  await wait(300);

  await page.click("#settings-btn");
  await wait(300);
  await page.click('#settings-dialog [data-value="walnut"]');
  await wait(300);
  ok("theme switches to Walnut", await page.evaluate(() => document.documentElement.dataset.theme === "walnut"));
  await page.screenshot({ path: path.join(SHOTS, "11-settings.png") });
  await page.keyboard.press("Escape");
  await page.click('.mode-btn[data-mode="medium"]');
  await page.click("#start-btn");
  await wait(600);
  await tapSwap(page, 0, 1, false);
  await page.click("#check-btn");
  await wait(400);
  await page.screenshot({ path: path.join(SHOTS, "12-walnut.png") });

  await page.evaluate(() => leaveGame());
  await page.click('.mode-btn[data-mode="custom"]');
  await wait(400);
  await page.$eval("#cans-range", (r) => { r.value = 3; r.dispatchEvent(new Event("input")); });
  await page.click("#start-btn");
  await wait(400);
  for (let k = 0; k < 5; k++) {
    const t = await st(page);
    if (t.isOver) break;
    let done = false;
    for (let i = 0; i < 3 && !done; i++) for (let j = i + 1; j < 3 && !done; j++) {
      const p = t.player.slice();
      [p[i], p[j]] = [p[j], p[i]];
      const seen = await page.evaluate((key) => game.history.some((h) => h.arrangement.join(",") === key) || game.lastChecked === key, p.join(","));
      if (p.some((id, x) => id !== t.secret[x]) && !seen) {
        await tapSwap(page, i, j, false);
        done = true;
      }
    }
    if (!done) await tapSwap(page, 0, 1, false);
    await page.click("#check-btn");
    await wait(300);
  }
  await wait(1500);
  s = await st(page);
  const lostGrade = await page.$eval("#result-grade", (e) => e.textContent);
  ok("running out of checks loses with F", s.isOver && (lostGrade === "F" || s.player.every((id, i) => id === s.secret[i])), lostGrade);
  await page.screenshot({ path: path.join(SHOTS, "13-lose.png"), fullPage: true });

  ok("service worker registered", await page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())));

  const ctx3 = await browser.createBrowserContext();
  const phone = await ctx3.newPage();
  await watch(phone, "phone");
  await phone.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await phone.goto(URL, { waitUntil: "networkidle0" });
  await wait(600);
  await phone.screenshot({ path: path.join(SHOTS, "21-phone-menu.png"), fullPage: true });
  await phone.tap('.mode-btn[data-mode="custom"]');
  await wait(400);
  await phone.$eval("#cans-range", (r) => { r.value = 12; r.dispatchEvent(new Event("input")); });
  await phone.tap("#start-btn");
  await wait(600);
  s = await st(phone);
  ok("phone: 12 cans as 6 + 6", JSON.stringify(await phone.$$eval("#player-shelf .shelf-row", (rs) => rs.map((r) => r.children.length))) === "[6,6]");
  ok("phone: shelf fits the screen", await phone.evaluate(() => document.documentElement.scrollWidth <= 375));

  before = s.player.slice();
  await tapSwap(phone, 0, 4, true);
  s = await st(phone);
  ok("phone: tap + tap swaps", s.player[0] === before[4] && s.player[4] === before[0]);

  before = s.player.slice();
  const t0 = await canCenter(phone, 2);
  const t1 = await phone.evaluate(() => {
    const r = document.querySelector('#player-shelf .slot[data-slot="9"]').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  await phone.touchscreen.touchStart(t0.x, t0.y);
  for (let k = 1; k <= 15; k++) {
    await phone.touchscreen.touchMove(t0.x + ((t1.x - t0.x) * k) / 15, t0.y + ((t1.y - t0.y) * k) / 15);
    await wait(16);
  }
  await wait(250);
  await phone.screenshot({ path: path.join(SHOTS, "22-phone-touch-drag.png") });
  await phone.touchscreen.touchEnd();
  await wait(600);
  s = await st(phone);
  ok("phone: touch drag swaps across rows (3 ↔ 10)", s.player[2] === before[9] && s.player[9] === before[2], JSON.stringify(s.player));
  ok("phone: page didn't scroll sideways", await phone.evaluate(() => window.scrollX === 0));
  await phone.tap("#check-btn");
  await wait(400);
  await phone.screenshot({ path: path.join(SHOTS, "23-phone-game.png"), fullPage: true });
  await solve(phone, true);
  await wait(2600);
  await phone.screenshot({ path: path.join(SHOTS, "24-phone-win.png"), fullPage: true });
  ok("phone: win by touch", (await st(phone)).isOver);

  ok("still nothing stored", await page.evaluate(() => localStorage.length === 0));
  console.log("\nErrors:", errors.length ? "\n" + errors.join("\n") : "none");
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  await browser.close();
})().catch((e) => {
  console.error("CRASH", e);
  console.log("\nErrors:", errors.join("\n"));
  process.exit(1);
});
