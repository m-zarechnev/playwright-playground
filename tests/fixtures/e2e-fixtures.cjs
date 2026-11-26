const { expect, request: playwrightRequest, test: base } = require('@playwright/test');
const { AutomationExerciseApi } = require('../api-objects/automation-exercise-api.cjs');
const { Storefront } = require('../pages/storefront.cjs');

const AD_HOST_PATTERN = /^https?:\/\/[^/]*(?:googlesyndication\.com|doubleclick\.net|googleadservices\.com)\//;

async function blockThirdPartyAds(context) {
  await context.route(AD_HOST_PATTERN, (route) => route.abort());
}

function uniqueAccount(label, workerIndex = 0) {
  const nonce = `${Date.now()}-${workerIndex}-${Math.random().toString(36).slice(2, 9)}`;
  return {
    name: `P0 ${label} ${nonce}`,
    email: `p0-${label}-${nonce}@example.test`,
    password: `P0-${nonce}!`,
    title: 'Mr',
    birth_date: '15',
    birth_month: '6',
    birth_year: '1990',
    firstname: 'P0',
    lastname: `Shopper ${nonce}`,
    company: 'Automation Exercise QA',
    address1: `10 Test Street ${nonce}`,
    address2: 'Suite 8',
    country: 'United States',
    zipcode: '10001',
    state: 'New York',
    city: 'New York',
    mobile_number: '+12025550123',
  };
}

async function createAccount(appApi, account) {
  const result = await appApi.accounts.create(account);
  expect(result, `create disposable account ${account.email}`).toMatchObject({
    responseCode: 201,
    message: 'User created!',
  });
}

async function deleteAccount(appApi, account) {
  const result = await appApi.accounts.delete({
    email: account.email,
    password: account.password,
  });
  expect(result, `delete disposable account ${account.email}`).toMatchObject({
    responseCode: 200,
    message: 'Account deleted!',
  });
}

async function cleanupAccountIfPresent(appApi, account) {
  const verification = await appApi.authentication.verifyCredentials({
    email: account.email,
    password: account.password,
  });
  if (verification.responseCode === 200) await deleteAccount(appApi, account);
}

const test = base.extend({
  storefront: async ({ context, page }, use) => {
    await blockThirdPartyAds(context);
    await use(new Storefront(page));
  },

  workerAuth: [
    async ({ browser }, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;
      const apiContext = await playwrightRequest.newContext({ baseURL });
      const appApi = new AutomationExerciseApi(apiContext);
      const account = uniqueAccount('stored-auth', workerInfo.workerIndex);

      try {
        await createAccount(appApi, account);
        const setupContext = await browser.newContext({ baseURL });
        let storageState;
        try {
          await blockThirdPartyAds(setupContext);
          const setupPage = await setupContext.newPage();
          await new Storefront(setupPage).loginSignup.login(account);
          storageState = await setupContext.storageState();
        } finally {
          await setupContext.close();
        }
        await use({ account, storageState });
      } finally {
        try {
          await cleanupAccountIfPresent(appApi, account);
        } finally {
          await apiContext.dispose();
        }
      }
    },
    { scope: 'worker', timeout: 120_000 },
  ],

  authenticatedStorefront: async ({ browser, baseURL, workerAuth }, use) => {
    const context = await browser.newContext({
      baseURL,
      storageState: workerAuth.storageState,
    });
    await blockThirdPartyAds(context);
    const page = await context.newPage();

    try {
      await use(new Storefront(page));
    } finally {
      await context.close();
    }
  },

  disposableAccount: async ({ request }, use, testInfo) => {
    const appApi = new AutomationExerciseApi(request);
    const account = uniqueAccount('registration', testInfo.workerIndex);
    try {
      await use({
        account,
        create: () => createAccount(appApi, account),
      });
    } finally {
      await cleanupAccountIfPresent(appApi, account);
    }
  },
});

module.exports = {
  createAccount,
  deleteAccount,
  expect,
  test,
  uniqueAccount,
};
