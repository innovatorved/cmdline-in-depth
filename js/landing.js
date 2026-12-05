/* ═══════════════════════════════════════════════════════════════
   Landing page (home route): split hero with a stepped shell trace
   above the fold, internals case studies, live visualizers, the
   6-track curriculum map, and the from-scratch builds.
   render() returns static-safe HTML; mount(root) hydrates interactivity.
   ═══════════════════════════════════════════════════════════════ */

window.Landing = (() => {
  const ALGO_PRESETS = [
    {
      label: 'Pipeline',
      lesson: 'pipes-and-pipelines',
      invariant: 'Each stage reads the previous stage\'s stdout as its stdin; all four run at once',
      code: [
        '$ awk \'{print $1}\' access.log \\',
        '    | sort \\',
        '    | uniq -c \\',
        '    | sort -rn | head -3',
        '   4127 10.0.0.7',
        '    912 10.0.0.3',
        '    208 10.0.0.9'
      ].join('\n'),
      columns: ['stage', 'command', 'reads', 'writes'],
      steps: [
        ['1', "awk '{print $1}'", 'access.log (52,310 lines)', 'one IP per line'],
        ['2', 'sort', 'IPs in log order', 'IPs grouped together'],
        ['3', 'uniq -c', 'grouped IPs', '"count IP" per distinct IP'],
        ['4', 'sort -rn | head -3', 'counts', 'top three talkers']
      ],
      plan: ['4 processes, 3 pipes', 'No temp files', 'head exit sends SIGPIPE upstream']
    },
    {
      label: 'Redirect order',
      lesson: 'redirecting-stderr',
      invariant: 'Redirections apply left to right; 2>&1 copies whatever fd 1 points at right now',
      code: [
        '$ cmd >out.log 2>&1   # both streams in out.log',
        '$ cmd 2>&1 >out.log   # stderr still on the terminal',
        '',
        '# 2>&1 is dup2(1, 2): a copy, not a link'
      ].join('\n'),
      columns: ['step', 'syscall', 'fd 1 →', 'fd 2 →'],
      steps: [
        ['start', '—', '/dev/pts/0', '/dev/pts/0'],
        ['>out.log', 'open + dup2(3, 1)', 'out.log', '/dev/pts/0'],
        ['2>&1', 'dup2(1, 2)', 'out.log', 'out.log'],
        ['exec cmd', 'execve()', 'out.log', 'out.log (both captured)']
      ],
      plan: ['Order matters', 'dup2 copies, never aliases', 'Done by bash before exec']
    },
    {
      label: 'fork + exec',
      lesson: 'fork-exec-and-wait',
      invariant: 'The shell never becomes ls: it forks a child, the child execs, the parent waits',
      code: [
        '$ strace -f -e trace=clone,execve,wait4 bash -c \'ls | wc -l\'',
        'clone(...)                    = 412',
        '[pid 412] execve("/bin/ls", ["ls"], ...) = 0',
        'clone(...)                    = 413',
        '[pid 413] execve("/usr/bin/wc", ["wc", "-l"], ...) = 0',
        'wait4(-1, ...)                = 412'
      ].join('\n'),
      columns: ['step', 'process', 'syscall', 'effect'],
      steps: [
        ['1', 'bash (pid 400)', 'pipe()', 'fds 3 and 4: read and write ends'],
        ['2', 'bash → child 412', 'clone + dup2(4, 1) + execve(ls)', 'ls writes into the pipe'],
        ['3', 'bash → child 413', 'clone + dup2(3, 0) + execve(wc)', 'wc reads from the pipe'],
        ['4', 'bash', 'wait4() ×2', 'collects both exit statuses']
      ],
      plan: ['2 forks, 2 execs', 'Pipe wired before exec', '$? is the last stage']
    }
  ];

  function flagshipCases() {
    const out = [];
    for (const part of window.CURRICULUM_DATA?.parts || []) {
      for (const mod of part.modules) {
        const c = mod.units.find(u => u.kind === 'case');
        if (c && out.length < 6) out.push({ slug: c.slug, title: c.title, badge: `Module ${mod.number}`, summary: mod.summary });
      }
    }
    return out;
  }

  const DEMOS = [];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const shortTitle = t => String(t || '').replace(/\s*\(.*\)\s*$/, '');

  function allUnits() {
    const out = [];
    for (const part of window.CURRICULUM_DATA?.parts || []) {
      for (const mod of part.modules) {
        for (const u of mod.units) out.push(u);
      }
    }
    return out;
  }

  function findUnit(slug) {
    for (const u of allUnits()) if (u.slug === slug) return u;
    return null;
  }

  function counts() {
    const c = window.SITE_COUNTS || {};
    return {
      topics: allUnits().length || 180,
      simulators: c.simulators || Object.keys(window.SIMULATORS || {}).length,
      builds: allUnits().filter(u => u.kind === 'build').length,
      videos: c.videos || 180,
      questions: c.questions || 720
    };
  }

  function renderTraceOutput(preset, uptoStep) {
    const visibleSteps = preset.steps.slice(0, Math.max(1, Math.min(preset.steps.length, uptoStep)));
    const head = preset.columns.map(col => `<th scope="col">${esc(col)}</th>`).join('');
    const body = visibleSteps.map((row, idx) => {
      const isLatest = idx === visibleSteps.length - 1;
      return `<tr${isLatest ? ' style="background:var(--info-bg);"' : ''}>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`;
    }).join('');
    const planHtml = `
      <div class="landing-pg__plan" aria-label="Invariant and complexity summary">
        <span class="landing-pg__plan-tag">INVARIANT</span>
        <span class="landing-pg__plan-steps"><code>${esc(preset.invariant)}</code></span>
      </div>
      <div class="landing-pg__plan" aria-label="Key facts">
        <span class="landing-pg__plan-tag">BOUNDS</span>
        <span class="landing-pg__plan-steps">${preset.plan.map(p => `<code>${esc(p)}</code>`).join('<span aria-hidden="true">·</span>')}</span>
      </div>`;
    return `
      <div class="landing-pg__table-wrap" tabindex="0" role="region" aria-label="Pipeline stages">
        <table class="landing-pg__table">
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      ${planHtml}`;
  }

  function renderHero(c) {
    const first = allUnits()[0];
    const preset0 = ALGO_PRESETS[0];

    return `
      <section class="landing-hero">
        <div class="landing-hero__grid">
          <div class="landing-hero__copy">
            <h1 class="landing-hero__title">The command line, from your first command to the kernel underneath.</h1>
            <p class="landing-hero__subtitle">A free, open-source course on bash, the GNU tools and Linux. Every lesson runs in a real Linux kernel inside your browser tab: no install, no account, no server.</p>

            <div class="landing-resume" id="landing-resume" hidden>
              <a class="landing-resume__link" id="landing-resume-link" href="/topic/${esc(first?.slug || 'what-happens-when-you-type-a-command')}/">
                <span class="landing-resume__label">Continue where you left off</span>
                <strong class="landing-resume__unit" id="landing-resume-title">${esc(first?.title || 'What Happens When You Type a Command')}</strong>
                <span class="landing-resume__meta" id="landing-resume-meta">Resume →</span>
              </a>
            </div>

            <div class="landing-hero__actions">
              <a class="btn btn--primary landing-btn" id="landing-primary-cta" href="/topic/${esc(first?.slug || 'what-happens-when-you-type-a-command')}/">Start learning →</a>
              <button class="btn btn--outline landing-btn" type="button" data-landing-scroll="landing-curriculum">See the curriculum</button>
              <button class="landing-search" type="button" data-landing-search>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                Search ${c.topics} topics <kbd>⌘K</kbd>
              </button>
            </div>

            <p class="landing-hero__scope">6 tracks · ${c.topics} topics · ${c.builds} from-scratch builds · a real Linux terminal in every lesson · Free &amp; open source</p>
          </div>

          <div class="landing-pg" id="landing-playground" aria-label="Stepped shell trace">
            <div class="landing-pg__header">
              <span class="landing-pg__engine"><span class="landing-pg__dot" aria-hidden="true"></span>What the shell actually does</span>
              <div class="landing-pg__presets" role="tablist" aria-label="Sample shell traces">
                ${ALGO_PRESETS.map((p, i) => `<button type="button" class="landing-pg__preset${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-algo-preset="${i}">${esc(p.label)}</button>`).join('')}
              </div>
            </div>

            <div class="landing-pg__editor-wrap">
              <label class="sr-only" for="landing-algo-code">Shell example</label>
              <textarea id="landing-algo-code" class="landing-pg__editor" rows="8" readonly spellcheck="false">${esc(preset0.code)}</textarea>
            </div>

            <div class="landing-pg__toolbar">
              <button type="button" class="btn btn--primary btn--sm landing-pg__run" id="landing-algo-step">Step Trace →</button>
              <span class="landing-pg__status" id="landing-algo-meta" role="status" aria-live="polite">Step ${preset0.steps.length} of ${preset0.steps.length} · Verified</span>
              <div class="landing-pg__links">
                <button type="button" class="landing-pg__link-btn" id="landing-algo-reset">Reset</button>
                <a class="landing-pg__open" id="landing-algo-open" href="/topic/${esc(preset0.lesson)}/">Open Lesson ↗</a>
              </div>
            </div>

            <div class="landing-pg__output" id="landing-algo-output">
              ${renderTraceOutput(preset0, preset0.steps.length)}
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderFlagshipCases() {
    return `
      <section class="landing-section ds-below-fold" id="landing-cases">
        <div class="landing-section__head">
          <h2 class="landing-section__title">How it works underneath</h2>
          <p class="landing-section__desc">One case study per module: what the kernel, bash and the tools are really doing when you press Enter.</p>
        </div>
        <div class="landing-videos">
          ${flagshipCases().map(v => `
            <a class="landing-video-card" href="/topic/${esc(v.slug)}/">
              <div class="landing-video-card__top">
                <span class="landing-video-card__mod">${esc(v.badge)}</span>
                <span class="landing-video-card__dur">Case Study</span>
              </div>
              <h3 class="landing-video-card__title">${esc(v.title)}</h3>
              <p class="landing-video-card__desc">${esc(v.summary)}</p>
            </a>`).join('')}
        </div>
      </section>`;
  }

  function renderDemos() {
    const demos = DEMOS.filter(d => window.SIMULATORS?.[d.sim]);
    if (!demos.length) return '';
    return `
      <section class="landing-section ds-below-fold" id="landing-demos">
        <div class="landing-section__head">
          <h2 class="landing-section__title">Watch the system work</h2>
          <p class="landing-section__desc">Visualizers for file descriptors, pipes, process trees and permission bits, driven by the real guest kernel.</p>
        </div>
        <div class="landing-tabs" role="tablist" aria-label="Interactive visualizers">
          ${demos.map((d, i) => `<button type="button" class="landing-tab${i ? '' : ' is-active'}" role="tab" aria-selected="${i ? 'false' : 'true'}" data-demo="${i}">${esc(d.label)}</button>`).join('')}
        </div>
        <div class="landing-demo" id="landing-demo-stage">${typeof window.SIMULATORS?.[demos[0].sim]?.render === 'function' ? window.SIMULATORS[demos[0].sim].render() : ''}</div>
        <a class="landing-link" id="landing-demo-lesson" href="/topic/${esc(demos[0].lesson)}/">Open the full lesson and terminal lab →</a>
      </section>`;
  }

  function renderCurriculum() {
    const data = window.CURRICULUM_DATA;
    if (!data) return '';
    let html = `
      <section class="landing-section ds-below-fold" id="landing-curriculum">
        <div class="landing-section__head">
          <h2 class="landing-section__title">Six tracks, eighteen modules</h2>
          <p class="landing-section__desc">From the terminal and the filesystem through text processing, processes, scripting, networking and containers.</p>
        </div>`;
    for (const part of data.parts) {
      html += `<h3 class="landing-part">${esc(part.title)}</h3><div class="landing-modules">`;
      for (const mod of part.modules) {
        const prog = window.Progress?.getModuleProgress ? window.Progress.getModuleProgress(mod.id) : { completed: 0, total: mod.units.length };
        const pct = prog.total ? Math.round((prog.completed / prog.total) * 100) : 0;
        const firstUnitSlug = mod.units[0]?.slug || '';
        html += `
          <a class="landing-module" href="/topic/${esc(firstUnitSlug)}/" data-module="${esc(mod.id)}" data-units="${mod.units.map(u => esc(u.slug)).join(' ')}">
            <span class="landing-module__num">${esc(mod.number)}</span>
            <span class="landing-module__title">${esc(mod.title)}</span>
            <span class="landing-module__meta" data-module-meta="${esc(mod.id)}">${mod.units.length} topics</span>
            <span class="landing-module__bar"><span data-module-bar="${esc(mod.id)}" style="width:${pct}%"></span></span>
          </a>`;
      }
      html += '</div>';
    }
    return html + '</section>';
  }

  function renderBuilds(c) {
    const builds = Object.entries(window.IMPLEMENTATIONS_DATA || {});
    if (!builds.length) return '';
    return `
      <section class="landing-section ds-below-fold" id="landing-builds">
        <div class="landing-section__head">
          <h2 class="landing-section__title">${c.builds} things you build yourself</h2>
          <p class="landing-section__desc">A wc clone, a log analysis pipeline, a process supervisor, a safe deploy script and a container from bare namespaces.</p>
        </div>
        <div class="landing-builds">
          ${builds.map(([id, b]) => `<a class="landing-build" href="/build/${esc(id)}/" data-action="navigate-build" data-build-id="${esc(id)}">${esc(shortTitle(b.title) || id)}<span aria-hidden="true">→</span></a>`).join('')}
        </div>
      </section>`;
  }

  function renderClosing() {
    const first = allUnits()[0];
    return `
      <section class="landing-closing ds-below-fold">
        <h2 class="landing-closing__title">Ready to open a terminal?</h2>
        <p class="landing-closing__desc">Start at Module 1.1. The Linux machine boots in your tab in a few seconds.</p>
        <div class="landing-closing__actions">
          <a class="btn btn--primary landing-btn" href="/topic/${esc(first?.slug || 'what-happens-when-you-type-a-command')}/">Start Module 1.1 →</a>
          <a class="btn btn--outline landing-btn" href="/roadmap/" data-nav="roadmap">View the roadmap</a>
        </div>
      </section>`;
  }

  function render() {
    if (!window.CURRICULUM_DATA) return '<p>Loading curriculum data...</p>';
    const c = counts();
    return `<div class="landing">${renderHero(c)}${renderFlagshipCases()}${renderDemos()}${renderCurriculum()}${renderBuilds(c)}${renderClosing()}</div>`;
  }

  function hydrateProgress(root) {
    const last = window.Progress?.getLastVisited?.();
    const lastUnit = last && findUnit(last);
    const resumeWrap = root.querySelector('#landing-resume');
    const resumeLink = root.querySelector('#landing-resume-link');
    const resumeTitle = root.querySelector('#landing-resume-title');
    const resumeMeta = root.querySelector('#landing-resume-meta');
    const primaryCta = root.querySelector('#landing-primary-cta');

    if (lastUnit && resumeWrap && resumeLink && resumeTitle) {
      const href = `/topic/${last}/`;
      resumeLink.setAttribute('href', href);
      resumeTitle.textContent = lastUnit.title;
      const pct = window.Progress?.getPercentage ? window.Progress.getPercentage() : 0;
      if (resumeMeta) resumeMeta.textContent = `${pct}% complete · Resume →`;
      resumeWrap.hidden = false;
      if (primaryCta) {
        primaryCta.textContent = 'Continue learning →';
        primaryCta.setAttribute('href', href);
      }
    }

    const data = window.CURRICULUM_DATA;
    if (data && window.Progress?.getModuleProgress) {
      for (const part of data.parts) {
        for (const mod of part.modules) {
          const prog = window.Progress.getModuleProgress(mod.id);
          const pct = prog.total ? Math.round((prog.completed / prog.total) * 100) : 0;
          const bar = root.querySelector(`[data-module-bar="${mod.id}"]`);
          const meta = root.querySelector(`[data-module-meta="${mod.id}"]`);
          if (bar) bar.style.width = `${pct}%`;
          if (meta && prog.completed > 0) meta.textContent = `${prog.completed}/${prog.total} completed`;
        }
      }
    }
  }

  function mount(root) {
    const offs = [];
    const on = (el, ev, fn) => {
      if (!el) return;
      el.addEventListener(ev, fn);
      offs.push(() => el.removeEventListener(ev, fn));
    };

    hydrateProgress(root);

    // 1. Hero shell trace
    let activePresetIdx = 0;
    let activeStepCount = ALGO_PRESETS[0].steps.length;
    const codeEl = root.querySelector('#landing-algo-code');
    const outEl = root.querySelector('#landing-algo-output');
    const metaEl = root.querySelector('#landing-algo-meta');
    const openEl = root.querySelector('#landing-algo-open');
    const stepBtn = root.querySelector('#landing-algo-step');
    const resetBtn = root.querySelector('#landing-algo-reset');
    const presetsWrap = root.querySelector('.landing-pg__presets');

    const syncWorkbench = () => {
      const p = ALGO_PRESETS[activePresetIdx];
      if (!p) return;
      if (codeEl) codeEl.value = p.code;
      if (outEl) outEl.innerHTML = renderTraceOutput(p, activeStepCount);
      if (metaEl) metaEl.textContent = `Step ${activeStepCount} of ${p.steps.length}${activeStepCount === p.steps.length ? ' · Verified' : ''}`;
      if (openEl) openEl.setAttribute('href', `/topic/${p.lesson}/`);
      root.querySelectorAll('[data-algo-preset]').forEach((btn, idx) => {
        const active = idx === activePresetIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    };

    on(presetsWrap, 'click', e => {
      const btn = e.target.closest('[data-algo-preset]');
      if (!btn) return;
      const idx = Number(btn.dataset.algoPreset);
      if (!ALGO_PRESETS[idx]) return;
      activePresetIdx = idx;
      activeStepCount = 1;
      syncWorkbench();
    });

    on(stepBtn, 'click', () => {
      const p = ALGO_PRESETS[activePresetIdx];
      if (!p) return;
      activeStepCount = activeStepCount >= p.steps.length ? 1 : activeStepCount + 1;
      syncWorkbench();
    });

    on(resetBtn, 'click', () => {
      activeStepCount = 1;
      syncWorkbench();
    });

    // 2. Below-the-fold visualizers
    const demos = DEMOS.filter(d => window.SIMULATORS?.[d.sim]);
    const stage = root.querySelector('#landing-demo-stage');
    let activeSim = null;

    const showDemo = i => {
      if (!stage || !demos[i]) return;
      if (activeSim) {
        try { activeSim.unmount(stage); } catch (_) {}
        activeSim = null;
      }
      const sim = window.SIMULATORS[demos[i].sim];
      if (!sim) return;
      stage.innerHTML = sim.render();
      sim.mount(stage);
      activeSim = sim;
      root.querySelectorAll('.landing-tab').forEach((t, j) => {
        t.classList.toggle('is-active', j === i);
        t.setAttribute('aria-selected', String(j === i));
      });
      root.querySelector('#landing-demo-lesson')?.setAttribute('href', '/topic/' + demos[i].lesson + '/');
    };

    on(root.querySelector('.landing-tabs'), 'click', e => {
      const tab = e.target.closest('.landing-tab');
      if (tab) showDemo(Number(tab.dataset.demo));
    });

    on(root.querySelector('#landing-curriculum'), 'click', e => {
      const card = e.target.closest('[data-module]');
      if (!card) return;
      e.preventDefault();
      window.App?.navigateToModule?.(card.dataset.module);
    });

    root.querySelectorAll('[data-landing-scroll]').forEach(b => on(b, 'click', () => {
      document.getElementById(b.dataset.landingScroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    root.querySelectorAll('[data-landing-search]').forEach(b => on(b, 'click', () => window.Search?.open?.()));

    showDemo(0);

    return () => {
      if (activeSim) {
        try { activeSim.unmount(stage); } catch (_) {}
        activeSim = null;
      }
      offs.splice(0).forEach(f => f());
    };
  }

  return { render, mount };
})();
