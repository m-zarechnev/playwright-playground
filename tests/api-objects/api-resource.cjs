class ApiResource {
  constructor(request) {
    this.request = request;
  }

  async send(method, path, options) {
    const response = await this.request.fetch(path, { method, ...options });

    return {
      httpStatus: response.status(),
      ...(await response.json()),
    };
  }
}

module.exports = { ApiResource };
