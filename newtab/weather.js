import { t } from "./locale";
import { solarMode, coordinates } from "./solar";
const delay = 15 * 60 * 1000;
const consent = { data_collection: ["locationInfo"] };
const ff =
  location.protocol === "moz-extension:" && globalThis.browser?.permissions;
export const modes = {
  off: t("Désactivée"),
  live: t("Météo locale en direct"),
  cloud: t("Nuages"),
  rain: t("Pluie"),
  snow: t("Neige"),
  fog: t("Brouillard"),
  storm: t("Orage"),
};
export const mode = () => localStorage.weatherMode || "off";
export function place(solar = solarMode()) {
  return solar === "auto" ? t("Ma position") : coordinates(solar).name;
}
export async function authorize() {
  if (!ff) return true;
  try {
    return await ff.request(consent);
  } catch {
    return false;
  }
}
function key() {
  const pos =
    solarMode() === "auto"
      ? JSON.parse(localStorage.tabLocation || "null")
      : coordinates(solarMode());
  if (!pos) return null;
  return new URLSearchParams({
    latitude: pos.lat.toFixed(1),
    longitude: pos.lon.toFixed(1),
  }).toString();
}
function describe({
  weather_code: code,
  cloud_cover,
  wind_speed_10m,
  precipitation,
  temperature_2m,
}) {
  if (
    ![code, cloud_cover, wind_speed_10m, precipitation, temperature_2m].every(
      Number.isFinite,
    )
  )
    throw Error();
  const kind =
    code >= 95
      ? "storm"
      : [71, 73, 75, 77, 85, 86].includes(code)
        ? "snow"
        : code >= 51
          ? "rain"
          : code >= 45
            ? "fog"
            : code >= 2
              ? "cloud"
              : "clear";
  return {
    kind,
    cover: cloud_cover / 100,
    wind: Math.min(3, wind_speed_10m / 15),
    amount: Math.min(1, precipitation * 1.6 + 0.27),
    temp: Math.round(temperature_2m),
  };
}
function read() {
  const record = JSON.parse(localStorage.weatherRecord || "null");
  return record?.key === key() ? record : null;
}
export function weather(value = mode()) {
  if (value === "live") {
    const record = read();
    if (record?.data && Date.now() - record.at < 2 * 3600000)
      return { ...record.data, stale: !!record.error };
    return {
      kind: "off",
      label: record?.error ? t("Météo indisponible") : t("Météo…"),
    };
  }
  return { kind: value, cover: 0.8, wind: 1, amount: 0.7 };
}
export function label(w) {
  return (
    w.label ||
    (w.temp !== undefined ? w.temp + " °C · " : "") +
      (modes[w.kind] || t("Ciel dégagé")) +
      (w.stale ? t(" · En cache") : "")
  );
}
let running = false;
export async function updateWeather(redraw) {
  if (document.hidden || running || mode() !== "live" || !key()) return;
  const id = key();
  const last = read();
  if (last?.retry > Date.now()) return;
  running = true;
  try {
    if (ff && !(await ff.contains(consent))) {
      localStorage.weatherMode = "off";
      localStorage.removeItem("weatherRecord");
      redraw();
      return;
    }
    let next;
    try {
      const url =
        "https://api.open-meteo.com/v1/forecast?" +
        id +
        "&current=weather_code,cloud_cover,wind_speed_10m,precipitation,temperature_2m";
      const response = await fetch(url, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw Error();
      const data = describe((await response.json()).current);
      next = { data, at: Date.now(), retry: Date.now() + delay };
    } catch {
      next = { ...last, error: true, retry: Date.now() + 300000 };
    }
    if (mode() === "live" && id === key()) {
      localStorage.weatherRecord = JSON.stringify({ ...next, key: id });
      redraw();
    }
  } finally {
    running = false;
  }
}
export function setWeather(value) {
  localStorage.weatherMode = value;
  if (value !== "live" || !read()) localStorage.removeItem("weatherRecord");
}
