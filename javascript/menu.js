const M = {
  startPanel: $("start-panel"),
  gameScreen: $("game-screen"),
  menuShelf: $("menu-shelf"),
  modeOptions: $("mode-options"),
  customPanel: $("custom-panel"),
  cansRange: $("cans-range"),
  cansValue: $("cans-value"),
  unlimitedToggle: $("unlimited-toggle"),
  customChecks: $("custom-checks")
};

let selectedMode = "medium";

function showScreen(name) {
  const isGame = name === "game";
  M.gameScreen.hidden = !isGame;
  M.startPanel.hidden = isGame;
  window.scrollTo({ top: 0 });
}

function buildMenuShelf() {
  buildShelf(M.menuShelf, 5, { numbers: false });
  shuffle(CAN_COLOURS.map((_, i) => i)).slice(0, 5).forEach((c, i) => {
    const can = makeCan(c, false);
    can.style.setProperty("--i", i);
    wellAt(M.menuShelf, i).appendChild(can);
  });

  for (const pips of document.querySelectorAll(".pips")) {
    pips.innerHTML = CAN_COLOURS.slice(0, Number(pips.dataset.count))
      .map((c) => `<span style="--pip:${c.hex}"></span>`)
      .join("");
  }
}
