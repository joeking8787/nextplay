import { defineConfig, devices } from '@playwright/test';

// Runs against the production build (`vite preview`), served under a sub-path
// like GitHub Pages: http://localhost:4173/next-play/
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173/next-play/',
    trace: 'off',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort --base /next-play/',
    url: 'http://localhost:4173/next-play/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
