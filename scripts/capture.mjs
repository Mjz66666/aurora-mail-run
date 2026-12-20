import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const shots = JSON.parse(await readFile(new URL("shots.json", root)));
await mkdir(new URL("screenshots/", root), { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  const game = new URL("game/", root);
  page.on("pageerror", e => errors.push(e.message));
  page.on("requestfailed", r => errors.push(r.url()));
  page.on("request", r => {
    if (!r.url().startsWith(game.href)) errors.push(r.url());
  });
  for (const { name, query } of shots) {
    const url = new URL("index.html" + query, game);
    await page.goto(url.href);
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => window.__shot), url.searchParams.get("shot"));
    for (let quality = 96; quality >= 50; quality -= 2) {
      const jpeg = await page.screenshot({ type: "jpeg", quality });
      if (jpeg.length > 256 * 1024) {
        assert(quality > 50, "Unable to fit " + name);
        continue;
      }
      await writeFile(new URL("screenshots/" + name, root), jpeg);
      console.log(name, jpeg.length, "bytes at quality", quality);
      break;
    }
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}
