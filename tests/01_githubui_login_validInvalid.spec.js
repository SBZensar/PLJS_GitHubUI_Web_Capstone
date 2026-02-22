// tests/login.spec.js
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { TEST_DATA } = require('../config/testData');

test.describe('GitHub Sign-In Scenarios', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  // ─── TC-01: Successful sign-in ───────────────────────────────────────────
  test('TC-01: Should sign in successfully with valid credentials', async ({ page }) => {
    await loginPage.login(
      TEST_DATA.validUser.username,
      TEST_DATA.validUser.password
    );

    const isSuccess = await loginPage.isLoginSuccessful();
    expect(isSuccess).toBe(true);

    // User should no longer be on the login page
    expect(page.url()).not.toContain('/login');

    // The page title should not contain "Sign in"
    const title = await loginPage.getTitle();
    expect(title).not.toContain('Sign in');
  });

  // ─── TC-02: Sign-in with invalid password ────────────────────────────────
  test('TC-02: Should show error for invalid password', async () => {
    await loginPage.login(
      TEST_DATA.invalidUser.username,
      TEST_DATA.invalidUser.password
    );

    const hasFailed = await loginPage.isLoginFailed();
    expect(hasFailed).toBe(true);

    const errorMessage = await loginPage.getErrorMessage();
    console.log(`Error message displayed: "${errorMessage.trim()}"`);

    // GitHub shows "Incorrect username or password." for bad credentials
    expect(errorMessage.toLowerCase()).toMatch(
      /incorrect username or password|authentication failed|invalid/i
    );
  });
});
