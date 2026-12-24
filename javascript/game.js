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
