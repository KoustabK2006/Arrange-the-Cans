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
