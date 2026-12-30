import { t } from "./locale";
const prefix = "horizon.note.";
const $ = (q) => document.querySelector(q);
const empty = () => ({
  title: "",
  body: "",
  pinned: false,
  updated: Date.now(),
});
const read = (key) => JSON.parse(localStorage.getItem(key) || "null");
const titleFor = (n) =>
  n.title.trim() ||
  n.body.trim().split("\n")[0].slice(0, 60) ||
  t("Sans titre");
const normalize = (s) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function initNotes() {
  const title = $("#noteTitle"),
    body = $("#notes"),
    status = $("#noteStatus"),
    list = $("#noteList"),
    filter = $("#noteFilter"),
    pin = $("#pinNote"),
    remove = $("#deleteNote"),
    add = $("#newNote");
  let key,
    base,
    dirty = false,
    opened = false;
  const cache = new Map();
  function refresh() {
    cache.clear();
    for (const id of Object.keys(localStorage))
      if (id.startsWith(prefix)) cache.set(id, read(id));
  }
  function sorted() {
    return [...cache].sort(
      ([, a], [, b]) =>
        Number(b.pinned) - Number(a.pinned) || b.updated - a.updated,
    );
  }
  function draw() {
    const query = normalize(filter.value.trim());
    list.replaceChildren();
    for (const [id, n] of sorted()) {
      if (!normalize(n.title + " " + n.body).includes(query)) continue;
      const button = document.createElement("button"),
        strong = document.createElement("strong"),
        small = document.createElement("small");
      strong.textContent = titleFor(n);
      const preview = n.title.trim()
        ? n.body
        : n.body.trim().split("\n").slice(1).join(" ");
      small.textContent = preview.trim().slice(0, 100) || t("Note vide");
      if (!n.title.trim() && n.body.trim() && !preview.trim())
        small.hidden = true;
      button.append(strong, small);
      button.setAttribute("aria-pressed", id === key);
      if (n.pinned) button.className = "pinned";
      button.onclick = () => {
        if (!dirty) {
          select(id);
          body.focus();
        }
      };
      list.append(button);
    }
    if (!list.children.length)
      list.textContent = query ? t("Aucun résultat") : t("Aucune note");
    remove.disabled = !key || dirty;
    pin.disabled = !key || dirty;
    pin.setAttribute("aria-pressed", !!base?.pinned);
    pin.title = pin.ariaLabel = t(
      base?.pinned ? "Désépingler" : "Épingler la note",
    );
    add.disabled = dirty;
  }
  function select(id) {
    key = cache.has(id) ? id : null;
    base = cache.get(key) || empty();
    title.value = base.title;
    body.value = base.body;
    status.textContent = key
      ? t("Enregistré sur cet appareil")
      : t("Enregistrement automatique");
    if (key) remember();
    draw();
  }
  function remember() {
    try {
      localStorage.horizonLastNote = key;
    } catch {
      /* The note itself is already saved. */
    }
  }
  function persist(pinned = base.pinned) {
    // A concurrent edit or deletion must not be overwritten by a stale tab.
    const conflict = key && JSON.stringify(read(key)) !== JSON.stringify(base);
    const id = !key || conflict ? prefix + crypto.randomUUID() : key;
    const note = {
      title: title.value,
      body: body.value,
      pinned,
      updated: Date.now(),
    };
    try {
      localStorage.setItem(id, JSON.stringify(note));
    } catch {
      dirty = true;
      status.textContent = t(
        "Stockage insuffisant. Copie ton texte avant de fermer.",
      );
      draw();
      return;
    }
    dirty = false;
    key = id;
    base = note;
    cache.set(id, note);
    remember();
    status.textContent = t(
      conflict
        ? "Copie enregistrée après modification dans un autre onglet"
        : "Enregistré sur cet appareil",
    );
    draw();
  }
  title.oninput = body.oninput = () => persist();
  pin.onclick = () => persist(!base.pinned);
  filter.oninput = draw;
  add.onclick = () => {
    filter.value = "";
    select(null);
    title.focus();
  };
  remove.onclick = () => {
    if (!key || !confirm(t("Supprimer cette note ?"))) return;
    if (JSON.stringify(read(key)) !== JSON.stringify(base)) {
      status.textContent = t("Note modifiée dans un autre onglet");
      return;
    }
    localStorage.removeItem(key);
    cache.delete(key);
    filter.value = "";
    select(sorted()[0]?.[0]);
  };
  window.addEventListener("storage", (e) => {
    if (!opened || !(e.key === null || e.key.startsWith(prefix))) return;
    refresh();
    if (key && JSON.stringify(cache.get(key)) !== JSON.stringify(base)) {
      if (dirty || [title, body].includes(document.activeElement)) {
        status.textContent = t("Note modifiée dans un autre onglet");
      } else return select(cache.has(key) ? key : sorted()[0]?.[0]);
    }
    draw();
  });
  return () => {
    if (opened) return;
    opened = true;
    // Migrate only when Notes opens, after the new record is safely written.
    const previous = localStorage.horizonNote;
    if (previous) {
      const legacy = prefix + "legacy";
      try {
        if (!localStorage.getItem(legacy))
          localStorage.setItem(
            legacy,
            JSON.stringify({ ...empty(), body: previous }),
          );
        if (read(legacy).body === previous)
          localStorage.removeItem("horizonNote");
      } catch {
        select(null);
        body.value = previous;
        dirty = true;
        draw();
        status.textContent = t(
          "Stockage insuffisant. Copie ton texte avant de fermer.",
        );
        return;
      }
    }
    refresh();
    select(
      cache.has(localStorage.horizonLastNote)
        ? localStorage.horizonLastNote
        : sorted()[0]?.[0],
    );
  };
}
