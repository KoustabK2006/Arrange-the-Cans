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
