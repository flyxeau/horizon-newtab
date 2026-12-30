import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve("extension");
const ctx = await chromium.launchPersistentContext("", {
  locale: "fr-FR",
  channel: "chromium",
  args: ["--disable-extensions-except=" + root, "--load-extension=" + root],
  viewport: { width: 1280, height: 800 },
  reducedMotion: "reduce",
  colorScheme: "light",
});
try {
  const view = await ctx.newPage();
  const icon =
    "data:image/svg+xml;base64," +
    (await readFile("extension/icons/horizon.svg")).toString("base64");
  for (const size of [16, 32, 48, 96, 128]) {
    const w = size === 128 ? 96 : size;
    await view.setViewportSize({ width: size, height: size });
    await view.setContent(
      '<body style="margin:0;display:grid;place-items:center"><img src="' +
        icon +
        '" width="' +
        w +
        '" height="' +
        w +
        '"></body>',
    );
    await view.screenshot({
      path: "extension/icons/icon-" + size + ".png",
      omitBackground: true,
    });
  }
  const p = await ctx.newPage();
  p.setDefaultTimeout(4000);
  await p.goto("chrome://newtab/");
  await p.waitForSelector("#personal");
  const scene = async (hour, minute, scheme) => {
    await p.clock.setFixedTime(new Date(2026, 5, 21, hour, minute));
    await p.emulateMedia({ colorScheme: scheme });
    await p.reload();
    await p.waitForFunction(
      () =>
        document.fonts.status === "loaded" &&
        document.querySelectorAll(".app").length === 6,
    );
    await p.evaluate(() => document.fonts.ready);
  };
  const capture = async (name) =>
    p.screenshot({ path: "assets/" + name + ".png" });
  await scene(7, 12, "light");
  await capture("matin");
  await scene(22, 35, "dark");
  await capture("nuit");
  await p.click("#personal");
  await capture("style");
  await p.click("#close");
  for (const [palette, scheme, weather, name] of [
    ["original", "dark", "off", "alpin"],
    ["forest", "dark", "cloud", "foret"],
    ["lilac", "light", "rain", "lilas"],
    ["clay", "light", "off", "argile"],
  ]) {
    await p.evaluate(
      ([color, mode]) => {
        localStorage.tabPalette = color;
        localStorage.weatherMode = mode;
      },
      [palette, weather],
    );
    await scene(23, 15, scheme);
    await capture(name);
    if (palette === "forest") {
      await p.click("#settings");
      await capture("reglages");
      await p.click("#close");
    }
  }
  await p.evaluate(() => {
    localStorage.removeItem("tabPalette");
    localStorage.removeItem("weatherMode");
  });
  await scene(18, 47, "dark");
  const font =
    "data:font/woff2;base64," +
    (await readFile("extension/geist-latin-wght-normal.woff2")).toString(
      "base64",
    );
  const art = await p.evaluate(() =>
    document.querySelector("canvas").toDataURL(),
  );
  for (const [w, h, file] of [
    [1440, 440, "assets/horizon.png"],
    [440, 280, "store/promo.png"],
    [1280, 640, "store/social.png"],
  ]) {
    await view.setViewportSize({ width: w, height: h });
    const scale = w / 1440,
      small = w === 440;
    await view.setContent(
      `<style>@font-face{font-family:Geist;src:url(${font})}body{margin:0;background:#141821;color:#fff;text-align:center;font-family:Geist}img{position:absolute;bottom:0;left:0;width:100%;image-rendering:pixelated}h1{font-size:${small ? 56 : 106 * scale}px;letter-spacing:-.065em;font-weight:570;margin:${(h - w * 0.208) * 0.34}px 0 0;line-height:1}p{color:#fff1df;font-size:${small ? 15 : 26 * scale}px;margin:12px auto}</style><img style="z-index:-1" src="${art}"><h1>Horizon</h1><p>Un paysage à chaque nouvel onglet</p>`,
    );
    await view.evaluate(() => document.fonts.ready);
    await view.screenshot({ path: file });
  }
  await p.setViewportSize({ width: 1420, height: 840 });
  await p.clock.setFixedTime(new Date(2026, 11, 30, 22, 10, 37));
  await p.reload();
  await p.waitForSelector(".app");
  const snap = async (name) => {
    await p.mouse.move(10, 10);
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].filter((i) => i.src).map((i) => i.decode()),
      );
    });
    await capture(name);
  };
  await p.click("#studio");
  const tab = (name) => p.click("[data-panel=" + name + "Pane]");
  const pick = (name, v) =>
    ["moon", "seconds"].includes(name)
      ? p.click("[name=" + name + "]")
      : p.click("[data-choice=" + name + '][value="' + v + '"]');
  await tab("look");
  await p.click("[data-preset=lilac]");
  await p.click("[data-accent=amber]");
  await snap("studio");
  await tab("scene");
  await pick("season", "winter");
  await pick("moon", "real");
  await tab("clock");
  await p.click("[data-dial=analog]");
  await pick("size", "large");
  await pick("faceStyle", "numbers");
  await pick("seconds", "yes");
  await p.click("[name=zone]");
  await p.selectOption("[name=worldZone]", "Asia/Tokyo");
  await snap("cadran");
  await p.click("#studioForm .primary");
  await p.evaluate(() => {
    const initial = [
      ["Gmail", "gmail"],
      ["YouTube", "youtube"],
      ["Drive", "google-drive"],
      ["GitHub", "github"],
      ["Wikipédia", "wikipedia"],
      ["Spotify", "spotify"],
    ];
    const local = [
      ["Proxmox", "proxmox"],
      ["Grafana", "grafana"],
      ["Nextcloud", "nextcloud"],
      ["Jellyfin", "jellyfin"],
    ];
    const all = [...initial, ...local].map(([name, img], i) => ({
      name,
      img,
      folder: i > 5 ? "Homelab" : "",
      url:
        i > 5
          ? "https://" + img + ".example.org/"
          : document.querySelectorAll("#apps a")[i].href,
      pinned: i !== 2,
    }));
    localStorage.tabApps = JSON.stringify(all);
  });
  await p.reload();
  await p.waitForSelector(".folder");
  await snap("accueil");
  await p.click("#library");
  await snap("bibliotheque");
  await p.click("#close");
  await p.click("#tools");
  await p.click("#startTimer");
  await p.evaluate(() => {
    localStorage.horizonTimer = JSON.stringify({
      phase: "focus",
      round: 2,
      minutes: 25,
      end: Date.now() + 1032000,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await snap("pomodoro");
  await p.click("#noteTab");
  for (const [title, body] of [
    ["À écouter", "La sélection du vendredi"],
    ["Homelab", "Vérifier les sauvegardes"],
    ["Week-end", "Trouver un refuge en altitude"],
    [
      "Idées pour Horizon",
      "Dessiner un paysage côtier au coucher du soleil.\n\n• Animer le reflet du phare sur la mer\n• Tester la palette Forêt au crépuscule\n• Ajouter quelques étoiles filantes",
    ],
  ]) {
    await p.click("#newNote");
    await p.fill("#noteTitle", title);
    await p.fill("#notes", body);
  }
  await p.click("#pinNote");
  await p.mouse.move(10, 10);
  await snap("carnet");
} finally {
  await ctx.close();
}
