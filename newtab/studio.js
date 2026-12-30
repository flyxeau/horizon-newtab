import { locale } from "./locale";
import { coordinates, solarMode } from "./solar";

export const options = {
  faceStyle: ["markers", "numbers", "bare"],
  showTools: ["yes", "no"],
  showIdentity: ["yes", "no"],
  paging: ["yes", "no"],
  columns: ["6", "4", "5", "7", "8"],
  density: ["normal", "compact", "big"],
  labels: ["yes", "no"],
  fontStyle: ["default", "serif", "bold", "thin"],
  zone: ["off", ...Intl.supportedValuesOf("timeZone")],
  customColor: ["#719afe"],
  scene: ["show", "hide"],
  stars: ["show", "hide"],
  season: ["classic", "auto", "spring", "summer", "autumn", "winter"],
  dial: ["mono", "modern", "split", "analog"],
  size: ["normal", "small", "large"],
  format: ["24", "12"],
  date: ["full", "short", "none"],
  height: ["100", "85", "115", "130"],
  accent: ["default", "mint", "rose", "amber", "blue", "violet", "custom"],
  layout: ["all", "search", "minimal", "apps"],
  moon: ["full", "real"],
  events: ["yes", "no"],
};
export const defaults = Object.fromEntries(
  Object.entries(options).map(([k, v]) => [k, v[0]]),
);
export const stored = () => ({
  ...defaults,
  ...JSON.parse(localStorage.tabStudio || "{}"),
});
export function season(value, now = new Date()) {
  if (value !== "auto") return value;
  const south = coordinates(solarMode()).lat < 0;
  return ["winter", "spring", "summer", "autumn"][
    (Math.floor((now.getMonth() + 1) / 3) + (south ? 2 : 0)) % 4
  ];
}
const accents = {
  mint: ["#21705b", "#8bd5b6"],
  rose: ["#a2365c", "#ffacbd"],
  amber: ["#91450e", "#ffbd80"],
  blue: ["#225eac", "#9dd9ff"],
  violet: ["#7046b1", "#ceafff"],
};
export function paint(s, dark) {
  const b = document.body;
  for (const key of [
    "showTools",
    "showIdentity",
    "faceStyle",
    "density",
    "labels",
    "fontStyle",
    "scene",
    "stars",
    "dial",
    "size",
    "layout",
    "palette",
    "moon",
    "events",
    "motion",
  ])
    b.dataset[key] = s[key];
  b.dataset.season = season(s.season);
  b.style.setProperty("--zoom", Number(s.height) / 100);
  b.style.setProperty("--columns", s.columns);
  const color =
    s.accent === "custom" ? s.customColor : accents[s.accent]?.[+dark] || "";
  b.style.setProperty("--accent", color);
  b.dataset.accent = s.accent;
  b.style.setProperty("--button-ink", "");
  if (s.accent === "custom") {
    const [r, g, bl] = color
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255);
    b.style.setProperty(
      "--button-ink",
      0.2126 * r ** 2.2 + 0.7152 * g ** 2.2 + 0.0722 * bl ** 2.2 > 0.18
        ? "#090909"
        : "#fff",
    );
  }
  if (s.dial === "analog") {
    if (!document.querySelector("#ticks").childElementCount) makeFace();
    // Leave room inside the numeral ring, even on the smallest dial.
    const numbered = s.faceStyle === "numbers";
    for (const [id, length] of [
      ["hour", numbered ? 20 : 26],
      ["minute", numbered ? 29 : 40],
      ["second", numbered ? 31 : 44],
    ])
      document.getElementById(id).setAttribute("y2", -length);
  }
  zoneFormat =
    s.zone === "off"
      ? null
      : new Intl.DateTimeFormat(locale, {
          timeZone: s.zone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: s.format === "12",
        });
  document.querySelector("#seconds").hidden = s.seconds !== "yes";
}
let zoneFormat;
function makeFace() {
  function svg(name, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  }
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    document.querySelector("#ticks").append(
      svg("line", {
        y1: -52,
        y2: major ? -46 : -50,
        transform: "rotate(" + i * 6 + ")",
        "stroke-width": major ? 2 : 1,
        opacity: major ? 1 : 0.4,
        class: major ? "major" : "minor",
      }),
    );
    if (major) {
      const theta = (i * Math.PI) / 30;
      const n = svg("text", {
        x: 38 * Math.sin(theta),
        y: -38 * Math.cos(theta),
      });
      n.textContent = i / 5 || 12;
      document.querySelector("#numbers").append(n);
    }
  }
}
export function tick(s, d) {
  const $ = (q) => document.querySelector(q);
  const h = d.getHours(),
    m = d.getMinutes(),
    sec = d.getSeconds();
  const digits = (v) => String(v).padStart(2, "0");
  const hour = s.format === "12" ? h % 12 || 12 : h;
  const time = digits(hour) + ":" + digits(m);
  $("#time").textContent = time;
  $("#seconds").textContent = ":" + digits(sec);
  $("#period").textContent = s.format === "12" ? (h < 12 ? "AM" : "PM") : "";
  $("h1").setAttribute("aria-label", time + $("#period").textContent);
  if (s.dial === "split") {
    $("#hours").textContent = digits(hour);
    $("#minutes").textContent = digits(m);
  }
  if (s.dial === "analog") {
    for (const [id, angle] of [
      ["hour", (h % 12) * 30 + m / 2 + sec / 120],
      ["minute", m * 6 + sec / 10],
      ["second", sec * 6],
    ])
      $("#" + id).setAttribute("transform", "rotate(" + angle + ")");
    $("#second").toggleAttribute("hidden", s.seconds !== "yes");
  }
  $("#world").hidden = !zoneFormat;
  if (zoneFormat)
    $("#world").textContent =
      s.zone.split("/").pop().replaceAll("_", " ") +
      "  ·  " +
      zoneFormat.format(d);
  $("#date").hidden = s.date === "none";
  $("#date").textContent = d.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: s.date === "full" ? "numeric" : undefined,
  });
}

