import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

for (const language of ['pt', 'en'] as const) {
  test.describe(language, () => {
    test('semantic content, console and responsive layout', async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await page.goto(`/${language}/`);
      await expect(page.locator('html')).toHaveAttribute(
        'lang',
        language === 'pt' ? 'pt-BR' : /^en(?:-.*)?$/,
      );
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Senior QA Engineer',
      );
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'AI Engineer',
      );
      await expect(page.locator('.hero-name')).toHaveText(
        'Priscila Holtermann',
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        /\S.{50}/,
      );
      expect(errors).toEqual([]);
    });

    test('anchors, local resources and safe external links', async ({
      page,
      request,
    }) => {
      await page.goto(`/${language}/`);
      const links = await page.locator('a[href]').evaluateAll((anchors) =>
        anchors.map((a) => ({
          href: a.getAttribute('href')!,
          url: (a as HTMLAnchorElement).href,
        })),
      );
      const checked = new Set<string>();
      for (const { href, url } of links) {
        const parsed = new URL(url);
        if (parsed.origin === new URL(page.url()).origin) {
          if (parsed.hash && parsed.pathname === new URL(page.url()).pathname) {
            expect(
              await page.evaluate(
                (id) => !!document.getElementById(id),
                decodeURIComponent(parsed.hash.slice(1)),
              ),
              `Missing anchor ${href}`,
            ).toBe(true);
          }
          const resource = `${parsed.origin}${parsed.pathname}`;
          if (!checked.has(resource)) {
            checked.add(resource);
            expect(
              (await request.get(resource)).ok(),
              `Broken resource ${resource}`,
            ).toBe(true);
          }
        } else {
          expect(parsed.protocol).toBe('https:');
          expect(parsed.hostname).toMatch(/^(www\.)?linkedin\.com$/);
        }
      }
      const firstAnchor = page.locator('main a[href^="#"]').first();
      await firstAnchor.click();
      await expect(page).toHaveURL(/#/);
    });

    test('language switch and safe resume download', async ({
      page,
      request,
    }) => {
      await page.goto(`/${language}/`);
      const other = language === 'pt' ? 'en' : 'pt';
      const switcher = page
        .locator(`a[hreflang="${other === 'pt' ? 'pt-BR' : 'en'}"]`)
        .first();
      await switcher.click();
      await expect(page).toHaveURL(new RegExp(`/${other}/`));
      await page.goto(`/${language}/`);
      const resume = page
        .locator(`a[download][href$="resume-${language}.pdf"]`)
        .first();
      await expect(resume).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await resume.click();
      const download = await downloadPromise;
      expect(await download.failure()).toBeNull();
      const response = await request.get((await resume.getAttribute('href'))!);
      expect(response.ok()).toBe(true);
      expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
      const currentPdf = await readFile(`public/resume-${language}.pdf`);
      expect(await response.body()).toEqual(currentPdf);
      const downloadedPath = await download.path();
      expect(downloadedPath).not.toBeNull();
      expect(await readFile(downloadedPath!)).toEqual(currentPdf);
    });

    test('case disclosures and architecture keyboard interactions', async ({
      page,
    }) => {
      await page.goto(`/${language}/`);
      const cases = page.locator('details');
      expect(await cases.count()).toBeGreaterThanOrEqual(5);
      for (const detail of await cases.all()) {
        const summary = detail.locator('summary');
        const wasOpen = await detail.evaluate(
          (element) => (element as HTMLDetailsElement).open,
        );
        await summary.focus();
        await page.keyboard.press('Enter');
        await expect
          .poll(() =>
            detail.evaluate((element) => (element as HTMLDetailsElement).open),
          )
          .toBe(!wasOpen);
        await page.keyboard.press('Enter');
        await expect
          .poll(() =>
            detail.evaluate((element) => (element as HTMLDetailsElement).open),
          )
          .toBe(wasOpen);
      }
      const nodes = page.locator('button[data-node]');
      expect(await nodes.count()).toBeGreaterThan(1);
      const panel = page.locator('[data-node-detail]');
      await nodes.first().click();
      const before = await panel.textContent();
      await nodes.nth(1).focus();
      await page.keyboard.press('Enter');
      await expect(panel).not.toHaveText(before!);
      await expect(panel).not.toBeEmpty();
    });

    test('automated WCAG 2.2 AA accessibility', async ({ page }) => {
      await page.goto(`/${language}/`);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(result.violations).toEqual([]);
    });

    test('visual regression', async ({ page, browserName }) => {
      test.setTimeout(120_000);
      await page.goto(`/${language}/`);
      await page.evaluate(() => document.fonts.ready);
      // CSSOM avoids CSP-blocked injected styles. This changes only screenshot
      // capture, rendering every offscreen section before measuring fullPage.
      await page.evaluate(() => {
        document
          .querySelectorAll<HTMLElement>('main > section')
          .forEach((section) => {
            section.style.setProperty(
              'content-visibility',
              'visible',
              'important',
            );
          });
        (document.activeElement as HTMLElement | null)?.blur();
        return document.body.offsetHeight;
      });
      const evidenceImage = page.locator('#nexus .nexus-media img');
      await evidenceImage.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          evidenceImage.evaluate(
            (image) => (image as HTMLImageElement).naturalWidth,
          ),
        )
        .toBeGreaterThan(0);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (browserName === 'chromium' && page.viewportSize()!.width === 390) {
        // Chromium can render very tall Windows screenshots with a black lower section.
        // Two non-overlapping clips retain coverage of the complete page.
        const { width, height } = await page.evaluate(() => ({
          width: document.documentElement.clientWidth,
          height: document.documentElement.scrollHeight,
        }));
        const split = Math.ceil(height / 2);
        for (const [part, y, clipHeight] of [
          [1, 0, split],
          [2, split, height - split],
        ]) {
          await expect(page).toHaveScreenshot(`portfolio-${language}-part-${part}.png`, {
            fullPage: true,
            clip: { x: 0, y, width, height: clipHeight },
          });
        }
      } else {
        await expect(page).toHaveScreenshot(`portfolio-${language}.png`, {
          fullPage: true,
        });
      }
    });
  });
}
