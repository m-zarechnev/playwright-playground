const { expect, test } = require('../fixtures/e2e-fixtures.cjs');
const { PRODUCT } = require('../pages/product-page.cjs');

test.describe('P0 purchase completion', () => {
  test('E2E-P0-01: register during checkout and complete an order', async ({
    storefront,
    disposableAccount,
  }) => {
    const { account } = disposableAccount;
    await storefront.product.addToCart();
    await storefront.cart.proceedToCheckout({ expectLoginPrompt: true });
    await storefront.cart.openRegistration();
    await storefront.loginSignup.startSignup(account);
    await storefront.loginSignup.completeSignup(account);
    await storefront.cart.open();
    await storefront.cart.proceedToCheckout();
    await storefront.checkout.placeOrder();
    await storefront.payment.fillCard();
    await storefront.payment.pay();
    await storefront.confirmation.expectConfirmed();
  });

  test('E2E-P0-02: register before shopping and complete an order', async ({
    storefront,
    disposableAccount,
  }) => {
    await storefront.loginSignup.signup(disposableAccount.account);
    await storefront.completeOrder();
  });

  test('E2E-P0-03: log in as an existing customer and complete an order', async ({
    storefront,
    disposableAccount,
  }) => {
    await disposableAccount.create();
    await storefront.loginSignup.login(disposableAccount.account);
    await storefront.completeOrder();
  });

  test('E2E-P0-04: a successful payment submits once and shows one confirmation', async ({
    authenticatedStorefront: storefront,
  }) => {
    await storefront.product.addToCart();
    await storefront.cart.proceedToCheckout();
    await storefront.checkout.placeOrder();
    await storefront.payment.fillCard();
    const submissions = storefront.payment.trackSubmissions();
    await storefront.payment.pay();
    await storefront.confirmation.expectConfirmed();
    expect(submissions.count()).toBe(1);
  });

  test('E2E-P0-05: confirmation is not displayed before payment succeeds', async ({
    authenticatedStorefront: storefront,
  }) => {
    await storefront.product.addToCart();
    await storefront.cart.proceedToCheckout();
    await storefront.checkout.placeOrder();
    await storefront.payment.expectNoConfirmation();
    await storefront.payment.fillCard();
    await storefront.payment.pay();
    await storefront.confirmation.expectConfirmed();
  });

  test('E2E-P0-06: downloaded invoice belongs to the completed order', async ({
    authenticatedStorefront: storefront,
    workerAuth,
  }) => {
    await storefront.completeOrder();
    const invoice = await storefront.confirmation.downloadInvoiceText();
    storefront.confirmation.expectInvoiceContains(
      invoice,
      `${workerAuth.account.firstname} ${workerAuth.account.lastname}`,
      PRODUCT.unitPrice,
    );
  });

  test('E2E-P0-07: invoice agrees with checkout products, quantity, total, and address', async ({
    authenticatedStorefront: storefront,
    workerAuth,
  }) => {
    const quantity = 2;
    await storefront.product.addToCart({ quantity });
    await storefront.cart.proceedToCheckout();
    const checkoutTotal = await storefront.checkout.expectOrderLine({ product: PRODUCT, quantity });
    await storefront.checkout.expectDeliveryAddress(workerAuth.account);
    await storefront.checkout.placeOrder();
    await storefront.payment.fillCard();
    await storefront.payment.pay();
    await storefront.confirmation.expectConfirmed();
    const invoice = await storefront.confirmation.downloadInvoiceText();
    storefront.confirmation.expectInvoiceContains(
      invoice,
      `${workerAuth.account.firstname} ${workerAuth.account.lastname}`,
      checkoutTotal,
    );
  });

  test('E2E-P0-08: double-clicking payment does not submit a duplicate order', async ({
    authenticatedStorefront: storefront,
  }) => {
    await storefront.product.addToCart();
    await storefront.cart.proceedToCheckout();
    await storefront.checkout.placeOrder();
    await storefront.payment.fillCard();
    const submissions = storefront.payment.trackSubmissions();
    await storefront.payment.doubleClickPay();
    await storefront.confirmation.expectConfirmed();
    expect(submissions.count()).toBe(1);
  });
});
