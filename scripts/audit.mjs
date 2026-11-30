import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const baseURL = process.env.TEST_BASE_URL || 'http://localhost:4321';
let preview;
if (!process.env.TEST_BASE_URL) {
  const ready = () =>
    fetch(`${baseURL}/pt/`)
      .then((r) => r.ok)
      .catch(() => false);
  if (!(await ready())) {
    preview = spawn(
      process.execPath,
      [
        fileURLToPath(
          new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
        ),
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        '4321',
      ],
      {
        stdio: 'ignore',
        env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
      },
    );
    const deadline = Date.now() + 30_000;
    while (!(await ready())) {
      if (Date.now() > deadline) {
        preview.kill();
        throw new Error('Preview did not start');
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
}

const output = new URL('../artifacts/lighthouse/', import.meta.url);
await mkdir(output, { recursive: true });
const chrome = await launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new'],
});
const scores = [];
try {
  for (const language of ['pt', 'en']) {
    for (const mode of ['mobile', 'desktop']) {
      const result = await lighthouse(`${baseURL}/${language}/`, {
        port: chrome.port,
        output: ['html', 'json'],
        logLevel: 'error',
        onlyCategories: [
          'performance',
          'accessibility',
          'best-practices',
          'seo',
        ],
        ...(mode === 'desktop'
          ? {
              formFactor: 'desktop',
              screenEmulation: {
                mobile: false,
                width: 1440,
                height: 1000,
                deviceScaleFactor: 1,
                disabled: false,
              },
              throttling: {
                rttMs: 40,
                throughputKbps: 10240,
                cpuSlowdownMultiplier: 1,
              },
            }
          : {}),
      });
      if (!result)
        throw new Error(
          `Lighthouse returned no result for ${language}/${mode}`,
        );
      await writeFile(
        new URL(`${language}-${mode}.html`, output),
        result.report[0],
      );
      await writeFile(
        new URL(`${language}-${mode}.json`, output),
        result.report[1],
      );
      scores.push({
        language,
        mode,
        scores: Object.fromEntries(
          Object.entries(result.lhr.categories).map(([name, category]) => [
            name,
            Math.round(category.score * 100),
          ]),
        ),
      });
    }
  }
  await writeFile(
    new URL('summary.json', output),
    JSON.stringify(scores, null, 2),
  );
  console.log(JSON.stringify(scores, null, 2));
  if (
    scores.some((row) => Object.values(row.scores).some((score) => score < 95))
  )
    process.exitCode = 1;
} finally {
  chrome.kill();
  preview?.kill();
}
