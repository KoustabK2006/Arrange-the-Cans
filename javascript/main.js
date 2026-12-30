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
