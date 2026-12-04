'use strict';
// Structural checks for the static site. Fails the build on the first problem.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const REQUIRED = ['index.html', 'CNAME', '_headers', '_redirects', 'design-system/tokens.css', 'design-system/components.css', 'fonts/geist-latin.woff2', 'fonts/geist-mono-latin.woff2'];

let failures = 0;
for (const rel of REQUIRED) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    console.error(`missing required file: ${rel}`);
    failures++;
  }
}
const tokens = fs.readFileSync(path.join(ROOT, 'design-system/tokens.css'), 'utf8');
if (!tokens.includes('[data-product="cmdline"]')) {
  console.error('design-system/tokens.css is missing the cmdline product lock');
  failures++;
}
if (failures) process.exit(1);
console.log(`validate: ${REQUIRED.length} required files present, product lock OK`);
