import { expect, test } from "@playwright/test";

const testEmail = process.env.E2E_EMAIL;
const testPassword = process.env.E2E_PASSWORD;
const requiresAuth = Boolean(testEmail && testPassword);

test.describe("public auth flow", () => {
  test("sign-up page step flow works", async ({ page }) => {
    await page.goto("/sign-up");

    await expect(page.getByText("Create your account")).toBeVisible();
    await page.locator('input[type="email"]').fill("flow-test@example.com");
    await page.locator('input[type="password"]').first().fill("password123");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Set your master password")).toBeVisible();
    await page.locator('input[type="password"]').first().fill("masterpass123");
    await page.locator('input[type="password"]').nth(1).fill("masterpass123");
    await page.getByRole("checkbox").check();

    await expect(
      page.getByRole("button", { name: "Create account" }),
    ).toBeEnabled();
  });
});

test.describe("authenticated sidebar and data-entry flows", () => {
  test.skip(
    !requiresAuth,
    "Set E2E_EMAIL and E2E_PASSWORD to run authenticated flow.",
  );

  test("navigate sidebar, add vault item, add trusted person, compose message", async ({
    page,
  }) => {
    await page.goto("/sign-in");

    await page.locator('input[type="email"]').fill(testEmail);
    await page.locator('input[type="password"]').fill(testPassword);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole("link", { name: "Vault" }).click();
    await expect(page).toHaveURL(/\/vault$/);
    await page.getByRole("button", { name: "Add item" }).click();
    await page
      .locator('input[placeholder="e.g. Gmail"]')
      .fill(`E2E Vault ${Date.now()}`);
    await page.getByRole("button", { name: "Save encrypted" }).click();

    await page.getByRole("link", { name: "Trusted People" }).click();
    await expect(page).toHaveURL(/\/people$/);
    await page.getByRole("button", { name: "Add trusted person" }).click();
    await page.locator('input[type="text"]').fill("E2E Person");
    await page
      .locator('input[type="email"]')
      .fill(`e2e-person-${Date.now()}@example.com`);
    await page.getByRole("button", { name: "Save" }).click();

    await page.getByRole("link", { name: "Messages" }).click();
    await expect(page).toHaveURL(/\/messages$/);
    await page.getByRole("button", { name: "Write a message" }).click();
    await page.locator('input[type="text"]').fill("E2E Recipient");
    await page
      .locator('input[type="email"]')
      .fill(`e2e-recipient-${Date.now()}@example.com`);
    await page
      .locator("textarea")
      .fill("This is an end-to-end verification message.");
    await page.getByRole("button", { name: "Seal this message" }).click();

    await expect(page.getByText(/Sealed messages/i)).toBeVisible();
  });
});
