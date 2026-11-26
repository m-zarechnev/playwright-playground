const { ApiResource } = require('./api-resource.cjs');

class CatalogApi extends ApiResource {
  listProducts() {
    return this.send('GET', '/api/productsList');
  }

  attemptUnsupportedMethod() {
    return this.send('POST', '/api/productsList');
  }
}

module.exports = { CatalogApi };
