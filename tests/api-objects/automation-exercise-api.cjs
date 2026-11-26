const { AccountsApi } = require('./accounts-api.cjs');
const { AuthenticationApi } = require('./authentication-api.cjs');
const { CatalogApi } = require('./catalog-api.cjs');

class AutomationExerciseApi {
  constructor(request) {
    this.accounts = new AccountsApi(request);
    this.authentication = new AuthenticationApi(request);
    this.catalog = new CatalogApi(request);
  }
}

module.exports = { AutomationExerciseApi };
