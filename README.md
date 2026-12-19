# Playwright + TypeScript Starter

A small Playwright starter with typed page objects, shared fixtures, and GitHub Actions CI.

## Setup

Requirements: Node.js 22 or newer.

```bash
npm ci
npx playwright install
cp .env.example .env
```

Set `BASE_URL` in `.env` to the application under test. The credential-based login test reads
`TEST_USERNAME` and `TEST_PASSWORD`. Keep real credentials in environment variables or your CI
secret store; never commit them.

## Run

```bash
npm test                 # run all configured browsers
npm run test:chromium    # run Chromium only
npm run test:headed      # watch the browser
npm run test:ui          # use Playwright UI mode
npm run test:report      # open the HTML report
npm run check            # typecheck, lint, and check formatting
```

Without credentials, the successful-login test is skipped. The login page and negative login tests
still run in CI without `TEST_USERNAME` and `TEST_PASSWORD` secrets.

## Layout

```text
playwright.config.ts          # projects, timeouts, retries, and artifacts
eslint.config.mjs             # TypeScript lint rules
src/
  pages/                      # page objects
  fixtures/test-fixtures.ts   # typed page object fixtures
tests/                        # Playwright specs
.github/workflows/            # CI workflow
```

## Add a page and test

Create a page object in `src/pages/`, extend `BasePage`, and expose page-specific locators and
actions. Register it in `src/fixtures/test-fixtures.ts`, then import `test` and `expect` from that
fixture module in a spec under `tests/`.

Prefer accessible locators such as `getByRole` and `getByLabel`. Keep tests independent and use
application-owned test IDs when accessible names are not stable or available.
