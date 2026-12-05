export default async function ({ page, expect, step }) {
  const apiStatus = page.locator('[data-ep-badge="api"]');
  await step("Inspect the slow region", async () => {
    await page.getByRole("button", { name: "1 region slow" }).click();
    await expect(apiStatus).toHaveText("Degraded");
    await expect(page.getByText("Slow", { exact: true })).toBeVisible();
  });
  await step("Restore normal operation", async () => {
    await page.getByRole("button", { name: "Healthy" }).click();
    await expect(apiStatus).toHaveText("Operational");
  });
}
