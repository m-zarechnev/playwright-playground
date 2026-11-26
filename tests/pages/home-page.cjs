const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

class HomePage extends BasePage {
  async open() {
    await this.page.goto('/');
    await this.dismissConsent();
  }

  async expectPrimaryShoppingEntrypoints() {
    await expect(this.page).toHaveTitle(/Automation Exercise/);
    await expect(this.page.getByRole('link', { name: /Products/ })).toBeVisible();
    await expect(this.page.getByRole('link', { name: /Cart/ })).toBeVisible();
    await expect(this.page.getByRole('link', { name: /Signup \/ Login/ })).toBeVisible();
  }
}

module.exports = { HomePage };
