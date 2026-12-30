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
