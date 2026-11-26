const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

function moneyValue(text) {
  const match = text.match(/Rs\.\s*(\d+)/);
  if (!match) throw new Error(`No rupee value found in: ${text}`);
  return Number(match[1]);
}

class CheckoutPage extends BasePage {
  async expectReady() {
    await expect(this.page.getByRole('heading', { name: 'Address Details' })).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Review Your Order' })).toBeVisible();
  }

  async expectOrderLine({ product, quantity }) {
    const orderRow = this.page.getByRole('row').filter({ hasText: product.name });
    await expect(orderRow).toContainText(product.name);
    await expect(orderRow).toContainText(`Rs. ${product.unitPrice}`);
    await expect(orderRow).toContainText(String(quantity));
    const total = moneyValue(await orderRow.getByText(/Rs\. \d+/).last().innerText());
    expect(total).toBe(product.unitPrice * quantity);
    return total;
  }

  async expectDeliveryAddress(account) {
    // Playwright 1.61 has no getById locator; a stable ID is the safest available fallback.
    const deliveryAddress = this.page.locator('#address_delivery');
    await expect(deliveryAddress).toContainText(account.firstname);
    await expect(deliveryAddress).toContainText(account.lastname);
    await expect(deliveryAddress).toContainText(account.address1);
    await expect(deliveryAddress).toContainText(account.city);
    await expect(deliveryAddress).toContainText(account.zipcode);
  }

  async placeOrder(comment = 'Please deliver this automated test order safely.') {
    await this.expectReady();
    await this.page.getByRole('textbox').last().fill(comment);
    await this.page.getByRole('link', { name: 'Place Order' }).click();
    await expect(this.page).toHaveURL(/\/payment$/);
  }
}

module.exports = { CheckoutPage };