// Tiny offline swatches, drawn once per Studio visit.
export function thumbnails(form) {
  const colors = {
    classic: ["#7db1db", "#ffdda4", "#497399", "#22435f"],
    auto: ["#8879b7", "#ffd099", "#704e82", "#39284f"],
    spring: ["#ffcde2", "#fff0bb", "#bf7596", "#733a67"],
    summer: ["#5cb9a5", "#f8eba1", "#387769", "#12443f"],
    autumn: ["#dc6c56", "#ffc360", "#9c4740", "#582637"],
    winter: ["#314875", "#adcff6", "#788fc2", "#203359"],
  };
  for (const b of form.querySelectorAll("[data-choice=season]")) {
    const canvas = document.createElement("canvas");
    canvas.width = 80;
    canvas.height = 34;
    const c = canvas.getContext("2d");
    const [sky, light, ridge, tree] = colors[b.value];
    const g = c.createLinearGradient(0, 0, 0, 27);
    g.addColorStop(0, sky);
    g.addColorStop(1, light);
    c.fillStyle = g;
    c.fillRect(0, 0, 80, 34);
    c.fillStyle = "#fff3cd";
    for (let y = -5; y <= 5; y++) {
      const r = Math.round(Math.sqrt(27 - y * y));
      c.fillRect(46 - r, 14 + y, r * 2 + 1, 1);
    }
    for (let x = 0; x < 80; x++) {
      const y = Math.round(
        12 +
          Math.min(Math.abs(x - 14), Math.abs(x - 66), Math.abs(x - 33) + 7) *
            0.72 +
          Math.sin(x * 2) * 0.7,
      );
      c.fillStyle = ridge;
      c.fillRect(x, y, 1, 34 - y);
      if (b.value === "winter" && y < 17) {
        c.fillStyle = "#e1edff";
        c.fillRect(x, y, 1, 2);
      }
      c.fillStyle = tree;
      c.fillRect(
        x,
        Math.floor(
          31 - 12 * Math.abs((x - 40) / 40) - Math.abs(Math.sin(x * 4)) * 5,
        ),
        1,
        30,
      );
    }
    b.prepend(canvas);
  }
}
