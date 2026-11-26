const { expect } = require('@playwright/test');
const { BasePage } = require('./base-page.cjs');

class LoginSignupPage extends BasePage {
  async open() {
    await this.page.goto('/login');
    await this.dismissConsent();
  }

  async login(account) {
    await this.open();
    await this.page.getByPlaceholder('Email Address', { exact: true }).first().fill(account.email);
    await this.page.getByPlaceholder('Password').fill(account.password);
    await this.page.getByRole('button', { name: 'Login' }).click();
    await this.expectLoggedInAs(account.name);
  }

  async startSignup(account) {
    await this.page.getByPlaceholder('Name').fill(account.name);
    await this.page.getByPlaceholder('Email Address', { exact: true }).nth(1).fill(account.email);
    await this.page.getByRole('button', { name: 'Signup' }).click();
  }

  async signup(account) {
    await this.open();
    await this.startSignup(account);
    await this.completeSignup(account);
  }

  async completeSignup(account) {
    await expect(this.page.getByText('Enter Account Information')).toBeVisible();
    await this.page.getByRole('radio', { name: 'Mr.' }).check();
    await this.page.locator('[data-qa="password"]').fill(account.password);
    await this.page.locator('[data-qa="days"]').selectOption(account.birth_date);
    await this.page.locator('[data-qa="months"]').selectOption(account.birth_month);
    await this.page.locator('[data-qa="years"]').selectOption(account.birth_year);
    await this.page.locator('[data-qa="first_name"]').fill(account.firstname);
    await this.page.locator('[data-qa="last_name"]').fill(account.lastname);
    await this.page.locator('[data-qa="company"]').fill(account.company);
    await this.page.locator('[data-qa="address"]').fill(account.address1);
    await this.page.locator('[data-qa="address2"]').fill(account.address2);
    await this.page.locator('[data-qa="country"]').selectOption(account.country);
    await this.page.locator('[data-qa="state"]').fill(account.state);
    await this.page.locator('[data-qa="city"]').fill(account.city);
    await this.page.locator('[data-qa="zipcode"]').fill(account.zipcode);
    await this.page.locator('[data-qa="mobile_number"]').fill(account.mobile_number);
    await this.page.getByRole('button', { name: 'Create Account' }).click();
    await expect(this.page.getByText('Account Created!')).toBeVisible();
    await this.page.getByRole('link', { name: 'Continue' }).click();
    await this.expectLoggedInAs(account.name);
  }

  async expectLoggedInAs(name) {
    await expect(this.page.getByText(`Logged in as ${name}`)).toBeVisible();
  }
}

module.exports = { LoginSignupPage };
