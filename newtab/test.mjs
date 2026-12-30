import { chromium } from "playwright-core";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const root = resolve("extension");
const ctx = await chromium.launchPersistentContext("", {
  channel: "chromium",
  args: ["--disable-extensions-except=" + root, "--load-extension=" + root],
});
try {
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => {
    if (p.url().startsWith("chrome-extension:")) errors.push(e.message);
  });
  p.setDefaultTimeout(5000);
  await p.goto("chrome://newtab/");
  await p.waitForSelector(".app");
  assert.equal(await p.locator(".app").count(), 6);
  await p.click("#settings");
  assert.equal(
    await p.locator(".credits a").getAttribute("href"),
    "https://flyxo.pro/",
  );
  await p.click("#close");
  await p.click("#personal");
  await p.fill("[name=nickname]", "Exemple");
  await p.click('[data-color="forest"]');
  await p.click("#profilePane .primary");
  await p.reload();
  assert.equal(await p.textContent(".identity strong"), "Exemple");
  await p.click("#personal");
  await p.click("#shareTab");
  const download = p.waitForEvent("download");
  await p.click("#download");
  const data = JSON.parse(
    await readFile(await (await download).path(), "utf8"),
  );
  assert.equal(data.style.palette, "forest");
  assert.deepEqual(Object.keys(data), ["format", "version", "style"]);
  await p.click("#close");
  await p.click("#studio");
  await p.click('[data-dial="analog"]');
  await p.selectOption("[name=season]", "winter");
  assert.ok(await p.isVisible("#face"));
  await p.keyboard.press("Escape");
  await p.waitForSelector("body[data-dial=mono]");
  await p.click("#studio");
  await p.click('[data-dial="split"]');
  await p.selectOption("[name=season]", "auto");
  await p.selectOption("[name=moon]", "real");
  await p.click("#studioForm .primary");
  await p.reload();
  await p.waitForSelector("#split");
  assert.equal(await p.getAttribute("body", "data-palette"), "forest");
  assert.equal(await p.getAttribute("body", "data-moon"), "real");
  // Import a 1.5 file without the new presentation keys.
  const legacy = {
    format: "horizon",
    version: 1,
    style: {
      palette: "clay",
      motion: "auto",
      shape: "soft",
      appearance: "auto",
      seconds: "no",
    },
  };
  await p.click("#personal");
  await p.click("#shareTab");
  await p.setInputFiles("#themeFile", {
    name: "old.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(legacy)),
  });
  await p.click("#applyTheme");
  assert.equal(await p.getAttribute("body", "data-dial"), "mono");
  assert.equal(await p.getAttribute("body", "data-season"), "classic");
  assert.equal(await p.getAttribute("body", "data-palette"), "clay");
  await p.click("#manage");
  await p.locator("#apps .app").first().dragTo(p.locator("#apps .app").nth(1));
  assert.equal(await p.textContent("#apps .app:first-child strong"), "YouTube");
  for (const i of [0, 1]) {
    await p.locator("#apps .app").nth(i).click();
    await p.fill("[name=folder]", "Outils");
    await p.click("dialog .primary");
  }
  await p.reload();
  await p.click(".folder");
  assert.equal(await p.locator("#folderApps .app").count(), 2);
  await p.click("#close");
  await p.evaluate(() => localStorage.removeItem("tabApps"));
  await p.reload();
  await p.waitForSelector("#apps .app");
  // A second row must not flatten the moon or push the scene off screen.
  await p.evaluate(() => {
    const apps = document.querySelector("#apps");
    for (const app of [...apps.children]) apps.append(app.cloneNode(true));
  });
  for (const [width, height] of [
    [1710, 896],
    [1366, 768],
    [1280, 720],
    [2400, 860],
  ]) {
    await p.setViewportSize({ width, height });
    const scene = await p.locator(".art canvas").boundingBox();
    assert.ok(Math.abs(scene.height - (scene.width * 104) / 500) < 1);
    assert.ok(
      await p.evaluate(() => document.body.scrollHeight <= innerHeight),
    );
  }
  await p.reload();
  await p.fill("#search", "git");
  await p.waitForSelector("#suggestions a");
  await ctx.route("https://**", (r) => r.fulfill({ body: "Test" }));
  await p.fill("#search", "horizon test");
  await p.press("#search", "Enter");
  await p.waitForURL(/https:\/\/.+horizon[+%]/);
  assert.deepEqual(errors, []);
  console.log("New tab, search, settings and theme export OK");
} finally {
  await ctx.close();
}
