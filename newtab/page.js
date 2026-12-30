import { paint, tick, defaults as studioDefaults } from "./studio";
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
let stopLandscape;
const browserTheme = matchMedia("(prefers-color-scheme: dark)");
let draft, active;
function theme() {
  active = draft || style();
  drawProfile();
  const mode = localStorage.tabAppearance || "auto";
  const dark = mode === "auto" ? browserTheme.matches : mode === "dark";
  paint(active, dark);
  clock();
  stopLandscape?.();
  const w = meteo.weather();
  const report = $("#forecast");
  $("#attribution").hidden = meteo.mode() !== "live";
  report.hidden = meteo.mode() === "off";
  report.textContent =
    meteo.mode() === "live" ? meteo.label(w) : "Aperçu · " + meteo.label(w);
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
      : "Modifier la météo";
  document.body.classList.toggle("dark", dark);
  $("#theme").replaceChildren(icon(dark ? "sun" : "moon"));
  $("#theme").title =
    "Passer au thème " +
    (dark ? "clair" : "sombre") +
    (mode === "auto" ? " · Automatique" : "");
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
const defaults = [
  ["Gmail", "gmail", "https://mail.google.com/"],
  ["YouTube", "youtube", "https://www.youtube.com/"],
  ["Drive", "google-drive", "https://drive.google.com/"],
  ["GitHub", "github", "https://github.com/"],
  ["Wikipédia", "wikipedia", "https://fr.wikipedia.org/"],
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
let apps = JSON.parse(localStorage.tabApps || "null") || defaults,
  editing = false;
function save() {
  localStorage.tabApps = JSON.stringify(apps);
  render();
}
function render() {
  function cardFor(app, i) {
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
    const text = element(
      "span",
      element("strong", app.name),
      element("span", new URL(app.url).host),
    );
    text.className = "text";
    const card = element(editing ? "button" : "a", logo, text);
    card.className = "app";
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
    const card = cardFor(app, i);
    if (editing) {
      card.draggable = true;
      card.title = app.folder
        ? "Dossier · " + app.folder
        : "Glisser pour déplacer";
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
  $("#apps").replaceChildren(
    ...(list.length ? list : [element("p", "Ajoute ton premier raccourci.")]),
  );
  $("#manage").replaceChildren(
    icon(editing ? "check" : "pencil"),
    editing ? "Terminer" : "Gérer",
  );
  icons();
}
function editor(i) {
  const a = apps[i] || { name: "", url: "", img: "" };
  const known = logos.includes(a.img);
  modal(
    apps[i] ? "Modifier le raccourci" : "Ajouter un raccourci",
    "#editor-form",
  );
  const f = $("form");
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
      url: new URL(f.url.value).href,
      img: f.logo.value || f.image.value,
    };
    $("#search").value = "";
    save();
    dialog.close();
  };
  if (!apps[i]) return;
  $("#delete").onclick = () => {
    if (confirm("Supprimer le raccourci " + a.name + " ?")) {
      apps.splice(i, 1);
      save();
      dialog.close();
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
      dialog.close();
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
      wiki: "https://fr.wikipedia.org/w/index.php?search=",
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
    search.placeholder = "Recherche disponible dans l’extension";
    search.value = "";
    return;
  }
  api.query({ text: q, disposition: "CURRENT_TAB" });
}
$("#go").onclick = go;
document.onkeydown = (e) => {
  if (dialog.open) return;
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
  function preview() {
    document.body.classList.remove("quick-search");
    for (const input of form.querySelectorAll("select"))
      input.value = draft[input.name];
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
    theme();
  }
  form.onchange = (e) => {
    draft[e.target.name] = e.target.value;
    preview();
  };
  $("#resetStudio").onclick = () => {
    draft = {
      ...draft,
      ...studioDefaults,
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
    },
    { once: true },
  );
  preview();
};
$("#personal").onclick = () => {
  modal("Personnaliser", "#customize-form");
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
    },
  });
};
$("#settings").onclick = () => {
  modal("Réglages", "#settings-form");
  const f = $("form");

  for (const [field, min, max] of [
    [f.rise, 3, 10],
    [f.set, 15, 23],
  ])
    for (let i = min; i <= max; i++) field.add(new Option(i + " h", i));
  for (const [value, name] of Object.entries(meteo.modes))
    f.weather.add(
      new Option(
        ["live", "off"].includes(value) ? name : "Aperçu · " + name,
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
          " · Coordonnées arrondies à 0,1° envoyées à ",
        link,
        " toutes les 15 min quand la page est visible.",
      );
    } else
      $("#weatherInfo").textContent = "Simulation locale, sans requête météo.";
  }
  f.weather.onchange = showWeather;
  for (const [id, city] of Object.entries(cities))
    f.solar.add(new Option(city.name + " · selon la saison", id));
  f.solar.value = solarMode();
  function showSolar() {
    showWeather();
    const mode = f.solar.value;
    $(".sun-hours").hidden = mode !== "manual";
    $("#solarInfo").hidden = mode === "manual";
    const status =
      mode === "auto" && !localStorage.tabLocation
        ? "Autorise la localisation en enregistrant."
        : summary(mode);
    $("#solarInfo").textContent =
      status +
      (mode === "auto"
        ? (localStorage.solarRetry ? " · Dernière position connue." : "") +
          " Position arrondie au dixième de degré."
        : "");
  }
  f.solar.onchange = showSolar;
  showSolar();
  f.appearance.value = localStorage.tabAppearance || "auto";
  f.rise.value = localStorage.tabRise || "7";
  f.set.value = localStorage.tabSet || "19";
  f.seconds.value = localStorage.tabSeconds || "no";
  f.onsubmit = async (e) => {
    e.preventDefault();
    const mode = f.solar.value;
    const selected = f.weather.value;
    if (selected === "live" && !(await meteo.authorize())) {
      $("#weatherInfo").textContent =
        "Transmission non autorisée. Autorise le partage de la localisation ou choisis un aperçu.";
      return;
    }
    if (!dialog.open || !f.isConnected) return;
    let position;
    if (mode === "auto") {
      const info = $("#solarInfo"),
        submit = f.querySelector(".primary");
      info.textContent = "Recherche de ta position…";
      submit.disabled = f.solar.disabled = true;
      try {
        position = await locate(true);
      } catch {
        info.textContent =
          "Position indisponible. Autorise la localisation ou choisis une ville ou les horaires manuels. Les réglages précédents sont conservés.";
        return;
      } finally {
        submit.disabled = f.solar.disabled = false;
      }
      if (!dialog.open || !f.isConnected) return;
    }
    setMode(mode, position);
    meteo.setWeather(selected);

    localStorage.tabRise = f.rise.value;
    localStorage.tabSet = f.set.value;
    localStorage.tabAppearance = f.appearance.value;
    localStorage.tabSeconds = f.seconds.value;
    theme();
    meteo.updateWeather(theme);
    $("#seconds").hidden = f.seconds.value !== "yes";
    dialog.close();
  };
};
$("#seconds").hidden = localStorage.tabSeconds !== "yes";
window.onstorage = (e) => {
  if (e.key === "tabApps") {
    apps = JSON.parse(e.newValue) || defaults;
    render();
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
};
render();

$("#forecast").onclick = () => {
  $("#settings").click();
  $("form").weather.focus();
};
