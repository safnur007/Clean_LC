import { defineConfig } from '@playwright/test';

const baseURL = process.env.CLEANLC_BASE_URL || 'http://127.0.0.1:4177';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  reporter: 'list',
  use: { baseURL, channel: process.env.PLAYWRIGHT_CHANNEL || undefined, trace: 'retain-on-failure' },
  webServer: process.env.CLEANLC_BASE_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4177 --strictPort',
    url: baseURL,
  },
});
