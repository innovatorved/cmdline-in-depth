/* ═══════════════════════════════════════════════════════════════
   /sandbox/: a free Linux terminal on the lab image, no guided steps.
   Same mount/unmount contract the router uses for every hub view.
   ═══════════════════════════════════════════════════════════════ */

window.SandboxController = (() => {
  let instance = null;

  const WELCOME = `# Linux sandbox

This is a real Linux kernel running in your browser tab, with the same
machine every lesson uses: bash, coreutils, grep, sed, awk, find, vim,
nano, tmux, git, jq and strace.

Nothing here leaves your browser, and the machine resets when you
reload the page. Things to try:

  uname -a
  cat /etc/os-release
  ps -ef
  strace -c ls /
`;

  const SHARE_KEY = 's';
  const MAX_FILES = 8;
  const MAX_BYTES = 20000;
  const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

  function toBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(str) {
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function pipeThrough(bytes, stream) {
    const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await res.arrayBuffer());
  }

  // Shared files come from a URL anyone can craft: accept only plain
  // name -> text pairs within the limits; they open in the editor and never run on their own.
  function sanitizeShared(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    const out = {};
    let total = 0;
    for (const [name, text] of Object.entries(obj).slice(0, MAX_FILES)) {
      if (!SAFE_NAME.test(name) || typeof text !== 'string') continue;
      total += text.length;
      if (total > MAX_BYTES) return null;
      out[name] = text;
    }
    return Object.keys(out).length ? out : null;
  }

  async function encodeFiles(files) {
    const json = new TextEncoder().encode(JSON.stringify(files));
    return toBase64Url(await pipeThrough(json, new CompressionStream('deflate-raw')));
  }

  async function decodeHash() {
    const m = window.location.hash.match(new RegExp('[#&]' + SHARE_KEY + '=([A-Za-z0-9_-]{1,40000})'));
    if (!m || typeof DecompressionStream === 'undefined') return null;
    try {
      const raw = await pipeThrough(fromBase64Url(m[1]), new DecompressionStream('deflate-raw'));
      if (raw.length > MAX_BYTES * 2) return null;
      return sanitizeShared(JSON.parse(new TextDecoder().decode(raw)));
    } catch (_) {
      return null;
    }
  }

  async function shareFiles(note) {
    const all = instance && typeof instance.getFiles === 'function' ? instance.getFiles() : {};
    const files = {};
    for (const [name, text] of Object.entries(all)) {
      if (name !== 'README.txt' && typeof text === 'string' && text.trim()) files[name] = text;
    }
    note.hidden = false;
    const safe = sanitizeShared(files);
    if (!safe) {
      note.textContent = Object.keys(files).length
        ? 'Those files are too large to fit in a link (20 KB limit).'
        : 'Create or edit a file first (for example script.sh), then share it.';
      return;
    }
    const url = `${window.location.origin}/sandbox/#${SHARE_KEY}=${await encodeFiles(safe)}`;
    history.replaceState(null, '', url);
    try {
      await navigator.clipboard.writeText(url);
      note.textContent = `Link copied. It contains ${Object.keys(safe).join(', ')}, stored in the URL itself, so nothing is uploaded.`;
    } catch (_) {
      note.textContent = 'Copy this link from the address bar; the files are stored in the URL itself.';
    }
  }

  function render() {
    return `
      <div class="view-canvas sandbox-view">
        <div class="view-header">
          <h1 class="view-title">Linux Terminal Sandbox</h1>
          <p class="view-subtitle">A full Linux machine running in your browser tab. No install, no account, no server. It resets when you reload.</p>
          <button type="button" class="ds-share-btn" data-role="share-files" title="Copy a link that opens these files in a fresh sandbox">
            <span class="ds-share-btn__label">Share files as a link</span>
          </button>
        </div>
        <div class="sandbox-terminal" id="sandbox-terminal" data-linux-status="idle">
          <p class="sandbox-terminal__loading">Starting the Linux machine…</p>
        </div>
        <p class="sandbox-note" id="sandbox-note" hidden></p>
      </div>`;
  }

  async function mount(root) {
    root.innerHTML = render();
    const el = root.querySelector('#sandbox-terminal');
    const note = root.querySelector('#sandbox-note');
    root.querySelector('[data-role="share-files"]').addEventListener('click', () => shareFiles(note));
    if (!window.LinuxLab) return;
    const shared = await decodeHash();
    if (shared) {
      note.hidden = false;
      note.textContent = `Opened shared files: ${Object.keys(shared).join(', ')}. Read them before you run them.`;
    }
    window.LinuxLab.mount(el, {
      labId: 'sandbox',
      title: 'Linux Sandbox',
      files: shared ? { ...shared, 'README.txt': WELCOME } : { 'README.txt': WELCOME, 'script.sh': '#!/bin/bash\n# Write a script here, then run: bash script.sh\n' },
      onStatus: (ev) => {
        if (ev.status === 'unsupported') {
          note.hidden = false;
          note.textContent = 'Your browser does not support WebAssembly JSPI yet, so this is a simulated shell. Chrome and Edge 137+ run the real kernel.';
        } else if (ev.status === 'error') {
          note.hidden = false;
          note.textContent = 'The Linux machine failed to boot' + (ev.error ? ': ' + ev.error : '') + '. Reload to try again.';
        }
      }
    }).then((wb) => {
      instance = wb;
    }).catch((err) => {
      el.textContent = 'The terminal could not load: ' + (err && err.message ? err.message : String(err));
    });
  }

  function unmount() {
    if (instance) {
      try { instance.destroy(); } catch (_) {}
      instance = null;
    }
  }

  return { mount, unmount };
})();
