import { defineConfig } from '@playwright/test';

const sizes = [
  { name: 'desktop', viewport: { width: 1440, height: 1000 } },
  { name: 'tablet', viewport: { width: 768, height: 1024 } },
  { name: 'mobile', viewport: { width: 390, height: 844 } },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'artifacts/playwright-results.json' }],
  ],
  use: {
    baseURL: process.env.TEST_BASE_URL || 'http://localhost:4321',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  projects: (['chromium', 'firefox', 'webkit'] as const).flatMap(
    (browserName) =>
      sizes.map((size) => ({
        name: `${browserName}-${size.name}`,
        use: { browserName, viewport: size.viewport },
      })),
  ),
  webServer: {
    command: 'npm run preview -- --port 4321',
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
    url: 'http://localhost:4321/pt/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
