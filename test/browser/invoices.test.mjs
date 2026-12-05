import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../../examples/invoice-detail/", import.meta.url));
const types = { ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html" };
let browser, server, origin;

before(async () => {
  server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    const resource = path.join(root, pathname.endsWith("/") ? pathname + "index.html" : pathname);
    try {
      const data = await fs.readFile(resource);
      res.writeHead(200, { "content-type": types[path.extname(resource)] }); res.end(data);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(async () => {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
});

for (const product of ["ledger", "portal"]) {
  const primary = product === "ledger" ? "Record payment" : "Pay invoice";

  test(`${product}: open from the register, cancel, settle, reopen, download receipt`, async t => {
    const page = await browser.newPage();
    t.after(() => page.close());
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(`${origin}/${product}/`);
    await page.getByRole("link", { name: product === "ledger" ? "INV-1042" : "Winter catalogue" }).click();
    await page.getByText("Nov 28, 2026", { exact: true }).waitFor();
    await page.getByRole("button", { name: primary }).press("Enter");
    await page.getByRole("dialog").waitFor();
    assert.equal(await page.getByRole("button", { name: "Cancel" }).evaluate(el => el === document.activeElement), true);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.getByRole("button", { name: primary }).click();
    await page.getByRole("button", { name: "Confirm payment" }).click();
    await page.getByText("Dec 5, 2026", { exact: true }).waitFor();
    assert.equal(await page.getByRole("button", { name: primary }).count(), 0);
    await page.reload();
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download receipt" }).click();
    const receipt = await downloaded;
    assert.equal(receipt.suggestedFilename(), "INV-1042-receipt.txt");
    const content = await fs.readFile(await receipt.path(), "utf8");
    assert.match(content, /Total received \$1,600\.00/);
    assert.match(content, /Paid Dec 5, 2026/);
    assert.deepEqual(errors, []);
  });

  test(`${product}: original paid, outstanding and missing invoices`, async t => {
    const page = await browser.newPage();
    t.after(() => page.close());
    const detail = `${origin}/${product}/invoice.html?invoice=`;
    await page.goto(detail + "INV-1031");
    await page.getByRole("button", { name: "Download receipt" }).waitFor();
    await page.getByText("Nov 6, 2026", { exact: true }).waitFor();
    assert.equal(await page.getByRole("button", { name: primary }).count(), 0);
    await page.goto(detail + "INV-1056");
    await page.getByRole("button", { name: primary }).waitFor();
    await page.getByText("Dec 18, 2026", { exact: true }).waitFor();
    await page.goto(detail + "missing");
    await page.getByRole("heading", { name: "Invoice unavailable" }).waitFor();
    assert.equal(await page.getByRole("button").count(), 0);
  });

  for (const [width, zoom] of [[1280, 100], [320, 100], [320, 200]]) {
    test(`${product}: 40 items, missing address, long name at ${width}px, ${zoom}% root text`, async t => {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      t.after(() => page.close());
      await page.goto(`${origin}/${product}/invoice.html?fixture=stress`);
      await page.addStyleTag({ content: `html { font-size: ${zoom}% }` });
      await page.getByRole("button", { name: primary }).waitFor();
      assert.equal(await page.locator("tbody tr").count(), 40);
      assert.equal(await page.getByText("Billing address", { exact: true }).count(), 0);
      assert.match(await page.locator(".facts dd").first().innerText(), /LetterpressCollectiveNorthernPaper/);
      const clipped = await page.evaluate(() => [...document.querySelectorAll("html, main, td, th, button, h1, dd, .amount")]
        .filter(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1)
        .map(el => el.tagName + "." + el.className));
      assert.deepEqual(clipped, []);
      await page.getByRole("row").last().scrollIntoViewIfNeeded();
      await page.getByRole("button", { name: primary }).click();
      await page.getByRole("button", { name: "Cancel" }).click();
    });
  }
}
