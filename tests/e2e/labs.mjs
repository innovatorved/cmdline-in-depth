// Usage: node tests/e2e/labs.mjs <guided|challenges|live> [--only=<key>,...]
//   guided      every guided lab step: the reference solution must pass its check,
//               and the check must fail when nothing has been done
//   challenges  every incident: the fix must pass, and the broken machine must fail
//   live        every visualizer "Try it in the terminal" command must run cleanly
// Needs a static server for dist/ on $BASE (default http://localhost:8765).
import { launch, loadGlobals, readJson, runLabs, chunk } from './guest.mjs';

const mode = process.argv[2];
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const BATCH = Number(process.env.BATCH || 6);

function guidedLabs() {
  const { GUIDED_LABS } = loadGlobals(['data/guided_labs.js']);
  const solutions = readJson('tests/labs/guided-solutions.json');
  const labs = {};
  for (const [slug, lab] of Object.entries(GUIDED_LABS)) {
    labs[slug] = {
      steps: lab.steps.map((s) => {
        const solution = solutions[slug]?.[s.id];
        if (!solution) throw new Error(`no reference solution for ${slug}/${s.id} in tests/labs/guided-solutions.json`);
        return { id: s.id, setup: s.setup, check: s.check, solution };
      })
    };
  }
  return labs;
}

function challengeLabs() {
  const { CHALLENGES_DATA } = loadGlobals(['data/challenges.js']);
  const fixes = readJson('tests/labs/challenge-fixes.json');
  const labs = {};
  for (const c of CHALLENGES_DATA) {
    if (!fixes[c.id]) throw new Error(`no fix for ${c.id} in tests/labs/challenge-fixes.json`);
    labs[c.id] = { steps: [{ id: 'fix', setup: c.setup, check: c.check, solution: fixes[c.id] }] };
  }
  return labs;
}

// Output patterns that mean a live command is broken on this machine.
const BAD = 'command not found|invalid option|unrecognized option|unknown option|illegal option|usage:|syntax error|not supported|Operation not permitted|Permission denied|cannot access|No such file';
// Failures the visualizers demonstrate on purpose.
const ALLOW = "= -1 E|/tmp/perm\\.|cannot access 'my'|illegal option -- x|cat: own.txt: Permission denied|cannot access 'file.txt'|nosuchcmd|notes\\.txt|ls.r'|/nope|cat: s:|No such file or directory.*\\bs\\b";

function liveLabs() {
  const { SIMULATOR_SCRIPT_MAP } = loadGlobals(['js/manifest.js']);
  const { SIMULATORS } = loadGlobals(['js/simulators.js', ...new Set(Object.values(SIMULATOR_SCRIPT_MAP))]);
  const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
  const labs = {};
  for (const sim of Object.values(SIMULATORS)) {
    const steps = sim.presets
      .map((p, i) => p.live && {
        id: `p${i}`,
        solution: `echo ${b64(p.live)} | base64 -d > /tmp/live.sh; timeout --foreground 8 bash /tmp/live.sh; echo "rc=$?"`,
        check: `if grep -q '^rc=124' /tmp/so.log; then echo TIMEOUT; exit 1; fi; bad=$(grep -iE '${BAD}' /tmp/so.log | grep -vE "${ALLOW}" | head -1); [ -z "$bad" ] || { echo "$bad"; exit 1; }`
      })
      .filter(Boolean);
    if (steps.length) labs[sim.id] = { steps };
  }
  return labs;
}

const builders = { guided: guidedLabs, challenges: challengeLabs, live: liveLabs };
if (!builders[mode]) {
  console.error('usage: node tests/e2e/labs.mjs <guided|challenges|live> [--only=key,...]');
  process.exit(2);
}
let labs = builders[mode]();
if (only.length) labs = Object.fromEntries(Object.entries(labs).filter(([k]) => only.includes(k)));
const passes = mode === 'live' ? [false] : [false, true];

const browser = await launch();
const stop = async (code) => { await browser.close().catch(() => {}); process.exit(code); };
process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));

let bad = 0;
const steps = Object.values(labs).reduce((n, l) => n + l.steps.length, 0);
for (const neg of passes) {
  for (const [i, batch] of chunk(labs, BATCH).entries()) {
    const label = `${neg ? 'broken' : 'solved'} batch ${i + 1}: ${Object.keys(batch).join(', ')}`;
    const total = Object.values(batch).reduce((n, l) => n + l.steps.length, 0);
    try {
      // A boot failure says nothing about the labs, so give the machine one more try.
      const r = await runLabs(browser, batch, { neg }).catch((err) => {
        if (!/lab machine status/.test(err.message)) throw err;
        console.log(`     retrying after boot failure: ${err.message}`);
        return runLabs(browser, batch, { neg });
      });
      const ok = neg ? r.pass === 0 : r.fail === 0 && r.pass === total;
      if (!ok) bad++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${label} (pass=${r.pass} fail=${r.fail} of ${total})`);
      // In the broken pass every FAIL is expected; only checks that passed anyway matter.
      if (!ok && !neg) r.lines.forEach((l) => console.log('     ' + l));
    } catch (err) {
      bad++;
      console.log(`FAIL ${label}: ${err.message}`);
    }
  }
}
console.log(`${mode}: ${Object.keys(labs).length} labs, ${steps} steps, ${bad} failing batches`);
await stop(bad ? 1 : 0);
