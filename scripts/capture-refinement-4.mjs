import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const destination = new URL('../artifacts/refinement-4/', import.meta.url);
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
        document.querySelectorAll('main > section').forEach((section) => {
          section.style.setProperty(
            'content-visibility',
            'visible',
            'important',
          );
        });
        document.querySelectorAll('.site-header, .skip').forEach((element) => {
          element.style.setProperty('visibility', 'hidden', 'important');
        });
      });
      for (const [name, selector] of [
        ['about', '#about'],
        ['learning', '#learning'],
      ]) {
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

console.log('Captured 8 Refinement 4.0 screenshots.');
