import { t } from "./locale";
const $ = (q) => document.querySelector(q);
const timer = () => JSON.parse(localStorage.horizonTimer || "null");
const remaining = (state) =>
  state.end
    ? Math.max(0, Math.ceil((state.end - Date.now()) / 1000))
    : state.left;
const digits = (n) => String(n).padStart(2, "0");
const format = (n) => digits(Math.floor(n / 60)) + ":" + digits(n % 60);
function update() {
  const state = timer(),
    badge = $("#countdown");
  badge.hidden = !state;
  if (state)
    badge.textContent = remaining(state)
      ? format(remaining(state))
      : t("Terminé");
  if (!$("#workbench")) return;
  const select = $("#duration");
  if (state) select.value = state.minutes;
  select.disabled = !!state;
  const left = state ? remaining(state) : Number(select.value) * 60;
  $("#remaining").textContent = format(left);
  $("#startTimer").textContent = t(
    !left || !state ? "Démarrer" : state.end ? "Pause" : "Reprendre",
  );
}
export function initTools(modal) {
  update();
  setInterval(() => {
    if (!document.hidden && timer()) update();
  }, 1000);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("storage", (e) => {
    if (e.key === "horizonTimer") update();
    if (e.key === "horizonNote" && $("#notes")) {
      if (document.activeElement === $("#notes")) {
        $("#replaceNote").hidden = false;
        $("#noteStatus").textContent = t("Note modifiée dans un autre onglet");
      } else $("#notes").value = e.newValue || "";
    }
  });
  $("#tools").onclick = () => {
    modal(t("Notes et minuteur"), "#tools-template");
    const notes = $("#notes"),
      status = $("#noteStatus"),
      load = $("#replaceNote");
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
    $("#duration").onchange = update;
    $("#startTimer").onclick = () => {
      const state = timer(),
        minutes = $("#duration").value;
      const left = state && remaining(state);
      localStorage.horizonTimer = JSON.stringify(
        left && state.end
          ? { minutes, left }
          : { minutes, end: Date.now() + 1000 * (left || minutes * 60) },
      );
      update();
    };
    $("#resetTimer").onclick = () => {
      localStorage.removeItem("horizonTimer");
      update();
    };
    update();
  };
}
