// Usage: node tests/e2e/a11y.mjs
// Runs axe-core (WCAG 2 A/AA, including colour contrast) on one page of every type, in both
// themes, at 390px and 1440px, and fails on serious or critical violations or horizontal overflow.
import fs from 'node:fs';
import path from 'node:path';
import { BASE, ROOT, launch } from './guest.mjs';

const AXE = fs.readFileSync(path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const PAGES = [
  '/',
  '/roadmap/',
  '/projects/',
  '/glossary/',
  '/dashboard/',
  '/sandbox/',
  '/challenges/',
  '/challenges/chal-01-disk-full-debug-log/',
  '/topic/listing-files-with-ls/',
  '/topic/pipes-and-pipelines/',
  '/build/build-wc-clone/',
  '/404.html'
];
const WIDTHS = [390, 1440];
const THEMES = ['light', 'dark'];

const browser = await launch();
let fail = 0;
for (const theme of THEMES) {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument((t) => { try { localStorage.setItem('sd-theme', t); } catch {} }, theme);
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 900 });
    for (const p of PAGES) {
      try {
        await page.goto(BASE + p, { waitUntil: 'networkidle0', timeout: 30000 });
        await new Promise((r) => setTimeout(r, 500));
        await page.addScriptTag({ content: AXE });
        const res = await page.evaluate(async () => {
          // The embedded code-lab editor is a third-party widget, audited upstream.
          const r = await window.axe.run(
            { include: [['html']], exclude: [['#sandbox-terminal'], ['#linux-lab-overlay']] },
            { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }
          );
          return {
            theme: document.documentElement.getAttribute('data-theme'),
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            violations: r.violations
              .filter((v) => v.impact === 'serious' || v.impact === 'critical')
              .map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' ; ')}`)
          };
        });
        const ok = !res.overflow && res.violations.length === 0 && res.theme === theme;
        if (!ok) {
          fail++;
          console.log(`FAIL ${theme} ${width}px ${p}${res.overflow ? ' horizontal overflow' : ''}${res.theme !== theme ? ` theme=${res.theme}` : ''}`);
          res.violations.forEach((v) => console.log('     ' + v));
        }
      } catch (e) {
        fail++;
        console.log(`FAIL ${theme} ${width}px ${p}: ${e.message}`);
      }
    }
  }
  await page.close();
}
console.log(`a11y: ${PAGES.length * WIDTHS.length * THEMES.length} page views, ${fail} failing`);
await browser.close();
process.exit(fail ? 1 : 0);
