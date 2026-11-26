class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    /** @type {import('@playwright/test').Page} */
    this.page = page;
  }

  async dismissConsent() {
    const consent = this.page.getByRole('button', { name: 'Consent', exact: true });
    if (await consent.isVisible().catch(() => false)) await consent.click();
  }

  async clearVignetteHash() {
    if (!this.page.url().includes('#google_vignette')) return;
    await this.page.evaluate(() => {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    });
  }

  async followLink(link, destination, attempts = 3) {
    let navigationError;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      await link.click();
      try {
        await this.page.waitForURL(destination, { timeout: 10_000, waitUntil: 'domcontentloaded' });
        return;
      } catch (error) {
        navigationError = error;
        await this.clearVignetteHash();
      }
    }
    throw navigationError;
  }
}

module.exports = { BasePage };
