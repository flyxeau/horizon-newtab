import { t, locale } from "./locale";
import { getTimes, getPosition } from "suncalc";
const hour = 3600000;
export const cities = {
  paris: { name: "Paris", lat: 48.86, lon: 2.35 },
  lille: { name: "Lille", lat: 50.63, lon: 3.06 },
  lyon: { name: "Lyon", lat: 45.76, lon: 4.84 },
  marseille: { name: "Marseille", lat: 43.3, lon: 5.37 },
  bruxelles: { name: "Bruxelles", lat: 50.85, lon: 4.35 },
  geneve: { name: "Genève", lat: 46.2, lon: 6.14 },
  montreal: { name: "Montréal", lat: 45.5, lon: -73.57 },
};
export function solarMode() {
  return localStorage.solarMode || "manual";
}
function saved() {
  return JSON.parse(localStorage.tabLocation || "null");
}
export function coordinates(mode) {
  return (mode === "auto" && saved()) || cities[mode] || cities.paris;
}
let cache;
function events(now, mode) {
  const { lat, lon } = coordinates(mode);
  const key = [lat, lon, now.toDateString(), now.getTimezoneOffset()].join("/");
  if (cache?.key === key) return cache;
  const days = [-1, 0, 1].map((offset) => {
    const noon = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset,
      12,
    );
    return getTimes(noon, lat, lon, 0, -noon.getTimezoneOffset());
  });
  const sorted = days
    .flatMap(({ sunrise, sunset }) => [
      { time: sunrise, rise: true },
      { time: sunset, rise: false },
    ])
    .filter((e) => e.time)
    .sort((a, b) => a.time - b.time);
  return (cache = { key, sorted, today: days[1], lat, lon });
}
export function solarPhase(now) {
  const mode = solarMode();
  const h = now.getHours() + now.getMinutes() / 60;
  if (mode === "manual") {
    const rise = Number(localStorage.tabRise || 7),
      set = Number(localStorage.tabSet || 19);
    const morning = h < (rise + set) / 2;
    return {
      morning,
      delta: morning ? h - rise : set - h,
      dayProgress: Math.max(0, Math.min(1, (h - rise) / (set - rise))),
      nightProgress: ((h - set + 24) % 24) / (24 - set + rise),
    };
  }
  const { sorted, lat, lon } = events(now, mode);
  const next = sorted.findIndex((e) => e.time > now);
  const prev = sorted[next - 1],
    after = sorted[next];
  if (!prev || !after || prev.rise === after.rise) {
    const day = getPosition(now, lat, lon).altitude > -0.3;
    return {
      morning: h < 12,
      delta: day ? 3 : -3,
      dayProgress: h / 24,
      nightProgress: ((h + 12) % 24) / 24,
    };
  }
  const since = now - prev.time,
    until = after.time - now;
  const progress = since / (since + until);
  const morning = since < until ? prev.rise : after.rise;
  return {
    morning,
    delta: ((prev.rise ? 1 : -1) * Math.min(since, until)) / hour,
    dayProgress: prev.rise ? progress : morning ? 0 : 1,
    nightProgress: prev.rise ? 0 : progress,
  };
}
export function summary(mode) {
  const now = new Date();
  const {
    today: { sunrise, sunset },
    lat,
    lon,
  } = events(now, mode);
  const format = (d) =>
    d
      ? d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
      : "—";
  const place =
    mode === "auto" && saved() ? t("Ma position") : coordinates(mode).name;
  const times =
    sunrise || sunset
      ? t("Lever ") + format(sunrise) + t(" · Coucher ") + format(sunset)
      : getPosition(now, lat, lon).altitude > -0.3
        ? t("Jour polaire")
        : t("Nuit polaire");
  return place + " · " + times;
}
const ext = globalThis.chrome?.permissions;

export async function locate(interactive) {
  if (
    !ext &&
    !interactive &&
    (await navigator.permissions.query({ name: "geolocation" })).state !==
      "granted"
  ) {
    throw new Error("Permission absente");
  }
  const { coords } = await new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 10000,
      maximumAge: 300000,
      enableHighAccuracy: false,
    }),
  );
  return {
    lat: Math.round(coords.latitude * 10) / 10,
    lon: Math.round(coords.longitude * 10) / 10,
    stamp: Date.now(),
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
export function setMode(mode, position) {
  if (position) localStorage.tabLocation = JSON.stringify(position);
  localStorage.solarMode = mode;
  if (mode !== "auto") {
    localStorage.removeItem("tabLocation");
  }
  localStorage.removeItem("solarRetry");
}
let pending = false;
export async function refreshLocation(redraw) {
  if (pending || document.hidden || solarMode() !== "auto") return;
  const last = saved();
  if (Date.now() < Number(localStorage.solarRetry || 0)) return;
  if (
    last &&
    Date.now() - last.stamp < 6 * hour &&
    last.zone === Intl.DateTimeFormat().resolvedOptions().timeZone
  )
    return;
  pending = true;
  try {
    const result = await locate(false);
    if (solarMode() === "auto" && saved()?.stamp === last?.stamp) {
      setMode("auto", result);
      redraw();
    }
  } catch {
    if (solarMode() === "auto") localStorage.solarRetry = Date.now() + hour;
  } finally {
    pending = false;
  }
}
