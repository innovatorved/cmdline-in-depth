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

  function render() {
    return `
      <div class="view-canvas sandbox-view">
        <div class="view-header">
          <h1 class="view-title">Linux Terminal Sandbox</h1>
          <p class="view-subtitle">A full Linux machine running in your browser tab. No install, no account, no server. It resets when you reload.</p>
        </div>
        <div class="sandbox-terminal" id="sandbox-terminal" data-linux-status="idle">
          <p class="sandbox-terminal__loading">Starting the Linux machine…</p>
        </div>
        <p class="sandbox-note" id="sandbox-note" hidden></p>
      </div>`;
  }

  function mount(root) {
    root.innerHTML = render();
    const el = root.querySelector('#sandbox-terminal');
    const note = root.querySelector('#sandbox-note');
    if (!window.LinuxLab) return;
    window.LinuxLab.mount(el, {
      labId: 'sandbox',
      title: 'Linux Sandbox',
      files: { 'README.txt': WELCOME },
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
