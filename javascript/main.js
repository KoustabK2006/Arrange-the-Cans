const logo = document.querySelector(".logo");
const BLOOM_MS = 10000;
const UNBLOOM_MS = 4000;

function cycleBloom(shouldBloom) {
  if (!logo) return;
  logo.classList.toggle("bloomed", shouldBloom);
  setTimeout(() => cycleBloom(!shouldBloom), shouldBloom ? BLOOM_MS : UNBLOOM_MS);
}
setTimeout(() => cycleBloom(true), UNBLOOM_MS);

fillIcons();
applySettings();
initPanels();
initMenu();

Drag.attach(G.playerShelf);
G.playerShelf.addEventListener("click", onCanClick);
G.playerShelf.addEventListener("keydown", onShelfKey);
document.addEventListener("keydown", onGlobalKey);

G.checkBtn.addEventListener("click", checkShelf);
G.undoBtn.addEventListener("click", undoMove);
G.logList.addEventListener("click", (event) => {
  const btn = event.target.closest(".log-restore");
  if (btn) restoreCheck(Number(btn.dataset.index));
});

$("sound-btn").addEventListener("click", () => Settings.set("sound", !Settings.get("sound")));

$("back-btn").addEventListener("click", async () => {
  if (game.isOver) {
    showScreen("menu");
    return;
  }
  pauseClock();
  const leave = await askConfirm({
    title: "Leave this game?",
    text: "Your progress in this game will be lost.",
    ok: "Leave",
    cancel: "Keep playing"
  });
  if (leave) leaveGame();
  else startClock();
});

$("menu-btn").addEventListener("click", () => showScreen("menu"));
$("play-again-btn").addEventListener("click", startFreePlay);
$("share-btn").addEventListener("click", () => {
  if (game.lastResult) shareResult(game.lastResult);
});

$("help-btn").addEventListener("click", openHelp);
$("settings-btn").addEventListener("click", openSettings);

if (location.protocol.startsWith("http")) {
  const manifest = document.createElement("link");
  manifest.rel = "manifest";
  manifest.href = "manifest.webmanifest";
  document.head.appendChild(manifest);
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
}
