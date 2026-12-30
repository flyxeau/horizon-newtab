import { t } from "./locale";

// A library view never changes the order of the stored shortcuts.
export function library({
  read,
  save,
  edit,
  samples,
  logo,
  modal,
  element,
  icon,
  icons,
}) {
  const $ = (q) => document.querySelector(q);
  let scope = "all",
    query = "",
    folder = "";
  function open() {
    modal(t("Applications"), "#library-template");
    const field = $("#filterApps");
    field.value = query;
    field.oninput = () => {
      query = field.value;
      draw();
    };
    $("#newApp").onclick = () =>
      edit(read().length, open, { folder: scope === "folder" ? folder : "" });
    draw();
    field.focus();
  }
  function draw() {
    if (!$("#libraryPage")) return;
    const apps = read();
    const folders = [...new Set(apps.map((a) => a.folder).filter(Boolean))];
    if (scope === "folder" && !folders.includes(folder)) scope = "all";
    const nav = $("#appNav"),
      collection = $("#appCollection");
    nav.replaceChildren();
    collection.replaceChildren();
    function navItem(key, name, glyph, count) {
      const active = scope === key && (key !== "folder" || folder === name);
      const b = element(
        "button",
        icon(glyph),
        element("span", name),
        element("small", String(count)),
      );
      b.setAttribute("aria-pressed", active);
      b.onclick = () => {
        scope = key;
        folder = name;
        query = $("#filterApps").value = "";
        draw();
      };
      if (active) $("#appScope").textContent = name;
      nav.append(b);
    }
    const pinned = apps.filter((a) => a.pinned !== false);
    const suggestions = samples.filter(
      (a) => !apps.some((b) => a.img === b.img),
    );
    navItem("all", t("Toutes les apps"), "layout-grid", apps.length);
    navItem("pin", t("Épinglées"), "pin", pinned.length);
    navItem(
      "other",
      t("Non épinglées"),
      "archive",
      apps.length - pinned.length,
    );
    navItem("catalog", t("Découvrir"), "compass", suggestions.length);
    if (folders.length) nav.append(element("h4", t("Dossiers")));
    for (const name of folders)
      navItem(
        "folder",
        name,
        "folder",
        apps.filter((a) => a.folder === name).length,
      );
    const catalog = scope === "catalog";
    const source = catalog ? suggestions : apps;
    const filter = query.trim().toLocaleLowerCase();
    for (const app of source) {
      if (
        (scope === "pin" && app.pinned === false) ||
        (scope === "other" && app.pinned !== false) ||
        (scope === "folder" && app.folder !== folder)
      )
        continue;
      const host = app.url ? new URL(app.url).host : "";
      if (
        ![app.name, host, app.folder]
          .join(" ")
          .toLocaleLowerCase()
          .includes(filter)
      )
        continue;
      const idx = apps.indexOf(app);
      const desc = element(
        "span",
        element("strong", app.name),
        element("small", app.folder || host || t("Adresse à compléter")),
      );
      const link = element(catalog ? "button" : "a", logo(app), desc);
      link.className = "appLaunch";
      const tile = element("article", link);
      if (catalog) {
        link.onclick = () => edit(apps.length, open, app);
        const plus = element("button", icon("plus"));
        plus.title = t("Ajouter") + " " + app.name;
        plus.onclick = link.onclick;
        tile.append(plus);
      } else {
        link.href = app.url;
        link.rel = "noopener noreferrer";
        link.title = host;
        const pin = element("button", icon("pin")),
          pencil = element("button", icon("pencil"));
        pin.className = "pin";
        pin.setAttribute("aria-pressed", app.pinned !== false);
        pin.title =
          (app.pinned === false
            ? t("Épingler à l’accueil")
            : t("Désépingler")) +
          " · " +
          app.name;
        pin.onclick = () => {
          app.pinned = app.pinned === false;
          const top = collection.scrollTop;
          save();
          draw();
          collection.scrollTop = top;
          collection
            .querySelector('[data-index="' + idx + '"] .pin')
            ?.focus({ preventScroll: true });
        };
        tile.dataset.index = idx;
        pencil.title = t("Modifier le raccourci") + " · " + app.name;
        pencil.onclick = () => edit(idx, open);
        tile.append(pin, pencil);
      }
      collection.append(tile);
    }
    const count = collection.childElementCount;
    $("#appCount").textContent = String(count);
    if (!count)
      collection.append(
        element("p", query ? t("Aucun résultat") : t("Aucune application ici")),
      );
    icons();
  }
  return { open, draw };
}
