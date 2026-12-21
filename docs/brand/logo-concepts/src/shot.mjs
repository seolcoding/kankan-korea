// Opens compare.html in Chromium and saves a full-page capture (compare.png) and one crop per concept (_shots/).
// Run from tests/ so @playwright/test resolves: node ../docs/brand/logo-concepts/src/shot.mjs
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";

const require = createRequire(join(process.cwd(), "package.json"));
const { chromium } = require("@playwright/test");
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(root, "compare.html")).href);
await page.waitForTimeout(500);
await page.screenshot({ path: join(root, "compare.png"), fullPage: true });
mkdirSync(join(here, "_shots"), { recursive: true });
for (const id of ["now", "a", "b", "c", "d"]) await page.locator(`#c-${id}`).screenshot({ path: join(here, "_shots", `${id}.png`) });
await browser.close();
console.log("saved compare.png");
