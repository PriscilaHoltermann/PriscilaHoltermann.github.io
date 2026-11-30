import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
const excluded = new Set([
  'node_modules',
  '.git',
  '.astro',
  'dist',
  'artifacts',
  'test-results',
  'playwright-report',
]);
const checks = [
  ['Private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub credential', /gh[pousr]_[A-Za-z0-9]{30,}/],
  ['OpenAI credential', /sk-(?:proj-)?[A-Za-z0-9_-]{35,}/],
  ['AWS access key', /AKIA[0-9A-Z]{16}/],
  ['Brazilian personal ID', /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/],
];
let count = 0;
const findings = [];
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (excluded.has(e.name)) continue;
    const file = path.join(dir, e.name);
    if (e.isDirectory()) {
      await walk(file);
      continue;
    }
    if (e.name.startsWith('.env') || /\.(docx|pem|key)$/i.test(e.name))
      findings.push(`${file}: disallowed private-source/config file`);
    if (!/\.(astro|ts|mjs|js|json|md|yml|yaml|css|svg|txt)$/.test(e.name))
      continue;
    const text = await readFile(file, 'utf8');
    count++;
    for (const [label, re] of checks)
      if (re.test(text)) findings.push(`${file}: ${label}`);
  }
}
await walk('.');
console.log(
  `Scanned ${count} text files; ${findings.length} findings. Pattern scan only; does not replace editorial review.`,
);
if (findings.length) {
  console.error(findings.join('\n'));
  process.exitCode = 1;
}
