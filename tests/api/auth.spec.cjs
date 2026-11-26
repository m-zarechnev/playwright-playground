const { expect } = require('@playwright/test');
const { test } = require('../fixtures/api-fixtures.cjs');

test.describe('P0 authentication boundary', () => {
  test('API-P0-05: valid credentials identify the user', async ({ appApi, registeredUser }) => {
    const result = await appApi.authentication.verifyCredentials({
      email: registeredUser.email,
      password: registeredUser.password,
    });

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 200,
      message: 'User exists!',
    });
  });

  test('API-P0-06: invalid credentials are rejected', async ({ appApi }) => {
    const result = await appApi.authentication.verifyCredentials({
      email: 'missing-user@example.com',
      password: 'not-the-password',
    });

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 404,
      message: 'User not found!',
    });
  });

  test('API-P0-07: missing email is rejected', async ({ appApi }) => {
    const result = await appApi.authentication.verifyCredentials({ password: 'not-the-password' });

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 400,
      message: 'Bad request, email or password parameter is missing in POST request.',
    });
  });

  test('API-P0-08: missing password is rejected', async ({ appApi }) => {
    const result = await appApi.authentication.verifyCredentials({ email: 'missing-user@example.com' });

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 400,
      message: 'Bad request, email or password parameter is missing in POST request.',
    });
  });

  test('API-P0-09: rejects an unsupported authentication method', async ({ appApi }) => {
    const result = await appApi.authentication.attemptUnsupportedMethod();

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 405,
      message: 'This request method is not supported.',
    });
  });
});
