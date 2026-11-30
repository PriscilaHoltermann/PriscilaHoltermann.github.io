import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const destination = new URL('../artifacts/refinement-3/', import.meta.url);
await mkdir(destination, { recursive: true });
const browser = await chromium.launch();

try {
  for (const language of ['pt', 'en']) {
    for (const [device, viewport] of Object.entries({
      desktop: { width: 1440, height: 1000 },
      mobile: { width: 390, height: 844 },
    })) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      await page.goto(`http://localhost:4321/${language}/`);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {
        document.activeElement?.blur?.();
        document.querySelectorAll('main > section').forEach((section) => {
          section.style.setProperty(
            'content-visibility',
            'visible',
            'important',
          );
        });
      });

      for (const [name, selector] of [
        ['hero', '.hero'],
        ['impact', '#impact'],
        ['about', '#about'],
        ['journey', '#journey'],
      ]) {
        await page.evaluate(() => {
          document
            .querySelectorAll('.site-header, .skip')
            .forEach((element) =>
              element.style.setProperty('visibility', 'hidden', 'important'),
            );
        });
        const section = page.locator(selector);
        await section.scrollIntoViewIfNeeded();
        await section.screenshot({
          path: fileURLToPath(
            new URL(`${language}-${device}-${name}.png`, destination),
          ),
          animations: 'disabled',
        });
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}

console.log('Captured 16 Refinement 3.0 screenshots.');
