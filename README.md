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

For GitHub Actions, add `BASE_URL` under **Settings → Secrets and variables → Actions → Variables**.

## Run

```bash
npm test                 # run all configured browsers
npm run test:chromium    # run Chromium only
npm run test:smoke       # run the smoke group
npm run test:regression  # run the full regression group
npm run test:headed      # watch the browser
npm run test:ui          # use Playwright UI mode
npm run test:report      # open the HTML report
npx playwright test --config=src/utils/driver.ts tests/login.spec.ts  # run one spec file
npm run check            # typecheck, lint, and check formatting
```

To run a group manually in GitHub, open **Actions → Automation Test Execution → Run workflow**, choose the
branch and `smoke` or `regression`, then start the workflow. The optional branch name field overrides
the branch selector when filled; leave it blank to use the selector. Manual smoke runs use Chromium;
manual regression runs cover Chromium, Firefox, and WebKit. Pushes to `main` or `master` continue to
run the Chromium smoke group automatically.

Without credentials, the successful-login test is skipped. The login page and negative login tests
still run in CI without `TEST_USERNAME` and `TEST_PASSWORD` secrets.

Post-merge smoke results are emailed through Gmail SMTP. In the repository's **Settings → Secrets and
variables → Actions**, add the variable `SMOKE_EMAIL_TO` with the recipient address, and add these
repository secrets:

- `GMAIL_USERNAME`: the Gmail account that will send the report.
- `GMAIL_APP_PASSWORD`: an app password for that account. Google requires 2-Step Verification to
  create an app password; use it instead of your regular Gmail password.

The workflow sends the email after post-merge smoke tests and manually selected smoke or regression
runs finish, including when a test fails. It also keeps the email template in the GitHub Actions
summary and as an artifact.

## Layout

```text
src/utils/driver.ts           # Playwright runner and browser configuration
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
