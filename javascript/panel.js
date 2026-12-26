function closeOnBackdrop(dialog) {
  dialog.addEventListener("click", (event) => {
    const r = dialog.getBoundingClientRect();
    const outside = event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom;
    if (outside && event.target === dialog) dialog.close("cancel");
  });
}

function askConfirm({ title, text, ok, cancel = "Cancel", danger = false }) {
  const dialog = $("confirm-dialog");
  $("confirm-title").textContent = title;
  $("confirm-text").textContent = text;
  $("confirm-ok").textContent = ok;
  $("confirm-cancel").textContent = cancel;
  $("confirm-ok").classList.toggle("danger", danger);
  dialog.returnValue = "";
  dialog.showModal();
  $("confirm-cancel").focus();
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok"), { once: true });
  });
}

function openHelp() {
  const dialog = $("help-dialog");
  for (const demo of dialog.querySelectorAll("[data-demo]")) {
    if (demo.childElementCount) continue;
    const colours = demo.dataset.demo.split(",").map(Number);
    colours.forEach((c, i) => {
      const can = makeCan(c, false);
      can.style.setProperty("--i", i);
      const well = document.createElement("div");
      well.className = "demo-well";
      well.appendChild(can);
      demo.appendChild(well);
    });
  }
  dialog.showModal();
}

function applySettings() {
  const root = document.documentElement;
  root.dataset.theme = Settings.get("theme");
  const reduce = Settings.get("motion") === "reduced" ||
    (Settings.get("motion") === "auto" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  root.classList.toggle("reduce-motion", reduce);
  root.classList.toggle("show-hints", Settings.get("hints"));
  document.querySelector('meta[name="theme-color"]').content =
    Settings.get("theme") === "chiller" ? "#081018" : "#0e0b09";
  updateSoundButton();
}

function renderSettings() {
  $("set-sound").checked = Settings.get("sound");
  $("set-haptics").checked = Settings.get("haptics");
  $("set-hints").checked = Settings.get("hints");
  $("haptics-row").hidden = !Haptics.supported;
  for (const group of document.querySelectorAll("#settings-dialog .segmented")) {
    const value = Settings.get(group.dataset.setting);
    for (const btn of group.querySelectorAll("button")) {
      const on = btn.dataset.value === value;
      btn.classList.toggle("selected", on);
      btn.setAttribute("aria-pressed", String(on));
    }
  }
}

function openSettings() {
  renderSettings();
  $("settings-dialog").showModal();
}

function updateSoundButton() {
  const on = Settings.get("sound");
  const btn = $("sound-btn");
  btn.setAttribute("aria-pressed", String(on));
  btn.setAttribute("aria-label", on ? "Sound on" : "Sound off");
  btn.innerHTML = icon(on ? "volume" : "volumeOff");
}
