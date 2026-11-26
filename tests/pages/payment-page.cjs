const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

class PaymentPage extends BasePage {
  async fillCard() {
    await this.page.locator('[name="name_on_card"]').fill('P0 Test Shopper');
    await this.page.locator('[name="card_number"]').fill('4111111111111111');
    await this.page.getByPlaceholder('ex. 311').fill('311');
    await this.page.getByPlaceholder('MM').fill('12');
    await this.page.getByPlaceholder('YYYY').fill('2030');
  }

  trackSubmissions() {
    let count = 0;
    this.page.on('request', (request) => {
      if (request.method() === 'POST' && new URL(request.url()).pathname === '/payment') count += 1;
    });
    return { count: () => count };
  }

  async pay() {
    await this.page.getByRole('button', { name: 'Pay and Confirm Order' }).click();
  }

  async doubleClickPay() {
    await this.page.getByRole('button', { name: 'Pay and Confirm Order' }).dblclick();
  }

  async expectNoConfirmation() {
    await expect(this.page.getByText('Your order has been placed successfully!')).toBeHidden();
    await expect(this.page.getByText('Congratulations! Your order has been confirmed!')).toHaveCount(0);
  }
}

module.exports = { PaymentPage };
