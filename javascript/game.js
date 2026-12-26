const game = {
  mode: "medium",
  label: "",
  cans: 6,
  unlimited: false,
  limit: 20,
  colours: [],
  secret: [],
  player: [],
  checksUsed: 0,
  moves: 0,
  lastChecked: "",
  history: [],
  undo: [],
  selected: null,
  isOver: true,
  elapsed: 0,
  clockStart: null,
  lastResult: null
};

const input = { suppressClick: false };
let resultTimer = null;

const G = {
  hiddenShelf: $("hidden-shelf"),
  playerShelf: $("player-shelf"),
  info: $("game-info"),
  checks: $("checks-info"),
  moves: $("moves-info"),
  time: $("time-info"),
  led: $("score-led"),
  checkBtn: $("check-btn"),
  undoBtn: $("undo-btn"),
  message: $("game-message"),
  controls: $("controls"),
  log: $("log"),
  logList: $("log-list"),
  logCount: $("log-count"),
  result: $("result-panel"),
  resultTitle: $("result-title"),
  resultGrade: $("result-grade"),
  rChecks: $("r-checks"),
  rMoves: $("r-moves"),
  rTime: $("r-time"),
  playAgainBtn: $("play-again-btn"),
  shareBtn: $("share-btn")
};

function newGame(setup) {
  const round = createRound(setup.cans);
  Object.assign(game, setup, {
    limit: checkLimit(setup.cans),
    colours: round.colours,
    secret: round.secret,
    player: round.player,
    checksUsed: 0,
    moves: 0,
    lastChecked: "",
    history: [],
    undo: [],
    selected: null,
    isOver: false,
    elapsed: 0,
    clockStart: null
  });
  showGame();
}

function showGame() {
  clearTimeout(resultTimer);
  const n = game.cans;
  buildShelf(G.hiddenShelf, n, { boxes: true });
  buildShelf(G.playerShelf, n);
  game.player.forEach((id, i) => {
    const can = makeCan(game.colours[id], true);
    can.dataset.id = id;
    can.style.setProperty("--i", i);
    wellAt(G.playerShelf, i).appendChild(can);
  });
  refreshLabels();

  const last = game.history[game.history.length - 1];
  G.led.textContent = last ? `${last.correct}/${n}` : `–/${n}`;
  G.led.classList.remove("good", "flash");
  G.message.textContent = last ? describeScore(last.correct) : "Drag a can, or tap two cans, to swap them.";
  G.result.hidden = true;
  G.controls.hidden = false;
  renderLog(false);

  showScreen("game");
  startClock();
  updateStatus();
  canIn(G.playerShelf, 0).focus({ preventScroll: true });
}

function leaveGame() {
  Drag.cancel();
  pauseClock();
  clearTimeout(resultTimer);
  game.isOver = true;
  showScreen("menu");
}

function elapsedMs() {
  return game.elapsed + (game.clockStart ? Date.now() - game.clockStart : 0);
}

function startClock() {
  if (!game.clockStart && !game.isOver) game.clockStart = Date.now();
}

function pauseClock() {
  if (game.clockStart) {
    game.elapsed += Date.now() - game.clockStart;
    game.clockStart = null;
  }
}

setInterval(() => {
  if (!game.isOver && game.clockStart) G.time.textContent = formatTime(elapsedMs());
}, 500);

document.addEventListener("visibilitychange", () => {
  if (game.isOver) return;
  if (document.hidden) {
    pauseClock();
  } else if (!$("game-screen").hidden) {
    startClock();
  }
});

function updateStatus() {
  G.info.textContent = `${game.label} · ${game.cans} cans`;
  const left = game.limit - game.checksUsed;
  G.checks.textContent = game.unlimited ? `${game.checksUsed} · ∞` : `${left} left`;
  G.checks.classList.toggle("low", !game.unlimited && left <= 3 && !game.isOver);
  G.moves.textContent = game.moves;
  G.time.textContent = formatTime(elapsedMs());
  G.checkBtn.disabled = game.isOver || game.player.join(",") === game.lastChecked;
  G.undoBtn.disabled = game.isOver || game.undo.length === 0;
}

function refreshLabels() {
  game.player.forEach((id, i) => {
    const name = CAN_COLOURS[game.colours[id]].name;
    canIn(G.playerShelf, i).setAttribute("aria-label", `${name} can, slot ${i + 1}`);
  });
}

function describeScore(correct) {
  if (correct === 0) return "No cans are in the right spot.";
  return `${correct} of ${game.cans} cans ${correct === 1 ? "is" : "are"} in the right spot.`;
}

function setSelected(i) {
  const current = G.playerShelf.querySelector(".can.selected");
  if (current) current.classList.remove("selected");
  game.selected = i;
  if (i !== null) canIn(G.playerShelf, i).classList.add("selected");
}

function afterMove() {
  refreshLabels();
  updateStatus();
}
