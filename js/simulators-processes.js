/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 4 visualizers (modules 10–12)
   PIDs, device numbers and inode-like values are illustrative; the
   "Try it" command prints the real values on the lab machine.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, table, flow, stack, facts, cells, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });
  const steps = (labels, on) => flow(labels.map((l, i) => ({ label: l, state: i === on ? 'on' : i < on ? 'done' : '' })));

  /* ── 1. Processes: parents, fork, exec, wait, zombies, orphans ── */
  const ps = (rows, hi = {}) => table(['PID', 'PPID', 'STAT', 'COMMAND'], rows, hi, 'ps -eo pid,ppid,stat,comm (illustrative values)');

  createShellSim({
    id: 'sim-process-tree',
    title: 'Parents, children and process states',
    blurb: 'Every process has a PID and a parent PID. Follow fork, exec and wait, then see how a zombie and an orphan show up in `ps`.',
    slugs: ['what-is-a-process', 'listing-processes-ps-top-proc', 'fork-exec-and-wait', 'zombies-and-orphans'],
    presets: [
      {
        label: 'Fork, exec and wait: a child sh',
        live: `echo "shell $$"; sh -c 'echo "child $$, parent $PPID"'; echo "shell waited, status $?"`,
        frames: [
          F(ps([['4120', '4101', 'S', 'bash']], { 0: 'on' }), 'Every process has a PID and a PPID, the PID of its parent. For example, the interactive shell here is PID 4120. It sleeps (state S) while it waits for your next line.'),
          F(ps([['4120', '4101', 'S', 'bash'], ['4188', '4120', 'R', 'bash']], { 1: 'on' }), 'Running a command starts with `fork()`. The kernel creates child PID 4188 with PPID 4120. The child is an exact copy of the shell, so its name is still `bash`.'),
          F(ps([['4120', '4101', 'S', 'bash'], ['4188', '4120', 'R', 'sh']], { 1: 'on' }), '`execve()` replaces the child’s program with the new one. The PID and PPID stay the same. The parent calls `wait()` and sleeps in state S until the child exits.'),
          F(ps([['4120', '4101', 'S', 'bash'], ['4188', '4120', 'Z', 'sh']], { 1: 'err' }), 'The child calls `exit(0)`. Its memory and open files are freed, but the kernel keeps the PID and exit status until the parent collects them. In `ps` that is state Z, a zombie.'),
          F(ps([['4120', '4101', 'S', 'bash']]), 'The parent’s `wait()` reads status 0 and frees PID 4188. That status becomes `$?`. Only now is the process fully gone.')
        ]
      },
      {
        label: 'Zombie: exited, not yet reaped',
        live: 'ps -eo pid,ppid,stat,comm | head -12',
        frames: [
          F(ps([['4120', '4101', 'S', 'monitor'], ['4301', '4120', 'R', 'worker']], { 1: 'on' }), 'A program called `monitor` forks `worker`. Monitor never calls `wait()` for it. That is a bug in the parent, not in the child.'),
          F(ps([['4120', '4101', 'S', 'monitor'], ['4301', '4120', 'Z', 'worker']], { 1: 'err' }), '`worker` calls `exit(3)`. Its memory and files are released, but PID 4301 and status 3 remain in the process table for the parent to read. State Z.'),
          F(ps([['4120', '4101', 'S', 'monitor'], ['4301', '4120', 'Z', 'worker']], { 1: 'err' }) + facts([['cost', 'no CPU, no memory beyond the table entry'], ['risk', 'holds a PID, and many zombies can exhaust PIDs']]), 'Monitor keeps running and never reads 4301, so the zombie stays. It is harmless one at a time, but a leaking parent can accumulate thousands.'),
          F(flow([{ label: 'kill -9 4301', sub: 'no effect', state: 'err' }, { label: 'monitor calls wait()', sub: 'clears it', state: 'done' }, { label: 'or monitor exits', sub: 'init reaps it' }]), 'A zombie is already dead, so SIGKILL does nothing to it. Only the parent can remove it, by calling `wait()`, or by exiting so that init adopts and reaps it.')
        ]
      },
      {
        label: 'Orphan: the parent exits first',
        live: `(sleep 3 &); ps -o pid,ppid,stat,comm -C sleep`,
        frames: [
          F(ps([['4120', '4101', 'S', 'bash'], ['4410', '4120', 'S', 'bash'], ['4411', '4410', 'S', 'sleep']], { 2: 'on' }), 'The subshell in `( sleep 3 & )` starts `sleep 3` in the background and then exits at once. Right now `sleep` still has the subshell (PID 4410) as its parent.'),
          F(ps([['1', '0', 'S', 'init'], ['4120', '4101', 'S', 'bash'], ['4411', '1', 'S', 'sleep']], { 2: 'on' }), 'The subshell has exited, and `sleep` has no parent left. The kernel reparents it to PID 1, so its PPID changes from 4410 to 1. An orphan like this is normal and harmless.'),
          F(ps([['1', '0', 'S', 'init'], ['4120', '4101', 'S', 'bash']]), 'When `sleep` finishes, init calls `wait()` for it, so no zombie is left. This is why `( cmd & )` is a common way to start a job that the shell will not wait for.')
        ]
      }
    ]
  });

  /* ── 2. Signals, job control and hangups ───────────────────── */
  createShellSim({
    id: 'sim-signals',
    title: 'Signals, job control and hangups',
    blurb: 'A signal is a small numbered message the kernel delivers to a process. Some signals can be caught and some cannot. Job control and SIGHUP decide which signals a job gets.',
    slugs: ['signals-and-kill', 'foreground-and-background-jobs', 'nohup-disown-and-sighup'],
    presets: [
      {
        label: 'Signals: TERM, KILL and wait status',
        live: `sleep 30 & p=$!; kill -TERM $p; wait $p; echo "status $?"`,
        frames: [
          F(table(['Signal', 'No.', 'Default action', 'Can a program catch it?'], [['SIGHUP', '1', 'terminate', 'yes'], ['SIGINT', '2', 'terminate', 'yes'], ['SIGKILL', '9', 'terminate', 'no'], ['SIGTERM', '15', 'terminate', 'yes'], ['SIGCONT', '18', 'continue', 'yes'], ['SIGSTOP', '19', 'stop', 'no'], ['SIGTSTP', '20', 'stop', 'yes']], { 2: 'warn', 5: 'warn' }, 'Linux signal numbers (the same on this aarch64 machine)'), 'The default action is what the kernel does when a program installs no handler. SIGKILL and SIGSTOP can never be caught or ignored.'),
          F(flow([{ label: 'kill -TERM 4188', sub: 'sends 15' }, { label: 'kernel', sub: 'marks it pending' }, { label: 'process 4188', sub: 'handler or default', state: 'on' }]), '`kill` asks the kernel to send a signal to a PID. The signal stays pending on the target until the target next returns to user mode, and then the handler or default action runs.'),
          F(stack('SIGTERM with a handler', [{ key: '1', label: 'trap "rm -f $tmp; exit" TERM (set at startup)' }, { key: '2', label: 'signal arrives: handler runs', state: 'on' }, { key: '3', label: 'temporary file removed, then exit', state: 'done' }]), 'A program can catch SIGTERM, delete its temporary files and exit cleanly. This is why SIGTERM is the polite first choice.'),
          F(flow([{ label: 'kill -KILL 4188', sub: 'sends 9' }, { label: 'kernel', sub: 'ends it now', state: 'err' }, { label: 'no handler runs', sub: 'nothing is cleaned up', state: 'warn' }]), 'SIGKILL cannot be caught, so the program runs no code at all. Temporary files and lock files are left behind.'),
          F(facts([['after TERM', 'wait reports 143 = 128 + 15'], ['after KILL', 'wait reports 137 = 128 + 9']]), 'A process killed by signal n is reported as 128 + n. The same rule gives 130 after Ctrl+C, which is signal 2.')
        ]
      },
      {
        label: 'Job control: stop, list, resume, end',
        live: `sleep 30 & kill -STOP %1; jobs; kill -CONT %1; kill %1`,
        frames: [
          F(flow([{ label: 'running', sub: 'foreground, owns the terminal', state: 'on' }, { label: 'Ctrl+Z', sub: 'SIGTSTP (20)', state: 'warn' }, { label: 'stopped', sub: 'state T' }]), '`sleep 100` is the foreground job, so it owns the terminal. Ctrl+Z is not a shell command: the terminal sends SIGTSTP to the foreground process group.'),
          F(term(['$ sleep 100', '^Z', '[1]+  Stopped                 sleep 100', '$ ']), 'Bash has job control, so it sees the job stop, takes the terminal back and lists it as Stopped. `ps` shows the process in state T.'),
          F(table(['command', 'what it does'], [['jobs', 'list jobs with their %numbers'], ['bg %1', 'send SIGCONT, keep it running in the background'], ['fg %1', 'give it the terminal and send SIGCONT'], ['kill %1', 'send SIGTERM to job 1']], { 2: 'on' }), '`%1` names job 1 in the shell’s job table. `bg` and `fg` both send SIGCONT (18), which resumes a stopped process. `fg` also hands it the terminal.'),
          F(flow([{ label: 'background job', sub: 'reads the terminal', state: 'warn' }, { label: 'SIGTTIN', sub: 'job is stopped', state: 'err' }]), 'A background job that tries to read the terminal is stopped with SIGTTIN, so it cannot steal keystrokes from the foreground job.')
        ]
      },
      {
        label: 'Hangups: nohup and disown',
        live: `sh -c 'grep SigIgn /proc/$$/status'; nohup sh -c 'grep SigIgn /proc/$$/status' | cat`,
        frames: [
          F(steps(['terminal closes', 'kernel sends SIGHUP to shell', 'bash sends SIGHUP to jobs', 'job with default action'], 1), 'Closing the window hangs up the terminal. The kernel sends SIGHUP (1) to the shell, and bash passes it on to its jobs. A job that uses the default action dies with the window.'),
          F(table(['Step', 'Effect'], [['nohup cmd', 'SIGHUP is set to ignored before cmd runs'], ['stdout is a terminal', 'output is appended to nohup.out'], ['disown %1', 'removes job 1 from the job table'], ['after disown', 'bash no longer forwards SIGHUP to it']], { 0: 'on' }), '`nohup` ignores SIGHUP before it runs the command. Ignored signals survive `exec`, so the program needs no code for this. `disown` removes a job from the shell’s table, so bash stops forwarding SIGHUP.'),
          F(term(['$ nohup ./backup.sh &', 'nohup: ignoring input and appending output to ‘nohup.out’', '[1] 4520', '$ disown %1']), 'With the output on the terminal, nohup sends it to `nohup.out`. The nohup message goes to stderr. `disown` prints nothing.'),
          F(facts([['SIGHUP', 'ignored: bit 0 of the SigIgn mask'], ['survives exec', 'yes, so the program needs no code'], ['check', 'grep SigIgn /proc/$$/status']]), 'The `SigIgn` line in `/proc/PID/status` is a hex mask of ignored signals. Signal n is bit n minus 1, so SIGHUP is the lowest bit: an odd last digit means it is ignored.')
        ]
      }
    ]
  });

  /* ── 3. Cron: decode a schedule, and its pitfalls ──────────── */
  createShellSim({
    id: 'sim-cron-schedule',
    title: 'Decoding a crontab line',
    blurb: 'A crontab line is five time fields and then a command. Decode the fields, the day-of-month and day-of-week rule, and the two pitfalls: `%` and the short PATH.',
    slugs: ['scheduling-with-cron', 'crontab-syntax-and-pitfalls'],
    presets: [
      {
        label: 'Decode */15 9-17 * * 1-5',
        live: `for t in 09:00 09:15 17:45; do date -d "today $t" '+%a %F %H:%M'; done`,
        frames: [
          F(cells([{ v: '*/15', tag: 'minute' }, { v: '9-17', tag: 'hour' }, { v: '*', tag: 'day of month' }, { v: '*', tag: 'month' }, { v: '1-5', tag: 'day of week' }, { v: 'job', tag: 'command' }], 'crontab line'), 'A line has five time fields, then the command. Read them left to right: minute, hour, day of month, month, day of week.'),
          F(table(['field', 'allowed', 'in this line'], [['minute', '0–59', '*/15 means 0, 15, 30, 45'], ['hour', '0–23', '9-17 means 9 through 17'], ['day of month', '1–31', '* means every day'], ['month', '1–12', '* means every month'], ['day of week', '0–7', '1-5 means Monday to Friday']], {}, 'field ranges'), 'Each field is a list, a range like `9-17`, or a step like `*/15`. Day of week uses 0 or 7 for Sunday.'),
          F(term(['09:00', '09:15', '09:30', '09:45', '10:00', '…', '17:00', '17:15', '17:30', '17:45']), 'The minute field gives 0, 15, 30 and 45 in every hour from 9 through 17. The last run of the day is 17:45, because hour 18 is not in the list.'),
          F(facts([['runs per weekday', '36 (9 hours × 4)'], ['runs per week', '180 (5 days × 36)'], ['weekends', 'none']]), 'Multiply the fields to count runs. This line starts 36 jobs on each weekday.'),
          F(term(['$ date -d "today 09:15" "+%a %F %H:%M"', 'Sat 2026-12-05 09:15']), 'The lab has no cron daemon, so nothing fires here. `date -d` does the same calendar arithmetic cron uses to find each run time.')
        ]
      },
      {
        label: 'Day of month OR day of week: 0 0 13 * 5',
        live: `for d in 04 11 13 18 25; do date -d "2026-12-$d" '+%a %d'; done`,
        frames: [
          F(cells([{ v: '0', tag: 'minute' }, { v: '0', tag: 'hour' }, { v: '13', tag: 'day of month', state: 'on' }, { v: '*', tag: 'month' }, { v: '5', tag: 'day of week', state: 'on' }, { v: 'job', tag: 'command' }], 'crontab line'), 'Both day fields are restricted here. It is easy to expect AND, but cron does not work that way.'),
          F(flow([{ label: 'day of month is 13', state: 'on' }, { label: 'OR', sub: 'either matches' }, { label: 'day of week is Friday', state: 'on' }]), 'When both day fields are restricted, a day runs if either one matches. This is the rule in Vixie cron, the common implementation. A `*` in either field removes the OR, so `0 0 13 * *` runs only on the 13th.'),
          F(term(['$ for d in 04 11 13 18 25; do date -d "2026-12-$d" \'+%a %d\'; done', 'Fri 04', 'Fri 11', 'Sun 13', 'Fri 18', 'Fri 25']), 'In December 2026 the 13th is a Sunday, and it still runs. The Fridays run as well.'),
          F(facts([['matching days', '4, 11, 13, 18, 25'], ['runs in December 2026', '5']]), 'Count the matches by hand before you trust a schedule. This line fires five times that month.')
        ]
      },
      {
        label: 'Pitfalls: % and the short PATH',
        live: `echo "shell PATH: $PATH"; echo 'date +%F' | tr '%' '\\n'`,
        frames: [
          F(cells([{ v: 'date +', tag: 'command' }, { v: '%', tag: 'newline', state: 'err' }, { v: 'F >> /tmp/log', tag: 'stdin' }], 'after cron processes the line'), 'In a crontab an unescaped `%` becomes a newline. Everything after the first `%` is sent to the command as standard input.'),
          F(term(['$ echo "date +%F" | tr "%" "\\n"', 'date +', 'F']), 'Written as `\\%`, the percent sign is literal. The `tr` command here does the same split that cron does.'),
          F(table(['where', 'PATH'], [['your shell', 'long, may include /usr/local/bin'], ['a cron job', 'short default, often /usr/bin:/bin']], { 1: 'warn' }, 'PATH'), 'Cron runs jobs with a minimal PATH, so a command that works in your shell can be missing. Use full paths such as `/usr/bin/curl`, or set `PATH=` at the top of the crontab.')
        ]
      }
    ]
  });

  /* ── 4. Dynamic linker: from execve to main ───────────────── */
  const LOAD = ['execve(curl)', 'kernel reads ELF header', 'PT_INTERP names ld-musl', 'ld-musl maps DT_NEEDED', 'relocations', 'entry point, then main'];

  createShellSim({
    id: 'sim-dynamic-linker',
    title: 'From execve to main: the dynamic linker',
    blurb: 'A dynamically linked program does not start in its own code. The kernel starts a small dynamic linker first, which maps the libraries and fixes addresses before `main` runs.',
    slugs: ['shared-libraries-and-ldd', 'case-how-the-dynamic-linker-loads'],
    presets: [
      {
        label: 'What the loader does for curl',
        live: `ldd $(command -v curl)`,
        frames: [
          F(steps(LOAD, 0), '`execve()` starts the process as before. The kernel reads the ELF headers of `curl` and maps its code and data. The kernel does not load the libraries itself.'),
          F(facts([['ELF field', 'PT_INTERP'], ['value', '/lib/ld-musl-aarch64.so.1'], ['kernel does', 'maps this interpreter and starts it first']]), 'The program header names an interpreter. The kernel maps the dynamic linker and runs it instead of `curl`’s own code.'),
          F(stack('Loaded by ld-musl (DT_NEEDED, for example)', [{ key: '1', label: 'libcurl.so.4', state: 'on' }, { key: '2', label: 'libz.so.1 (needed by libcurl)' }, { key: '3', label: 'more libraries, each with its own list' }]), 'The linker reads the `DT_NEEDED` list in `curl`’s header, opens each library and maps it. Then it reads each library’s own list, until nothing new is needed.'),
          F(stack('Relocations', [{ key: 'GOT', label: 'table slots for imported functions start out unset' }, { key: 'fix', label: 'each slot gets the address of its symbol', state: 'on' }, { key: 'why', label: 'library addresses vary, so the fixes happen at load time' }]), 'Code calls imported functions through table slots. The linker writes the real addresses into those slots, because it only knows them once the libraries are placed in memory.'),
          F(stack('Initialise and jump', [{ key: '1', label: 'run library initialisers' }, { key: '2', label: 'jump to curl’s entry point', state: 'on' }, { key: '3', label: 'entry code calls main(argc, argv, envp)' }]), 'Only after this does the program’s own code run. `main` receives the same argument words that `execve()` was given.'),
          F(term(['$ ldd $(command -v curl)', 'libcurl.so.4 => /usr/lib/libcurl.so.4 (0x…)', '…', '/lib/ld-musl-aarch64.so.1 (0x…)']), '`ldd` runs the loader in list mode and prints each library with its address. Only run `ldd` on programs you trust, because some systems execute the program to get the list.')
        ]
      },
      {
        label: 'Where the loader looks, and a missing library',
        live: `echo "LD_LIBRARY_PATH=\${LD_LIBRARY_PATH:-unset}"; ldd $(command -v curl) | head -3`,
        frames: [
          F(stack('Search order for a library name', [{ key: '1', label: 'LD_LIBRARY_PATH, if it is set', state: 'on' }, { key: '2', label: 'default paths from /etc/ld-musl-aarch64.path' }]), 'The musl loader checks `LD_LIBRARY_PATH` first, then the default directories. The first file with the right name wins.'),
          F(term(['$ LD_LIBRARY_PATH=/workspace/lib ./tool', 'uses the copy in /workspace/lib']), 'Setting `LD_LIBRARY_PATH` changes which copy of a library is found. It is useful for testing a local build, and a common reason a program works in one shell and fails in another.'),
          F(term(['$ ./tool', { t: 'Error loading shared library libfoo.so.2: No such file or directory (needed by ./tool)', state: 'err' }]), 'When no search location has the file, the loader stops the program before `main` runs. The message names the missing library and the program that needed it.'),
          F(facts([['check', '`ldd ./tool` lists what it could not place'], ['fix', 'install the package that provides the library']]), 'Fix the search path or install the library. Editing the program does not help, because the loader only finds what is on disk.')
        ]
      }
    ]
  });

  /* ── 5. Overlay root: layers, copy-up, whiteouts ──────────── */
  createShellSim({
    id: 'sim-overlay-root',
    title: 'The overlay root: layers, copy-up and whiteouts',
    blurb: 'The root filesystem here is two layers merged into one view. Reads fall through to the read-only layer, writes go to a RAM layer, and deletes leave a marker.',
    slugs: ['filesystems-and-mount', 'tmpfs-and-overlayfs', 'case-the-overlay-root-of-this-machine'],
    presets: [
      {
        label: 'Reads, then a write: copy-up',
        live: `findmnt /`,
        frames: [
          F(stack('Root filesystem /', [{ key: 'upper', label: 'tmpfs: read-write, in RAM' }, { key: 'lower', label: 'erofs on /dev/wda: read-only' }]), 'The root `/` is an overlay of two layers. The upper layer is a tmpfs in RAM and takes all writes. The lower layer is a read-only image. You see the merged result.'),
          F(stack('Lookup /etc/os-release', [{ key: 'upper', label: 'no entry: keep looking' }, { key: 'lower', label: 'found: read it from here', state: 'on' }]), 'A read checks the upper layer first. The name is missing there, so overlayfs reads the lower file. No copy is made.'),
          F(stack('Write to a file that exists only in lower', [{ key: '1', label: 'copy-up: whole file copied from lower to upper', state: 'on' }, { key: '2', label: 'the write lands in the upper copy' }]), 'The first write triggers copy-up. The whole file is copied into the upper layer and the write goes there. Later writes go straight to the upper copy.'),
          F(facts([['lower', 'unchanged, still read-only'], ['upper', 'holds the new copy and later writes'], ['after reboot', 'gone: upper is RAM']]), 'The lower image is never modified. Because the upper layer is tmpfs, a reboot discards every change made on top of the image.')
        ]
      },
      {
        label: 'Delete leaves a whiteout',
        live: `cat /proc/mounts | head -5`,
        frames: [
          F(stack('Before rm old.log', [{ key: 'upper', label: 'empty' }, { key: 'lower', label: 'old.log (regular file)', state: 'on' }]), '`old.log` exists only in the lower image. `rm` cannot erase it there, because that layer is read-only.'),
          F(stack('After rm old.log', [{ key: 'upper', label: 'old.log: character device 0/0 (whiteout)', state: 'err' }, { key: 'lower', label: 'old.log: still there, untouched', state: 'dim' }]), 'Overlayfs records the delete as a whiteout: a character device numbered 0/0 in the upper layer. Lookup finds the whiteout and reports the name as missing.'),
          F(term(['$ ls -l old.log', { t: "ls: cannot access 'old.log': No such file or directory", state: 'err' }]), 'The merged view hides the lower file, so `ls` reports the name as gone.'),
          F(facts([['upper', 'whiteout: char device 0/0'], ['lower', 'unchanged'], ['create old.log again', 'a new regular file in upper']]), 'Creating the name again puts a new file in the upper layer, which covers the whiteout. The lower image still holds the original bytes.')
        ]
      }
    ]
  });

  /* ── 6. Inside a tar archive, and what gzip wraps ─────────── */
  createShellSim({
    id: 'sim-tar-layout',
    title: 'Inside a tar archive, and what gzip wraps',
    blurb: 'A tar file is a run of 512-byte blocks: a header, then the data padded to 512 bytes, and two zero blocks at the end. Compression wraps the whole stream, not each file.',
    slugs: ['archiving-with-tar', 'compression-gzip-and-xz'],
    presets: [
      {
        label: 'One file: h.txt containing hi',
        live: `printf 'hi\\n' > /tmp/h.txt && tar -cf /tmp/h.tar -C /tmp h.txt && wc -c < /tmp/h.tar && od -A d -c -j 512 -N 3 /tmp/h.tar`,
        frames: [
          F(stack('The archive, in 512-byte blocks', [{ key: '0', label: 'header block: name, mode, size, mtime, checksum', state: 'on' }, { key: '1', label: 'data block: hi and newline, padded with zeros to 512', state: 'done' }, { key: '2', label: 'zero block' }, { key: '3', label: 'zero block: end of archive' }]), 'A member is a 512-byte header followed by its data. The data is padded with zero bytes to a multiple of 512, so the 3-byte file still occupies one whole block.'),
          F(table(['field', 'offset', 'bytes', 'example value'], [['name', '0', '100', 'h.txt'], ['mode', '100', '8', '0000644 (octal text)'], ['size', '124', '12', '3 (octal text)'], ['mtime', '136', '12', 'seconds (octal text)'], ['checksum', '148', '8', 'sum of header bytes'], ['typeflag', '156', '1', '0 = regular file'], ['magic', '257', '6', 'ustar']], { 0: 'on' }, 'ustar header fields'), 'Header fields are stored as ASCII text. Size and times are octal numbers written as text, not binary. The values here are examples.'),
          F(facts([['checksum covers', 'the header block only'], ['catches', 'a damaged header'], ['does not catch', 'damaged data bytes']]), 'The checksum is a sum over the header bytes. It protects the names and sizes, but not the file contents. Checksums of the data need a separate tool.'),
          F(term(['$ od -A d -c -j 512 -N 3 /tmp/h.tar', '0000512   h   i  \\n', '0000515']), 'Data begins at byte 512, right after the header block. `-j 512` skips that first block, so `od` shows the file contents.'),
          F(term(['$ wc -c < /tmp/h.tar', '10240 (for example)']), 'Two zero blocks end the archive. GNU tar then pads the total to a 10 KiB record by default, so small archives are often 10240 bytes.')
        ]
      },
      {
        label: 'gzip wraps the whole tar stream',
        live: `tar -czf /tmp/h.tgz -C /tmp h.txt && od -A n -tx1 -N 2 /tmp/h.tgz && gzip -dc /tmp/h.tgz | head -c 5; echo`,
        frames: [
          F(flow([{ label: 'files' }, { label: 'tar', sub: '512-byte blocks' }, { label: 'gzip', sub: 'whole stream', state: 'on' }, { label: 'h.tgz' }]), '`tar -czf` runs two steps in one command. Tar writes the archive stream, then gzip compresses that entire byte stream, so repeats can be found across files.'),
          F(cells([{ v: '1f', tag: 'magic', state: 'done' }, { v: '8b', tag: 'magic', state: 'done' }, { v: '08', tag: 'deflate', state: 'on' }], 'first bytes of h.tgz'), 'A gzip file starts with the magic bytes `1f 8b`, then `08` for the deflate method. These bytes come before any tar data.'),
          F(term(['$ gzip -dc /tmp/h.tgz | head -c 5', 'h.txt']), 'Decompressing gives back the tar stream. Its first bytes are the name in the first header block.'),
          F(table(['tool', 'suffixes', 'compression', 'notes'], [['gzip', '.gz, .tgz', 'deflate, fast', 'default level 6'], ['xz', '.xz, .txz', 'LZMA2, slower', 'usually smaller output']], { 0: 'on' }, 'common pairs'), 'Both tools compress the whole stream. A `.tar.gz` cannot be read at a single file’s offset, so extracting one file means reading from the start.')
        ]
      }
    ]
  });
})();
