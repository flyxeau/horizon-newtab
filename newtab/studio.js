import { coordinates, solarMode } from "./solar";

export const options = {
  season: ["classic", "auto", "spring", "summer", "autumn", "winter"],
  dial: ["mono", "modern", "split", "analog"],
  size: ["normal", "small", "large"],
  format: ["24", "12"],
  date: ["full", "short", "none"],
  height: ["100", "85", "115", "130"],
  accent: ["default", "mint", "rose", "amber", "blue", "violet"],
  layout: ["all", "search", "minimal"],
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
  b.style.setProperty("--accent", accents[s.accent]?.[+dark] || "");
  document.querySelector("#seconds").hidden = s.seconds !== "yes";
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
      ["hour", h * 30 + m / 2],
      ["minute", m * 6 + sec / 10],
      ["second", sec * 6],
    ])
      $("#" + id).style.transform = "rotate(" + angle + "deg)";
    $("#second").hidden = s.seconds !== "yes";
  }
  $("#date").hidden = s.date === "none";
  $("#date").textContent = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: s.date === "full" ? "numeric" : undefined,
  });
}
