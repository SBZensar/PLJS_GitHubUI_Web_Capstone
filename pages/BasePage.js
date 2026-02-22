// pages/BasePage.js

class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigate(path = '') {
    await this.page.goto(path);
  }

  async getTitle() {
    return this.page.title();
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  async isElementVisible(locator) {
    return locator.isVisible();
  }

  async getText(locator) {
    return locator.innerText();
  }
}

module.exports = { BasePage };
