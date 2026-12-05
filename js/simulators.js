/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Visualizer core
   A visualizer is a list of presets, each a list of frames. A frame is
   { stage: html, note: text }. Stage HTML is built with the helpers below,
   which escape every label. Track files (js/simulators-*.js) register the
   visualizers; stamp-assets.js maps each slug to its track file.
   ═══════════════════════════════════════════════════════════════ */

window.SIMULATORS = window.SIMULATORS || {};

window.registerSimulator = function (id, spec, aliases) {
  if (!spec) return null;
  spec.id = id;
  spec.slugs = Array.isArray(spec.slugs) ? spec.slugs : [];
  window.SIMULATORS[id] = spec;
  (aliases || []).forEach(alias => {
    if (alias && !window.SIMULATORS[alias]) {
      Object.defineProperty(window.SIMULATORS, alias, { value: spec, enumerable: false, configurable: true, writable: true });
    }
  });
  return spec;
};

window.initSimulator = function (id, container) {
  const sim = window.SIMULATORS?.[id];
  if (!sim || !container) return null;
  if (!container.querySelector('.sh-sim')) container.innerHTML = sim.render();
  sim.mount(container);
  return { sim, unmount() { sim.unmount(container); } };
};

window.Simulators = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const cls = state => (state ? ' is-' + state : '');

  /* ── Stage helpers ─────────────────────────────────────────── */

  // Terminal transcript. Lines starting with "$ " are commands; {t, state} marks a line.
  function term(lines, title) {
    const body = lines.map(l => {
      const o = typeof l === 'string' ? { t: l } : l;
      const isCmd = o.t.startsWith('$ ');
      const text = isCmd ? '<span class="sh-term__ps">$</span> ' + esc(o.t.slice(2)) : esc(o.t);
      return `<div class="sh-term__line${isCmd ? ' is-cmd' : ''}${cls(o.state)}">${text || '&nbsp;'}</div>`;
    }).join('');
    return `<div class="sh-term">${title ? `<div class="sh-term__title">${esc(title)}</div>` : ''}${body}</div>`;
  }

  // Table with optional highlighted rows: hi = { rowIndex: state }.
  function table(head, rows, hi = {}, caption) {
    return `<div class="sh-table-wrap"><table class="sh-table">${caption ? `<caption>${esc(caption)}</caption>` : ''}
      <thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r, i) => `<tr class="${hi[i] ? 'is-' + hi[i] : ''}">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  }

  // Left-to-right chain of boxes joined by arrows. node = { label, sub, state } or string.
  function flow(nodes, arrow = '→') {
    return `<div class="sh-flow">${nodes.map((n, i) => {
      const o = typeof n === 'string' ? { label: n } : n;
      const box = `<div class="sh-flow__node${cls(o.state)}"><span class="sh-flow__label">${esc(o.label)}</span>${o.sub ? `<span class="sh-flow__sub">${esc(o.sub)}</span>` : ''}</div>`;
      return i ? `<span class="sh-flow__arrow" aria-hidden="true">${esc(o.arrow || arrow)}</span>${box}` : box;
    }).join('')}</div>`;
  }

  // Indented tree. item = { d: depth, label, sub, state }.
  function tree(items) {
    return `<ul class="sh-tree">${items.map(o => `<li class="sh-tree__item${cls(o.state)}" style="--d:${o.d | 0}"><span class="sh-tree__label">${esc(o.label)}</span>${o.sub ? ` <span class="sh-tree__sub">${esc(o.sub)}</span>` : ''}</li>`).join('')}</ul>`;
  }

  // Row of character / token cells. cell = { v, tag, state } or string.
  function cells(list, caption) {
    return `<div class="sh-cells-wrap">${caption ? `<div class="sh-caption">${esc(caption)}</div>` : ''}<div class="sh-cells">${list.map(c => {
      const o = typeof c === 'string' ? { v: c } : c;
      return `<div class="sh-cell${cls(o.state)}"><span class="sh-cell__v">${esc(o.v === ' ' ? '␠' : o.v)}</span>${o.tag ? `<span class="sh-cell__tag">${esc(o.tag)}</span>` : ''}</div>`;
    }).join('')}</div></div>`;
  }

  // Vertical stack of labelled layers (fd tables, overlay layers, call stacks).
  function stack(title, layers) {
    return `<div class="sh-stack">${title ? `<div class="sh-caption">${esc(title)}</div>` : ''}${layers.map(l => {
      const o = typeof l === 'string' ? { label: l } : l;
      return `<div class="sh-stack__layer${cls(o.state)}"><span class="sh-stack__key">${esc(o.key ?? '')}</span><span class="sh-stack__label">${esc(o.label)}</span></div>`;
    }).join('')}</div>`;
  }

  // Key/value facts row.
  function facts(pairs) {
    return `<dl class="sh-facts">${pairs.map(([k, v]) => `<div class="sh-facts__item"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  }

  const row = (...parts) => `<div class="sh-row">${parts.join('')}</div>`;

  /* ── Step engine ───────────────────────────────────────────── */

  const live = new WeakMap();
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function createShellSim(config) {
    const presets = config.presets;
    const uid = config.id.replace(/[^a-zA-Z0-9_-]/g, '-');

    function cardHtml() {
      const p = presets[0];
      const f = p.frames[0];
      return `<section class="sh-sim" data-sim-id="${esc(config.id)}" aria-labelledby="${uid}-title" tabindex="0">
        <header class="sh-sim__head">
          <h3 class="sh-sim__title" id="${uid}-title">${esc(config.title)}</h3>
          <span class="sh-sim__badge">Visualizer</span>
        </header>
        <p class="sh-sim__blurb">${md(config.blurb)}</p>
        <div class="sh-sim__controls">
          ${presets.length > 1 ? `<label class="sh-sim__preset">Example <select data-role="preset">${presets.map((x, i) => `<option value="${i}">${esc(x.label)}</option>`).join('')}</select></label>` : `<span class="sh-sim__preset">${esc(p.label)}</span>`}
          <div class="sh-sim__buttons">
            <button type="button" class="btn btn--secondary btn--sm" data-role="prev" aria-label="Previous step">Prev</button>
            <button type="button" class="btn btn--primary btn--sm" data-role="next" aria-label="Next step">Next</button>
            <button type="button" class="btn btn--secondary btn--sm" data-role="play" aria-pressed="false">Play</button>
            <button type="button" class="btn btn--sm" data-role="reset">Reset</button>
          </div>
          <span class="sh-sim__status" data-role="status">1 / ${p.frames.length}</span>
        </div>
        <div class="sh-sim__stage" data-role="stage">${f.stage}</div>
        <p class="sh-sim__note" data-role="note" aria-live="polite">${md(f.note)}</p>
        <div class="sh-sim__live" data-role="live"${p.live ? '' : ' hidden'}>
          <code data-role="live-cmd">${esc(p.live || '')}</code>
          <button type="button" class="btn btn--secondary btn--sm" data-role="run-live">Try it in the terminal</button>
        </div>
      </section>`;
    }

    function mountCard(card) {
      if (live.has(card)) return;
      const $ = role => card.querySelector(`[data-role="${role}"]`);
      const state = { p: 0, i: 0, timer: null };
      const ac = new AbortController();
      const on = (el, ev, fn) => el && el.addEventListener(ev, fn, { signal: ac.signal });

      function paint() {
        const p = presets[state.p];
        const f = p.frames[state.i];
        $('stage').innerHTML = f.stage;
        $('note').innerHTML = md(f.note);
        $('status').textContent = `${state.i + 1} / ${p.frames.length}`;
        $('prev').disabled = state.i === 0;
        $('next').disabled = state.i === p.frames.length - 1;
        $('live').hidden = !p.live;
        $('live-cmd').textContent = p.live || '';
      }
      function stop() {
        clearInterval(state.timer);
        state.timer = null;
        $('play').textContent = 'Play';
        $('play').setAttribute('aria-pressed', 'false');
      }
      function go(i) {
        const n = presets[state.p].frames.length;
        state.i = Math.max(0, Math.min(n - 1, i));
        paint();
        if (state.i === n - 1) stop();
      }
      function play() {
        if (state.timer) return stop();
        if (state.i === presets[state.p].frames.length - 1) go(0);
        $('play').textContent = 'Pause';
        $('play').setAttribute('aria-pressed', 'true');
        state.timer = setInterval(() => go(state.i + 1), reducedMotion() ? 2600 : 1700);
      }

      on($('prev'), 'click', () => { stop(); go(state.i - 1); });
      on($('next'), 'click', () => { stop(); go(state.i + 1); });
      on($('reset'), 'click', () => { stop(); go(0); });
      on($('play'), 'click', play);
      on($('preset'), 'change', e => { stop(); state.p = Number(e.target.value) || 0; go(0); });
      on($('run-live'), 'click', () => {
        const cmd = presets[state.p].live;
        if (cmd && window.LinuxLab?.runSnippet) window.LinuxLab.runSnippet(cmd, config.title);
      });
      on(card, 'keydown', e => {
        if (e.target.closest('select, input, textarea')) return;
        const keys = { ArrowRight: state.i + 1, ArrowLeft: state.i - 1, Home: 0, End: Infinity };
        if (e.key in keys) { e.preventDefault(); stop(); go(keys[e.key]); }
      });

      paint();
      live.set(card, { stop, ac });
    }

    function unmountCard(card) {
      const h = live.get(card);
      if (!h) return;
      h.stop();
      h.ac.abort();
      live.delete(card);
    }

    const cards = root => (root?.matches?.(`.sh-sim[data-sim-id="${config.id}"]`) ? [root] : [...(root?.querySelectorAll?.(`.sh-sim[data-sim-id="${config.id}"]`) || [])]);

    return window.registerSimulator(config.id, {
      title: config.title,
      blurb: config.blurb,
      slugs: config.slugs || [],
      presets,
      render: cardHtml,
      mount(root) { cards(root).forEach(mountCard); },
      unmount(root) { cards(root).forEach(unmountCard); },
      isMounted(root) { return cards(root).some(c => live.has(c)); }
    });
  }

  function getSimulatorForUnit(slug) {
    for (const sim of Object.values(window.SIMULATORS)) {
      if (sim.slugs.includes(slug)) return { html: sim.render(), sim };
    }
    return null;
  }

  return { esc, md, term, table, flow, tree, cells, stack, facts, row, createShellSim, getSimulatorForUnit, register: window.registerSimulator, init: window.initSimulator };
})();
