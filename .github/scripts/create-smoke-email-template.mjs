import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

const resultsPath = 'smoke-results.json';
let counts;

if (existsSync(resultsPath)) {
  const { stats } = JSON.parse(readFileSync(resultsPath, 'utf8'));
  const passed = (stats.expected ?? 0) + (stats.flaky ?? 0);
  const failed = (stats.unexpected ?? 0) + (stats.interrupted ?? 0);
  const skipped = stats.skipped ?? 0;

  counts = {
    total: passed + failed + skipped,
    passed,
    failed,
    skipped,
  };
} else {
  counts = {
    total: 'Unavailable',
    passed: 'Unavailable',
    failed: 'Unavailable',
    skipped: 'Unavailable',
  };
}

const overall =
  typeof counts.failed !== 'number' ? 'UNAVAILABLE' : counts.failed === 0 ? 'PASSED' : 'FAILED';
const runUrl = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
const recipient = process.env.SMOKE_EMAIL_TO || '[recipient]';
const testedBranch = process.env.TESTED_BRANCH || 'unknown';
const email = `Subject: Automation test results ${overall} (${counts.passed} passed, ${counts.failed} failed)
To: ${recipient}

Hello,

The Playwright automation test run has finished.

| Test Category | Pass | Fail |
| --- | ---: | ---: |
| Automation | ${counts.passed} | ${counts.failed} |

Commit: ${process.env.GITHUB_SHA}
Branch: ${testedBranch}
Workflow run: ${runUrl}

Regards,
Playwright CI
`;

writeFileSync('smoke-email-template.md', email);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## Automation test email template\n\n${email}\n`,
  );
}
