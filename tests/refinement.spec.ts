import { test, expect } from '@playwright/test';

// Editorial acceptance: exclusions target defensive claims, not ordinary negation
// or accurate descriptions of planned work. Factual review remains a separate check.
const defensiveCopy =
  /não (?:foi (?:implementad[oa]|realizad[oa]|testad[oa])|há alegação|implica (?:sucesso|estabilidade)|sustenta ganho|são apresentad[oa]s como)|sem (?:ganho percentual|uso de IA atribuído|execução atribuída)|contrato terminou antes|no claim (?:of|is made)|not (?:implemented|performed|tested in production|presented as (?:delivered|completed))|does not (?:imply|establish|support) (?:100%|production stability|a comparable)|without (?:a )?measured percentage|no measured percentage|contract ended before/i;

for (const language of ['pt', 'en'] as const) {
  test.describe(`refinement ${language}`, () => {
    test('AI positioning and public editorial narrative', async ({ page }) => {
      await page.goto(`/${language}/`);
      const heading = (await page.locator('h1').innerText())
        .replace(/\s+/g, ' ')
        .trim();
      expect(heading).toBe('AI Engineer & Senior QA Engineer');
      const title = await page.title();
      expect(title.indexOf('AI Engineer')).toBeLessThan(
        title.indexOf('Senior QA Engineer'),
      );
      await expect(page.locator('.hero .eyebrow')).toHaveText(
        language === 'pt'
          ? 'ENGENHARIA DE IA × ENGENHARIA DE QUALIDADE'
          : 'AI ENGINEERING × QUALITY ENGINEERING',
      );
      await expect(page.locator('.hero-primary')).toHaveText('AI Engineer');
      await expect(page.locator('.hero-secondary')).toContainText(
        'Senior QA Engineer',
      );
      const heroColours = await page
        .locator('#hero-title')
        .evaluate((heading) => ({
          primary: getComputedStyle(heading.querySelector('.hero-primary')!)
            .color,
          secondary: getComputedStyle(heading.querySelector('.hero-secondary')!)
            .color,
        }));
      expect(heroColours.primary).not.toBe(heroColours.secondary);
      await expect(page.locator('.hero-visual')).toContainText(
        language === 'pt' ? 'Sistemas Agênticos' : 'Agentic Systems',
      );
      for (const section of await page.locator('main > section').all()) {
        expect(await section.textContent()).not.toMatch(defensiveCopy);
      }
      await expect(page.locator('#nexus .status')).toHaveText(
        language === 'pt'
          ? 'Em desenvolvimento · Phases 0–3 concluídas · API, UI e dados validados'
          : 'In development · Phases 0–3 complete · API, UI and data validated',
      );
      await expect(page.locator('#nexus .nexus-note')).toHaveText(
        language === 'pt'
          ? 'Checks automatizados e telemetria estruturada local já existem; CI/CD, ampliação dos quality gates e observabilidade são próximas etapas.'
          : 'Automated checks and structured local telemetry already exist; CI/CD, expanded quality gates and observability are next steps.',
      );
      const nexus = page.locator('#nexus');
      const layerContent = await nexus
        .locator('.node-grid button')
        .evaluateAll((buttons) =>
          buttons
            .flatMap((button) => [
              button.getAttribute('data-description'),
              button.getAttribute('data-tools'),
            ])
            .join(' '),
        );
      expect(layerContent).toContain('Playwright');
      expect(layerContent).toContain('Jira');
      expect(layerContent).toContain('Confluence');
      expect(layerContent).toContain('Policy Guard');
      expect(layerContent).toContain('Human Approval');
      expect(layerContent).toContain('Least Privilege');
      expect(layerContent).toContain('FastAPI');
      expect(layerContent).toContain('SQLite');
      expect(layerContent).toContain('Postman MCP');
      await expect(nexus).toContainText(
        language === 'pt'
          ? 'O código-fonte e a documentação técnica do projeto permanecem privados.'
          : 'The source code and technical documentation remain private.',
      );
      await expect(nexus).not.toContainText(
        /Prometheus|Loki|OpenTelemetry|PostgreSQL/,
      );
    });

    test('applied AI expertise and readable TQI delivery groups', async ({
      page,
    }) => {
      await page.goto(`/${language}/`);
      const expertise = page.locator('.expertise-grid > article');
      await expect(expertise).toHaveCount(7);
      await expect(expertise.nth(0).getByRole('heading')).toHaveText(
        'AI & Agentic Engineering',
      );
      const context = expertise.filter({
        has: page.getByRole('heading', {
          name: 'Context & Prompt Engineering',
          exact: true,
        }),
      });
      await expect(context).toContainText('Context Engineering');
      await expect(context).toContainText('Prompt Engineering');
      await expect(context).not.toContainText(
        /estudos|em desenvolvimento|studies|in development/i,
      );
      await expect(
        expertise.filter({
          has: page.getByRole('heading', {
            name: 'AI Governance',
            exact: true,
          }),
        }),
      ).toContainText('Human-in-the-loop');
      const tqi = page.locator('.timeline > article').filter({
        has: page.getByRole('heading', { name: 'TQI', exact: true }),
      });
      for (const group of [
        'AI & Agentic Engineering',
        'Quality & Automation Engineering',
        'Performance & Observability',
      ]) {
        await expect(
          tqi.getByRole('heading', { name: group, exact: true }),
        ).toHaveCount(1);
      }
      await expect(tqi).toContainText('188');
      await expect(tqi).toContainText('MCP');
      await expect(tqi).toContainText('Kiro');
      await expect(tqi).toContainText('Pamcary');
    });

    test('six strategic impact cards preserve order and responsive layout', async ({
      page,
    }) => {
      await page.goto(`/${language}/`);
      const cards = page.locator('#impact .metrics > article');
      await expect(cards).toHaveCount(6);
      const highlights = await cards.locator('.metric-value').allTextContents();
      expect(highlights).toEqual(
        language === 'pt'
          ? [
              'MCP',
              'Human-in-the-loop',
              '≈30 features',
              '≈30 mil',
              '188 cenários',
              'Do zero',
            ]
          : [
              'MCP',
              'Human-in-the-loop',
              '≈30 features',
              '≈30K',
              '188 scenarios',
              'From Scratch',
            ],
      );
      await expect(page.locator('#impact')).not.toContainText(
        /Entrega individual|Resultado colaborativo|Planejamento de qualidade|Individual delivery|Collaborative result|Quality planning/,
      );
      const positions = await cards.evaluateAll((elements) =>
        elements.map((element) => {
          const box = element.getBoundingClientRect();
          return { left: box.left, right: box.right, top: box.top };
        }),
      );
      if (page.viewportSize()!.width >= 761) {
        expect(
          new Set(positions.map((item) => Math.round(item.left))).size,
        ).toBe(3);
        expect(
          new Set(positions.map((item) => Math.round(item.top))).size,
        ).toBe(2);
      }
      if (page.viewportSize()!.width <= 600) {
        expect(
          new Set(positions.map((item) => Math.round(item.left))).size,
        ).toBe(1);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });

    test('Nexus capability layout and working anchor destinations', async ({
      page,
      request,
    }) => {
      await page.goto(`/${language}/`);
      for (const id of ['about', 'cases', 'nexus', 'contact']) {
        await page.locator(`header nav a[href="#${id}"]`).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect(page.locator(`#${id}`)).toBeInViewport();
        const bounds = await page.evaluate((targetId) => {
          const header = document
            .querySelector('header')!
            .getBoundingClientRect();
          const target = document
            .getElementById(targetId)!
            .getBoundingClientRect();
          return { headerBottom: header.bottom, targetTop: target.top };
        }, id);
        expect(bounds.targetTop).toBeGreaterThanOrEqual(
          bounds.headerBottom - 1,
        );
      }
      await page.locator('#nexus').scrollIntoViewIfNeeded();
      const plan = page.locator('.nexus-plan');
      const box = await plan.boundingBox();
      expect(box).not.toBeNull();
      const items = await plan
        .locator(':scope > ul > li')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const box = element.getBoundingClientRect();
            return {
              left: box.left,
              right: box.right,
              top: box.top,
              bottom: box.bottom,
            };
          }),
        );
      expect(items.length).toBe(3);
      await expect(page.locator('#nexus video')).toHaveAttribute(
        'controls',
        '',
      );
      await expect(page.locator('#nexus video source')).toHaveAttribute(
        'src',
        /nexus-deactivation-demo\.mp4$/,
      );
      await expect(page.locator('#nexus .nexus-media img')).toHaveAttribute(
        'alt',
        /.+/,
      );
      await expect(page.locator('.hero a[href="#nexus-demo"]')).toBeVisible();
      await expect(page.locator('.hero a[href="#cases"]')).toBeVisible();
      await expect(page.locator('.hero a[href*="linkedin.com"]')).toBeVisible();
      await expect(page.locator('#nexus a[href="#contact"]')).toBeVisible();
      await expect(page.locator('footer a[href*="linkedin.com"]')).toHaveText(
        /LinkedIn/,
      );
      await expect(page.locator('.nexus-plan ol > li')).toHaveCount(6);
      await expect(
        page.locator('#nexus .nexus-transcript summary'),
      ).toBeVisible();
      await page.locator('#nexus .nexus-transcript summary').click();
      await expect(page.locator('#nexus .nexus-transcript p')).toBeVisible();
      await expect(page.locator('#nexus .nexus-media img')).toHaveAttribute(
        'src',
        language === 'en' ? /flow-en\.png$/ : /flow\.png$/,
      );
      for (const selector of [
        '#nexus video source',
        '#nexus .nexus-media img',
      ]) {
        const src = await page.locator(selector).getAttribute('src');
        expect(src).not.toBeNull();
        expect((await request.get(src!)).ok()).toBe(true);
      }
      await page.locator('.hero a[href="#nexus-demo"]').click();
      await expect(page).toHaveURL(/#nexus-demo$/);
      await expect(page.locator('#nexus-demo')).toBeInViewport();
      await page.locator('#nexus a[href="#contact"]').click();
      await expect(page).toHaveURL(/#contact$/);
      await expect(page.locator('#contact')).toBeInViewport();
      for (const item of items) {
        expect(item.left).toBeGreaterThanOrEqual(box!.x - 1);
        expect(item.right).toBeLessThanOrEqual(box!.x + box!.width + 1);
      }
      if (page.viewportSize()!.width < 600) {
        for (let index = 1; index < items.length; index++) {
          expect(Math.abs(items[index].left - items[0].left)).toBeLessThan(2);
          expect(items[index].top).toBeGreaterThanOrEqual(
            items[index - 1].bottom,
          );
        }
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    });
  });
}
