// Both editions use the same sample data and must recover from the same mistake.
export function addressTask(edition) {
  return async ({ page, expect, step, check }) => {
    const button = name => page.getByRole("button", { name, exact: true });
    const city = page.getByRole("textbox", { name: "Town or city", exact: true });
    const save = button(edition === "Before" ? "Save" : "Save address");

    await step("Submit an address with an empty town", async () => {
      await button(edition).click();
      await city.fill("");
      await save.click();
    });
    await check("Show the validation message", async () => {
      const message = edition === "Before" ? "Complete all fields." : "Enter your town or city.";
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    });
    await check("Return focus to the incomplete town field", async () => {
      await expect(city).toBeFocused();
    });
    await step("Correct the town and save using the keyboard", async () => {
      await city.fill("  Leeds  ");
      await save.press("Enter");
      await expect(page.getByRole("heading", { name: "Address saved" })).toBeVisible();
    });
    await step("Reopen the form and confirm the saved town", async () => {
      await button("Edit address").click();
      await expect(city).toHaveValue("Leeds");
    });
  };
}
