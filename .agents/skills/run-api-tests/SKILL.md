---
name: run-api-tests
description: Run and diagnose the repository's Playwright API test suite without installing browser binaries. Use when asked to execute, verify, or troubleshoot API tests.
---

# Run API Tests

From the repository root, install locked dependencies with `npm ci` when needed, then run:

```bash
npm run test:api
```

Pass Playwright filters after `--`, for example `npm run test:api -- --grep "account"`. Do not install Chromium for this suite. Report the pass/fail count and the first actionable failure. Preserve test cleanup behavior; do not interrupt teardown merely because an assertion fails.
