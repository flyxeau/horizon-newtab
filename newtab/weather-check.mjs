import { chromium } from "playwright-core";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const root = resolve("extension");
const ctx = await chromium.launchPersistentContext("", {
  locale: "fr-FR",
  channel: "chromium",
  args: ["--disable-extensions-except=" + root, "--load-extension=" + root],
  viewport: { width: 1250, height: 910 },
});
try {
  const p = await ctx.newPage();
  const errors = [];
  p.setDefaultTimeout(4000);
  p.on("pageerror", (err) => errors.push(err.message));
  await p.clock.setFixedTime(new Date(2026, 1, 1, 13));
  await p.goto("chrome://newtab/");
  await p.waitForSelector("#settings");
  let calls = 0;
  await p.route("https://api.open-meteo.com/**", (r) => {
    calls++;
    assert(r.request().url().includes("latitude=48.9&longitude=2.4"));
    return r.fulfill({
      headers: { "access-control-allow-origin": "*" },
      json: {
        current: {
          weather_code: 63,
          temperature_2m: 6,
          wind_speed_10m: 12,
          cloud_cover: 90,
          precipitation: 0.3,
        },
      },
    });
  });
  async function choose(kind) {
    await p.click("#settings");
    await p.selectOption("[name=weather]", kind);
    await p.click(".primary");
    await p.waitForSelector("dialog", { state: "hidden" });
  }
  const rows = [];
  for (const kind of ["cloud", "rain", "fog", "snow", "storm", "off"]) {
    await choose(kind);
    await p.waitForFunction((k) => localStorage.weatherMode === k, kind);

    const get = () =>
      p.evaluate(() => ({
        image: document.querySelector("canvas").toDataURL(),
        color: getComputedStyle(document.body).backgroundColor,
      }));
    const row = await get();
    console.log(
      kind,
      row.image.length,
      rows.findIndex((r) => r.image === row.image),
      await p.textContent("#forecast"),
      errors,
    );
    rows.push(row);
    await p.waitForTimeout(600);
    assert.notEqual((await get()).image, row.image);
  }
  assert.equal(calls, 0);
  assert.equal(new Set(rows.map((r) => r.image)).size, 6);
  await choose("live");
  await p.getByText("6 °C · Pluie", { exact: true }).waitFor();
  await p.reload();
  await p.getByText("6 °C · Pluie", { exact: true }).waitFor();
  assert.equal(calls, 1);
  assert.ok(await p.locator("header #forecast svg").isVisible());
  assert.ok(await p.locator("#attribution").isVisible());
  const date = await p.locator("#date").boundingBox();
  assert.ok(Math.abs(date.x + date.width / 2 - p.viewportSize().width / 2) < 1);
  await p.evaluate(() => {
    const w = JSON.parse(localStorage.weatherRecord);
    w.retry = 0;
    localStorage.weatherRecord = JSON.stringify(w);
  });
  await p.route("https://api.open-meteo.com/**", (r) => r.abort());
  await p.reload();
  await p.getByText(/En cache/).waitFor();
  assert.deepEqual(errors, []);
  const preview = await ctx.newPage();
  await preview.setViewportSize({ width: 1404, height: 440 });
  await preview.evaluate(async (rows) => {
    document.body.style =
      "margin:0;display:grid;grid-template-columns:700px 700px;gap:4px";
    for (const row of rows) {
      const img = new Image();
      img.src = row.image;
      img.style =
        "background:" +
        row.color +
        ";width:700px;height:144px;image-rendering:pixelated";
      document.body.append(img);
      await img.decode();
    }
  }, rows);
  await preview.screenshot({ path: "newtab/meteo.png" });
  console.log("Weather OK");
} finally {
  await ctx.close();
}
