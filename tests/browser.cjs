const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

async function smoke() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 980 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const screenshot = async name => {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({path: "screenshots/" + name + ".png", fullPage: true});
    };
    await page.goto(pathToFileURL(path.resolve("docs/index.html")).href);
    assert.equal(await page.locator("#ratio").innerText(), "8.33:1");
    await screenshot("checker");
    await page.click('nav a[href="#audit"]');
    await page.locator(".match").first().waitFor();
    assert.equal(await page.locator(".match").count(), 10);
    await screenshot("audit");
    await page.locator(".match").first().click();
    await page.click("#fix");
    assert.equal(await page.isVisible("#fix"), false);
    await page.click("#apply");
    await page.locator("#audit").waitFor();
    assert.match(await page.innerText("#summary"), /5 of 10/);
    await page.click("#export");
    assert.match(await page.inputValue("#out"), /--muted: #E1E1E5/);
    await page.click("#close");
    await page.click('nav a[href="#palette"]');
    await page.locator("#scale button").first().waitFor();
    assert.equal(await page.locator("#scale button").count(), 11);
    await screenshot("palette");
    await page.setViewportSize({width: 390, height: 844});
    for (const id of ["checker", "audit", "palette"]) {
      await page.click('nav a[href="#' + id + '"]');
      await page.locator("#"+id).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
smoke().catch(e => { console.error(e); process.exitCode = 1; });
