// Shared helpers for the end-to-end checks: they boot the real lab machine
// (unkernel + cmdline.erofs) in headless Chrome against a local static server.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BASE = process.env.BASE || 'http://localhost:8765';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium'
].filter(Boolean);

export function launch() {
  const executablePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!executablePath) throw new Error('Chrome not found; set CHROME_PATH');
  return puppeteer.launch({ executablePath, headless: 'new', args: ['--no-sandbox', '--window-size=1400,1000'] });
}

// Evaluates the site's own data files (fixed repo paths, never user input) and returns their globals.
export function loadGlobals(files) {
  const win = { matchMedia: () => ({ matches: false }) };
  const ctx = { window: win, globalThis: win };
  for (const f of files) vm.runInNewContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
  return win;
}

export function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');

// labs: { key: { steps: [{ id, setup?, solution, check }] } }. Every step runs setup, then the
// solution (or nothing when neg), then check; each body travels as base64 so quoting cannot break.
function buildScript(labs, neg) {
  let script = 'cd /workspace\n: > /tmp/result.txt\nKEEP=" $(pgrep -u "$(id -un)" | tr "\\n" " ") "\n';
  let n = 0;
  for (const [key, lab] of Object.entries(labs)) {
    script += 'for p in $(pgrep -u "$(id -un)"); do case "$KEEP" in *" $p "*) ;; *) [ "$p" != "$$" ] && kill -9 "$p" 2>/dev/null;; esac; done\n';
    script += 'find /workspace -mindepth 1 ! -name t.sh -exec rm -rf {} + 2>/dev/null\n';
    for (const step of lab.steps) {
      const id = `${key}/${step.id}`;
      const w = (body, name) => `echo ${b64(body)} | base64 -d > /tmp/${name}.sh\n`;
      if (step.setup) script += w(step.setup, `setup${n}`) + `cd /workspace; bash /tmp/setup${n}.sh >/tmp/o.log 2>&1 || echo "SETUP-ERR ${id}" >> /tmp/result.txt\n`;
      script += w(neg ? 'true' : (step.solution || 'false'), `sol${n}`) + `cd /workspace; bash /tmp/sol${n}.sh >/tmp/so.log 2>&1\n`;
      script += w(step.check, `chk${n}`) + `cd /workspace; if msg=$(bash /tmp/chk${n}.sh 2>&1); then echo "PASS ${id}" >> /tmp/result.txt; else echo "FAIL ${id}: $msg" >> /tmp/result.txt; fi\n`;
      script += 'cd /workspace\n';
      n++;
    }
  }
  return script + 'echo ALLDONE >> /tmp/result.txt\n';
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function screen(page) {
  return page.evaluate(() => [...document.querySelectorAll('#linux-lab-overlay .xterm-rows > div')].map((d) => d.textContent).join('\n'));
}

// Runs one batch of labs in a fresh page and machine. Returns { pass, fail, lines }.
export async function runLabs(browser, labs, { neg = false, timeoutMs = 240000 } = {}) {
  const page = await browser.newPage();
  const deadline = Date.now() + timeoutMs;
  const left = () => deadline - Date.now();
  try {
    await page.setViewport({ width: 1400, height: 1000 });
    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.LinuxLab, { timeout: 60000 });
    await page.evaluate((s) => window.LinuxLab.open({ title: 'lab check', files: { 't.sh': s } }), buildScript(labs, neg));
    let status = '';
    while (left() > 0) {
      status = await page.evaluate(() => document.querySelector('#linux-lab-mount')?.dataset.linuxStatus || '');
      if (['ready', 'error', 'unsupported'].includes(status)) break;
      await sleep(1000);
    }
    if (status !== 'ready') throw new Error(`lab machine status: ${status || 'timeout'}`);
    await sleep(1500);
    await page.evaluate(() => [...document.querySelectorAll('#linux-lab-overlay [role=tab]')].find((e) => /^terminal/i.test(e.textContent.trim()))?.click());
    await sleep(800);
    await page.click('#linux-lab-overlay .xterm');
    await page.keyboard.type('bash t.sh > /tmp/t.log 2>&1; echo RUNDONE\n', { delay: 2 });
    while (left() > 0 && !/^RUNDONE\s*$/m.test(await screen(page))) await sleep(500);
    if (left() <= 0) throw new Error('timed out running the batch');
    await page.keyboard.type('clear; grep -E "^(FAIL|SETUP-ERR)" /tmp/result.txt | cut -c1-110 | head -40; echo SUMMARY pass=$(grep -c ^PASS /tmp/result.txt) fail=$(grep -c ^FAIL /tmp/result.txt) errs=$(grep -c ^SETUP-ERR /tmp/result.txt); echo RESDONE\n', { delay: 2 });
    let text = '';
    for (let i = 0; i < 60; i++) {
      text = await screen(page);
      if (/^RESDONE\s*$/m.test(text) && /SUMMARY pass=/.test(text)) break;
      await sleep(300);
    }
    const m = text.match(/SUMMARY pass=(\d+) fail=(\d+) errs=(\d+)/);
    if (!m) throw new Error('no summary in terminal output');
    return {
      pass: Number(m[1]),
      fail: Number(m[2]) + Number(m[3]),
      lines: text.split('\n').map((l) => l.trim()).filter((l) => /^(FAIL|SETUP-ERR)/.test(l))
    };
  } finally {
    await page.close().catch(() => {});
  }
}

export function chunk(labs, size) {
  const entries = Object.entries(labs);
  const out = [];
  for (let i = 0; i < entries.length; i += size) out.push(Object.fromEntries(entries.slice(i, i + size)));
  return out;
}
