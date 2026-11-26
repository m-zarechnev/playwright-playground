const { CartPage } = require('./cart-page.cjs');
const { CheckoutPage } = require('./checkout-page.cjs');
const { ConfirmationPage } = require('./confirmation-page.cjs');
const { HomePage } = require('./home-page.cjs');
const { LoginSignupPage } = require('./login-signup-page.cjs');
const { PaymentPage } = require('./payment-page.cjs');
const { ProductPage } = require('./product-page.cjs');

class Storefront {
  constructor(page) {
    this.home = new HomePage(page);
    this.loginSignup = new LoginSignupPage(page);
    this.product = new ProductPage(page);
    this.cart = new CartPage(page);
    this.checkout = new CheckoutPage(page);
    this.payment = new PaymentPage(page);
    this.confirmation = new ConfirmationPage(page);
  }

  async completeOrder(quantity = 1) {
    await this.product.addToCart({ quantity });
    await this.cart.proceedToCheckout();
    await this.checkout.placeOrder();
    await this.payment.fillCard();
    await this.payment.pay();
    await this.confirmation.expectConfirmed();
  }
}

module.exports = { Storefront };
