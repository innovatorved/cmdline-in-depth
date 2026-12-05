/* ═══════════════════════════════════════════════════════════════
   Linux lab adapter: mounts @innovatorved/code-lab with the Linux
   extension so a real kernel (unkernel) boots /linux/cmdline.erofs.
   Guided steps carry `setup` / `check` shell scripts run as root in
   the guest; exit status 0 on `check` passes the step.

   The image is served by /sw.js, which turns Range requests into 206
   slices (Cloudflare Pages ignores Range). The kernel must not start
   until that worker controls the page.
   ═══════════════════════════════════════════════════════════════ */

window.LinuxLab = (() => {
  const CDN = 'https://cdn.jsdelivr.net/npm/@innovatorved/code-lab@0.8.0/dist/';
  const image = () => window.LINUX_IMAGE || { path: '/linux/cmdline.erofs', version: 'dev' };

  let workerPromise = null;
  let loadPromise = null;
  let overlayInstance = null;

  function asset(p) {
    const hash = window.LAZY_MANIFEST?.[p] || window.ASSET_VERSION || '';
    return '/' + p + (hash ? '?v=' + hash : '');
  }

  function rangeWorkerReady() {
    if (workerPromise) return workerPromise;
    workerPromise = (async () => {
      if (!('serviceWorker' in navigator)) return false;
      await navigator.serviceWorker.register('/sw.js?v=' + encodeURIComponent(image().version), { scope: '/' });
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
      }
      return true;
    })().catch((err) => {
      console.warn('[linux-lab] image worker unavailable:', err);
      return false;
    });
    return workerPromise;
  }

  function loadCodeLab() {
    if (loadPromise) return loadPromise;
    if (!document.querySelector('link[data-codelab-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.dataset.codelabCss = '';
      link.href = asset('css/vendor/code-lab.css');
      link.onerror = function () {
        this.onerror = null;
        this.crossOrigin = 'anonymous';
        this.href = CDN + 'code-lab.css';
      };
      document.head.appendChild(link);
    }
    const load = window.loadScript || ((src) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    }));
    loadPromise = Promise.resolve()
      .then(() => (window.CodeLab ? null : load('js/vendor/code-lab.js', CDN + 'code-lab.js')))
      .then(() => (window.CodeLabLinux ? null : load('js/vendor/code-lab-linux.js', CDN + 'extensions/linux.js')))
      .then(() => {
        if (!window.CodeLab || !window.CodeLabLinux) throw new Error('code-lab failed to load');
        return window.CodeLab;
      })
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
    return loadPromise;
  }

  // code-lab runs `setup` as root, which would leave root-owned files the learner
  // cannot edit or chmod. Run it as `user` instead; fall back to root + chown.
  function setupAsUser(script) {
    const b64 = btoa(unescape(encodeURIComponent(script)));
    return [
      'f=/tmp/.lab-setup.sh',
      `echo ${b64} | base64 -d > "$f"; chmod 755 "$f"`,
      'if su user -s /bin/sh -c true 2>/dev/null; then su user -s /bin/bash -c "cd /workspace && bash $f"',
      'else (cd /workspace && bash "$f"); rc=$?; chown -R user:user /workspace; exit $rc; fi'
    ].join('\n');
  }

  /**
   * Mount a terminal lab into `el`.
   * opts: { labId, title, summary, steps, files, stepIndex, mounts, onLabComplete, onClose }
   */
  async function mount(el, opts = {}) {
    const [CodeLab] = await Promise.all([loadCodeLab(), rangeWorkerReady()]);
    const steps = (Array.isArray(opts.steps) ? opts.steps : []).map(s => (s.setup ? { ...s, setup: setupAsUser(s.setup) } : s));
    const files = opts.files && Object.keys(opts.files).length ? opts.files : { 'notes.txt': '' };
    let wb = null;
    const showTerminal = () => {
      if (wb && typeof wb.switchDrawerTab === 'function') wb.switchDrawerTab('terminal', { ensureVisible: true, focus: true });
    };
    const linux = window.CodeLabLinux.linuxExtension({
      distroUrl: image().path,
      distroName: 'Command Line In Depth',
      lessonMounts: opts.mounts,
      onStatus: (ev) => {
        el.dataset.linuxStatus = ev.status;
        if (ev.status === 'ready') showTerminal();
        if (typeof opts.onStatus === 'function') opts.onStatus(ev);
      }
    });
    el.innerHTML = '';
    wb = CodeLab.mount(el, {
      labId: opts.labId || 'cmdline-sandbox',
      title: opts.title || 'Linux Terminal',
      persistState: false,
      previewSw: false,
      lang: 'sh',
      mode: steps.length ? 'guided' : 'sandbox',
      shStarterFiles: files,
      shFiles: files,
      steps,
      stepIndex: Number.isInteger(opts.stepIndex) ? opts.stepIndex : 0,
      backLabel: opts.onClose ? 'Close terminal' : undefined,
      onClose: opts.onClose,
      onLabComplete: opts.onLabComplete,
      extensions: [linux]
    });
    showTerminal();
    return wb;
  }

  let pushedHistory = false;

  function closeOverlay(opts = {}) {
    const overlay = document.getElementById('linux-lab-overlay');
    const wasOpen = Boolean(overlay && overlay.classList.contains('is-open'));
    if (overlay) {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('codelab-fullscreen-lock');
    if (overlayInstance) {
      try { overlayInstance.destroy(); } catch (_) {}
      overlayInstance = null;
    }
    if (wasOpen && pushedHistory && !opts.fromPopstate) {
      pushedHistory = false;
      if (history.state && history.state.linuxLab) {
        try { history.back(); } catch (_) {}
      }
    } else if (opts.fromPopstate) {
      pushedHistory = false;
    }
  }

  window.addEventListener('popstate', () => {
    const overlay = document.getElementById('linux-lab-overlay');
    if (overlay && overlay.classList.contains('is-open')) {
      closeOverlay({ fromPopstate: true });
    }
  });

  async function open(opts = {}) {
    let overlay = document.getElementById('linux-lab-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'linux-lab-overlay';
      overlay.className = 'build-lab-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Linux terminal lab');
      overlay.innerHTML = '<div id="linux-lab-mount" class="build-lab-mount"></div>';
      document.body.appendChild(overlay);
    }
    if (overlayInstance) closeOverlay({ fromPopstate: true });
    const mountEl = document.getElementById('linux-lab-mount');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('codelab-fullscreen-lock');
    if (!pushedHistory) {
      try {
        history.pushState({ ...(history.state || {}), linuxLab: true }, '');
        pushedHistory = true;
      } catch (_) {}
    }
    mountEl.textContent = 'Starting the Linux machine…';
    mountEl.className = 'build-lab-mount linux-lab-loading';
    try {
      overlayInstance = await mount(mountEl, { ...opts, onClose: closeOverlay });
      mountEl.className = 'build-lab-mount';
    } catch (err) {
      mountEl.textContent = 'The terminal could not load: ' + (err && err.message ? err.message : String(err));
    }
    return overlayInstance;
  }

  function topicLab(slug) {
    const labs = window.GUIDED_LABS || {};
    return Object.prototype.hasOwnProperty.call(labs, slug) ? labs[slug] : null;
  }

  async function openTopic(slug, stepIndex) {
    if (!window.GUIDED_LABS && window.loadScript) {
      await window.loadScript('data/guided_labs.js').catch(() => {});
    }
    const lab = topicLab(slug);
    const title = lab?.title || document.querySelector('.lesson-header__title, h1')?.textContent?.trim() || 'Linux Terminal';
    window.Analytics?.trackCodeLabOpen?.('topic-' + slug, lab ? 'guided' : 'sandbox', 'sh');
    return open({
      labId: 'topic-' + slug,
      title,
      summary: lab?.summary,
      steps: lab?.steps || [],
      files: lab?.files,
      mounts: lab?.mounts,
      stepIndex,
      onLabComplete: () => window.Progress?.markComplete?.(slug)
    });
  }

  function runSnippet(code, title) {
    const script = String(code || '').replace(/^\$ /gm, '').trim() + '\n';
    return open({
      labId: 'snippet',
      title: title || 'Run in Terminal',
      files: { 'snippet.sh': script }
    });
  }

  return { mount, open, close: closeOverlay, openTopic, runSnippet, hasLab: (slug) => Boolean(topicLab(slug)), ready: rangeWorkerReady };
})();
