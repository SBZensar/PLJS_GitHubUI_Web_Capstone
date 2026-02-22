// pages/LoginPage.js
const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);

    // Locators
    this.signInLink        = page.locator('a[href="/login"]').first();
    this.usernameInput     = page.locator('#login_field');
    this.passwordInput     = page.locator('#password');
    this.signInButton      = page.locator('[name="commit"]');
    this.errorAlert        = page.locator('#js-flash-container .flash-error, .flash-error, [role="alert"]');
    this.incorrectCredsMsg = page.locator('.flash-error');
    this.avatarButton      = page.locator('[data-component="IconButton"][aria-label*="profile"], img.avatar');

    // Logout locators
    this.userMenuTrigger   = page.locator('button[aria-label="Open user navigation menu"], summary[aria-label="View profile and more"]').first();
    this.signOutMenuItem   = page.locator('button[type="submit"][data-analytics-event*="sign_out"], form[action="/logout"] button').first();
    this.signOutForm       = page.locator('form[action="/logout"]');
  }

  /**
   * Navigate directly to the GitHub login page.
   */
  async goto() {
    await this.navigate('/login');
    await this.waitForPageLoad();
  }

  /**
   * Perform a full login flow.
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Returns true when GitHub redirects away from /login (successful auth).
   */
  async isLoginSuccessful() {
    await this.page.waitForURL((url) => !url.pathname.startsWith('/login'), {
      timeout: 15000,
    });
    return true;
  }

  /**
   * Logs out the currently signed-in user.
   * GitHub requires opening the user avatar menu, then clicking "Sign out".
   */
  async logout() {
    // Open the user avatar / navigation menu (top-right corner)
    await this.userMenuTrigger.waitFor({ state: 'visible', timeout: 10000 });
    await this.userMenuTrigger.click();

    // Click the "Sign out" button inside the dropdown
    await this.signOutMenuItem.waitFor({ state: 'visible', timeout: 10000 });
    await this.signOutMenuItem.click();

    await this.waitForPageLoad();
  }

  /**
   * Returns true when the user has been signed out
   * (redirected back to the GitHub home / login page).
   */
  async isLoggedOut() {
    await this.page.waitForURL(
      (url) =>
        url.pathname === '/' ||
        url.pathname === '/login' ||
        url.pathname.startsWith('/users/sign_out'),
      { timeout: 15000 }
    );
    // Confirm the Sign-in link is back in the header
    const signInVisible = await this.page
      .locator('a[href="/login"], a:has-text("Sign in")')
      .first()
      .isVisible();
    return signInVisible;
  }

  /**
   * Returns true when the error banner is visible on invalid credentials.
   */
  async isLoginFailed() {
    await this.errorAlert.waitFor({ state: 'visible', timeout: 10000 });
    return this.errorAlert.isVisible();
  }

  /**
   * Returns the error message text.
   */
  async getErrorMessage() {
    return this.errorAlert.innerText();
  }
}

module.exports = { LoginPage };
