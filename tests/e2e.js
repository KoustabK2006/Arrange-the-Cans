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
