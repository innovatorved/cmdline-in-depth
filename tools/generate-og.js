#!/usr/bin/env node
/**
 * Per-Page Open Graph & Twitter Card Generator — Command Line In Depth
 * Generates 1200×630 PNG social cards in assets/og/*.png (plus assets/og-image.png)
 * for the landing page, hubs, 404, challenges, and the 180 topic lessons
 * using the Neutral Charcoal (#0F0F10 / #18181A) + Monochrome Crisp Ink (#F4F4F5) palette.
 *
 * Usage: node tools/generate-og.js
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'og');
fs.mkdirSync(OUT_DIR, { recursive: true });

const RSVG_CANDIDATES = [
  process.env.RSVG_CONVERT,
  '/opt/homebrew/bin/rsvg-convert',
  '/opt/homebrew/Caskroom/miniconda/base/bin/rsvg-convert',
  '/usr/local/bin/rsvg-convert',
  'rsvg-convert'
].filter(Boolean);

let rsvgBin = null;
for (const bin of RSVG_CANDIDATES) {
  const res = spawnSync(bin, ['--version'], { encoding: 'utf8' });
  if (res.status === 0) {
    rsvgBin = bin;
    break;
  }
}
if (!rsvgBin) {
  console.error('rsvg-convert not found. Install librsvg to rasterize 1200x630 OG PNGs.');
  process.exit(1);
}

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(' ').split(' ').filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) {
    if (remaining.length <= maxChars + 3) {
      lines.push(remaining);
    } else {
      lines.push(remaining.slice(0, maxChars - 1).replace(/[,;:\-\s]+$/, '') + '…');
    }
  }
  return lines.slice(0, maxLines);
}

const SCHEMATIC_LINES = {
  pipe: ['$ cut -d, -f3 orders.csv \\', '  | sort | uniq -c \\', '  | sort -rn | head -3', '    412 shipped', '     97 pending', '     12 refunded'],
  proc: ['$ ps -o pid,ppid,stat,cmd', '  PID  PPID STAT CMD', '    1     0 Ss   init', '  204     1 Ss   -bash', '  311   204 R+   ps -o ...', '$ echo $?   # 0'],
  fs: ['$ ls -l /etc/passwd', '-rw-r--r-- 1 root root', '$ stat -c %i /etc/passwd', '1048601', '$ id -u', '1000'],
};

function schematicSvg(variant) {
  const lines = SCHEMATIC_LINES[variant] || SCHEMATIC_LINES.pipe;
  const rows = lines.map((line, i) => {
    const isPrompt = line.startsWith('$');
    return `<text xml:space="preserve" x="20" y="${78 + i * 30}" fill="${isPrompt ? '#4ADE80' : '#D4D4D8'}" font-family="Menlo, Monaco, monospace" font-size="12"${isPrompt ? ' font-weight="700"' : ''}>${escXml(line)}</text>`;
  }).join('\n      ');
  return `
    <g transform="translate(830, 165)">
      <rect x="0" y="0" width="300" height="300" rx="12" fill="#18181A" stroke="#2D2D31" stroke-width="1.5"/>
      <circle cx="22" cy="24" r="5" fill="#52525B"/>
      <circle cx="40" cy="24" r="5" fill="#52525B"/>
      <circle cx="58" cy="24" r="5" fill="#52525B"/>
      <text x="280" y="28" text-anchor="end" fill="#A1A1AA" font-family="Menlo, Monaco, monospace" font-size="11" font-weight="700">bash · linux</text>
      <line x1="0" y1="44" x2="300" y2="44" stroke="#2D2D31" stroke-width="1"/>
      ${rows}
    </g>`;
}

function buildCardSvg({ badge, title, subtitle, variant }) {
  const titleLines = wrapLines(title, 26, 3);
  const subLines = wrapLines(subtitle, 48, 2);

  const titleFontSize = titleLines.length >= 3 ? 44 : 50;
  const titleLineHeight = titleLines.length >= 3 ? 54 : 60;
  const titleStartY = 225;

  const titleTspans = titleLines.map((line, i) => (
    `<text x="68" y="${titleStartY + i * titleLineHeight}" fill="#F4F4F5" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${titleFontSize}" font-weight="700">${escXml(line)}</text>`
  )).join('\n  ');

  const subStartY = titleStartY + titleLines.length * titleLineHeight + 18;
  const subTspans = subLines.map((line, i) => (
    `<text x="68" y="${subStartY + i * 32}" fill="#A1A1AA" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="22" font-weight="400">${escXml(line)}</text>`
  )).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0F0F10"/>
  <rect x="24" y="24" width="1152" height="582" rx="16" fill="#141416" stroke="#27272A" stroke-width="1.5"/>
  <rect x="24" y="24" width="1152" height="6" fill="#F4F4F5"/>

  <!-- Brand & Module Header -->
  <rect x="68" y="72" width="54" height="34" rx="6" fill="#F4F4F5"/>
  <text x="95" y="95" text-anchor="middle" fill="#0F0F10" font-family="Menlo, Monaco, monospace" font-size="16" font-weight="700">$_</text>
  <text x="136" y="95" fill="#F4F4F5" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="19" font-weight="700">COMMAND LINE IN DEPTH</text>

  <rect x="68" y="128" width="${Math.min(720, Math.max(210, badge.length * 10 + 28))}" height="30" rx="6" fill="#1C1C1F" stroke="#3F3F46" stroke-width="1"/>
  <text x="82" y="148" fill="#E4E4E7" font-family="Menlo, Monaco, monospace" font-size="13" font-weight="700">${escXml(badge.toUpperCase())}</text>

  <!-- Title & Promise -->
  ${titleTspans}
  ${subTspans}

  <!-- Right-side Architectural Schematic -->
  ${schematicSvg(variant)}

  <!-- Footer -->
  <line x1="68" y1="530" x2="1132" y2="530" stroke="#27272A" stroke-width="1"/>
  <text x="68" y="566" fill="#E4E4E7" font-family="Menlo, Monaco, monospace" font-size="16" font-weight="700">cmdline-in-depth.vedgupta.in</text>
  <text x="1132" y="566" text-anchor="end" fill="#A1A1AA" font-family="Menlo, Monaco, monospace" font-size="14">6 Tracks · 180 Topics · A Real Linux Terminal</text>
</svg>`;
}

function renderPng(svgStr, outPath) {
  const res = spawnSync(rsvgBin, ['-w', '1200', '-h', '630', '-f', 'png', '-o', outPath], {
    input: Buffer.from(svgStr, 'utf8')
  });
  if (res.status !== 0) {
    throw new Error(`rsvg-convert failed for ${outPath}: ${res.stderr?.toString()}`);
  }
}

const ctx = { window: { MODULE_CONTENT: {}, IMPLEMENTATIONS_DATA: {}, CURRICULUM_DATA: null, CHALLENGES_DATA: [] } };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/curriculum.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/implementations_code.js'), 'utf8'), ctx);
if (fs.existsSync(path.join(ROOT, 'data/challenges.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/challenges.js'), 'utf8'), ctx);
}
const contentDir = path.join(ROOT, 'data/content');
for (const f of fs.readdirSync(contentDir).filter(f => f.endsWith('.js')).sort()) {
  vm.runInNewContext(fs.readFileSync(path.join(contentDir, f), 'utf8'), ctx);
}

const cards = [
  {
    name: 'home',
    badge: 'Free Course · Real Linux in Your Browser',
    title: 'Command Line, In Depth',
    subtitle: 'Bash, the GNU tools and Linux internals, with a real kernel running in every lesson.',
    variant: 'pipe'
  },
  {
    name: 'roadmap',
    badge: '6 Tracks · 18 Modules · 180 Lessons',
    title: 'Command Line Roadmap',
    subtitle: 'The prerequisite graph and four learning paths, from first command to containers.',
    variant: 'pipe'
  },
  {
    name: 'challenges',
    badge: 'Break-the-Box Incident Labs',
    title: 'Command Line Incident Challenges',
    subtitle: 'A broken Linux machine, a symptom, and a check script. Find the cause and fix it.',
    variant: 'proc'
  },
  {
    name: 'sandbox',
    badge: 'Real Linux Terminal',
    title: 'Command Line Sandbox',
    subtitle: 'A full Linux machine with bash, vim, git, tmux and strace, booted in your browser tab.',
    variant: 'proc'
  },
  {
    name: 'dashboard',
    badge: 'Local-First Study Workspace',
    title: 'Learning Progress, SRS Cards & Notes',
    subtitle: 'Track completed modules, review flashcards, and keep portable JSON backups.',
    variant: 'fs'
  },
  {
    name: 'glossary',
    badge: 'First-Principles Definitions',
    title: 'Command Line Glossary',
    subtitle: 'Searchable definitions of shell, filesystem, process and kernel terms.',
    variant: 'fs'
  },
  {
    name: 'projects',
    badge: 'Builds & Case Studies',
    title: 'Command Line Builds',
    subtitle: 'Eighteen things you build yourself, from a wc clone to a container by hand.',
    variant: 'pipe'
  },
  {
    name: '404',
    badge: 'Command Line In Depth · Navigation',
    title: 'Explore 180 Command Line Lessons',
    subtitle: 'Primary-source lessons, each with a real Linux terminal lab.',
    variant: 'pipe'
  }
];

const rawChallenges = Array.isArray(ctx.window.CHALLENGES_DATA)
  ? ctx.window.CHALLENGES_DATA
  : (ctx.window.CHALLENGES_DATA?.challenges || []);

for (const ch of rawChallenges) {
  if (!ch || !ch.id) continue;
  cards.push({
    name: ch.id,
    badge: `Incident Challenge · ${String(ch.category || 'Linux Debugging')}`,
    title: ch.title,
    subtitle: String(ch.summary || ch.subtitle || 'Find the root cause on a broken Linux box and verify the fix.').slice(0, 140),
    variant: /proc|signal|zombie|oom|cpu/i.test(ch.id) ? 'proc' : /perm|disk|inode|mount|file/i.test(ch.id) ? 'fs' : 'pipe'
  });
}

for (const part of ctx.window.CURRICULUM_DATA.parts) {
  for (const mod of part.modules) {
    const modNum = parseInt(String(mod.id || '').replace(/\D/g, ''), 10) || 1;
    const variant = (modNum === 10 || modNum >= 15) ? 'proc' : (modNum === 2 || modNum === 4 || modNum === 5 || modNum === 12) ? 'fs' : 'pipe';
    for (const unit of mod.units) {
      const mc = ctx.window.MODULE_CONTENT[mod.id]?.[unit.slug] || {};
      const promise = mc.intuition || mc.promise || unit.archive?.excerpt || `${mod.title}: explained from first principles, practised in a real Linux terminal.`;
      cards.push({
        name: unit.slug,
        badge: `Module ${mod.number} · ${mod.title}`,
        title: unit.title,
        subtitle: String(promise).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
        variant
      });
    }
  }
}

for (const [buildId, build] of Object.entries(ctx.window.IMPLEMENTATIONS_DATA || {})) {
  if (cards.some(c => c.name === buildId)) continue;
  cards.push({
    name: buildId,
    badge: 'From-Scratch Engine Build Lab',
    title: String(build.title || buildId).replace(/\s*\(.*\)\s*$/, ''),
    subtitle: String(build.summary || 'A step-by-step build in a real Linux terminal, checked automatically.'),
    variant: /process|container|supervisor|health/i.test(buildId) ? 'proc' : /backup|tree|permission|file/i.test(buildId) ? 'fs' : 'pipe'
  });
}

console.log(`Generating ${cards.length} Open Graph PNG cards (1200×630)...`);
let totalBytes = 0;
for (const card of cards) {
  const outPath = path.join(OUT_DIR, `${card.name}.png`);
  const svg = buildCardSvg(card);
  renderPng(svg, outPath);
  totalBytes += fs.statSync(outPath).size;
}

const pyCandidates = ['/opt/homebrew/Caskroom/miniconda/base/bin/python3', 'python3'];
for (const py of pyCandidates) {
  const qRes = spawnSync(py, ['-c', `
import glob
from PIL import Image
for p in glob.glob(${JSON.stringify(path.join(OUT_DIR, '*.png'))}):
    im = Image.open(p).convert('RGB').quantize(colors=96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(p, format='PNG', optimize=True)
`], { encoding: 'utf8' });
  if (qRes.status === 0) break;
}

totalBytes = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.png')).reduce((s, f) => s + fs.statSync(path.join(OUT_DIR, f)).size, 0);

fs.copyFileSync(path.join(OUT_DIR, 'home.png'), path.join(ROOT, 'assets', 'og-image.png'));

console.log(`✓ Generated ${cards.length} OG cards in assets/og/ (${(totalBytes / (1024 * 1024)).toFixed(2)} MB total)`);
