'use strict';
// Writes SOURCES.md from the primary sources attached to each unit in data/curriculum.js.
//   node tools/gen-sources.js
const fs = require('fs');
const path = require('path');

global.window = global;
require('../data/curriculum.js');
const curriculum = global.CURRICULUM_DATA;

function label(url) {
  const man = url.match(/man7\.org\/linux\/man-pages\/man(\d)\/([^/]+)\.\d\.html$/);
  if (man) return `${man[2]}(${man[1]}) — Linux man-pages`;
  const gnu = url.match(/gnu\.org\/software\/([a-z]+)\//);
  if (gnu) return `GNU ${gnu[1]} manual`;
  if (url.includes('pubs.opengroup.org')) {
    return url.includes('V3_chap02') ? 'POSIX.1-2024: Shell Command Language' : 'POSIX.1-2024: Utilities';
  }
  if (url.includes('docs.kernel.org')) return `Linux kernel documentation: ${url.split('docs.kernel.org/')[1]}`;
  if (url.includes('refspecs.linuxfoundation.org/FHS')) return 'Filesystem Hierarchy Standard 3.0';
  return new URL(url).hostname + new URL(url).pathname.replace(/\/$/, '');
}

let out = `# Primary Sources

Every lesson is written from primary sources: the POSIX standard, the GNU manuals, the Linux man-pages, and the Linux kernel documentation. This file is generated from \`data/curriculum.js\` by \`tools/gen-sources.js\`; do not edit it by hand.
`;

for (const part of curriculum.parts) {
  out += `\n## Track ${part.number}: ${part.title}\n`;
  for (const mod of part.modules) {
    const urls = [...new Set(mod.units.flatMap((u) => u.archive?.sources || []))];
    out += `\n### Module ${mod.number}: ${mod.title}\n\n`;
    out += urls.map((u) => `- [${label(u)}](${u})`).join('\n') + '\n';
  }
}

fs.writeFileSync(path.join(__dirname, '..', 'SOURCES.md'), out);
console.log('wrote SOURCES.md');
