import { build } from "esbuild";
import {
  cp,
  copyFile,
  mkdir,
  readFile,
  writeFile,
  mkdtemp,
} from "node:fs/promises";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
const tmp = await mkdtemp(join(tmpdir(), "horizon-"));
await mkdir("dist", { recursive: true });
const archive = (dir, name) =>
  execFileSync(
    "zip",
    ["-q", "-r", "-FS", resolve("dist", name), ".", "-x", "*.DS_Store"],
    { cwd: dir },
  );
const source = join(tmp, "source");
await mkdir(join(source, "newtab"), { recursive: true });
for (const name of [
  "page.js",
  "themes.js",
  "studio.js",
  "tools.js",
  "notes.js",
  "library.js",
  "locale.js",
  "translations.json",
  "panorama.js",
  "effects.js",
  "weather.js",
  "light.js",
  "solar.js",
  "build.mjs",
])
  await copyFile("newtab/" + name, join(source, "newtab", name));
for (const name of [
  "package.json",
  "package-lock.json",
  "BUILD.md",
  "PRIVACY.md",
  "CREDITS.md",
])
  await copyFile(name, join(source, name));
await cp("extension", join(source, "extension"), {
  recursive: true,
  filter: (path) => !path.endsWith("newtab.js") && !path.endsWith(".DS_Store"),
});
await copyFile("BUILD.md", join(source, "README.md"));
archive(source, "horizon-sources.zip");
await build({
  entryPoints: ["newtab/page.js"],
  outfile: "extension/newtab.js",
  bundle: true,
  minify: true,
});
const chrome = join(tmp, "chrome"),
  firefox = join(tmp, "firefox");
await cp(join(source, "extension"), chrome, { recursive: true });
await copyFile("extension/newtab.js", join(chrome, "newtab.js"));
archive(chrome, "horizon-chrome.zip");
await cp(chrome, firefox, { recursive: true });
const manifest = JSON.parse(await readFile("extension/manifest.json", "utf8"));
manifest.browser_specific_settings = {
  gecko: {
    id: "{ad11e100-e1d0-40ed-ac82-bde43ae51723}",
    strict_min_version: "140.0",
    data_collection_permissions: {
      required: ["none"],
      optional: ["locationInfo"],
    },
  },
};
await writeFile(
  join(firefox, "manifest.json"),
  JSON.stringify(manifest, null, 2),
);
archive(firefox, "horizon-firefox.xpi");
await cp(firefox, "dist/firefox", { recursive: true });
