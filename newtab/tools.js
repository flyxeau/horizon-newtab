import { t } from "./locale";
const $ = (q) => document.querySelector(q);
const digits = (n) => String(n).padStart(2, "0");
const format = (n) => digits(Math.floor(n / 60)) + ":" + digits(n % 60);
const restMinutes = (round) => (round === 4 ? 15 : 5);
const next = (round, finished) => ({
  round: (round % 4) + 1,
  phase: "ready",
  minutes: 25,
  finished,
});

// Derive the rest interval from the focus deadline so suspended tabs agree.
// A new focus session always waits for the user's explicit start.
function current(now) {
  const saved = JSON.parse(localStorage.horizonTimer || "null");
  if (!saved) return { round: 1, phase: "idle", minutes: 25 };
  const state = { phase: "focus", round: 1, ...saved };
  if (!state.end || now < state.end) return state;
  if (state.phase === "focus") {
    const minutes = restMinutes(state.round);
    const end = state.end + minutes * 60000;
    if (now < end) return { phase: "rest", round: state.round, minutes, end };
  }
  return next(
    state.round,
    state.end +
      (state.phase === "focus" ? restMinutes(state.round) * 60000 : 0),
  );
}
const left = (s, now) =>
  s.end ? Math.ceil((s.end - now) / 1000) : (s.left ?? s.minutes * 60);
const label = (s) =>
  s.phase === "rest"
    ? t(s.round === 4 ? "Pause longue" : "Pause courte")
    : t("Concentration");
function update() {
  const now = Date.now(),
    s = current(now),
    time = left(s, now);
  const running = !!s.end,
    paused = s.left != null,
    ready = s.phase === "ready";
  const title = ready ? t("Pause terminée") : label(s);
  const compact = ready
    ? title
    : (paused ? t("En pause") : title) + " · " + format(time);
  const badge = $("#countdown");
  badge.hidden = s.phase === "idle" || (ready && now - s.finished > 60000);
  badge.querySelector("span").textContent = compact;
  if ($("#workbench").hidden) return;
  $("#noteTimer").hidden = badge.hidden;
  $("#noteTimer").textContent = compact;
  $("#phase").textContent = paused ? t("En pause") : title;
  $("#remaining").textContent = format(time);
  $("#progress").style.strokeDashoffset = String(
    100 * (1 - time / (60 * s.minutes)),
  );
  $("#rounds").setAttribute("aria-label", s.round + " / 4");
  [...$("#rounds").children].forEach((el, i) =>
    el.classList.toggle("lit", i < s.round),
  );
  $("#startTimer").dataset.running = running;
  $("#startTimer span").textContent = t(
    running ? "Pause" : paused ? "Reprendre" : "Démarrer",
  );
  $("#skipTimer").disabled = !running && !paused;
  $("#resetTimer").disabled = s.phase === "idle";
  const skip = t(s.phase === "rest" ? "Finir la pause" : "Passer à la pause");
  $("#skipTimer").title = skip;
  $("#skipTimer").setAttribute("aria-label", skip);
}
function save(state) {
  if (state) localStorage.horizonTimer = JSON.stringify(state);
  else localStorage.removeItem("horizonTimer");
  update();
}
export function initTools() {
  const bench = $("#workbench"),
    notes = $("#notes"),
    status = $("#noteStatus"),
    load = $("#replaceNote");
  function show(note = false) {
    if (document.body.dataset.showTools === "no") return;
    bench.hidden = false;
    $("#notePane").hidden = !note;
    $("#timerPane").hidden = note;
    $("#timerTab").setAttribute("aria-pressed", !note);
    $("#noteTab").setAttribute("aria-pressed", note);
    update();
    (note ? notes : $("#startTimer")).focus({ preventScroll: true });
  }
  function close() {
    bench.hidden = true;
    $("#tools").focus({ preventScroll: true });
  }
  $("#returnHome").onclick = close;
  $("#tools").onclick =
    $("#countdown").onclick =
    $("#timerTab").onclick =
    $("#noteTimer").onclick =
      () => show();
  $("#noteTab").onclick = () => show(true);
  document.addEventListener("keydown", (e) => {
    if (
      $("dialog").open ||
      e.isComposing ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.repeat
    )
      return;
    if (e.key === "Escape" && !bench.hidden) {
      e.preventDefault();
      close();
      return;
    }
    if (
      document.body.dataset.showTools === "no" ||
      e.target.closest("input,textarea,select,[contenteditable]")
    )
      return;
    const key = e.key.toLowerCase();
    if (key === "p" || key === "n") {
      e.preventDefault();
      show(key === "n");
    }
  });
  // Keep the Studio preview visible when leaving the focus view.
  $("#studio").addEventListener("click", () => {
    bench.hidden = true;
  });
  $("#startTimer").onclick = () => {
    const now = Date.now(),
      s = current(now);
    const phase = s.phase === "rest" ? "rest" : "focus";
    const value = left(s, now);
    save({
      phase,
      round: s.round,
      minutes: s.minutes,
      ...(s.end ? { left: value } : { end: now + value * 1000 }),
    });
  };
  $("#skipTimer").onclick = () => {
    const now = Date.now(),
      s = current(now);
    if (s.phase === "rest") save(next(s.round, now));
    else if (s.phase === "focus") {
      const minutes = restMinutes(s.round);
      save({
        phase: "rest",
        minutes,
        round: s.round,
        end: now + minutes * 60000,
      });
    }
  };
  $("#resetTimer").onclick = () => save(null);
  load.onclick = () => {
    notes.value = localStorage.horizonNote || "";
    load.hidden = true;
    status.textContent = t("Enregistré sur cet appareil");
  };
  load.onclick();
  notes.oninput = () => {
    try {
      localStorage.horizonNote = notes.value;
      load.hidden = true;
      status.textContent = t("Enregistré sur cet appareil");
    } catch {
      status.textContent = t("Stockage insuffisant.");
    }
  };
  window.addEventListener("storage", (e) => {
    if (e.key === "horizonTimer") update();
    if (e.key === "tabStudio" && document.body.dataset.showTools === "no")
      bench.hidden = true;
    if (e.key === "horizonNote") {
      if (document.activeElement === notes) {
        load.hidden = false;
        status.textContent = t("Note modifiée dans un autre onglet");
      } else load.onclick();
    }
  });
  update();
  setInterval(() => {
    if (!document.hidden && (!bench.hidden || !$("#countdown").hidden))
      update();
  }, 1000);
  document.addEventListener("visibilitychange", update);
}
