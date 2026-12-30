import { library } from "./library";
import { initTools } from "./tools";
import { t, locale, translate } from "./locale";
import { thumbnails, paint, tick, defaults as studioDefaults } from "./studio";
import { style, store, drawProfile, customize } from "./themes";
import * as meteo from "./weather";
import {
  cities,
  solarMode,
  summary,
  locate,
  refreshLocation,
  setMode,
} from "./solar";
import {
  createIcons,
  LayoutGrid,
  Pin,
  Folder,
  Archive,
  Compass,
  Timer,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  ArrowLeft,
  Trash2,
  NotebookPen,
  SlidersHorizontal,
  ArrowUpRight,
  Search,
  Palette,
  CloudRain,
  Snowflake,
  CloudFog,
  CloudLightning,
  Cloud,
  Upload,
  Download,
  Moon,
  Clock,
  Sunrise,
  Sunset,
  Sun,
  Settings,
  LayoutDashboard,
  ArrowRight,
  Pencil,
  Plus,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide";
import { landscape } from "./panorama";
const icons = () =>
  createIcons({
    icons: {
      LayoutGrid,
      Pin,
      Folder,
      Archive,
      Compass,
      Timer,
      Play,
      Pause,
      SkipForward,
      RotateCcw,
      ArrowLeft,
      Trash2,
      NotebookPen,
      SlidersHorizontal,
      ArrowUpRight,
      Search,
      Palette,
      CloudRain,
      Snowflake,
      CloudFog,
      CloudLightning,
      Cloud,
      Upload,
      Download,
      Moon,
      Clock,
      Sunrise,
      Sunset,
      Sun,
      Settings,
      LayoutDashboard,
      ArrowRight,
      Pencil,
      Plus,
      X,
      Check,
      ChevronLeft,
      ChevronRight,
    },
  });
const $ = (s) => document.querySelector(s);
function element(tag, ...children) {
  const el = document.createElement(tag);
  el.append(...children);
  return el;
}
function icon(name) {
  const el = element("i");
  el.dataset.lucide = name;
  return el;
}
translate(document);
let stopLandscape;
const browserTheme = matchMedia("(prefers-color-scheme: dark)");
let draft, active;
function theme() {
  active = draft ? { ...draft } : style();
  drawProfile();
  const mode = active.appearance;
  const dark = mode === "auto" ? browserTheme.matches : mode === "dark";
  paint(active, dark);
  clock();
  stopLandscape?.();
  const w = meteo.weather();
  const report = $("#forecast");
  $("#attribution").hidden = meteo.mode() !== "live";
  report.hidden = meteo.mode() === "off";
  report.textContent =
    meteo.mode() === "live" ? meteo.label(w) : t("Aperçu · ") + meteo.label(w);
  let lastSymbol;
  stopLandscape = landscape($("canvas"), dark, w, (night) => {
    if (report.hidden) return;
    const symbol =
      {
        cloud: "cloud",
        rain: "cloud-rain",
        storm: "cloud-lightning",
        snow: "snowflake",
        fog: "cloud-fog",
        clear: night ? "moon" : "sun",
      }[w.kind] || "cloud";
    if (symbol === lastSymbol) return;
    lastSymbol = symbol;
    report.firstElementChild?.remove();
    report.prepend(icon(symbol));
    icons();
  });
  report.title =
    meteo.mode() === "live"
      ? meteo.place() + " · Open-Meteo"
      : t("Modifier la météo");
  document.body.classList.toggle("dark", dark);
  if (active.scene === "hide") stopLandscape();
  $("#theme").replaceChildren(icon(dark ? "sun" : "moon"));
  $("#theme").title =
    (dark ? t("Passer au thème clair") : t("Passer au thème sombre")) +
    (mode === "auto" ? " · " + t("Automatique") : "");
  icons();
}
theme();
const updatePosition = async () => {
  await refreshLocation(theme);
  await meteo.updateWeather(theme);
};
updatePosition();
document.addEventListener("visibilitychange", updatePosition);
setInterval(updatePosition, 60000);
browserTheme.addEventListener("change", () => {
  if ((localStorage.tabAppearance || "auto") === "auto") theme();
});
$("#theme").onclick = () => {
  localStorage.tabAppearance = document.body.classList.contains("dark")
    ? "light"
    : "dark";
  theme();
};
function clock() {
  tick(active, new Date());
}
setInterval(clock, 1000);
const dialog = $("dialog");
function modal(title, selector) {
  $("#title").textContent = title;
  $("#body").replaceChildren($(selector).content.cloneNode(true));
  icons();
  if (!dialog.open) dialog.showModal();
}
$("#close").onclick = () => dialog.close();
initTools();
const defaults = [
  ["Gmail", "gmail", "https://mail.google.com/"],
  ["YouTube", "youtube", "https://www.youtube.com/"],
  ["Drive", "google-drive", "https://drive.google.com/"],
  ["GitHub", "github", "https://github.com/"],
  [t("Wikipédia"), "wikipedia", "https://" + locale + ".wikipedia.org/"],
  ["Spotify", "spotify", "https://open.spotify.com/"],
].map(([name, img, url]) => ({ name, img, url }));
const samples = [
  ...defaults,
  ...[
    ["Reddit", "reddit"],
    ["Portainer", "portainer"],
    ["Grafana", "grafana"],
    ["Uptime Kuma", "uptime-kuma"],
    ["Nextcloud", "nextcloud"],
    ["Jellyfin", "jellyfin"],
    ["Immich", "immich"],
    ["Vaultwarden", "vaultwarden"],
    ["AdGuard Home", "adguard-home"],
    ["Home Assistant", "home-assistant"],
    ["Proxmox", "proxmox"],
    ["OVHcloud", "ovh"],
    ["Plex", "plex"],
  ].map(([name, img]) => ({ name, img })),
];
const logos = samples.map((a) => a.img);
let apps =
    JSON.parse(localStorage.tabApps || "null") || structuredClone(defaults),
  editing = false;
let page = 0;
function save() {
  localStorage.tabApps = JSON.stringify(apps);
  render();
}
function appLogo(app) {
  const logo = element("span", app.name[0].toUpperCase());
  logo.className = "logo";
  if (app.img) {
    const img = new Image();
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.onerror = () => (logo.textContent = app.name[0].toUpperCase());
    img.src = logos.includes(app.img) ? "icons/" + app.img + ".svg" : app.img;
    logo.replaceChildren(img);
  }
  return logo;
}
function render() {
  function cardFor(app, i) {
    const logo = appLogo(app);
    const text = element(
      "span",
      element("strong", app.name),
      element("span", new URL(app.url).host),
    );
    text.className = "text";
    const card = element(editing ? "button" : "a", logo, text);
    card.className = "app";
    card.title = app.name;
    if (editing) {
      card.append(icon("pencil"));
      card.onclick = () => editor(i);
    } else {
      card.rel = "noopener noreferrer";
      card.href = app.url;
    }
    return card;
  }
  const groups = new Map(),
    list = [];
  let dragged;
  apps.forEach((app, i) => {
    if (app.pinned === false) return;
    const card = cardFor(app, i);
    if (editing) {
      card.draggable = true;
      card.setAttribute("aria-label", app.name);
      card.title = app.folder
        ? t("Dossier · ") + app.folder
        : t("Glisser pour déplacer");
      card.ondragstart = (e) => {
        dragged = i;
        e.dataTransfer.setData("text/plain", app.name);
      };
      card.ondragend = () => {
        dragged = undefined;
        card.classList.remove("target");
      };
      card.ondragover = (e) => {
        if (dragged !== undefined) {
          e.preventDefault();
          card.classList.add("target");
        }
      };
      card.ondragleave = () => card.classList.remove("target");
      card.ondrop = (e) => {
        e.preventDefault();
        if (dragged === undefined) return;
        apps.splice(i, 0, ...apps.splice(dragged, 1));
        save();
      };
    }
    if (editing && app.folder)
      card.querySelector(".text span").textContent = app.folder;
    if (editing || !app.folder) {
      list.push(card);
      return;
    }
    if (!groups.has(app.folder)) {
      const members = [],
        grid = element("span"),
        text = element("span", element("strong", app.folder));
      grid.className = "logo mosaic";
      text.className = "text";
      const folder = element("button", grid, text);
      folder.className = "app folder";
      folder.onclick = () => {
        modal(app.folder, "#folder-template");
        $("#folderApps").replaceChildren(...members);
      };
      groups.set(app.folder, { members, grid });
      list.push(folder);
    }
    const { members, grid } = groups.get(app.folder);
    members.push(card);
    if (members.length <= 4)
      grid.append(card.querySelector(".logo").cloneNode(true));
  });
  const paging = !editing && active.paging === "yes";
  const columns =
    innerWidth < 601 ? 3 : innerWidth < 740 ? 6 : Number(active.columns);
  const pages = paging ? Math.ceil(list.length / columns) : 1;
  page = Math.max(0, Math.min(page, pages - 1));
  const controls = $("#pages");
  controls.hidden = pages <= 1;
  controls.replaceChildren();
  if (pages > 1) {
    for (const dir of [-1, 1]) {
      const btn = element(
        "button",
        icon(dir < 0 ? "chevron-left" : "chevron-right"),
      );
      btn.title = t(dir < 0 ? "Reculer" : "Avancer");
      btn.onclick = () => {
        page = (page + dir + pages) % pages;
        render();
      };
      controls.append(btn);
      if (dir < 0) controls.append(element("span", page + 1 + " / " + pages));
    }
  }
  const visible = paging
    ? list.slice(page * columns, (page + 1) * columns)
    : list;
  $("#apps").replaceChildren(...visible);
  if (!visible.length) {
    const empty = element("button", icon("pin"), t("Choisir mes applications"));
    empty.onclick = appLibrary.open;
    empty.className = "chooseApps";
    $("#apps").append(empty);
  }
  if (!list.length) editing = false;
  $("#manage").hidden = !list.length;
  $("#manage").replaceChildren(
    icon(editing ? "check" : "pencil"),
    editing ? t("Terminer") : t("Gérer"),
  );
  icons();
}
const appLibrary = library({
  read: () => apps,
  save,
  edit: editor,
  samples,
  logo: appLogo,
  modal,
  element,
  icon,
  icons,
});
$("#allApps").onclick = $("#library").onclick = appLibrary.open;
window.addEventListener("resize", () => {
  if (active.paging === "yes") render();
});
function editor(i, done = () => dialog.close(), sample = {}) {
  const a = apps[i] || { name: "", url: "", img: "", ...sample };
  const known = logos.includes(a.img);
  modal(
    apps[i] ? t("Modifier le raccourci") : t("Ajouter un raccourci"),
    "#editor-form",
  );
  const f = $("form");
  f.pinned.checked = a.pinned !== false;
  f.label.value = a.name;
  f.folder.value = a.folder || "";
  for (const name of new Set(apps.map((a) => a.folder).filter(Boolean)))
    $("#folders").append(new Option(name, name));
  f.url.value = a.url;
  f.image.value = known ? "" : a.img;
  for (const sample of samples) f.logo.add(new Option(sample.name, sample.img));
  f.logo.value = known ? a.img : "";
  if (!apps[i])
    f.querySelectorAll(".actions button[type=button]").forEach((b) =>
      b.remove(),
    );

  function custom() {
    $("#custom").hidden = !!f.logo.value;
    f.image.disabled = !!f.logo.value;
  }
  f.logo.onchange = custom;
  custom();
  f.onsubmit = (e) => {
    e.preventDefault();
    const name = f.label.value.trim();
    if (!name || !URL.canParse(f.url.value)) return;
    apps[i] = {
      name,
      folder: f.folder.value.trim(),
      pinned: f.pinned.checked,
      url: new URL(f.url.value).href,
      img: f.logo.value || f.image.value,
    };
    $("#search").value = "";
    save();
    done();
  };
  if (!apps[i]) return;
  $("#delete").onclick = () => {
    if (confirm(t("Supprimer le raccourci ") + a.name + " ?")) {
      apps.splice(i, 1);
      save();
      done();
    }
  };
  for (let [id, j] of [
    ["#prev", i - 1],
    ["#next", i + 1],
  ]) {
    $(id).disabled = !apps[j];
    $(id).onclick = () => {
      [apps[i], apps[j]] = [apps[j], apps[i]];
      save();
      done();
    };
  }
}
$("#manage").onclick = () => {
  editing = !editing;
  render();
};
$("#add").onclick = () => editor(apps.length);
const search = $("#search"),
  suggestions = $("#suggestions");
function dismiss() {
  suggestions.hidden = true;
}
document.addEventListener("click", (e) => {
  if (!e.target.closest(".bar")) dismiss();
});
const matching = () =>
  apps.filter((a) =>
    a.name.toLowerCase().includes(search.value.trim().toLowerCase()),
  );
let selected = -1;
function suggest() {
  dismiss();
  selected = -1;
  if (!search.value.trim()) return;
  suggestions.replaceChildren(
    ...matching()
      .slice(0, 4)
      .map((app) => {
        const link = element("a", icon("arrow-up-right"), app.name);
        link.href = app.url;
        return link;
      }),
  );
  suggestions.hidden = !suggestions.children.length;
  icons();
}
search.oninput = search.onfocus = suggest;
function destination(q) {
  const match = q.match(/^!(yt|gh|wiki)\s+(.+)$/i);
  if (match) {
    const bases = {
      yt: "https://www.youtube.com/results?search_query=",
      gh: "https://github.com/search?q=",
      wiki: "https://" + locale + ".wikipedia.org/w/index.php?search=",
    };
    return bases[match[1].toLowerCase()] + encodeURIComponent(match[2]);
  }
  if (/^https?:\/\//i.test(q) && URL.canParse(q)) return q;
  if (
    /^(localhost|(?:[\w-]+\.)+[a-z]{2,}|(?:\d+\.){3}\d+)(:\d+)?([/?#]\S*)?$/i.test(
      q,
    )
  ) {
    const url = (/^(localhost|\d+\.)/.test(q) ? "http" : "https") + "://" + q;
    if (URL.canParse(url)) return url;
  }
  return null;
}
function go() {
  const q = search.value.trim();
  if (!q) return search.focus();
  if (selected >= 0 && !suggestions.hidden)
    return suggestions.children[selected].click();
  const url = destination(q);
  if (url) return location.assign(url);
  const api = globalThis.browser?.search ?? globalThis.chrome?.search;
  if (!api) {
    search.placeholder = t("Recherche disponible dans l’extension");
    search.value = "";
    return;
  }
  api.query({ text: q, disposition: "CURRENT_TAB" });
}
$("#go").onclick = go;
document.onkeydown = (e) => {
  if (dialog.open || !$("#workbench").hidden || e.defaultPrevented) return;
  if (e.key === "Escape") {
    dismiss();
    search.blur();
    document.body.classList.remove("quick-search");
  }
  if (
    ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
    (e.key === "/" && document.activeElement !== search)
  ) {
    e.preventDefault();
    document.body.classList.add("quick-search");
    search.select();
    search.focus();
  }
  if (document.activeElement !== search) return;
  if (e.key === "Enter" && !e.isComposing) go();
  if (!suggestions.hidden && ["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    const n = suggestions.children.length;
    selected = (selected + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
    [...suggestions.children].forEach((a, i) =>
      a.classList.toggle("active", i === selected),
    );
  }
};
$("#studio").onclick = () => {
  modal("Studio", "#studio-template");
  const form = $("#studioForm");
  draft = style();
  thumbnails(form);
  const zones = form.elements.worldZone;
  for (const zone of Intl.supportedValuesOf("timeZone"))
    zones.add(new Option(zone.replaceAll("_", " "), zone));
  const tabs = form.querySelectorAll("[data-panel]");
  function openPanel(tab) {
    for (const b of tabs) {
      b.setAttribute("aria-pressed", b === tab);
      document.getElementById(b.dataset.panel).hidden = b !== tab;
    }
  }
  for (const tab of tabs) tab.onclick = () => openPanel(tab);
  openPanel(tabs[0]);
  form.elements.customColor.oninput = (e) => {
    draft.accent = "custom";
    draft.customColor = e.target.value;
    preview();
  };
  function preview() {
    document.body.classList.remove("quick-search");
    const analog = draft.dial === "analog";
    for (const key of ["fontStyle", "faceStyle", "date"]) {
      form
        .querySelector('[data-choice="' + key + '"]')
        .closest("fieldset").hidden =
        key === "date"
          ? draft.date === "none"
          : key === "fontStyle"
            ? analog
            : !analog;
    }
    form.elements.format.closest("label").hidden = analog;
    form.elements.events.closest("label").hidden = draft.motion === "still";
    $("#landscapeControls").hidden = draft.scene === "hide";
    $("#pinControls").hidden = !["all", "apps"].includes(draft.layout);
    zones.hidden = draft.zone === "off";
    zones.value = draft.zone;
    form.elements.customColor.value = draft.customColor;
    for (const toggle of form.querySelectorAll("[data-off]"))
      toggle.checked = draft[toggle.name] !== toggle.dataset.off;
    form.elements.showApps.checked = ["all", "apps"].includes(draft.layout);
    form.elements.showSearch.checked = ["all", "search"].includes(draft.layout);
    for (const button of form.querySelectorAll("[data-choice]")) {
      button.setAttribute(
        "aria-pressed",
        draft[button.dataset.choice] === button.value,
      );
      button.onclick = () => {
        draft[button.dataset.choice] = button.value;
        preview();
      };
    }
    for (const b of form.querySelectorAll(
      "[data-preset],[data-accent],[data-dial]",
    )) {
      const key = b.dataset.preset
        ? "palette"
        : b.dataset.dial
          ? "dial"
          : "accent";
      const value = b.dataset.preset || b.dataset.dial || b.dataset.accent;
      b.setAttribute("aria-pressed", draft[key] === value);
      b.onclick = () => {
        draft[key] = value;
        preview();
      };
    }
    const redraw =
      active.paging !== draft.paging || active.columns !== draft.columns;
    theme();
    if (redraw) render();
  }
  form.onchange = (e) => {
    if (e.target.name === "customColor") draft.accent = "custom";
    const input = e.target;
    if (["showSearch", "showApps"].includes(input.name)) {
      const a = form.elements.showApps.checked,
        b = form.elements.showSearch.checked;
      draft.layout = a ? (b ? "all" : "apps") : b ? "search" : "minimal";
    } else if (input === zones) draft.zone = input.value;
    else if (input.type === "checkbox")
      draft[input.name] = input.checked ? input.dataset.on : input.dataset.off;
    else draft[input.name] = input.value;
    preview();
  };

  let openApps = false;

  $("#resetStudio").onclick = () => {
    draft = {
      ...draft,
      ...studioDefaults,
      appearance: "auto",
      shape: "soft",
      palette: "original",
      motion: "auto",
      seconds: "no",
    };
    preview();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      store({ style: draft });
      openApps = e.submitter?.id === "configureApps";
      dialog.close();
    } catch (err) {
      form.querySelector("[role=status]").textContent = err.message;
    }
  };
  dialog.addEventListener(
    "close",
    () => {
      draft = undefined;
      theme();
      render();
      if (openApps) appLibrary.open();
    },
    { once: true },
  );
  preview();
};
$("#personal").onclick = () => {
  modal(t("Personnaliser"), "#customize-form");
  customize({
    apps,
    logos,

    apply(data) {
      if (data.apps) {
        apps = data.apps;
        editing = false;

        search.value = "";
        render();
      }
      $("#seconds").hidden = data.style.seconds !== "yes";
      theme();
      render();
    },
  });
};
$("#settings").onclick = () => {
  modal(t("Réglages"), "#settings-form");
  const f = $("form");

  for (const [field, min, max] of [
    [f.rise, 3, 10],
    [f.set, 15, 23],
  ])
    for (let i = min; i <= max; i++)
      field.add(new Option(String(i).padStart(2, "0") + ":00", i));
  for (const [value, name] of Object.entries(meteo.modes))
    f.weather.add(
      new Option(
        ["live", "off"].includes(value) ? name : t("Aperçu · ") + name,
        value,
      ),
    );

  f.weather.value = meteo.mode();
  function showWeather() {
    const value = f.weather.value;
    $("#weatherInfo").hidden = value === "off";
    if (value === "live") {
      const link = element("a", "Open-Meteo");
      link.href = "https://open-meteo.com/";
      link.target = "_blank";
      link.rel = "noreferrer";
      $("#weatherInfo").replaceChildren(
        meteo.place(f.solar.value) +
          t(" · Coordonnées arrondies à 0,1° envoyées à "),
        link,
        t(" toutes les 15 min quand la page est visible."),
      );
    } else
      $("#weatherInfo").textContent = t(
        "Simulation locale, sans requête météo.",
      );
  }
  f.weather.onchange = showWeather;
  for (const [id, city] of Object.entries(cities))
    f.solar.add(new Option(city.name + t(" · selon la saison"), id));
  f.solar.value = solarMode();
  function showSolar() {
    showWeather();
    const mode = f.solar.value;
    $(".sun-hours").hidden = mode !== "manual";
    $("#solarInfo").hidden = mode === "manual";
    const status =
      mode === "auto" && !localStorage.tabLocation
        ? t("Autorise la localisation en enregistrant.")
        : summary(mode);
    $("#solarInfo").textContent =
      status +
      (mode === "auto"
        ? (localStorage.solarRetry ? t(" · Dernière position connue.") : "") +
          t(" Position arrondie au dixième de degré.")
        : "");
  }
  f.solar.onchange = showSolar;
  showSolar();
  f.language.value = localStorage.horizonLanguage || "auto";
  f.appearance.value = localStorage.tabAppearance || "auto";
  f.rise.value = localStorage.tabRise || "7";
  f.set.value = localStorage.tabSet || "19";
  f.seconds.value = localStorage.tabSeconds || "no";
  f.onsubmit = async (e) => {
    e.preventDefault();
    const mode = f.solar.value;
    const selected = f.weather.value;
    if (selected === "live" && !(await meteo.authorize())) {
      $("#weatherInfo").textContent = t(
        "Transmission non autorisée. Autorise le partage de la localisation ou choisis un aperçu.",
      );
      return;
    }
    if (!dialog.open || !f.isConnected) return;
    let position;
    if (mode === "auto") {
      const info = $("#solarInfo"),
        submit = f.querySelector(".primary");
      info.textContent = t("Recherche de ta position…");
      submit.disabled = f.solar.disabled = true;
      try {
        position = await locate(true);
      } catch {
        info.textContent = t(
          "Position indisponible. Autorise la localisation ou choisis une ville ou les horaires manuels. Les réglages précédents sont conservés.",
        );
        return;
      } finally {
        submit.disabled = f.solar.disabled = false;
      }
      if (!dialog.open || !f.isConnected) return;
    }
    setMode(mode, position);
    meteo.setWeather(selected);

    const changeLanguage =
      f.language.value !== (localStorage.horizonLanguage || "auto");
    localStorage.tabRise = f.rise.value;
    localStorage.tabSet = f.set.value;
    localStorage.tabAppearance = f.appearance.value;
    localStorage.tabSeconds = f.seconds.value;
    theme();
    meteo.updateWeather(theme);
    $("#seconds").hidden = f.seconds.value !== "yes";
    if (changeLanguage) {
      localStorage.horizonLanguage = f.language.value;
      location.reload();
    }
    dialog.close();
  };
};
$("#seconds").hidden = localStorage.tabSeconds !== "yes";
window.onstorage = (e) => {
  if (e.key === "horizonLanguage" && !dialog.open) location.reload();
  if (e.key === "tabApps") {
    apps = JSON.parse(e.newValue) || structuredClone(defaults);
    render();
    appLibrary.draw();
  }
  if (
    [
      "weatherMode",
      "weatherRecord",
      "tabAppearance",
      "tabRise",
      "tabSet",
      "solarMode",
      "tabLocation",
    ].includes(e.key)
  )
    theme();

  if (
    [
      "tabStudio",
      "tabDashboard",
      "tabProfile",
      "tabPalette",
      "tabMotion",
      "tabShape",
    ].includes(e.key)
  )
    theme();
  if (e.key === "tabSeconds") theme();
  if (e.key === "tabStudio") render();
};
render();

$("#forecast").onclick = () => {
  $("#settings").click();
  $("form").weather.focus();
};
