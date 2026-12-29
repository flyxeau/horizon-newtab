import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve("extension");
const ctx = await chromium.launchPersistentContext("", {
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
    await p.evaluate(([color, mode]) => {
      localStorage.tabPalette = color;
      localStorage.weatherMode = mode;
    }, [palette, weather]);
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
} finally {
  await ctx.close();
}
