---
name: run-e2e-tests
description: Run and diagnose this repository's Chromium Playwright end-to-end suite. Use when asked to execute, verify, debug, or inspect UI E2E tests.
---

# Run E2E Tests

From the repository root, install locked dependencies with `npm ci` when needed. If Chromium is not already available, install only that browser with `npx playwright install chromium`. Then run:

```bash
npm run test:e2e
```

Pass Playwright filters after `--`, for example `npm run test:e2e -- --grep "invoice"`. Use `npm run test:headed` only when visual inspection is useful. Report the pass/fail count and the first actionable failure. Preserve fixture teardown so disposable accounts and other test data are removed after each run.
