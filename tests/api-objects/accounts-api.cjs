const { ApiResource } = require('./api-resource.cjs');

class AccountsApi extends ApiResource {
  create(user) {
    return this.send('POST', '/api/createAccount', { form: user });
  }

  detailsFor(email) {
    return this.send('GET', '/api/getUserDetailByEmail', {
      params: { email },
    });
  }

  update(user) {
    return this.send('PUT', '/api/updateAccount', { form: user });
  }

  delete(credentials) {
    return this.send('DELETE', '/api/deleteAccount', { form: credentials });
  }
}

module.exports = { AccountsApi };
