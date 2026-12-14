import { test, expect, type Page, type Locator } from "@playwright/test";
const enabled = process.env.WASTRICA_E2E === "true";
const password = "Browser-integration-2026!";
const mailbox = process.env.E2E_MAILPIT_URL || "http://127.0.0.1:38025";
const email = `browser-${Date.now()}@integration.example`;
async function fill(page: Page | Locator, name: string, value: string) {
  await page.locator(`[name="${name}"]`).fill(value);
}
async function signIn(page: Page, portal: string) {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await fill(page, "email", `smoke-${portal}@integration.example`);
  await fill(page, "password", password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/${portal}$`));
}
async function latestMessage(page: Page, recipient: string, subject: string) {
  let body = "";
  await expect
    .poll(async () => {
      const response = await page.request.get(mailbox + "/api/v1/messages");
      const data = await response.json();
      const message = data.messages.find(
        (row: { To: Array<{ Address: string }>; Subject: string }) =>
          row.To.some((to) => to.Address === recipient) &&
          row.Subject.includes(subject),
      );
      if (!message) return false;
      const detail = await (
        await page.request.get(mailbox + "/api/v1/message/" + message.ID)
      ).json();
      body = detail.Text;
      return true;
    })
    .toBe(true);
  return body;
}
test.describe("Real local API integration", () => {
  test.skip(
    !enabled,
    "Set WASTRICA_E2E=true with the isolated API, PostgreSQL and Mailpit running.",
  );
  test("Hotel signup, email OTP, onboarding, location bin and device provisioning", async ({
    page,
  }) => {
    const failures: string[] = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto("/register");
    // Step 1: business details (the "Organization" tab is the default account type).
    await page.getByRole("tab", { name: "Organization" }).click();
    const company: Record<string, string> = {
      name: "Browser Test Hotel",
      legal_name: "Browser Hotel Limited",
      registration_number: "BROWSER-" + Date.now(),
      sector: "Remera",
      address: "KG 123 Browser Test Street",
    };
    for (const [key, value] of Object.entries(company))
      await fill(page, `company.${key}`, value);
    await page.locator('[name="company.business_type"]').selectOption("hotel");
    await page.locator('[name="company.district"]').selectOption("Gasabo");
    await page.getByRole("button", { name: "Continue to Account Setup" }).click();
    // Step 2: account and security.
    await fill(page, "full_name", "Browser Hotel Owner");
    await fill(page, "email", email);
    await fill(page, "phone", "+250 788 123 456");
    await fill(page, "password", password);
    await fill(page, "confirmation", password);
    await page.locator('[name="terms_accepted"]').check();
    await page.getByRole("button", { name: "Submit Registration" }).click();
    await expect(page).toHaveURL(/verify-email/);
    const code = (
      await latestMessage(page, email, "Verify your Wastrica email")
    ).match(/code is (\d{6})/)?.[1];
    expect(code).toBeTruthy();
    await fill(page, "otp", code!);
    await page.getByRole("button", { name: "Verify email" }).click();
    await expect(page).toHaveURL(/login/);
    await fill(page, "email", email);
    await fill(page, "password", password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/organization$/);
    await page
      .getByRole("link", { name: "Complete business onboarding" })
      .click();
    const locationForm = page
      .locator("form")
      .filter({
        has: page.getByRole("button", { name: "Add location", exact: true }),
      });
    await fill(locationForm, "name", "Browser Kigali Branch");
    await fill(locationForm, "country_code", "RW");
    await fill(locationForm, "district", "Gasabo");
    await fill(locationForm, "sector", "Remera");
    await fill(locationForm, "address", "KG 123 Browser Test Street");
    await fill(locationForm, "contact_phone", "+250788123456");
    await page
      .getByRole("button", { name: "Add location", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Finish onboarding" }),
    ).toBeEnabled();
    await page.getByRole("button", { name: "Finish onboarding" }).click();
    await page.goto("/organization/bins");
    await page
      .getByLabel("Location", { exact: true })
      .selectOption({ label: "Browser Kigali Branch" });
    await fill(page, "label", "Kitchen recycling bin");
    await page
      .getByRole("button", { name: "Add bin to this location" })
      .click();
    await expect(
      page.getByRole("cell", { name: "Kitchen recycling bin", exact: true }),
    ).toBeVisible();
    await page.goto("/organization/devices");
    await page.getByRole("button", { name: "Add new", exact: true }).click();
    await page
      .locator('[name="bin_id"]')
      .selectOption({ label: "Kitchen recycling bin" });
    await fill(page, "serial_number", "BROWSER-DEVICE-" + Date.now());
    await page
      .getByRole("button", { name: "Add registered devices", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Operation result" }),
    ).toBeVisible();
    await expect(
      page.getByText("Provisioning key", { exact: true }),
    ).toBeVisible();
    expect(failures).toEqual([]);
    const cookies = await page.context().cookies();
    expect(
      cookies.find((cookie) => cookie.name === "wastrica_access")?.httpOnly,
    ).toBe(true);
    expect(
      await page.evaluate(() =>
        Object.keys(localStorage).filter((key) =>
          /token|password|session/.test(key),
        ),
      ),
    ).toEqual([]);
  });
  test("Public contact persists and backend validation errors remain visible", async ({
    page,
  }) => {
    await page.goto("/contact");
    await fill(page, "name", "Browser contact tester");
    await fill(page, "email", email);
    await page.locator('[name="subject"]').selectOption("Technical Support");
    await fill(
      page,
      "message",
      "This message verifies that the contact form persists data in the local backend.",
    );
    await page.getByRole("button", { name: "Get a Solution", exact: true }).click();
    await expect(
      page.getByText("Message received", { exact: true }),
    ).toBeVisible();
    await page.goto("/login");
    await fill(page, "email", "missing@integration.example");
    await fill(page, "password", "Wrong-password-2026");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.locator('main [role="alert"]')).toBeVisible();
  });
  const portals = [
    ["organization", "/organization/events", "Waste measurements"],
    ["company", "/company/drivers", "Drivers"],
    ["district", "/district/payers", "Payers and fees"],
    ["buyer", "/buyer/inquiries", "Negotiations and orders"],
    ["admin", "/admin/users", "Accounts and invitations"],
    ["developer", "/developer/api", "API and integrations"],
  ];
  for (const [portal, path, heading] of portals)
    test(`${portal} portal loads real scoped API records`, async ({ page }) => {
      const failures: string[] = [];
      page.on("pageerror", (error) => failures.push(error.message));
      page.on("response", (response) => {
        if (
          response.url().includes("/api/backend/") &&
          response.status() >= 400
        )
          failures.push(`${response.status()} ${response.url()}`);
      });
      await page.goto("/login", { waitUntil: "domcontentloaded" });
      await fill(page, "email", `smoke-${portal}@integration.example`);
      await fill(page, "password", password);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${portal}$`));
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await expect(
        page.getByRole("heading", { name: heading, exact: true }).last(),
      ).toBeVisible();
      await expect(
        page.getByRole("status", { name: "Loading records" }),
      ).toHaveCount(0);
      await expect(page.locator('main [role="alert"]')).toHaveCount(0);
      expect(failures).toEqual([]);
    });
  test("Collector driver form persists nested shifts and edits", async ({
    page,
  }) => {
    await signIn(page, "company");
    await page.goto("/company/drivers");
    await page.getByRole("button", { name: "Add driver", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await fill(dialog, "full_name", "Browser integration driver");
    await fill(dialog, "phone", "+250788123456");
    await fill(dialog, "vehicle_registration", "TEST-234A");
    await dialog
      .getByRole("button", { name: "Add shifts", exact: true })
      .click();
    await fill(dialog, "shifts.0.day", "2026-11-19");
    await dialog.locator('[name="shifts.0.shift"]').selectOption("morning");
    await dialog
      .getByRole("button", { name: "Add driver", exact: true })
      .click();
    await expect(dialog).toHaveCount(0);
    const row = page
      .getByRole("row")
      .filter({ hasText: "Browser integration driver" });
    await expect(row).toBeVisible();
    await expect(row.getByRole("button", { name: "Invite to app" })).toBeVisible();
    await row.getByRole("button", { name: /More actions/ }).click();
    await page.getByText("Edit details", { exact: true }).click();
    await fill(page.getByRole("dialog"), "vehicle_registration", "TEST-235A");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Save driver", exact: true })
      .click();
    await expect(row).toContainText("TEST-235A");
  });
  test("District simulated fee payment is persisted and excluded from the real balance", async ({
    page,
  }) => {
    await signIn(page, "district");
    await page.goto("/district/payers");
    const payerPanel = page
      .locator("section")
      .filter({
        has: page.getByRole("heading", {
          name: "Registered payers",
          exact: true,
        }),
      });
    await payerPanel
      .getByRole("button", { name: "Add new", exact: true })
      .click();
    let dialog = page.getByRole("dialog");
    await fill(dialog, "name", "Browser hotel payer");
    await dialog.locator('[name="payer_type"]').selectOption("business");
    await dialog.locator('[name="category"]').selectOption("Hospitality");
    for (const [name, value] of Object.entries({
      phone: "+250788123456",
      zone: "Central",
      sector: "Remera",
      address: "Local integration hotel address",
      monthly_fee: "1000",
    }))
      await fill(dialog, name, value);
    await dialog
      .getByRole("button", { name: "Add registered payers", exact: true })
      .click();
    await expect(dialog).toHaveCount(0);
    await payerPanel
      .getByRole("row")
      .filter({ hasText: "Browser hotel payer" })
      .getByRole("button", { name: /More actions/ })
      .click();
    await page.getByText("Record payment", { exact: true }).click();
    dialog = page.getByRole("dialog");
    await dialog.locator('[name="method"]').selectOption("Cash");
    await dialog
      .getByRole("button", { name: "Record payment", exact: true })
      .click();
    await expect(dialog).toHaveCount(0);
    const response = await page.request.get(
      "/api/backend/v1/district/current/payer-balances",
    );
    expect(response.ok()).toBe(true);
    const data = await response.json();
    const payer = data.data.find(
      (row: { name: string }) => row.name === "Browser hotel payer",
    );
    expect(Number(payer.paid_amount)).toBe(0);
    expect(Number(payer.balance)).toBe(1000);
    await expect(
      page.getByRole("cell", { name: "Simulated", exact: true }),
    ).toBeVisible();
  });
});
