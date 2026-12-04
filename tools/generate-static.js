#!/usr/bin/env node
/**
 * Static Site Generation (SSG) & SEO Tool
 * Generates prerendered static pages for all 200 curriculum units at topic/<slug>/index.html
 * and builds sitemap.xml with full topic indexing.
 *
 * Usage: node tools/generate-static.js
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const baseUrl = 'https://cmdline-in-depth.vedgupta.in';

// Helper: Escape HTML characters for attribute values and text
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

// Clean markdown / HTML tags to extract readable plain text
function cleanText(str) {
  if (!str) return '';
  return str
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_{}[\]()#+!|~]/g, '')
    .replace(/\\([$#*_`])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

// Produce an optimal 150-160 char meta description with sentence/word boundary awareness
function makeDescription(unit, moduleData, moduleContent, archiveContent) {
  const rawText = moduleContent?.intuition ||
    archiveContent?.excerpt ||
    archiveContent?.summary ||
    unit.summary ||
    moduleContent?.notes ||
    archiveContent?.content ||
    '';

  let clean = cleanText(rawText);
  if (!clean || clean.length < 50) {
    clean = cleanText(`${unit.title}: in-depth in-depth algorithms & data structures guide covering mathematical invariants, hardware cache mechanics, complexity bounds, and production implementations.`);
  }

  const maxLen = 158;
  const minLen = 140;

  if (clean.length > maxLen) {
    const sub = clean.slice(0, maxLen);
    const sentenceMatch = sub.match(/^(.*[.!?])\s+[A-Z0-9]/);
    if (sentenceMatch && sentenceMatch[1].length >= 120) {
      clean = sentenceMatch[1];
    } else {
      let lastSpace = sub.lastIndexOf(' ');
      if (lastSpace >= minLen - 15) {
        clean = sub.slice(0, lastSpace).replace(/[,;:\-\s.]+$/, '') + '.';
      } else {
        clean = sub.slice(0, maxLen - 1).replace(/[,;:\-\s.]+$/, '') + '.';
      }
    }
  }

  if (clean.length < 130) {
    const suffix = ` Master data structures and algorithmic invariants in ${unit.title}.`;
    const combined = clean + suffix;
    if (combined.length > maxLen) {
      const sub = combined.slice(0, maxLen);
      let lastSpace = sub.lastIndexOf(' ');
      if (lastSpace >= minLen - 15) {
        clean = sub.slice(0, lastSpace).replace(/[,;:\-\s.]+$/, '') + '.';
      } else {
        clean = sub.slice(0, maxLen - 1).replace(/[,;:\-\s.]+$/, '') + '.';
      }
    } else {
      clean = combined;
    }
  }

  return clean;
}

// 1. Initialize VM Context & Sandbox
const context = {
  window: {
    MODULE_CONTENT: {},
    ARCHIVE_CONTENT: {},
    QUESTION_BANK: {},
    IMPLEMENTATIONS_DATA: {},
    GUIDED_LABS_DATA: {},
    CURRICULUM_DATA: null,
    SIMULATORS: {},
    Progress: {
      isCompleted: () => false,
      getPercentage: () => 0,
      getStreak: () => ({ current: 0 }),
      getModuleProgress: () => ({ completed: 0, total: 0 }),
      getCompletedCount: () => 0,
      getBuildProgress: () => ({ completedSteps: [], isComplete: false })
    }
  },
  document: {
    createElement: () => ({ appendChild: () => {}, setAttribute: () => {}, classList: { add: () => {}, remove: () => {} } }),
    head: { appendChild: () => {} },
    body: { appendChild: () => {} },
    getElementById: () => null,
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener: () => {},
    removeEventListener: () => {}
  },
  console: console
};
context.window.window = context.window;
context.window.document = context.document;
context.window.addEventListener = () => {};
context.window.removeEventListener = () => {};

// Inject KaTeX into SSG context for pre-rendering math formulas
try {
  const katex = require('katex');
  context.window.katex = katex;
  context.katex = katex;
} catch (err) {
  console.warn('[SSG KaTeX Warning]:', err.message);
}

// Deterministic PRNG for reproducible SSG generation
context.Math = Object.create(Math);
let currentSsgSeed = 12345;
context.Math.random = function() {
  currentSsgSeed = (currentSsgSeed * 9301 + 49297) % 233280;
  return currentSsgSeed / 233280;
};

// 2. Load Curriculum and Data Files
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/curriculum.js'), 'utf8'), context);
if (fs.existsSync(path.join(root, 'data/implementations_code.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/implementations_code.js'), 'utf8'), context);
}
if (fs.existsSync(path.join(root, 'data/guided_labs.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/guided_labs.js'), 'utf8'), context);
}
if (fs.existsSync(path.join(root, 'data/topic_guided_labs.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/topic_guided_labs.js'), 'utf8'), context);
}
if (fs.existsSync(path.join(root, 'data/challenges.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/challenges.js'), 'utf8'), context);
}
if (fs.existsSync(path.join(root, 'data/whiteboard-blueprints.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/whiteboard-blueprints.js'), 'utf8'), context);
}
if (fs.existsSync(path.join(root, 'data/glossary.js'))) {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/glossary.js'), 'utf8'), context);
}

for (const dir of ['data/content', 'data/archive', 'data/questions']) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter(f => f.endsWith('.js'))) {
    vm.runInNewContext(fs.readFileSync(path.join(abs, f), 'utf8'), context);
  }
}

// 3. Load Simulators & Rendering Engines
const simulatorFiles = [
  'js/simulators.js'
];

const slugToSimFile = {};

for (const sFile of simulatorFiles) {
  const p = path.join(root, sFile);
  if (fs.existsSync(p)) {
    const beforeKeys = Object.keys(context.window.SIMULATORS);
    vm.runInNewContext(fs.readFileSync(p, 'utf8'), context);
    const afterKeys = Object.keys(context.window.SIMULATORS);
    const newKeys = afterKeys.filter(k => !beforeKeys.includes(k));
    for (const simKey of newKeys) {
      const sim = context.window.SIMULATORS[simKey];
      if (sim && Array.isArray(sim.slugs)) {
        for (const slug of sim.slugs) {
          slugToSimFile[slug] = sFile;
        }
      }
    }
  }
}

for (const s of ['js/exercises.js', 'js/quiz.js', 'js/renderer.js', 'js/landing.js']) {
  const p = path.join(root, s);
  if (fs.existsSync(p)) {
    vm.runInNewContext(fs.readFileSync(p, 'utf8'), context);
  }
}

function stripScriptTag(html, scriptPath) {
  const escaped = scriptPath.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  const regex = new RegExp("^[ \\t]*<script\\b[^>]*src=[\x27\"]" + escaped + "(?:\\?[^\x27\"]*)?[\x27\"][^>]*>\\s*</script>\\n?", "gm");
  return html.replace(regex, "");
}

function renderStaticSidebar(curriculum, currentSlug) {
  let html = '';
  for (const part of curriculum.parts) {
    html += `<div style="padding:${part.number > 1 ? '8px' : '4px'} 16px 4px;font-size:11px;font-weight:600;color:var(--fg-faint);text-transform:uppercase;letter-spacing:0.05em;">${escapeHtml(part.title)}</div>`;

    for (const mod of part.modules) {
      html += `<div class="module-group" data-module="${escapeAttr(mod.id)}">
        <div class="module-group__header">
          <span class="module-group__chevron">${context.window.Renderer.icons.chevronDown}</span>
          <span class="module-group__number">${escapeHtml(mod.number)}</span>
          <span class="module-group__title">${escapeHtml(mod.title)}</span>
          <div class="module-group__progress"><div class="module-group__progress-fill" style="width:0%"></div></div>
        </div>
        <div class="module-group__units">`;

      for (const unit of mod.units) {
        const active = currentSlug === unit.slug;
        const statusClass = active ? 'active' : 'pending';
        const statusIcon = active ? context.window.Renderer.icons.circle : context.window.Renderer.icons.dot;

        html += `<a class="unit-item${active ? ' active' : ''}" data-slug="${escapeAttr(unit.slug)}" href="/topic/${escapeAttr(unit.slug)}/">
          <span class="unit-item__status unit-item__status--${statusClass}">${statusIcon}</span>
          <span class="unit-item__title">${escapeHtml(unit.title)}</span>
        </a>`;
      }

      html += '</div></div>';
    }
  }
  return html;
}

function renderStaticBuildsSidebar(implementations, currentBuildId) {
  let html = `<div style="padding:8px 16px 4px;font-size:11px;font-weight:600;color:var(--fg-faint);text-transform:uppercase;letter-spacing:0.05em;">Interactive Build Labs (${Object.keys(implementations).length})</div>`;
  for (const [id, item] of Object.entries(implementations)) {
    const active = id === currentBuildId;
    const statusClass = active ? 'active' : 'pending';
    const statusIcon = context.window.Renderer.icons.code;
    html += `<a class="unit-item${active ? ' active' : ''}" data-build="${escapeAttr(id)}" href="/build/${escapeAttr(id)}/">
        <span class="unit-item__status unit-item__status--${statusClass}">${statusIcon}</span>
        <span class="unit-item__title">${escapeHtml(item.title || id.replace(/-/g, ' '))}</span>
      </a>`;
  }
  return html;
}

function makeBuildDescription(buildId, build) {
  const summary = cleanText(build.summary || '');
  const base = summary
    ? `${build.title}: ${summary}`
    : `Build ${build.title} from scratch in Node.js and TypeScript with an interactive browser IDE, guided steps, and automated unit tests.`;
  if (base.length <= 160) return base;
  return base.slice(0, 157).replace(/\s+\S*$/, '') + '...';
}

const curriculum = context.window.CURRICULUM_DATA;
if (!curriculum) {
  console.error('Failed to load curriculum data.');
  process.exit(1);
}

// 4. Read Base index.html Shell & Audio Manifest
const baseHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const audioManifestPath = path.join(root, 'audio/manifest.json');
const audioManifest = fs.existsSync(audioManifestPath) ? JSON.parse(fs.readFileSync(audioManifestPath, 'utf8')) : {};

// Curriculum baseline release date
const defaultLastmod = '2026-09-18';

const sitemapUrls = [
  { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/roadmap/`, priority: '0.8', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/challenges/`, priority: '0.8', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/sandbox/`, priority: '0.8', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/dashboard/`, priority: '0.7', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/glossary/`, priority: '0.8', changefreq: 'weekly', lastmod: defaultLastmod },
  { loc: `${baseUrl}/projects/`, priority: '0.8', changefreq: 'weekly', lastmod: defaultLastmod }
];

const challengesData = context.window.CHALLENGES_DATA || [];
for (const challenge of challengesData) {
  if (challenge && challenge.id) {
    sitemapUrls.push({
      loc: `${baseUrl}/challenges/${challenge.id}/`,
      priority: '0.7',
      changefreq: 'weekly',
      lastmod: defaultLastmod
    });
  }
}

let generatedCount = 0;
const units = [];

for (const part of curriculum.parts) {
  for (const mod of part.modules) {
    for (const unit of mod.units) {
      units.push({ unit, mod, part });
    }
  }
}

// Helper to robustly replace the inner content of <div class="sidebar__content" id="sidebar-content">
function replaceSidebarContent(html, newSidebarHtml) {
  const startMarker = '<div class="sidebar__content" id="sidebar-content">';
  const startIndex = html.indexOf(startMarker);
  if (startIndex === -1) return html;
  const contentStart = startIndex + startMarker.length;

  const asideEnd = html.indexOf('</aside>', contentStart);
  if (asideEnd === -1) return html;

  const lastDivEnd = html.lastIndexOf('</div>', asideEnd);
  if (lastDivEnd === -1 || lastDivEnd < contentStart) return html;

  return html.slice(0, contentStart) +
    `\n${newSidebarHtml}\n    ` +
    html.slice(lastDivEnd);
}

// Helper to set or replace JSON-LD structured data deterministically before </head>
function setJsonLd(doc, jsonLdObj) {
  const stripped = doc.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  const jsonLdTag = `\n\n  <script type="application/ld+json">\n${JSON.stringify(jsonLdObj, null, 2)}\n  </script>\n</head>`;
  return stripped.replace(/\s*<\/head>/i, () => jsonLdTag);
}

// 4a. Statically Pre-render Homepage index.html with Full Sidebar & Crawlable Curriculum Links
console.log('Pre-rendering homepage index.html with crawlable curriculum & JSON-LD structured data...');
const totalSims = Object.keys(context.window.SIMULATORS || {}).length;
const totalBuilds = Object.keys(context.window.IMPLEMENTATIONS_DATA || {}).length;
context.window.SITE_COUNTS = {
  topics: units.length,
  simulators: totalSims,
  builds: totalBuilds,
  videos: units.length,
  questions: 720
};

let homeHtml = baseHtml;
const homeSidebarHtml = renderStaticSidebar(curriculum, null);
homeHtml = replaceSidebarContent(homeHtml, homeSidebarHtml);

if (context.window.Landing && typeof context.window.Landing.render === 'function') {
  const landingHtml = context.window.Landing.render().replace('<div class="landing">', '<div class="landing landing-shell">');
  homeHtml = homeHtml.replace(
    /(<!-- landing:start[^>]*-->\n)[\s\S]*?(\s*<!-- landing:end -->)/i,
    (_, open, close) => open + landingHtml + close
  );
}

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      'url': `${baseUrl}/`,
      'name': 'Command Line In Depth',
      'description': 'A free, interactive course on the command line: bash, the GNU tools and Linux internals. 6 tracks, 180 topics, 18 builds, and a real Linux kernel running in your browser for every lesson.',
      'author': {
        '@type': 'Person',
        'name': 'Ved Gupta',
        'url': 'https://vedgupta.in'
      }
    },
    {
      '@type': 'Course',
      '@id': `${baseUrl}/#course`,
      'name': 'Command Line In Depth',
      'description': 'A primary-source course on the shell and Linux with a real in-browser terminal for every lesson.',
      'provider': {
        '@type': 'Organization',
        'name': 'Command Line In Depth',
        'url': baseUrl
      }
    }
  ]
};
homeHtml = setJsonLd(homeHtml, homeJsonLd);

fs.writeFileSync(path.join(root, 'index.html'), homeHtml, 'utf8');
console.log('✓ Pre-rendered homepage index.html with 180 crawlable topic links & JSON-LD');

console.log(`Starting SSG generation for ${units.length} curriculum units...`);

// Clean template for topic and build pages (stripped of homepage-specific JSON-LD)
let template = baseHtml.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
if (!template.includes('<base href="/">')) {
  template = template.replace('<head>', '<head>\n  <base href="/">');
}
// Ensure no-shell class on <html>
template = template.replace(/<html\b([^>]*)>/i, (match, attrs) => {
  if (/class\s*=\s*"/i.test(attrs)) {
    return `<html${attrs.replace(/class\s*=\s*"([^"]*)"/i, 'class="$1 no-shell"')}>`;
  }
  return `<html${attrs} class="no-shell">`;
});

for (const { unit, mod } of units) {
  const slug = unit.slug;

  // Precompute actual word count
  const modContent = context.window.MODULE_CONTENT[mod.id]?.[slug];
  const archiveContent = context.window.ARCHIVE_CONTENT[slug];
  const rawContent = modContent?.content || archiveContent?.content || '';
  const cleanProse = rawContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const actualWords = cleanProse ? cleanProse.split(/\s+/).length : (unit.archive?.wordCount || 1000);
  if (!unit.archive) unit.archive = {};
  unit.archive.wordCount = actualWords;

  // Precompute audio duration from MP3 / manifest (48kbps CBR = 6000 bytes/sec)
  let audioSecs = 0;
  if (audioManifest[slug]?.size) {
    audioSecs = Math.round(audioManifest[slug].size / 6000);
  } else {
    const mp3Path = path.join(root, 'audio', `${slug}.mp3`);
    if (fs.existsSync(mp3Path)) {
      audioSecs = Math.round(fs.statSync(mp3Path).size / 6000);
    }
  }
  const audioMin = Math.floor(audioSecs / 60);
  const audioRemSec = Math.floor(audioSecs % 60);
  const audioDurationStr = audioSecs > 0 ? `${audioMin}:${audioRemSec < 10 ? '0' : ''}${audioRemSec}` : '--:--';
  unit.archive.audioDuration = audioDurationStr;
  unit.audioDuration = audioDurationStr;

  // Seed deterministic PRNG per slug so rendering is 100% reproducible
  let seed = 0;
  for (let i = 0; i < slug.length; i++) {
    seed = ((seed << 5) - seed) + slug.charCodeAt(i);
    seed |= 0;
  }
  let currentSeed = Math.abs(seed) || 12345;
  context.Math.random = function() {
    currentSeed = (currentSeed * 9301 + 49297) % 233280;
    return currentSeed / 233280;
  };

  const desc = makeDescription(unit, mod, modContent, archiveContent);
  const title = `${unit.title} — Command Line In Depth`;
  const canonicalUrl = `${baseUrl}/topic/${slug}/`;

  // Prerender full lesson HTML inside VM
  const lessonHtml = context.window.Renderer.renderLesson(slug);

  // Generate page HTML by transforming the template
  let page = template;

  // Replace Title
  page = page.replace(/<title>.*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);

  // Replace Meta Description
  page = page.replace(
    /<meta\s+name="description"\s+content="[^"]*">/i,
    () => `<meta name="description" content="${escapeAttr(desc)}">`
  );

  // Replace Canonical Link
  page = page.replace(
    /<link\s+rel="canonical"\s+href="[^"]*">/i,
    () => `<link rel="canonical" href="${canonicalUrl}">`
  );

  // Replace OpenGraph
  page = page.replace(/<meta\s+property="og:type"\s+content="[^"]*">/i, '<meta property="og:type" content="article">');
  page = page.replace(
    /<meta\s+property="og:title"\s+content="[^"]*">/i,
    () => `<meta property="og:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+property="og:description"\s+content="[^"]*">/i,
    () => `<meta property="og:description" content="${escapeAttr(desc)}">`
  );
  page = page.replace(
    /<meta\s+property="og:url"\s+content="[^"]*">/i,
    () => `<meta property="og:url" content="${canonicalUrl}">`
  );
  const topicOgUrl = `${baseUrl}/assets/og/${slug}.png`;
  if (/<meta\s+property="og:image"/i.test(page)) {
    page = page.replace(
      /<meta\s+property="og:image"\s+content="[^"]*">/i,
      `<meta property="og:image" content="${topicOgUrl}">`
    );
  } else {
    page = page.replace(
      /<meta\s+property="og:url"\s+content="[^"]*">/i,
      () => `<meta property="og:url" content="${canonicalUrl}">\n  <meta property="og:image" content="${topicOgUrl}">`
    );
  }

  // Replace Twitter Card
  if (/<meta\s+name="twitter:card"/i.test(page)) {
    page = page.replace(
      /<meta\s+name="twitter:card"\s+content="[^"]*">/i,
      `<meta name="twitter:card" content="summary_large_image">`
    );
  }
  page = page.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*">/i,
    () => `<meta name="twitter:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*">/i,
    () => `<meta name="twitter:description" content="${escapeAttr(desc)}">`
  );
  if (/<meta\s+name="twitter:image"/i.test(page)) {
    page = page.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*">/i,
      `<meta name="twitter:image" content="${topicOgUrl}">`
    );
  } else {
    page = page.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*">/i,
      () => `<meta name="twitter:description" content="${escapeAttr(desc)}">\n  <meta name="twitter:image" content="${topicOgUrl}">`
    );
  }

  // JSON-LD TechArticle Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    'headline': unit.title,
    'description': desc,
    'image': topicOgUrl,
    'url': canonicalUrl,
    'author': {
      '@type': 'Person',
      'name': 'Ved Gupta',
      'url': 'https://vedgupta.in'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Command Line In Depth',
      'url': baseUrl
    }
  };

  page = setJsonLd(page, jsonLd);

  // Pre-render sidebar HTML with current unit active
  const sidebarHtml = renderStaticSidebar(curriculum, slug);
  page = replaceSidebarContent(page, sidebarHtml);

  // Replace #reader content with prerendered lesson
  page = page.replace(
    /<div class="main__content" id="reader">[\s\S]*?<\/div>(\s*(?:<footer\b[\s\S]*?<\/footer>\s*)?<\/main>)/i,
    (_, closingMain) => `<div class="main__content" id="reader" data-prerendered="${slug}"${modContent ? '' : ' data-draft'}>\n${lessonHtml}\n    </div>${closingMain}`
  );

  // Strip implementation code and interactive lab scripts from static topic HTML (loaded on demand)
  page = stripScriptTag(page, 'data/implementations_code.js');
  page = stripScriptTag(page, 'data/guided_labs.js');

  // Keep all deferred simulator scripts on topic pages so both direct loads
  // and subsequent SPA navigations across modules have every simulator ready.

  // Write file to topic/<slug>/index.html
  const topicDir = path.join(root, 'topic', slug);
  fs.mkdirSync(topicDir, { recursive: true });
  fs.writeFileSync(path.join(topicDir, 'index.html'), page, 'utf8');

  // Add to sitemap
  sitemapUrls.push({
    loc: canonicalUrl,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: unit.archive?.updated || defaultLastmod
  });

  generatedCount++;
}

// 4b. Generate Static Pages for Interactive Build Labs (/build/<buildId>/index.html)
const implementations = context.window.IMPLEMENTATIONS_DATA || {};
const buildEntries = Object.entries(implementations);
let generatedBuildsCount = 0;

console.log(`Starting SSG generation for ${buildEntries.length} interactive build labs...`);

for (const [buildId, build] of buildEntries) {
  const desc = makeBuildDescription(buildId, build);
  const title = `${build.title} — Interactive Build Lab | Command Line In Depth`;
  const canonicalUrl = `${baseUrl}/build/${buildId}/`;

  // Prerender full build page HTML inside VM
  const buildHtml = context.window.Renderer.renderBuild(buildId);

  let page = template;

  // Replace Title
  page = page.replace(/<title>.*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);

  // Replace Meta Description
  page = page.replace(
    /<meta\s+name="description"\s+content="[^"]*">/i,
    () => `<meta name="description" content="${escapeAttr(desc)}">`
  );

  // Replace Canonical Link
  page = page.replace(
    /<link\s+rel="canonical"\s+href="[^"]*">/i,
    () => `<link rel="canonical" href="${canonicalUrl}">`
  );

  // Replace OpenGraph
  page = page.replace(/<meta\s+property="og:type"\s+content="[^"]*">/i, '<meta property="og:type" content="article">');
  page = page.replace(
    /<meta\s+property="og:title"\s+content="[^"]*">/i,
    () => `<meta property="og:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+property="og:description"\s+content="[^"]*">/i,
    () => `<meta property="og:description" content="${escapeAttr(desc)}">`
  );
  page = page.replace(
    /<meta\s+property="og:url"\s+content="[^"]*">/i,
    () => `<meta property="og:url" content="${canonicalUrl}">`
  );
  const buildOgUrl = `${baseUrl}/assets/og/${buildId}.png`;
  if (/<meta\s+property="og:image"/i.test(page)) {
    page = page.replace(
      /<meta\s+property="og:image"\s+content="[^"]*">/i,
      `<meta property="og:image" content="${buildOgUrl}">`
    );
  } else {
    page = page.replace(
      /<meta\s+property="og:url"\s+content="[^"]*">/i,
      () => `<meta property="og:url" content="${canonicalUrl}">\n  <meta property="og:image" content="${buildOgUrl}">`
    );
  }

  // Replace Twitter Card
  if (/<meta\s+name="twitter:card"/i.test(page)) {
    page = page.replace(
      /<meta\s+name="twitter:card"\s+content="[^"]*">/i,
      `<meta name="twitter:card" content="summary_large_image">`
    );
  }
  page = page.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*">/i,
    () => `<meta name="twitter:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*">/i,
    () => `<meta name="twitter:description" content="${escapeAttr(desc)}">`
  );
  if (/<meta\s+name="twitter:image"/i.test(page)) {
    page = page.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*">/i,
      `<meta name="twitter:image" content="${buildOgUrl}">`
    );
  } else {
    page = page.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*">/i,
      () => `<meta name="twitter:description" content="${escapeAttr(desc)}">\n  <meta name="twitter:image" content="${buildOgUrl}">`
    );
  }

  // JSON-LD TechArticle Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    'headline': `${build.title} — Interactive Build Lab`,
    'description': desc,
    'image': buildOgUrl,
    'url': canonicalUrl,
    'author': {
      '@type': 'Person',
      'name': 'Ved Gupta',
      'url': 'https://vedgupta.in'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Command Line In Depth',
      'url': baseUrl
    }
  };

  page = setJsonLd(page, jsonLd);

  // Pre-render Curriculum sidebar with the corresponding topic highlighted
  const buildsSidebarHtml = renderStaticSidebar(curriculum, buildId);
  page = replaceSidebarContent(page, buildsSidebarHtml);

  // Replace #reader content with prerendered build page
  page = page.replace(
    /<div class="main__content" id="reader">[\s\S]*?<\/div>(\s*(?:<footer\b[\s\S]*?<\/footer>\s*)?<\/main>)/i,
    (_, closingMain) => `<div class="main__content" id="reader" data-prerendered-build="${buildId}">\n${buildHtml}\n    </div>${closingMain}`
  );

  // Keep deferred simulator scripts on build pages so SPA navigation to lessons works seamlessly.

  // Write file to build/<buildId>/index.html
  const buildDir = path.join(root, 'build', buildId);
  fs.mkdirSync(buildDir, { recursive: true });
  fs.writeFileSync(path.join(buildDir, 'index.html'), page, 'utf8');

  // Add to sitemap
  sitemapUrls.push({
    loc: canonicalUrl,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: defaultLastmod
  });

  generatedBuildsCount++;
}

// 4c. Generate Static Hub & Challenge Entry Pages (/roadmap/, /challenges/, /challenges/<id>/, /sandbox/, /dashboard/, /glossary/)
function writeHubPage({ routeDir, title, desc, ogSlug, h1, bodyHtml, schemaType = 'CollectionPage' }) {
  const canonicalUrl = `${baseUrl}/${routeDir}/`;
  const ogUrl = `${baseUrl}/assets/og/${ogSlug}.png`;
  let page = template;

  page = page.replace(/<title>.*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);
  page = page.replace(
    /<meta\s+name="description"\s+content="[^"]*">/i,
    () => `<meta name="description" content="${escapeAttr(desc)}">`
  );
  page = page.replace(
    /<link\s+rel="canonical"\s+href="[^"]*">/i,
    () => `<link rel="canonical" href="${canonicalUrl}">`
  );
  page = page.replace(/<meta\s+property="og:type"\s+content="[^"]*">/i, '<meta property="og:type" content="website">');
  page = page.replace(
    /<meta\s+property="og:title"\s+content="[^"]*">/i,
    () => `<meta property="og:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+property="og:description"\s+content="[^"]*">/i,
    () => `<meta property="og:description" content="${escapeAttr(desc)}">`
  );
  page = page.replace(
    /<meta\s+property="og:url"\s+content="[^"]*">/i,
    () => `<meta property="og:url" content="${canonicalUrl}">`
  );
  page = page.replace(
    /<meta\s+property="og:image"\s+content="[^"]*">/i,
    () => `<meta property="og:image" content="${ogUrl}">`
  );
  page = page.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*">/i,
    () => `<meta name="twitter:title" content="${escapeAttr(title)}">`
  );
  page = page.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*">/i,
    () => `<meta name="twitter:description" content="${escapeAttr(desc)}">`
  );
  page = page.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*">/i,
    () => `<meta name="twitter:image" content="${ogUrl}">`
  );

  page = setJsonLd(page, {
    '@context': 'https://schema.org',
    '@type': schemaType,
    'name': title,
    'description': desc,
    'image': ogUrl,
    'url': canonicalUrl,
    'author': { '@type': 'Person', 'name': 'Ved Gupta', 'url': 'https://vedgupta.in' }
  });

  page = replaceSidebarContent(page, homeSidebarHtml);

  if (routeDir !== 'glossary') {
    page = page.replace(/<body>/i, '<body class="view-ecosystem">');
  }

  const innerHtml = bodyHtml || `<div class="view-canvas" data-ssg-hub="${escapeAttr(routeDir)}" style="min-height:120vh;"><div class="view-header"><h1 class="view-title">${escapeHtml(h1)}</h1><p class="view-subtitle">${escapeHtml(desc)}</p></div></div>`;
  page = page.replace(
    /<div class="main__content" id="reader">[\s\S]*?<\/div>(\s*(?:<footer\b[\s\S]*?<\/footer>\s*)?<\/main>)/i,
    (_, closingMain) => `<div class="main__content" id="reader">\n${innerHtml}\n    </div>${closingMain}`
  );

  const outDir = path.join(root, ...routeDir.split('/'));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), page, 'utf8');
}

const glossaryHtml = context.window.Renderer && typeof context.window.Renderer.renderGlossary === 'function'
  ? context.window.Renderer.renderGlossary()
  : '';

const hubDefs = [
  {
    routeDir: 'roadmap',
    title: 'Command Line Roadmap | Command Line In Depth',
    desc: 'The prerequisite graph for all 18 modules and four learning paths, from your first command to building a container by hand.',
    ogSlug: 'roadmap',
    h1: 'Command Line Roadmap'
  },
  {
    routeDir: 'challenges',
    title: 'Incident Challenges | Command Line In Depth',
    desc: 'Break-the-box labs: a broken Linux machine, a symptom, and a check script. Find the root cause in a real terminal and fix it.',
    ogSlug: 'challenges',
    h1: 'Incident Challenges'
  },
  {
    routeDir: 'sandbox',
    title: 'Linux Terminal Sandbox | Command Line In Depth',
    desc: 'A full Linux machine with bash, vim, git, tmux and strace, running in your browser tab. No install, no account, no server.',
    ogSlug: 'sandbox',
    h1: 'Linux Terminal Sandbox'
  },
  {
    routeDir: 'dashboard',
    title: 'Your Learning Progress, SRS Flashcards & Notes | Command Line In Depth',
    desc: 'Track completed course modules, review spaced-repetition flashcards, and export or restore local study notes.',
    ogSlug: 'dashboard',
    h1: 'Your Learning Progress'
  },
  {
    routeDir: 'glossary',
    title: 'Command Line Glossary | Command Line In Depth',
    desc: 'Concise first-principles definitions of shell, filesystem, process, and kernel terms, each linked to the lesson that teaches it.',
    ogSlug: 'glossary',
    h1: 'Command Line Glossary',
    bodyHtml: glossaryHtml
  },
  {
    routeDir: 'projects',
    title: 'Builds & Case Studies | Command Line In Depth',
    desc: 'Eighteen things you build yourself in a real Linux terminal, from a wc clone to a process supervisor and a container by hand.',
    ogSlug: 'projects',
    h1: 'Builds & Case Studies'
  }
];

for (const hub of hubDefs) {
  writeHubPage(hub);
}

let generatedChallengesCount = 0;
for (const ch of challengesData) {
  if (!ch || !ch.id) continue;
  const rawDesc = cleanText(`${ch.title}: ${ch.summary || ch.subtitle || 'Find the root cause on a broken Linux machine and verify the fix.'}`);
  const desc = rawDesc.length > 158 ? rawDesc.slice(0, 155).replace(/\s+\S*$/, '') + '...' : rawDesc;
  writeHubPage({
    routeDir: `challenges/${ch.id}`,
    title: `${ch.title} — Incident Challenge | Command Line In Depth`,
    desc,
    ogSlug: ch.id,
    h1: ch.title,
    schemaType: 'TechArticle'
  });
  generatedChallengesCount++;
}

// 5. Generate sitemap.xml
let sitemapXml = '<?xml version="1.0" encoding="UTF-8"?>\n';
sitemapXml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const entry of sitemapUrls) {
  sitemapXml += '  <url>\n';
  sitemapXml += `    <loc>${entry.loc}</loc>\n`;
  sitemapXml += `    <lastmod>${entry.lastmod}</lastmod>\n`;
  sitemapXml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
  sitemapXml += `    <priority>${entry.priority}</priority>\n`;
  sitemapXml += '  </url>\n';
}
sitemapXml += '</urlset>\n';

fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemapXml, 'utf8');
console.log(`✓ Generated sitemap.xml with ${sitemapUrls.length} entries`);

console.log(`\nSSG Completed: ${generatedCount} units, ${generatedBuildsCount} build labs, ${hubDefs.length} hub pages, and ${generatedChallengesCount} challenge pages generated successfully.`);

// 6. Stamp all generated HTML files & js/manifest.js with content hashes
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'stamp-assets.js')], { stdio: 'inherit' });

