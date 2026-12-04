'use strict';
// Writes data/roadmap.js from data/curriculum.js: one node per module, laid
// out by track, with the prerequisite graph and the learning paths below.
//   node tools/gen-roadmap.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
global.window = global;
require('../data/curriculum.js');
const curriculum = global.CURRICULUM_DATA;

const PREREQUISITES = {
  m01: [], m02: ['m01'], m03: ['m02'],
  m04: ['m02'], m05: ['m02'], m06: ['m03'],
  m07: ['m03'], m08: ['m07'], m09: ['m08'],
  m10: ['m07'], m11: ['m05', 'm10'], m12: ['m04', 'm05'],
  m13: ['m08', 'm09'], m14: ['m13'], m15: ['m14', 'm10'],
  m16: ['m10'], m17: ['m10', 'm12'], m18: ['m06', 'm15'],
};
const DIFFICULTY = ['Beginner', 'Beginner', 'Intermediate', 'Intermediate', 'Intermediate → Advanced', 'Advanced'];
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'];
const PATHS = [
  {
    id: 'everyday-shell', title: 'Everyday Shell Fluency', role: 'Developer', targetRole: 'Any engineer who works in a terminal',
    icon: 'terminal', tagline: 'Navigate, read, find and transform files without leaving the keyboard.',
    description: 'Tracks 1 to 3: the terminal and kernel, files and permissions, text processing, redirection, quoting and the environment.',
    modules: ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08', 'm09'], difficulty: 'Beginner → Intermediate',
  },
  {
    id: 'bash-automation', title: 'Bash Scripting for Automation', role: 'Automation', targetRole: 'DevOps / platform engineer',
    icon: 'code', tagline: 'Write scripts that are correct the first time and safe the hundredth.',
    description: 'The shell mechanics that scripts depend on, then the scripting track: control flow, functions, arrays, strict mode and traps.',
    modules: ['m01', 'm02', 'm07', 'm08', 'm09', 'm13', 'm14', 'm15'], difficulty: 'Intermediate',
  },
  {
    id: 'linux-internals', title: 'Linux Systems & Internals', role: 'Systems', targetRole: 'SRE / backend engineer',
    icon: 'cpu', tagline: 'See what the kernel is doing: processes, mounts, syscalls, namespaces and cgroups.',
    description: 'Processes and signals, packages and services, disks and mounts, networking, and the kernel features behind containers.',
    modules: ['m01', 'm02', 'm05', 'm10', 'm11', 'm12', 'm16', 'm17'], difficulty: 'Intermediate → Advanced',
  },
  {
    id: 'complete-course', title: 'The Complete Course', role: 'Everything', targetRole: 'Command-line expert',
    icon: 'compass', tagline: 'All 18 modules, from your first command to building a container by hand.',
    description: 'Every track in order.',
    modules: Object.keys(PREREQUISITES), difficulty: 'Beginner → Advanced',
  },
];

const modules = [];
const nodes = [];
const edges = [];
const unitsByModule = {};
const stages = curriculum.parts.map((part, pi) => {
  part.modules.forEach((mod, mi) => {
    unitsByModule[mod.id] = mod.units;
    const prereqs = PREREQUISITES[mod.id];
    if (!prereqs) throw new Error(`no prerequisites listed for ${mod.id}`);
    modules.push({
      id: mod.id,
      number: `${part.number}.${mi + 1}`,
      trackId: part.id,
      trackTitle: part.title,
      title: mod.title,
      difficulty: DIFFICULTY[pi],
      unitCount: mod.units.length,
      builds: mod.units.filter((u) => u.kind === 'build').map((u) => u.slug),
      simulators: [],
      summary: mod.summary,
      icon: 'terminal',
      prerequisites: prereqs,
    });
    nodes.push({
      id: `n-${mod.id}`,
      label: mod.title,
      slug: mod.units[0].slug,
      stage: part.number,
      trackId: part.id,
      moduleId: mod.id,
      type: 'concept',
      difficulty: DIFFICULTY[pi],
      x: 140 + mi * 280,
      y: 80 + pi * 240,
      prerequisites: prereqs.map((p) => `n-${p}`),
      description: mod.summary,
    });
    for (const p of prereqs) {
      edges.push({ id: `e-n-${p}-n-${mod.id}`, source: `n-${p}`, target: `n-${mod.id}`, label: 'requires' });
    }
  });
  return {
    id: `stage-${part.number}`,
    number: part.number,
    trackId: part.id,
    title: part.title,
    summary: part.summary,
    hours: `${part.hours} hrs`,
    color: COLORS[pi],
    unitCount: part.modules.reduce((n, m) => n + m.units.length, 0),
  };
});

const paths = PATHS.map((p) => {
  const units = p.modules.flatMap((id) => unitsByModule[id]);
  const hours = Math.round(units.length * 0.75);
  return {
    id: p.id,
    title: `${p.title} (${units.length} Units)`,
    role: p.role,
    targetRole: p.targetRole,
    estimatedWeeks: Math.max(1, Math.round(hours / 8)),
    estimatedHours: `${hours} hrs`,
    difficulty: p.difficulty,
    xpReward: units.length * 50,
    icon: p.icon,
    tagline: p.tagline,
    description: p.description,
    unitCount: units.length,
    unitSlugs: units.map((u) => u.slug),
    steps: units.map((u) => ({ type: 'topic', slug: u.slug, id: u.slug, title: u.title })),
  };
});

const data = { stages, nodes, edges, paths, modules };
const out = path.join(root, 'data', 'roadmap.js');
fs.writeFileSync(out, `// Command Line In Depth — roadmap (generated by tools/gen-roadmap.js)
(function (root) {
  const ROADMAP_DATA = ${JSON.stringify(data, null, 2)};
  ROADMAP_DATA.careerPaths = ROADMAP_DATA.paths;
  root.ROADMAP_DATA = ROADMAP_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
`);
console.log(`wrote data/roadmap.js: ${stages.length} stages, ${nodes.length} nodes, ${edges.length} edges, ${paths.length} paths`);
