// pages/RepositoryPage.js
const { BasePage } = require('./BasePage');

class RepositoryPage extends BasePage {
  constructor(page) {
    super(page);

    // New-repo form locators
    this.newRepoButton       = page.locator('a[href="/new"], a[data-hotkey="g r"]').first();
    this.repoNameInput       = page.locator('#repository_name');
    this.repoDescInput       = page.locator('#repository_description');
    this.publicRadio         = page.locator('#repository_visibility_public');
    this.privateRadio        = page.locator('#repository_visibility_private');
    this.readmeCheckbox      = page.locator('#repository_auto_init');
    this.createRepoButton    = page.locator('[data-disable-with="Creating repository…"], button[type="submit"]').last();

    // Validation / feedback locators
    this.nameErrorMsg        = page.locator('#repository_name + .error, .flash-error, [data-field-name="name"] .note.error');
    this.repoExistsIndicator = page.locator('.flash-error, #repository_name ~ .note.error');

    // Settings locators (inside an existing repo)
    this.settingsTab         = page.locator('a[data-tab-item="settings-tab"], a[href$="/settings"]');
    this.repoNameSetting     = page.locator('input#repo-rename-input, input[name="repo[name]"]');
    this.renameButton        = page.locator('button:has-text("Rename")');
    this.duplicateNameError  = page.locator('.flash-error');
  }

  // ─── Navigation ────────────────────────────────────────────────────────────

  async gotoNewRepo() {
    await this.navigate('/new');
    await this.waitForPageLoad();
  }

  async gotoRepo(owner, repoName) {
    await this.navigate(`/${owner}/${repoName}`);
    await this.waitForPageLoad();
  }

  async gotoRepoSettings(owner, repoName) {
    await this.navigate(`/${owner}/${repoName}/settings`);
    await this.waitForPageLoad();
  }

  // ─── Existence check ───────────────────────────────────────────────────────

  /**
   * Returns true if the given repository already exists for the owner.
   */
  async doesRepoExist(owner, repoName) {
    const response = await this.page.request.get(`https://github.com/${owner}/${repoName}`);
    return response.status() === 200;
  }

  // ─── Create repository ─────────────────────────────────────────────────────

  /**
   * Fills in the new-repository form and submits it.
   * @param {{ name: string, description?: string, isPublic?: boolean, initWithReadme?: boolean }} repoData
   */
  async createRepository(repoData) {
    const { name, description = '', isPublic = true, initWithReadme = true } = repoData;

    await this.repoNameInput.fill(name);

    if (description) {
      await this.repoDescInput.fill(description);
    }

    if (isPublic) {
      await this.publicRadio.check();
    } else {
      await this.privateRadio.check();
    }

    if (initWithReadme) {
      await this.readmeCheckbox.check();
    }

    await this.createRepoButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Returns true if repository was created successfully (URL changes to the new repo).
   */
  async isRepoCreated(repoName) {
    try {
      await this.page.waitForURL((url) => url.pathname.includes(repoName), {
        timeout: 10000,
      });
      return true;
    } catch {
      return false;
    }
  }

  // ─── Duplicate name validation ─────────────────────────────────────────────

  /**
   * Attempts to create a repo with an already-taken name and returns the error message.
   */
  async getDuplicateNameError(repoName) {
    await this.repoNameInput.fill(repoName);
    // GitHub shows a real-time validation error; wait briefly for it
    await this.page.waitForTimeout(1500);

    const errorLocator = this.page.locator(
      '.error:visible, [data-field-name="name"] .note.error:visible'
    );
    if (await errorLocator.isVisible()) {
      return errorLocator.innerText();
    }

    // Fallback: submit the form and capture the flash error
    await this.createRepoButton.click();
    await this.waitForPageLoad();
    if (await this.repoExistsIndicator.isVisible()) {
      return this.repoExistsIndicator.innerText();
    }

    return null;
  }

  // ─── Settings – rename validation ─────────────────────────────────────────

  /**
   * Attempts to rename the repo to a duplicate name and returns the error.
   */
  async renameToDuplicate(newName) {
    await this.repoNameSetting.clear();
    await this.repoNameSetting.fill(newName);
    await this.renameButton.click();
    await this.waitForPageLoad();

    if (await this.duplicateNameError.isVisible()) {
      return this.duplicateNameError.innerText();
    }
    return null;
  }
}

module.exports = { RepositoryPage };
