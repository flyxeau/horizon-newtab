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
