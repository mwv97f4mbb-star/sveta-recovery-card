/* План лечения Светы — сценарий переноса дел.
   Данные и тексты — content.js (window.RECOVERY_CARD_CONTENT). */
(function () {
  "use strict";

  const C = window.RECOVERY_CARD_CONTENT;
  const T = C.texts;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const $ = (id) => document.getElementById(id);
  const scene = $("scene");
  const flyLayer = $("flyLayer");
  const caption = $("sceneCaption");
  const transferBtn = $("transferBtn");
  const replayBtn = $("replayBtn");
  const doneNote = $("doneNote");
  const finalBlock = $("finalBlock");
  const liveRegion = $("liveRegion");

  const sides = {
    patient: {
      value: $("patientValue"), fill: $("patientFill"), bar: $("patientBar"),
      status: $("patientStatus"), figure: $("patientFigure"),
      standing: $("svetaStanding"), resting: $("svetaResting"),
      load: C.initialPatientLoad
    },
    helper: {
      value: $("helperValue"), fill: $("helperFill"), bar: $("helperBar"),
      status: $("helperStatus"), figure: $("helperFigure"),
      idle: $("artyomIdle"), busy: $("artyomBusy"),
      load: C.initialHelperLoad
    }
  };

  let phase = "idle"; // idle | running | done
  let timers = [];
  let flights = [];
  let rafId = null;

  function setLoad(side, value) {
    const v = Math.max(0, Math.min(100, value));
    side.load = v;
    const rounded = Math.round(v);
    side.value.textContent = rounded + "%";
    side.fill.style.transform = "scaleX(" + v / 100 + ")";
    if (side.bar.getAttribute("aria-valuenow") !== String(rounded)) {
      side.bar.setAttribute("aria-valuenow", String(rounded));
    }
  }

  function setPose(name, pose) {
    const s = sides[name];
    if (name === "patient") {
      s.standing.classList.toggle("is-active", pose === "standing");
      s.resting.classList.toggle("is-active", pose === "resting");
      s.figure.setAttribute("aria-label", pose === "standing" ? T.patientFigureInitial : T.patientFigureDone);
    } else {
      s.idle.classList.toggle("is-active", pose === "idle");
      s.busy.classList.toggle("is-active", pose === "busy");
      s.figure.setAttribute("aria-label", pose === "idle" ? T.helperFigureInitial : T.helperFigureDone);
    }
  }

  function schedule(fn, delay) {
    timers.push(setTimeout(fn, delay));
  }

  function anchor(el, fx, fy) {
    const r = el.getBoundingClientRect();
    const s = flyLayer.getBoundingClientRect();
    return { x: r.left - s.left + r.width * fx, y: r.top - s.top + r.height * fy };
  }

  // Счётчики: Света initialPatientLoad -> 0, Артём initialHelperLoad -> 100, синхронно.
  function runCounters() {
    const D = C.durationMs;
    const startAt = performance.now() + D * 0.10;
    const span = D * 0.80;
    const fromP = C.initialPatientLoad;
    const fromH = C.initialHelperLoad;
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - startAt) / span));
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setLoad(sides.patient, fromP * (1 - e));
      setLoad(sides.helper, fromH + (100 - fromH) * e);
      if (t < 1 && phase === "running") rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  const QUEUE_OFFSETS = [
    [-36, -4], [-14, -22], [10, -24], [32, -8],
    [-24, 12], [2, 16], [26, 12], [0, -34]
  ];

  function spawnPapers() {
    const labels = C.tasks.slice();
    while (labels.length < C.tasks.length + C.extraBlankPapers) labels.push("");

    const D = C.durationMs;
    const start = anchor(sides.patient.figure, 0.5, 0.30);
    const end = anchor(sides.helper.figure, 0.5, 0.24);

    labels.forEach((label, i) => {
      const el = document.createElement("div");
      el.className = "paper" + (label ? "" : " paper--blank");
      el.setAttribute("aria-hidden", "true");
      if (label) el.textContent = label;
      flyLayer.appendChild(el);

      const q = QUEUE_OFFSETS[i % QUEUE_OFFSETS.length];
      const from = { x: start.x + q[0] - 34, y: start.y + q[1] - 23 };
      const to = { x: end.x - 34 + ((i % 3) - 1) * 9, y: end.y - 23 + (i % 2) * 7 };

      const appear = i * 70;
      const flyAt = D * 0.19 + i * (D * 0.075);
      const total = flyAt + D * 0.31;

      const o1 = appear / total;
      const o2 = (appear + 160) / total;
      const o3 = flyAt / total;
      const om = o3 + (0.96 - o3) * 0.55;

      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const arc = Math.min(80, dist * 0.22) * (i % 2 ? 1 : -1);
      const mid = {
        x: (from.x + to.x) / 2 - (dy / dist) * arc,
        y: (from.y + to.y) / 2 + (dx / dist) * arc
      };
      const r0 = -8 + ((i * 5) % 14);
      const r1 = i % 2 ? 8 : -8;

      const tr = (p, rot, sc) =>
        "translate(" + p.x.toFixed(1) + "px, " + p.y.toFixed(1) + "px) rotate(" + rot + "deg) scale(" + sc + ")";

      const anim = el.animate([
        { offset: 0, transform: tr(from, r0, 0.4), opacity: 0 },
        { offset: o1, transform: tr(from, r0, 0.4), opacity: 0 },
        { offset: o2, transform: tr(from, r0, 1), opacity: 1 },
        { offset: o3, transform: tr(from, r0, 1), opacity: 1 },
        { offset: om, transform: tr(mid, (r0 + r1) / 2, 1), opacity: 1 },
        { offset: 0.96, transform: tr(to, r1, 1), opacity: 1 },
        { offset: 1, transform: tr({ x: to.x, y: to.y + 8 }, r1, 0.9), opacity: 0 }
      ], { duration: total, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });

      anim.addEventListener("finish", () => el.remove());
      flights.push(anim);
    });
  }

  function finalize() {
    if (phase !== "running") return;
    phase = "done";
    timers.forEach(clearTimeout);
    timers = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }

    setLoad(sides.patient, 0);
    setLoad(sides.helper, 100);
    setPose("patient", "resting");
    setPose("helper", "busy");
    sides.patient.status.textContent = T.patientStatusDone;
    sides.helper.status.textContent = T.helperStatusDone;
    caption.textContent = T.captionDone;

    transferBtn.hidden = true;
    doneNote.hidden = false;
    replayBtn.hidden = false;

    finalBlock.hidden = false;
    finalBlock.classList.add("is-shown");
    liveRegion.textContent = T.announceDone;
  }

  function startScenario() {
    if (phase !== "idle") return;
    phase = "running";
    transferBtn.disabled = true;
    caption.textContent = T.captionDuring;
    liveRegion.textContent = T.announceStart;

    if (motionQuery.matches) {
      finalize();
      return;
    }

    spawnPapers();
    runCounters();
    schedule(() => setPose("patient", "resting"), C.durationMs * 0.50);
    schedule(() => setPose("helper", "busy"), C.durationMs * 0.62);
    schedule(finalize, C.durationMs);
  }

  function resetScenario() {
    timers.forEach(clearTimeout);
    timers = [];
    flights.forEach((a) => { try { a.cancel(); } catch (e) { /* уже завершена */ } });
    flights = [];
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    flyLayer.textContent = "";

    setLoad(sides.patient, C.initialPatientLoad);
    setLoad(sides.helper, C.initialHelperLoad);
    setPose("patient", "standing");
    setPose("helper", "idle");
    sides.patient.status.textContent = T.patientStatusInitial;
    sides.helper.status.textContent = T.helperStatusInitial;
    caption.textContent = T.captionInitial;

    transferBtn.hidden = false;
    transferBtn.disabled = false;
    doneNote.hidden = true;
    replayBtn.hidden = true;
    finalBlock.classList.remove("is-shown");
    finalBlock.hidden = true;
    liveRegion.textContent = "";

    phase = "idle";
    scene.scrollIntoView({ behavior: motionQuery.matches ? "auto" : "smooth", block: "start" });
    transferBtn.focus({ preventScroll: true });
  }

  // Подстановка редактируемых значений из content.js
  document.querySelectorAll("[data-content]").forEach((el) => {
    const key = el.getAttribute("data-content");
    if (Object.prototype.hasOwnProperty.call(C, key)) el.textContent = C[key];
  });
  transferBtn.textContent = T.buttonLabel;
  replayBtn.textContent = T.replayLabel;
  doneNote.textContent = T.buttonDone;
  caption.textContent = T.captionInitial;
  setLoad(sides.patient, C.initialPatientLoad);
  setLoad(sides.helper, C.initialHelperLoad);
  setPose("patient", "standing");
  setPose("helper", "idle");

  transferBtn.addEventListener("click", startScenario);
  replayBtn.addEventListener("click", resetScenario);
})();
