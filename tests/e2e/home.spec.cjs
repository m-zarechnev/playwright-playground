const { test } = require('../fixtures/e2e-fixtures.cjs');

test('storefront exposes the primary shopping entry points', async ({ storefront }) => {
  await storefront.home.open();
  await storefront.home.expectPrimaryShoppingEntrypoints();
});
