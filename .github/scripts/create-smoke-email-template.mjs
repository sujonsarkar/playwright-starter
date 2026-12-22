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
const runType = process.env.RUN_TYPE || 'Post-merge';
const testGroup = process.env.TEST_GROUP || 'smoke';
const testedBranch = process.env.TESTED_BRANCH || 'unknown';
const email = `Subject: ${runType} ${testGroup} tests ${overall} (${counts.passed}/${counts.total} passed)
To: ${recipient}

Hello,

The ${runType.toLowerCase()} Playwright ${testGroup} test run has finished.

| Result | Count |
| --- | ---: |
| Total | ${counts.total} |
| Passed | ${counts.passed} |
| Failed | ${counts.failed} |
| Skipped | ${counts.skipped} |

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
    `## ${runType} ${testGroup} test email template\n\n${email}\n`,
  );
}
