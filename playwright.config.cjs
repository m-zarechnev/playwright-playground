const { defineConfig, devices } = require('@playwright/test');

const baseURL = process.env.BASE_URL ?? 'https://automationexercise.com';
const apiBaseURL = process.env.API_BASE_URL ?? baseURL;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? Number(process.env.CI_WORKERS ?? 4) : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.cjs/,
      use: { baseURL: apiBaseURL },
    },
    {
      name: 'e2e-chromium',
      testMatch: /e2e\/.*\.spec\.cjs/,
      use: { ...devices['Desktop Chrome'], baseURL },
    },
  ],
  outputDir: 'test-results',
});
