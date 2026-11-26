const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

class CartPage extends BasePage {
  async open() {
    await this.page.getByRole('link', { name: /Cart/ }).click();
    await expect(this.page).toHaveURL(/\/view_cart$/);
  }

  async proceedToCheckout({ expectLoginPrompt = false } = {}) {
    const checkout = this.page.getByText('Proceed To Checkout', { exact: true });
    if (expectLoginPrompt) {
      let promptError;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await checkout.click();
        try {
          await this.expectLoginRequired();
          return;
        } catch (error) {
          promptError = error;
          await this.clearVignetteHash();
        }
      }
      throw promptError;
    }

    await this.followLink(checkout, /\/checkout$/);
  }

  async expectLoginRequired() {
    await expect(this.page.getByRole('link', { name: 'Register / Login', exact: true })).toBeVisible({
      timeout: 5_000,
    });
  }

  async openRegistration() {
    await this.page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(this.page).toHaveURL(/\/login$/);
  }
}

module.exports = { CartPage };
