// pages/LogoutPage.js
const { BasePage } = require('./BasePage');

class LogoutPage extends BasePage {
  constructor(page) {
    super(page);

    // ── Step 1: Profile avatar button (top-right corner of the header) ────────
    // GitHub renders the avatar inside a <button> with the user's avatar image
    this.profileAvatar = page.locator('button.cursor-pointer img.avatar').first();

    // Fallback: the <summary> element that wraps the avatar in a <details> menu
    this.avatarMenuSummary = page.locator('summary[aria-label="View profile and more"]').first();

    // ── Step 2: "Sign out" button inside the dropdown ─────────────────────────
    // The dropdown contains a small form whose action is /logout
    this.signOutButton = page.locator('form[action="/logout"] button[type="submit"]').first();

    // ── Step 3: "Sign out from all accounts" button ────────────────────────────
    // After clicking Sign out, GitHub shows a confirmation page with this button
    this.signOutAllAccountsButton = page.locator(
      'input[value="Sign out from all accounts"], ' +
      'button:has-text("Sign out from all accounts")'
    ).first();

    // ── Post-logout indicators ────────────────────────────────────────────────
    // "Sign in" link that re-appears in the public header
    this.signInLink = page.locator('a[href="/login"]').first();

    // Avatar should be gone once logged out
    this.userMenuTrigger = page.locator('button.cursor-pointer img.avatar, summary[aria-label="View profile and more"]').first();
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  /**
   * Navigate to https://github.com (authenticated dashboard).
   */
  async gotoHome() {
    await this.page.goto('https://github.com');
    await this.waitForPageLoad();
  }

  /**
   * Step 1 – Click the profile avatar to open the user dropdown menu.
   */
  async clickProfileAvatar() {
    // Try the avatar <button> first; fall back to the <summary> element
    const avatarVisible = await this.profileAvatar.isVisible().catch(() => false);
    if (avatarVisible) {
      await this.profileAvatar.click();
    } else {
      await this.avatarMenuSummary.waitFor({ state: 'visible', timeout: 10000 });
      await this.avatarMenuSummary.click();
    }
    // Short pause to let the dropdown animate open
    await this.page.waitForTimeout(500);
  }

  /**
   * Step 2 – Click the "Sign out" option inside the open dropdown.
   */
  async clickSignOut() {
    await this.signOutButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.signOutButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Step 3 – On the confirmation page, click "Sign out from all accounts".
   */
  async clickSignOutFromAllAccounts() {
    await this.signOutAllAccountsButton.waitFor({ state: 'visible', timeout: 15000 });
    await this.signOutAllAccountsButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Full 3-step logout flow:
   *   1. Click profile avatar
   *   2. Click "Sign out" in dropdown
   *   3. Click "Sign out from all accounts" on confirmation page
   */
  async logout() {
    await this.clickProfileAvatar();
    await this.clickSignOut();
    await this.clickSignOutFromAllAccounts();
  }

  // ─── Assertions / State checks ────────────────────────────────────────────

  /** Returns the current page URL. */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Waits until GitHub redirects to the public homepage or login page
   * after a successful logout.
   */
  async waitForLogoutRedirect() {
    await this.page.waitForURL(
      (url) =>
        url.pathname === '/' ||
        url.pathname === '/login' ||
        url.pathname.startsWith('/users/sign_out'),
      { timeout: 15000 }
    );
  }

  /**
   * Returns true when the "Sign in" link is visible in the header,
   * confirming the user is logged out.
   */
  async isSignInLinkVisible() {
    await this.signInLink.waitFor({ state: 'visible', timeout: 10000 });
    return this.signInLink.isVisible();
  }

  /**
   * Returns true if the avatar / user menu is no longer visible,
   * confirming the session has ended.
   */
  async isUserMenuGone() {
    return !(await this.userMenuTrigger.isVisible().catch(() => false));
  }
}

module.exports = { LogoutPage };
