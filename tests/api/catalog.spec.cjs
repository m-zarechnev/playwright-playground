const { expect } = require('@playwright/test');
const { test } = require('../fixtures/api-fixtures.cjs');

test.describe('P0 catalog contract', () => {
  test('API-P0-01: returns a non-empty product catalog', async ({ appApi }) => {
    const catalog = await appApi.catalog.listProducts();

    expect(catalog.httpStatus).toBe(200);
    expect(catalog.responseCode).toBe(200);
    expect(catalog.products).toBeInstanceOf(Array);
    expect(catalog.products.length).toBeGreaterThan(0);
  });

  test('API-P0-02: every product has a unique ID and usable business fields', async ({ appApi }) => {
    const { products } = await appApi.catalog.listProducts();
    const ids = products.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const product of products) {
      expect(product.id).toEqual(expect.any(Number));
      expect(product.name.trim()).not.toBe('');
      expect(product.price.trim()).not.toBe('');
      expect(product.brand.trim()).not.toBe('');
      expect(product.category.category.trim()).not.toBe('');
      expect(product.category.usertype.usertype.trim()).not.toBe('');
    }
  });

  test('API-P0-03: every product price is positive and parseable', async ({ appApi }) => {
    const { products } = await appApi.catalog.listProducts();

    for (const { price } of products) {
      expect(price).toMatch(/^Rs\.\s*\d+(?:\.\d+)?$/);
      expect(Number(price.replace(/^Rs\.\s*/, ''))).toBeGreaterThan(0);
    }
  });

  test('API-P0-04: rejects an unsupported catalog method', async ({ appApi }) => {
    const result = await appApi.catalog.attemptUnsupportedMethod();

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 405,
      message: 'This request method is not supported.',
    });
  });
});
