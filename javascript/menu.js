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

function selectMode(mode) {
  selectedMode = mode;
  for (const btn of M.modeOptions.querySelectorAll(".mode-btn")) {
    const on = btn.dataset.mode === mode;
    btn.classList.toggle("selected", on);
    btn.setAttribute("aria-pressed", String(on));
  }
  const isCustom = mode === "custom";
  M.customPanel.classList.toggle("open", isCustom);
  M.customPanel.inert = !isCustom;
}

function updateCustomInfo() {
  const cans = Number(M.cansRange.value);
  const fill = ((cans - MIN_CANS) / (MAX_CANS - MIN_CANS)) * 100;
  M.cansRange.style.setProperty("--fill", `${fill}%`);
  M.cansValue.textContent = cans;
  M.customChecks.textContent = M.unlimitedToggle.checked
    ? "Unlimited checks: no grade below D"
    : `You'll get ${checkLimit(cans)} checks`;
}

function startFreePlay() {
  if (selectedMode === "custom") {
    newGame({
      mode: "custom",
      label: "Custom",
      cans: Number(M.cansRange.value),
      unlimited: M.unlimitedToggle.checked
    });
  } else {
    const m = MODES[selectedMode];
    newGame({ mode: m.key, label: m.label, cans: m.cans, unlimited: m.unlimited });
  }
}

function initMenu() {
  buildMenuShelf();
  M.modeOptions.addEventListener("click", (event) => {
    const btn = event.target.closest(".mode-btn");
    if (btn) selectMode(btn.dataset.mode);
  });
  M.cansRange.addEventListener("input", updateCustomInfo);
  M.unlimitedToggle.addEventListener("change", updateCustomInfo);
  $("start-btn").addEventListener("click", startFreePlay);
  selectMode(selectedMode);
  updateCustomInfo();
}
