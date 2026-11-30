import { test, expect } from '@playwright/test';

for (const language of ['pt', 'en'] as const) {
  test.describe(`refinement 4 ${language}`, () => {
    test('portrait and strategic governance copy', async ({
      page,
      request,
    }) => {
      await page.goto(`/${language}/`);
      const about = page.locator('#about');
      await expect(about.locator('.principles')).toContainText(
        language === 'pt'
          ? 'Governança nas decisões estratégicas'
          : 'Governance in strategic decisions',
      );
      await expect(about.locator('.principles')).not.toContainText(
        language === 'pt'
          ? 'Governança nas decisões críticas'
          : 'Governance for critical decisions',
      );
      const portrait = about.locator('.portrait-frame img');
      await expect(portrait).toHaveAttribute(
        'alt',
        language === 'pt'
          ? 'Retrato profissional de Priscila Holtermann'
          : 'Professional portrait of Priscila Holtermann',
      );
      await portrait.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          portrait.evaluate(
            (image) => (image as HTMLImageElement).naturalWidth,
          ),
        )
        .toBe(900);
      const response = await request.get((await portrait.getAttribute('src'))!);
      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toContain('image/webp');
      expect((await response.body()).byteLength).toBeLessThan(200_000);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });

    test('education, continuous development and languages are distinct', async ({
      page,
    }) => {
      await page.goto(`/${language}/`);
      const learning = page.locator('#learning');
      const education = learning.locator('.education-card');
      await expect(education).toContainText(
        language === 'pt' ? 'FORMAÇÃO SUPERIOR' : 'HIGHER EDUCATION',
      );
      await expect(education).toContainText(
        language === 'pt'
          ? 'Análise e Desenvolvimento de Sistemas'
          : 'Systems Analysis and Development',
      );
      await expect(education).toContainText('Universidade Cruzeiro do Sul');
      await expect(education).toContainText(
        language === 'pt'
          ? 'Graduação concluída · Agosto de 2024'
          : 'Undergraduate degree completed · August 2024',
      );
      await expect(learning.locator('.learning-block > h3')).toHaveText(
        language === 'pt'
          ? 'Cursos, certificações e laboratórios'
          : 'Courses, Certifications & Hands-on Labs',
      );
      await expect(learning.locator('.learning-grid > article')).toHaveCount(8);
      await expect(learning.locator('.languages-block > h3')).toHaveText(
        language === 'pt' ? 'Idiomas' : 'Languages',
      );
      await expect(learning.locator('.languages-block li')).toHaveCount(2);
      const educationBox = await education.boundingBox();
      const coursesBox = await learning
        .locator('.learning-block')
        .boundingBox();
      const languagesBox = await learning
        .locator('.languages-block')
        .boundingBox();
      expect(educationBox).not.toBeNull();
      expect(coursesBox!.y).toBeGreaterThan(
        educationBox!.y + educationBox!.height,
      );
      expect(languagesBox!.y).toBeGreaterThan(
        coursesBox!.y + coursesBox!.height,
      );
    });
  });
}
