import type { Config } from 'playwright/test';

const config: Config = {
    testDir: './tests',
    timeout: 30000,
    retries: 0,
    workers: 1,
    reporter: [
        ['list'],
        ['json', { outputFile: 'test-results/results.json' }],
    ],
    use: {
        baseURL: 'http://localhost:3100',
        trace: 'on-first-retry',
    },
    // webServer: {
    //   command: 'npm run api',
    //   url: 'http://localhost:3100/api/health',
    //   reuseExistingServer: true,
    // },
};

export default config;
