import { defineConfig } from '@playwright/test';
import { parse } from 'dotenv';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const frontendDir = process.cwd();
const repositoryRoot = resolve(frontendDir, '..');
const rootEnv = parse(readFileSync(resolve(repositoryRoot, '.env')));
const testEnv = parse(readFileSync(resolve(repositoryRoot, '.env.test')));
const testDatabaseUrl = testEnv.TEST_DATABASE_URL;
const developmentToken = rootEnv.DEV_API_TOKEN;

if (!testDatabaseUrl || new URL(testDatabaseUrl).pathname.replace(/^\//, '') !== 'cxoa_test') {
  throw new Error('E2E tests require TEST_DATABASE_URL to target the dedicated cxoa_test database');
}
if (!developmentToken) {
  throw new Error('E2E tests require DEV_API_TOKEN in the root .env file');
}

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    browserName: 'chromium',
    headless: true,
  },
  webServer: [
    {
      command: `${npm} run dev`,
      cwd: resolve(repositoryRoot, 'backend'),
      url: 'http://127.0.0.1:3000/api/v1/health',
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...process.env,
        DATABASE_URL: testDatabaseUrl,
        DEV_API_TOKEN: developmentToken,
        ...(testEnv.OPENAI_API_KEY ? { OPENAI_API_KEY: testEnv.OPENAI_API_KEY } : {}),
        HOST: '127.0.0.1',
        PORT: '3000',
      },
    },
    {
      command: `${npm} run dev -- --strictPort`,
      cwd: frontendDir,
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
