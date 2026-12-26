const Drag = (() => {
  const START_PX = 6;
  const STIFFNESS = 0.3;
  const DAMPING = 0.7;
  let d = null;

  function slotUnder(x, y) {
    let best = null;
    let bestDist = Infinity;
    let reach = 0;
    for (const slot of G.playerShelf.querySelectorAll(".slot")) {
      const r = slot.getBoundingClientRect();
      const dist = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      if (dist < bestDist) {
        bestDist = dist;
        best = Number(slot.dataset.slot);
        reach = Math.max(r.width, r.height * 0.65);
      }
    }
    return bestDist <= reach ? best : null;
  }

  function showDropTarget(i) {
    const old = G.playerShelf.querySelector(".slot.drop-target");
    if (old) old.classList.remove("drop-target");
    if (i !== null) slotEl(G.playerShelf, i).classList.add("drop-target");
  }

  function onDown(event) {
    const can = event.target.closest(".can");
    if (!can || game.isOver || d || event.button !== 0) return;
    d = {
      can,
      pointerId: event.pointerId,
      from: slotOf(can),
      startX: event.clientX,
      startY: event.clientY,
      tx: 0, ty: 0,
      x: 0, y: 0,
      vx: 0, vy: 0,
      active: false,
      target: null,
      raf: 0
    };
    can.setPointerCapture(event.pointerId);
  }
