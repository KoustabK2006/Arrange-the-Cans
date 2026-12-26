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

  function onMove(event) {
    if (!d || event.pointerId !== d.pointerId) return;
    d.tx = event.clientX - d.startX;
    d.ty = event.clientY - d.startY;

    if (!d.active) {
      if (Math.hypot(d.tx, d.ty) < START_PX) return;
      d.active = true;
      setSelected(null);
      d.can.classList.add("dragging");
      slotEl(G.playerShelf, d.from).classList.add("lifting", "vacant");
      Sound.pick();
      Haptics.buzz(8);
      d.raf = requestAnimationFrame(step);
    }

    const under = slotUnder(event.clientX, event.clientY);
    const target = under === d.from ? null : under;
    if (target !== d.target) {
      d.target = target;
      showDropTarget(target);
      if (target !== null) Haptics.buzz(4);
    }
  }

  function step() {
    if (!d || !d.active) return;
    if (document.documentElement.classList.contains("reduce-motion")) {
      d.x = d.tx;
      d.y = d.ty;
      d.vx = 0;
    } else {
      d.vx = (d.vx + (d.tx - d.x) * STIFFNESS) * DAMPING;
      d.vy = (d.vy + (d.ty - d.y) * STIFFNESS) * DAMPING;
      d.x += d.vx;
      d.y += d.vy;
    }
    const tilt = Math.max(-20, Math.min(20, d.vx * 1.5));
    d.can.style.transform = `translate(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px)`;
    d.can.style.setProperty("--tilt", `${tilt.toFixed(1)}deg`);
    d.raf = requestAnimationFrame(step);
  }

  function springBack(can, from) {
    const slot = slotEl(G.playerShelf, from);
    const fromTransform = can.style.transform || "none";
    can.style.transform = "";
    can.style.removeProperty("--tilt");
    can.classList.remove("dragging");
    slot.classList.remove("vacant");
    const anim = can.animate(
      [{ transform: fromTransform }, { transform: "none" }],
      { duration: motionMs(320), easing: "cubic-bezier(0.3, 1.45, 0.5, 1)" }
    );
    anim.onfinish = () => {
      slot.classList.remove("lifting");
      landBounce(can);
      Sound.clink();
    };
  }

  function onEnd(event) {
    if (!d || event.pointerId !== d.pointerId) return;
    const { can, from, target, active, raf } = d;
    d = null;
    cancelAnimationFrame(raf);
    showDropTarget(null);
    if (!active) return;

    input.suppressClick = true;
    setTimeout(() => { input.suppressClick = false; }, 0);

    if (event.type === "pointerup" && target !== null && !game.isOver) {
      swapSlots(from, target, true);
      Haptics.buzz(12);
    } else {
      springBack(can, from);
    }
  }

  function cancel() {
    if (!d) return;
    const { can, from, active, raf } = d;
    d = null;
    cancelAnimationFrame(raf);
    showDropTarget(null);
    if (active) springBack(can, from);
  }

  function attach(shelf) {
    shelf.addEventListener("pointerdown", onDown);
    shelf.addEventListener("pointermove", onMove);
    shelf.addEventListener("pointerup", onEnd);
    shelf.addEventListener("pointercancel", onEnd);
    shelf.addEventListener("lostpointercapture", onEnd);
  }

  return { attach, cancel };
})();
