const { randomUUID } = require('node:crypto');
const { request: playwrightRequest, test: base } = require('@playwright/test');
const { AutomationExerciseApi } = require('../api-objects/automation-exercise-api.cjs');

function buildUser(overrides = {}) {
  const id = randomUUID().replaceAll('-', '');

  return {
    name: 'API Test User',
    email: `api-test-${id}@example.com`,
    password: `Pw-${id}!`,
    title: 'Mr',
    birth_date: '10',
    birth_month: '5',
    birth_year: '1990',
    firstname: 'API',
    lastname: 'Tester',
    company: 'Automation Exercise Tests',
    address1: '1 Test Street',
    address2: 'Suite 2',
    country: 'United States',
    zipcode: '10001',
    state: 'New York',
    city: 'New York',
    mobile_number: '2025550100',
    ...overrides,
  };
}

const test = base.extend({
  appApi: [async ({}, use, workerInfo) => {
    const context = await playwrightRequest.newContext({
      baseURL: workerInfo.project.use.baseURL,
      timeout: 30_000,
    });

    try {
      await use(new AutomationExerciseApi(context));
    } finally {
      await context.dispose();
    }
  }, { scope: 'worker' }],

  userData: async ({}, use) => {
    await use(buildUser());
  },

  registeredUser: async ({ appApi, userData }, use) => {
    const result = await appApi.accounts.create(userData);
    if (result.responseCode !== 201) {
      throw new Error(`Could not create test account: ${JSON.stringify(result)}`);
    }

    try {
      await use(userData);
    } finally {
      // Cleanup is deliberately unconditional so a failed assertion cannot leak test data.
      await appApi.accounts.delete({
        email: userData.email,
        password: userData.password,
      });
    }
  },
});

module.exports = { buildUser, test };
