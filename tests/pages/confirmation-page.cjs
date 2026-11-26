const fs = require('node:fs/promises');
const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

class ConfirmationPage extends BasePage {
  async expectConfirmed() {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+$/);
    await expect(this.page.getByText('Congratulations! Your order has been confirmed!')).toHaveCount(1);
  }

  async downloadInvoiceText() {
    const downloadPromise = this.page.waitForEvent('download');
    await this.page.getByRole('link', { name: 'Download Invoice' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^invoice\.txt$/);
    return fs.readFile(await download.path(), 'utf8');
  }

  expectInvoiceContains(invoice, ...values) {
    for (const value of values) expect(invoice).toContain(String(value));
  }
}

module.exports = { ConfirmationPage };
