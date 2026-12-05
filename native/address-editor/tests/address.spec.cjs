const { test, expect } = require("@playwright/test");
const path = require("node:path");

for (const edition of ["Before", "After"]) {
  test(`${edition}: edit, validate, save and reopen`, async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: edition, exact: true }).click();
    const city = page.getByRole("textbox", { name: "Town or city" });
    await expect(city).toHaveValue("York");
    if (process.env.CAPTURE_GALLERY) {
      await page.screenshot({ path: path.resolve(__dirname,
        "../../../examples/address-editor", edition.toLowerCase() + ".png") });
    }
    const save = page.getByRole("button", { name: edition === "After" ? "Save address" : "Save", exact: true });
    await city.fill("   ");
    await save.click();
    if (edition === "After") {
      await expect(page.getByRole("alert")).toHaveText("Enter your town or city.");
      await expect(city).toBeFocused();
    } else {
      await expect(page.getByText("Complete all fields.")).toBeVisible();
    }
    await city.fill("  Leeds  ");
    await save.click();
    await expect(page.getByRole("heading", { name: "Address saved" })).toBeVisible();
    await page.getByRole("button", { name: "Edit address" }).click();
    await expect(city).toHaveValue("Leeds");
  });
}

test("small viewport: traverse the form and save from the final input", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 360 });
  await page.goto("/");
  const boxes = page.getByRole("textbox");
  await boxes.nth(0).focus();
  await boxes.nth(0).press("Enter");
  await expect(boxes.nth(1)).toBeFocused();
  await boxes.nth(1).press("Enter");
  await expect(boxes.nth(2)).toBeFocused();
  await boxes.nth(2).press("Enter");
  await expect(page.getByRole("heading", { name: "Address saved" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
