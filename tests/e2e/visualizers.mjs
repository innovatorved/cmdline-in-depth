// Usage: node tests/e2e/visualizers.mjs
// Opens every visualizer on its first lesson page at phone width and checks that stepping and
// preset switching work, nothing overflows horizontally, and the page logs no errors.
import { BASE, launch, loadGlobals } from './guest.mjs';

const { SIMULATOR_SCRIPT_MAP } = loadGlobals(['js/manifest.js']);
const { SIMULATORS } = loadGlobals(['js/simulators.js', ...new Set(Object.values(SIMULATOR_SCRIPT_MAP))]);
const targets = Object.values(SIMULATORS).map((s) => ({ id: s.id, slug: s.slugs[0] }));

const browser = await launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.message || e)));
page.on('console', (m) => {
  if (m.type() === 'error' && !/favicon|404|net::|Failed to load resource/.test(m.text())) errors.push(m.text());
});
await page.setViewport({ width: 390, height: 900 });

let fail = 0;
for (const t of targets) {
  errors.length = 0;
  try {
    await page.goto(`${BASE}/topic/${t.slug}/`, { waitUntil: 'networkidle0', timeout: 20000 });
    await page.waitForSelector(`.sh-sim[data-sim-id="${t.id}"]`, { timeout: 8000 });
    await new Promise((r) => setTimeout(r, 400));
    const res = await page.evaluate(async (id) => {
      const card = document.querySelector(`.sh-sim[data-sim-id="${id}"]`);
      const status = () => card.querySelector('[data-role="status"]').textContent;
      const before = status();
      card.querySelector('[data-role="next"]').click();
      await new Promise((r) => setTimeout(r, 50));
      const after = status();
      const sel = card.querySelector('[data-role="preset"]');
      let presetOk = true;
      if (sel) {
        sel.value = String(sel.options.length - 1);
        sel.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 50));
        presetOk = status().startsWith('1 /');
      }
      return {
        steps: before !== after,
        presetOk,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        cardOverflow: card.scrollWidth > card.clientWidth + 1
      };
    }, t.id);
    const ok = res.steps && res.presetOk && !res.pageOverflow && !res.cardOverflow && errors.length === 0;
    if (!ok) {
      fail++;
      console.log(`FAIL ${t.id} @ ${t.slug} ${JSON.stringify(res)} ${errors.join(' | ')}`);
    }
  } catch (e) {
    fail++;
    console.log(`FAIL ${t.id} @ ${t.slug}: ${e.message} ${errors.join(' | ')}`);
  }
}
console.log(`visualizers: ${targets.length} checked, ${fail} failing`);
await browser.close();
process.exit(fail ? 1 : 0);
