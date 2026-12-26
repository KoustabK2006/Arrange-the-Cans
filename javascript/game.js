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
function swapSlots(i, j, fromDrag) {
  const shelf = G.playerShelf;
  const a = canIn(shelf, i);
  const b = canIn(shelf, j);
  const first = [a.getBoundingClientRect(), b.getBoundingClientRect()];

  for (const can of [a, b]) {
    can.style.transform = "";
    can.style.removeProperty("--tilt");
    can.classList.remove("dragging");
  }
  slotEl(shelf, i).classList.remove("lifting", "vacant");

  wellAt(shelf, j).appendChild(a);
  wellAt(shelf, i).appendChild(b);
  game.undo.push(game.player.slice());
  [game.player[i], game.player[j]] = [game.player[j], game.player[i]];
  game.moves++;

  animateFrom(a, first[0], fromDrag ? -6 : -34, () => {
    Sound.clink();
    Haptics.buzz(12);
  });
  animateFrom(b, first[1], -22);
  afterMove();
}

function undoMove() {
  if (game.isOver || game.undo.length === 0) return;
  setSelected(null);
  game.player = game.undo.pop();
  game.moves = Math.max(0, game.moves - 1);
  Sound.undo();
  flipToArrangement(G.playerShelf, game.player);
  afterMove();
}

function restoreCheck(index) {
  const entry = game.history[index];
  if (game.isOver || !entry || entry.arrangement.join(",") === game.player.join(",")) return;
  setSelected(null);
  game.undo.push(game.player.slice());
  game.player = entry.arrangement.slice();
  game.moves++;
  flipToArrangement(G.playerShelf, game.player);
  afterMove();
  toast(`Shelf set back to check #${index + 1}`);
}

function onCanClick(event) {
  const can = event.target.closest(".can");
  if (!can || game.isOver) return;
  if (input.suppressClick) {
    input.suppressClick = false;
    return;
  }
  const i = slotOf(can);
  if (game.selected === null) {
    setSelected(i);
    Sound.pick();
    Haptics.buzz(8);
  } else if (game.selected === i) {
    setSelected(null);
  } else {
    const from = game.selected;
    setSelected(null);
    swapSlots(from, i, false);
  }
}

function checkShelf() {
  const key = game.player.join(",");
  if (game.isOver || key === game.lastChecked) return;

  game.lastChecked = key;
  game.checksUsed++;
  const correct = countCorrect(game.player, game.secret);
  game.history.push({ arrangement: game.player.slice(), correct });
  Sound.check();
  Haptics.buzz([8, 40, 8]);

  G.led.textContent = `${correct}/${game.cans}`;
  G.led.classList.toggle("good", correct === game.cans);
  G.led.classList.remove("flash");
  void G.led.offsetWidth;
  G.led.classList.add("flash");
  G.message.textContent = describeScore(correct);
  renderLog(true);

  if (correct === game.cans) finishGame(true);
  else if (!game.unlimited && game.checksUsed >= game.limit) finishGame(false);
  updateStatus();
}

function renderLog(fresh) {
  const n = game.history.length;
  G.log.hidden = n === 0;
  G.logCount.textContent = n;
  G.logList.innerHTML = game.history
    .map((entry, i) => `
      <li class="log-item${fresh && i === n - 1 ? " fresh" : ""}">
        <span class="log-num">#${i + 1}</span>
        <span class="chips">${entry.arrangement.map((id) => canChip(game.colours[id])).join("")}</span>
        <span class="log-score">${entry.correct}/${game.cans}</span>
        <button type="button" class="log-restore" data-index="${i}"
          aria-label="Set the shelf back to check ${i + 1}" title="Set the shelf back to this">${icon("restore")}</button>
      </li>`)
    .reverse()
    .join("");
}

const RESULT_TITLES = {
  "A++": "Flawless!",
  "A+": "Brilliant sorting!",
  "A": "Great job!",
  "B": "Nicely done!",
  "C": "Got there!",
  "D": "Phew, just made it!",
  "F": "Out of checks!"
};

function finishGame(won) {
  Drag.cancel();
  game.isOver = true;
  pauseClock();
  setSelected(null);
  G.playerShelf.classList.add("locked");
  G.playerShelf.classList.toggle("won", won);

  game.player.forEach((id, i) => {
    canIn(G.playerShelf, i).classList.add(id === game.secret[i] ? "correct" : "wrong");
  });

  game.secret.forEach((id, i) => {
    const can = makeCan(game.colours[id], false);
    can.style.setProperty("--i", i);
    wellAt(G.hiddenShelf, i).prepend(can);
  });
  requestAnimationFrame(() => G.hiddenShelf.classList.add("revealed"));
  Sound.boxes();
  G.message.textContent = won ? "Every can is in place!" : "Here is the hidden order.";

  const timeMs = elapsedMs();
  const grade = gradeFor(game.checksUsed, game.limit, won);
  const scores = game.history.map((h) => h.correct);
  game.lastResult = {
    label: game.label, cans: game.cans, unlimited: game.unlimited,
    limit: game.limit, grade, checks: game.checksUsed, timeMs, won, scores
  };

  resultTimer = setTimeout(() => {
    if (won) {
      Sound.win();
      Haptics.buzz([20, 60, 20, 60, 40]);
      launchConfetti(game.colours.map((c) => CAN_COLOURS[c].hex));
    } else {
      Sound.lose();
      Haptics.buzz(120);
    }
    showResult(won, grade, timeMs);
  }, motionMs(650 + game.cans * 90));
  updateStatus();
}

function showResult(won, grade, timeMs) {
  G.controls.hidden = true;
  G.resultTitle.textContent = RESULT_TITLES[grade];
  G.resultGrade.textContent = grade;
  G.resultGrade.dataset.grade = grade;
  G.rChecks.textContent = game.unlimited ? game.checksUsed : `${game.checksUsed} / ${game.limit}`;
  G.rMoves.textContent = game.moves;
  G.rTime.textContent = formatTime(timeMs);

  G.result.hidden = false;
  G.playAgainBtn.focus({ preventScroll: true });
  G.result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function onShelfKey(event) {
  const can = event.target.closest(".can");
  if (!can || game.isOver) return;
  const i = slotOf(can);
  const rows = splitRows(game.cans);
  const top = rows[0];
  let j = null;

  if (event.key === "ArrowLeft") j = i - 1;
  else if (event.key === "ArrowRight") j = i + 1;
  else if (event.key === "ArrowDown" && rows.length > 1 && i < top) j = top + i;
  else if (event.key === "ArrowUp" && rows.length > 1 && i >= top) j = Math.min(i - top, top - 1);

  if (j === null || j < 0 || j >= game.cans) return;
  event.preventDefault();
  canIn(G.playerShelf, j).focus();
}

function onGlobalKey(event) {
  if ($("game-screen").hidden || game.isOver || document.querySelector("dialog[open]")) return;
  if (event.target.matches("input, textarea")) return;
  const key = event.key.toLowerCase();
  if (key === "c" && !event.ctrlKey && !event.metaKey) {
    checkShelf();
  } else if (key === "u" || (key === "z" && (event.ctrlKey || event.metaKey))) {
    event.preventDefault();
    undoMove();
  } else if (key === "escape") {
    setSelected(null);
  }
}
