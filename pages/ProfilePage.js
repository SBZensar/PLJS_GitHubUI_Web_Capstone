// pages/ProfilePage.js
const { BasePage } = require('./BasePage');

class ProfilePage extends BasePage {
  constructor(page) {
    super(page);

    // ── Step 1: User navigation menu trigger (top-right avatar area) ──────────
    // GitHub renders the avatar inside a <button> wrapping an <img class="avatar">
    this.userNavMenuTrigger = page
      .locator(
        'button.cursor-pointer img.avatar, ' +
        'summary[aria-label="View profile and more"]'
      )
      .first();

    // ── Step 2: "Your profile" link inside the open dropdown ─────────────────
    // GitHub renders this as an <a> with href="/<username>"
    // The text content is "Your profile"
    this.yourProfileLink = page
      .locator(
        'a[data-analytics-event*="your_profile"], ' +
        'nav[aria-label="User navigation"] a:has-text("Your profile"), ' +
        '.js-nav-userpage-link, ' +
        'a[href]:has-text("Your profile")'
      )
      .first();

    // ── Step 3: "Repositories" tab on the profile page ───────────────────────
    // The tab is an <a> with data-tab-item or just text "Repositories"
    this.repositoriesTab = page
      .locator(
        'a[data-tab-item="repositories"], ' +
        'nav[aria-label="User profile"] a:has-text("Repositories"), ' +
        '#profile-tab-repositories, ' +
        'a.js-profile-tab:has-text("Repositories"), ' +
        'a[href$="?tab=repositories"]'
      )
      .first();

    // ── Repository list container ──────────────────────────────────────────────
    // The list of repos rendered under the Repositories tab
    this.repositoryList = page.locator(
      '#user-repositories-list, ' +
      '[data-tab-container="repositories"], ' +
      '.js-profile-repository-list'
    ).first();

    // Individual repository list items
    this.repositoryItems = page.locator(
      '#user-repositories-list li, ' +
      '[data-tab-container="repositories"] li'
    );

    // Repository search / filter input (present on the Repositories tab)
    this.repoSearchInput = page.locator(
      'input[placeholder*="Find a repository"], ' +
      '#your-repos-filter'
    ).first();

    // "New" button on the Repositories tab
    this.newRepoButton = page.locator(
      'a[href="/new"]:has-text("New"), ' +
      'a.btn:has-text("New")'
    ).first();

    // Profile name / username heading on the profile page
    this.profileUsername = page.locator(
      'span.p-nickname, ' +
      '[itemprop="additionalName"], ' +
      '.vcard-username'
    ).first();

    // Repositories tab counter badge (shows total count)
    this.repoCountBadge = page.locator(
      'a[href$="?tab=repositories"] .Counter, ' +
      'a[data-tab-item="repositories"] .Counter'
    ).first();
  }

  // ─── Actions ──────────────────────────────────────────────────────────────

  /**
   * Step 1 – Click the user navigation menu (avatar) in the top-right header.
   */
  async clickUserNavigationMenu() {
    await this.userNavMenuTrigger.waitFor({ state: 'visible', timeout: 10000 });
    await this.userNavMenuTrigger.click();
    // Wait briefly for the dropdown to fully animate open
    await this.page.waitForTimeout(600);
  }

  /**
   * Step 2 – Click "Your profile" from the open dropdown menu.
   */
  async clickYourProfile() {
    await this.yourProfileLink.waitFor({ state: 'visible', timeout: 10000 });
    await this.yourProfileLink.click();
    await this.waitForPageLoad();
  }

  /**
   * Step 3 – Click the "Repositories" tab on the profile page.
   */
  async clickRepositoriesTab() {
    await this.repositoriesTab.waitFor({ state: 'visible', timeout: 10000 });
    await this.repositoriesTab.click();
    await this.waitForPageLoad();
  }

  /**
   * Combined helper: open menu → profile → repositories tab.
   */
  async navigateToRepositories() {
    await this.clickUserNavigationMenu();
    await this.clickYourProfile();
    await this.clickRepositoriesTab();
  }

  // ─── Assertions / State helpers ───────────────────────────────────────────

  /** Returns current URL */
  getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Returns true when the profile page URL matches /<username>
   */
  async isOnProfilePage(username) {
    await this.page.waitForURL(
      (url) => url.pathname === `/${username}` || url.pathname.startsWith(`/${username}`),
      { timeout: 15000 }
    );
    return true;
  }

  /**
   * Returns true when the Repositories tab is active (URL contains ?tab=repositories).
   */
  async isRepositoriesTabActive() {
    await this.page.waitForURL(
      (url) => url.href.includes('tab=repositories'),
      { timeout: 15000 }
    );
    return this.page.url().includes('tab=repositories');
  }

  /**
   * Returns true when the repository list container is visible.
   */
  async isRepositoryListVisible() {
    await this.repositoryList.waitFor({ state: 'visible', timeout: 10000 });
    return this.repositoryList.isVisible();
  }

  /**
   * Returns the total number of repository items rendered in the list.
   */
  async getRepositoryCount() {
    await this.repositoryList.waitFor({ state: 'visible', timeout: 10000 });
    return this.repositoryItems.count();
  }

  /**
   * Returns the repository count shown on the tab badge (e.g. "12").
   */
  async getRepositoryBadgeCount() {
    const badgeVisible = await this.repoCountBadge.isVisible().catch(() => false);
    if (!badgeVisible) return null;
    const text = await this.repoCountBadge.innerText();
    return text.trim();
  }

  /**
   * Returns the profile username text displayed on the page.
   */
  async getProfileUsername() {
    await this.profileUsername.waitFor({ state: 'visible', timeout: 10000 });
    return (await this.profileUsername.innerText()).trim();
  }

  /**
   * Returns true when the "New" repository button is visible on the tab.
   */
  async isNewRepoBtnVisible() {
    return this.newRepoButton.isVisible().catch(() => false);
  }

  /**
   * Returns an array of repository name strings rendered in the list.
   */
  async getRepositoryNames() {
    await this.repositoryList.waitFor({ state: 'visible', timeout: 10000 });
    const nameLocators = this.page.locator(
      '#user-repositories-list li a[itemprop="name codeRepository"], ' +
      '#user-repositories-list li h3 a'
    );
    const count = await nameLocators.count();
    const names = [];
    for (let i = 0; i < count; i++) {
      const name = await nameLocators.nth(i).innerText();
      names.push(name.trim());
    }
    return names;
  }
}

module.exports = { ProfilePage };
