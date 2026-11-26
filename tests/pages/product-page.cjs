const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

const PRODUCT = { id: 1, name: 'Blue Top', unitPrice: 500 };

class ProductPage extends BasePage {
  async open(product = PRODUCT) {
    await this.page.goto(`/product_details/${product.id}`);
    await this.dismissConsent();
    await expect(this.page.getByRole('heading', { name: product.name })).toBeVisible();
  }

  async addToCart({ product = PRODUCT, quantity = 1 } = {}) {
    await this.open(product);
    await this.page.getByRole('spinbutton').fill(String(quantity));
    await this.page.getByRole('button', { name: 'Add to cart' }).click();
    const viewCart = this.page.getByRole('link', { name: 'View Cart' });
    await expect(viewCart).toBeVisible();
    await viewCart.click();
    await expect(this.page).toHaveURL(/\/view_cart$/);
    await expect(this.page.getByRole('link', { name: product.name })).toBeVisible();
  }
}

module.exports = { PRODUCT, ProductPage };
