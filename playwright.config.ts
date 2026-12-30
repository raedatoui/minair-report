import { defineConfig, devices } from '@playwright/test';

// Runs inside the Docker stack only (`pnpm stack:test`), against the real static export.
if (!process.env.E2E_STACK) throw new Error('Run the e2e suite with `pnpm stack:test`.');

export default defineConfig({
    testDir: './e2e',
    timeout: 60_000,
    expect: { timeout: 20_000 },
    workers: 2,
    forbidOnly: true,
    reporter: 'list',
    use: { ...devices['Desktop Chrome'], timezoneId: 'America/New_York', locale: 'en-US', trace: 'retain-on-failure' },
    projects: [{ name: 'web', testDir: './e2e/web', use: { baseURL: 'http://minair-report.localhost' } }],
});
