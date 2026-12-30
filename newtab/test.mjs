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
  assert.equal(await p.locator("header #tools").count(), 0);
  await p.evaluate(() => (localStorage.horizonNote = "Ancienne note"));
  await p.keyboard.press("n");
  assert.equal(await p.inputValue("#notes"), "Ancienne note");
  await p.fill("#noteTitle", "Idées");
  await p.fill("#notes", "Local only / pn");
  await p.click("#pinNote");
  await p.click("#newNote");
  await p.fill("#notes", "Deuxième note");
  const entries = p.locator("#noteList button");
  assert.equal(await entries.count(), 2);
  assert.equal(await entries.first().locator("strong").textContent(), "Idées");
  await p.fill("#noteFilter", "idees");
  assert.equal(await entries.count(), 1);
  await entries.first().click();
  await p.keyboard.press("Escape");
  await p.click("#tools");
  await p.click("#startTimer");
  await p.click("#returnHome");
  await p.reload();
  await p.waitForSelector("#countdown");
  await p.click("#countdown");
  await p.click("#startTimer");
  assert.ok(
    await p.evaluate(() => JSON.parse(localStorage.horizonTimer).left > 0),
  );
  await p.click("#startTimer");
  await p.click("#noteTab");
  assert.equal(await p.inputValue("#notes"), "Local only / pn");
  assert.equal(await entries.count(), 2);
  await entries.last().click();
  assert.equal(await p.inputValue("#notes"), "Deuxième note");
  p.once("dialog", (d) => d.accept());
  await p.click("#deleteNote");
  assert.equal(await entries.count(), 1);
  assert.equal(await p.inputValue("#notes"), "Local only / pn");
  await p.click("#noteTimer");
  for (let round = 1; round <= 4; round++) {
    await p.evaluate(() => {
      const state = JSON.parse(localStorage.horizonTimer);
      state.end = Date.now() - 1000;
      localStorage.horizonTimer = JSON.stringify(state);
      document.dispatchEvent(new Event("visibilitychange"));
    });
    assert.match(
      await p.textContent("#remaining"),
      round === 4 ? /^14:5/ : /^04:5/,
    );
    await p.click("#skipTimer");
    assert.equal(await p.textContent("#remaining"), "25:00");
    await p.click("#startTimer");
  }
  assert.equal(await p.locator("#rounds .lit").count(), 1);
  await p.click("#resetTimer");
  await p.click("#returnHome");
  assert.ok(await p.isHidden("#countdown"));
  for (const [lang, title] of [
    ["es", "Ajustes"],
    ["de", "Einstellungen"],
    ["en", "Settings"],
    ["fr", "Réglages"],
  ]) {
    await p.click("#settings");
    await p.selectOption("[name=language]", lang);
    await p.click("#preferences .primary");
    await p.waitForSelector(
      "html[lang=" + lang + "] #settings[title='" + title + "']",
    );
  }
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
  await p.click('[data-panel="scenePane"]');
  await p.click('[data-choice=season][value="winter"]');
  assert.ok(await p.isVisible("#face"));
  await p.click('[data-panel="clockPane"]');
  await p.click('[data-choice=faceStyle][value="numbers"]');
  await p.click("[name=zone]");
  assert.ok(await p.isHidden("#second"));
  await p.click("[name=seconds]");
  assert.ok(await p.isVisible("#second"));
  assert.ok(await p.isVisible("#world"));
  assert.equal(await p.locator("#numbers text").count(), 12);
  for (const size of ["small", "normal", "large"]) {
    await p.click('[data-choice=size][value="' + size + '"]');
    assert.ok(
      await p.evaluate(() => {
        const svg = document.querySelector("#face");
        const { x, y, width, height } = svg.getBoundingClientRect();
        return ["hour", "minute", "second"].every((id) => {
          const pt = new DOMPoint(0, 0).matrixTransform(
            document.getElementById(id).getScreenCTM(),
          );
          return Math.hypot(pt.x - x - width / 2, pt.y - y - height / 2) < 0.05;
        });
      }),
    );
  }
  await p.click('[data-panel="lookPane"]');
  await p.fill("[name=customColor]", "#ff0077");
  await p.click("[data-panel=appsPane]");
  await p.click('[data-choice=columns][value="4"]');
  assert.equal(await p.getAttribute("body", "data-accent"), "custom");
  await p.keyboard.press("Escape");
  await p.waitForSelector("body[data-dial=mono]");
  await p.click("#studio");
  await p.click('[data-dial="split"]');
  await p.click('[data-panel="scenePane"]');
  await p.click('[data-choice=season][value="auto"]');
  await p.click("[name=moon]");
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
  await p.click("#studio");
  await p.click("[data-panel=lookPane]");
  await p.click("[name=showSearch]");
  assert.ok(await p.isHidden(".bar"));
  await p.click("[name=showSearch]");
  await p.click("[data-panel=appsPane]");
  await p.click("[name=showApps]");
  assert.ok(await p.isHidden("#pinControls"));
  assert.ok(await p.isHidden("#apps"));
  await p.click("[name=showApps]");
  await p.click("#configureApps");
  await p.waitForSelector("#libraryPage");
  await p.fill("#filterApps", "GitHub");
  assert.equal(await p.locator("#appCollection article").count(), 1);
  await p.click("button.pin");
  await p.click("#close");
  assert.equal(await p.locator("#apps .app").count(), 5);
  await p.reload();
  await p.click("#allApps");
  await p.locator("#appNav button").nth(2).click();
  assert.equal(await p.locator("#appCollection article").count(), 1);
  await p.click("button.pin");
  await p.locator("#appNav button").nth(3).click();
  await p.fill("#filterApps", "Grafana");
  await p.click(".appLaunch");
  assert.equal(await p.inputValue("[name=label]"), "Grafana");
  await p.fill("[name=url]", "https://example.org/");
  await p.click("dialog .primary");
  await p.click("#close");
  await p.click("#pages button:last-child");
  assert.equal(await p.textContent("#apps strong"), "Grafana");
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
