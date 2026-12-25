# Build and review Horizon

Use Node.js 26.15.1, npm 11.21.3 and Info-ZIP zip 3.0 on Linux or macOS. Run these commands in the directory containing package-lock.json.

```sh
npm ci --omit=dev
npm run build
```

The build bundles newtab/page.js with esbuild. The static files in extension/ are shared between Chrome and Firefox. The Firefox build adds its Gecko identifier and optional location disclosure to the manifest. No credentials or external services are required at runtime for the base experience.

- dist/horizon-chrome.zip contains the unpacked Chrome extension at the root.
- dist/horizon-firefox.xpi contains the unsigned Firefox extension.
- dist/firefox/ contains the equivalent unpacked Firefox files.
- dist/horizon-sources.zip contains the source files and instructions for review.

Compare the extracted XPI with dist/firefox/ after rebuilding. ZIP timestamps may differ.

## Optional tests in the GitHub checkout

```sh
npm ci
npm run build
npx playwright-core install chromium --no-shell
npm test
npm run screenshots
```

The tests use disposable profiles. To try the extension manually, load extension/ in Chrome or dist/firefox/manifest.json in Firefox. Open a new tab. Use the palette for personalization, the gear for location and weather, and **Gérer** to edit shortcuts. Search uses the browser's native search API. Simulated weather needs no location access.
