import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { content, profile } from '../src/data/content.ts';
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
await mkdir('public', { recursive: true });
await mkdir('artifacts/pdf', { recursive: true });
const browser = await chromium.launch();
for (const lang of process.argv.includes('--social-only') ? [] : ['pt', 'en']) {
  const t = content[lang];
  const page = await browser.newPage({
    viewport: { width: 794, height: 1123 },
    deviceScaleFactor: 1,
  });
  const html = `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><title>Priscila Holtermann</title><style>
@page{size:A4;margin:13mm 16mm}*{box-sizing:border-box}body{font:9.2pt/1.3 Arial,sans-serif;color:#172536;margin:0}h1{font-size:26pt;line-height:1.1;margin:0 0 7px}h2{font-size:12pt;color:#16665f;border-bottom:1px solid #b5c7ca;padding-bottom:5px;margin:10px 0 7px;break-after:avoid}h3{font-size:10pt;margin:7px 0 3px;break-after:avoid}h4{font-size:9.2pt;color:#16665f;margin:8px 0 3px;break-after:avoid}p{margin:4px 0 7px}a{color:#16665f}header{border-bottom:3px solid #16665f;padding-bottom:13px}.role{font-size:13pt}.small{font-size:8.4pt;color:#425568}.skills{columns:2;column-gap:28px}.skills>div{break-inside:avoid;margin-bottom:10px}article{break-inside:avoid}.experience{break-before:page}.metric{padding-left:10px;border-left:2px solid #16665f}ul{margin:0 0 5px;padding-left:15px}li{margin-bottom:2px}.courses{columns:2;column-gap:28px}.courses article{margin-bottom:5px}.courses h3{font-size:8.8pt;margin:0 0 2px}.courses p{font-size:8.2pt;margin:0}
</style></head><body><header><h1>${profile.name}</h1><p class="role">${escape(profile.role)}</p><a href="${profile.linkedin}">linkedin.com/in/priscila-holtermann</a></header>
<h2>${lang === 'pt' ? 'Perfil profissional' : 'Professional profile'}</h2>${t.resume.summary.map((p) => `<p>${escape(p)}</p>`).join('')}
<h2>${lang === 'pt' ? 'Competências técnicas' : 'Technical expertise'}</h2><div class="skills">${t.expertise.groups.map((g) => `<div><h3>${escape(g.title)}</h3><p>${escape(g.items.join(' · '))}</p></div>`).join('')}</div>
<section class="experience"><h2>${lang === 'pt' ? 'Experiência profissional' : 'Professional experience'}</h2>${t.journey.items.map((j) => `<article><h3>${escape(j.company)} · ${escape(j.role)}</h3><p class="small">${escape(j.period)}</p><p>${escape(j.context)}</p>${j.projects ? `<p class="small">${escape(j.projects)}</p>` : ''}${j.groups.length ? j.groups.map((g) => `<h4>${escape(g.title)}</h4><ul>${g.items.map((point) => `<li>${escape(point)}</li>`).join('')}</ul>`).join('') : `<p>${escape(j.solution)}</p><p class="metric">${escape(j.result)}</p>`}</article>`).join('')}
<h2>${lang === 'pt' ? 'Formação' : 'Education'}</h2><p>${escape(t.learning.education)}</p>
<h2>${lang === 'pt' ? 'Cursos, badges e laboratórios' : 'Courses, badges and labs'}</h2><div class="courses">${t.learning.items.map((i) => `<article><h3>${escape(i.title)}</h3><p>${escape(i.provider)} · ${escape(i.status)}</p></article>`).join('')}</div>
<h2>${lang === 'pt' ? 'Idiomas' : 'Languages'}</h2><p>${escape(t.learning.languages)}</p></section></body></html>`;
  await page.setContent(html);
  await page.pdf({
    path: `public/resume-${lang}.pdf`,
    format: 'A4',
    tagged: true,
    printBackground: true,
  });
  await writeFile(`artifacts/pdf/resume-${lang}.html`, html);
  await page.emulateMedia({ media: 'print' });
  await page.screenshot({
    path: `artifacts/pdf/resume-${lang}-source.png`,
    fullPage: true,
  });
  await page.close();
}
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of ['pt', 'en']) {
  const t = content[lang];
  await page.setContent(
    `<html lang="${t.lang}"><body style="margin:0;background:#09131f;color:#e9eff6;font-family:Arial;padding:80px;box-sizing:border-box;width:1200px;height:630px"><div style="font-size:24px;color:#70e5cf;letter-spacing:3px">${escape(t.hero.eyebrow)}</div><h1 style="font-size:76px;line-height:1.1;letter-spacing:-3px;margin:65px 0 25px">Priscila<br>Holtermann<span style="color:#70e5cf">.</span></h1><div style="font-size:30px;color:#b2c4d4">${escape(profile.role)}</div><div style="margin-top:55px;font-size:20px;color:#70e5cf">${escape(t.hero.visualTagline)}</div></body></html>`,
  );
  await page.screenshot({ path: `public/social-${lang}.png` });
  if (lang === 'en') await page.screenshot({ path: 'public/social.png' });
}
await browser.close();
console.log('Generated requested public assets from shared bilingual content.');
