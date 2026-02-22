// tests/logout.spec.js
const { test, expect } = require('@playwright/test');
const { LoginPage }  = require('../pages/LoginPage');
const { LogoutPage } = require('../pages/LogoutPage');
const { TEST_DATA }  = require('../config/testData');

// ─────────────────────────────────────────────────────────────────────────────
// Shared setup: sign in and land on https://github.com before every test
// ─────────────────────────────────────────────────────────────────────────────
test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);

  // 1. Go to the GitHub login page
  await loginPage.goto();

  // 2. Sign in with valid credentials
  await loginPage.login(
    TEST_DATA.validUser.username,
    TEST_DATA.validUser.password
  );

  // 3. Wait until redirected away from /login (authenticated dashboard)
  await loginPage.isLoginSuccessful();

  // 4. Ensure we are on the GitHub homepage before each test
  await page.goto('https://github.com');
  await page.waitForLoadState('networkidle');
});

// ─────────────────────────────────────────────────────────────────────────────
test.describe('GitHub Logout Scenarios', () => {

  // ─── TC-LO-01: Full logout via avatar → Sign out → Sign out from all accounts
  test('TC-LO-01: Should log out using profile avatar and sign out from all accounts', async ({ page }) => {
    const logoutPage = new LogoutPage(page);

    // ── Precondition: confirm we are on the authenticated homepage ────────────
    expect(page.url()).toMatch(/^https:\/\/github\.com\/?$/);
    console.log(`[Step 0] Starting URL: ${logoutPage.getCurrentUrl()}`);

    // ── Step 1: Click the profile avatar to open the user dropdown ────────────
    await logoutPage.clickProfileAvatar();
    console.log('[Step 1] Profile avatar clicked – dropdown open');

    // Assert the Sign out button is now visible inside the dropdown
    await expect(logoutPage.signOutButton).toBeVisible();

    // ── Step 2: Click "Sign out" in the dropdown ──────────────────────────────
    await logoutPage.clickSignOut();
    console.log('[Step 2] Clicked "Sign out" – on confirmation page');

    // Assert the "Sign out from all accounts" button is now visible
    await expect(logoutPage.signOutAllAccountsButton).toBeVisible();

    // ── Step 3: Click "Sign out from all accounts" ────────────────────────────
    await logoutPage.clickSignOutFromAllAccounts();
    console.log('[Step 3] Clicked "Sign out from all accounts"');

    // ── Assert: redirected to public homepage or login page ───────────────────
    await logoutPage.waitForLogoutRedirect();
    const urlAfterLogout = logoutPage.getCurrentUrl();
    console.log(`[Assert] URL after logout: ${urlAfterLogout}`);
    expect(urlAfterLogout).toMatch(/github\.com(\/login|\/?$)/);

    // ── Assert: "Sign in" link is back in the header ──────────────────────────
    const signInVisible = await logoutPage.isSignInLinkVisible();
    expect(signInVisible).toBe(true);
    console.log('[Assert] "Sign in" link is visible – logout confirmed');
  });

  // ─── TC-LO-02: Dropdown menu is accessible and contains Sign out ──────────
  test('TC-LO-02: Profile avatar dropdown should display the Sign out option', async ({ page }) => {
    const logoutPage = new LogoutPage(page);

    // Step 1 – open the avatar dropdown
    await logoutPage.clickProfileAvatar();
    console.log('[Step 1] Profile avatar clicked – dropdown open');

    // Assert – "Sign out" is visible inside the menu
    await expect(logoutPage.signOutButton).toBeVisible();
    console.log('[Assert] "Sign out" option is present in the dropdown');

    // Close the menu without logging out
    await page.keyboard.press('Escape');
  });

  // ─── TC-LO-03: Confirmation page appears before final sign-out ────────────
  test('TC-LO-03: Clicking Sign out should navigate to the confirmation page', async ({ page }) => {
    const logoutPage = new LogoutPage(page);

    // Step 1 – open the avatar dropdown
    await logoutPage.clickProfileAvatar();
    console.log('[Step 1] Profile avatar clicked');

    // Step 2 – click Sign out
    await logoutPage.clickSignOut();
    console.log('[Step 2] Clicked "Sign out"');

    // Assert – we are now on the confirmation page
    await expect(logoutPage.signOutAllAccountsButton).toBeVisible();
    console.log('[Assert] "Sign out from all accounts" button is visible on confirmation page');

    // Assert – URL reflects the logout confirmation step
    expect(page.url()).toMatch(/github\.com/);
  });

  // ─── TC-LO-04: Avatar and authenticated menu are gone after logout ─────────
  test('TC-LO-04: User avatar and authenticated menu should not be visible after logout', async ({ page }) => {
    const logoutPage = new LogoutPage(page);

    // Perform full 3-step logout
    await logoutPage.logout();
    await logoutPage.waitForLogoutRedirect();
    console.log(`[Assert] Post-logout URL: ${logoutPage.getCurrentUrl()}`);

    // Assert – avatar / user menu is no longer present
    const userMenuGone = await logoutPage.isUserMenuGone();
    expect(userMenuGone).toBe(true);
    console.log('[Assert] User avatar / menu is gone');

    // Assert – "Sign in" link is visible confirming public state
    const signInVisible = await logoutPage.isSignInLinkVisible();
    expect(signInVisible).toBe(true);
    console.log('[Assert] "Sign in" link visible – session ended');
  });

  // ─── TC-LO-05: Session does not persist after logout ─────────────────────
  test('TC-LO-05: Returning to https://github.com after logout should not restore the session', async ({ page }) => {
    const logoutPage = new LogoutPage(page);

    // Perform full 3-step logout
    await logoutPage.logout();
    await logoutPage.waitForLogoutRedirect();

    // Navigate back to GitHub homepage as if typing the URL manually
    await page.goto('https://github.com');
    await page.waitForLoadState('networkidle');
    console.log(`[Assert] URL on return: ${logoutPage.getCurrentUrl()}`);

    // Assert – no session restored; "Sign in" is still shown
    const signInVisible = await logoutPage.isSignInLinkVisible();
    expect(signInVisible).toBe(true);

    // Assert – avatar / user menu has not reappeared
    const userMenuGone = await logoutPage.isUserMenuGone();
    expect(userMenuGone).toBe(true);
    console.log('[Assert] Session not restored – logout is persistent');
  });
});

