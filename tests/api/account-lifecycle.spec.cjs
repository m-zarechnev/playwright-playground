const { expect } = require('@playwright/test');
const { buildUser, test } = require('../fixtures/api-fixtures.cjs');

test.describe('P0 account and address lifecycle', () => {
  test.describe.configure({ mode: 'serial' });

  const user = buildUser();
  const updatedUser = {
    ...user,
    name: 'Updated API Test User',
    firstname: 'Updated',
    address1: '2 Changed Street',
    city: 'Boston',
    state: 'Massachusetts',
    zipcode: '02108',
  };

  test.afterAll(async ({ appApi }) => {
    // Idempotent best-effort cleanup covers failures before the explicit delete test.
    await appApi.accounts.delete({
      email: user.email,
      password: user.password,
    });
  });

  test('API-P0-10: creates an account with identity and address data', async ({ appApi }) => {
    const result = await appApi.accounts.create(user);

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 201,
      message: 'User created!',
    });
  });

  test('API-P0-11: rejects duplicate account creation', async ({ appApi }) => {
    const result = await appApi.accounts.create(user);

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 400,
      message: 'Email already exists!',
    });
  });

  test('API-P0-12: retrieves persisted identity and address fields', async ({ appApi }) => {
    const result = await appApi.accounts.detailsFor(user.email);

    expect(result.responseCode).toBe(200);
    expect(result.user).toMatchObject({
      name: user.name,
      email: user.email,
      title: user.title,
      birth_day: user.birth_date,
      birth_month: user.birth_month,
      birth_year: user.birth_year,
      first_name: user.firstname,
      last_name: user.lastname,
      company: user.company,
      address1: user.address1,
      address2: user.address2,
      country: user.country,
      state: user.state,
      city: user.city,
      zipcode: user.zipcode,
    });
  });

  test('API-P0-13: updates account and address fields', async ({ appApi }) => {
    const result = await appApi.accounts.update(updatedUser);

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 200,
      message: 'User updated!',
    });
  });

  test('API-P0-14: persists updated account and address fields', async ({ appApi }) => {
    const result = await appApi.accounts.detailsFor(user.email);

    expect(result.responseCode).toBe(200);
    expect(result.user).toMatchObject({
      name: updatedUser.name,
      first_name: updatedUser.firstname,
      address1: updatedUser.address1,
      city: updatedUser.city,
      state: updatedUser.state,
      zipcode: updatedUser.zipcode,
    });
  });

  test('API-P0-15: deletes the account', async ({ appApi }) => {
    const result = await appApi.accounts.delete({
      email: user.email,
      password: user.password,
    });

    expect(result).toEqual({
      httpStatus: 200,
      responseCode: 200,
      message: 'Account deleted!',
    });
  });

  test('API-P0-16: deleted account details and credentials are rejected', async ({ appApi }) => {
    const [detailsResult, loginResult] = await Promise.all([
      appApi.accounts.detailsFor(user.email),
      appApi.authentication.verifyCredentials({
        email: user.email,
        password: user.password,
      }),
    ]);

    expect(detailsResult).toEqual({
      httpStatus: 200,
      responseCode: 404,
      message: 'Account not found with this email, try another email!',
    });
    expect(loginResult).toEqual({
      httpStatus: 200,
      responseCode: 404,
      message: 'User not found!',
    });
  });
});
