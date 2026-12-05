export default async function ({ page, expect, step }) {
  const search = page.getByRole("searchbox");
  await step("Find the plugin lifecycle in the docs", async () => {
    await search.fill("Plugin lifecycle");
    const result = page.locator("#search-results-list").getByRole("link", { name: /Plugin lifecycle/i }).first();
    await result.click();
    await expect(page.getByRole("heading", { name: "Plugin lifecycle" })).toBeInViewport();
  });
}
