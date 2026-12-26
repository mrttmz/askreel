// Usage: node tools/art.mjs <folder>. Draws the channel pictures offline.
// The folder holds art.html with window.ART (a list of names) and window.draw(name), which sizes and paints the page's canvas. Each picture is saved as <name>.png.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
const dir = path.resolve(process.argv[2]), browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 2560, height: 1440 } });
await context.route(/^(https?|wss?):/, (route) => route.abort());
const page = await context.newPage();
page.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
await page.goto(pathToFileURL(path.join(dir, "art.html")).href);
for (const name of await page.evaluate(() => window.ART)) {
  if (!/^[\w-]+$/.test(name)) throw new Error(`Bad name: ${name}`);
  await page.evaluate((n) => window.draw(n), name);
  await page.locator("canvas").screenshot({ path: path.join(dir, `${name}.png`) }); console.log(`${name}.png`);
}
await browser.close();
