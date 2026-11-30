import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const destination = new URL('../artifacts/refinement/', import.meta.url);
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
        return document.body.offsetHeight;
      });
      const style =
        'main > section { content-visibility: visible !important; }';
      await page.screenshot({
        path: fileURLToPath(
          new URL(`${language}-${device}-full.png`, destination),
        ),
        fullPage: true,
        animations: 'disabled',
        style,
      });
      for (const id of [
        'hero',
        'about',
        'expertise',
        'cases',
        'nexus',
        'journey',
      ]) {
        await page.evaluate((hide) => {
          document
            .querySelectorAll('.site-header, .skip')
            .forEach((element) => {
              element.style.setProperty(
                'visibility',
                hide ? 'hidden' : 'visible',
                'important',
              );
            });
          document.activeElement?.blur?.();
        }, id !== 'hero');
        const section = page.locator(id === 'hero' ? '.hero' : `#${id}`);
        await section.scrollIntoViewIfNeeded();
        await section.screenshot({
          path: fileURLToPath(
            new URL(`${language}-${device}-${id}.png`, destination),
          ),
          animations: 'disabled',
          style,
        });
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
}
console.log('Captured 28 screenshots in artifacts/refinement.');
