const { ApiResource } = require('./api-resource.cjs');

class AuthenticationApi extends ApiResource {
  verifyCredentials(credentials) {
    return this.send('POST', '/api/verifyLogin', { form: credentials });
  }

  attemptUnsupportedMethod() {
    return this.send('DELETE', '/api/verifyLogin');
  }
}

module.exports = { AuthenticationApi };
