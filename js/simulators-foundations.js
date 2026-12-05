/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 1 visualizers (modules 1–3)
   PIDs, inode numbers and PATH entries are illustrative; the "Try it"
   command prints the real values on the lab machine.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, table, flow, tree, cells, stack, facts, row, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });

  /* ── 1. What happens when you press Enter ─────────────────── */
  const LOOP = ['read', 'tokenize', 'expand', 'look up', 'run', 'wait', '$?'];
  const loop = (on, done = [], err = []) => flow(LOOP.map((l, i) => ({ label: l, state: err.includes(i) ? 'err' : i === on ? 'on' : (done.includes(i) || i < on) ? 'done' : '' })));

  createShellSim({
    id: 'sim-command-lifecycle',
    title: 'From keystrokes to a running program',
    blurb: 'Follow one line through the shell: read it, split it into words, expand them, find the command, run it, and collect its exit status.',
    slugs: ['what-happens-when-you-type-a-command', 'shell-read-parse-execute-loop', 'builtins-programs-aliases-functions', 'build-command-explainer'],
    presets: [
      {
        label: 'An external program: ls -l /tmp',
        live: 'type -a ls; ls -l /tmp; echo "exit status: $?"',
        frames: [
          F(loop(0) + term(['$ ls -l /tmp']), 'Bash (through readline) reads one line from the terminal. Nothing has run yet: it is just the text `ls -l /tmp`.'),
          F(loop(1) + cells([{ v: 'ls', tag: 'word 0' }, { v: '-l', tag: 'word 1' }, { v: '/tmp', tag: 'word 2' }]), 'The parser splits the line on unquoted blanks into three words. There are no operators like `|`, `;` or `>` in this line.'),
          F(loop(2) + cells([{ v: 'ls', state: 'done' }, { v: '-l', state: 'done' }, { v: '/tmp', state: 'done' }]), 'Expansions run next: `~`, `$var`, `$(...)`, arithmetic, word splitting, globs. None of them apply here, so the words pass through unchanged.'),
          F(loop(3) + table(['Check', 'Result for "ls"'], [['alias?', 'no'], ['function?', 'no'], ['builtin?', 'no'], ['hash table?', 'not yet'], ['$PATH search', 'first executable named ls wins']], { 4: 'on' }), 'Bash looks the first word up in a fixed order: alias, function, builtin, then its hash table, then each directory in `$PATH` from left to right.'),
          F(loop(4) + stack('Processes', [{ key: 'bash', label: 'parent: calls fork()' }, { key: 'bash', label: 'child: an exact copy', state: 'on' }]), 'It is an external program, so bash calls `fork()`. The child is a copy of the shell, with the same open files and current directory.'),
          F(loop(4) + stack('Processes', [{ key: 'bash', label: 'parent: waiting' }, { key: 'ls', label: 'child after execve("…/ls", ["ls","-l","/tmp"], env)', state: 'on' }]), 'The child calls `execve()`. The kernel throws away the shell code in that process and loads `ls` in its place, with the words as `argv` and the environment as `envp`.'),
          F(loop(5) + term(['$ ls -l /tmp', 'total 0']), 'The parent shell sleeps in `wait()` while `ls` writes its listing to the same terminal, then calls `exit(0)`.'),
          F(loop(6, [0, 1, 2, 3, 4, 5]) + facts([['$?', '0'], ['meaning', 'success']]), 'The kernel hands the exit status to the waiting shell, which stores it in `$?` and prints the next prompt.')
        ]
      },
      {
        label: 'A builtin: cd /tmp',
        live: 'type cd; cd /tmp; pwd; echo "exit status: $?"',
        frames: [
          F(loop(0) + term(['$ cd /tmp']), 'Same start: bash reads the line `cd /tmp`.'),
          F(loop(1) + cells([{ v: 'cd', tag: 'word 0' }, { v: '/tmp', tag: 'word 1' }]), 'Two words, no operators.'),
          F(loop(3) + table(['Check', 'Result for "cd"'], [['alias?', 'no'], ['function?', 'no'], ['builtin?', 'yes, stop here']], { 2: 'done' }), '`cd` is a builtin, so lookup stops before `$PATH` is ever searched.'),
          F(loop(4) + stack('Processes', [{ key: 'bash', label: 'runs cd itself: chdir("/tmp")', state: 'on' }]), 'No `fork()` happens. Bash itself calls `chdir("/tmp")`. If a child process did this, only the child would move and the shell would stay where it was.'),
          F(loop(6, [0, 1, 2, 3, 4, 5]) + facts([['$?', '0'], ['PWD', '/tmp'], ['OLDPWD', '/workspace']]), 'The builtin returns 0. Bash also updates `PWD` and `OLDPWD`, which is what `cd -` uses.')
        ]
      },
      {
        label: 'A builtin with redirection: echo hi > out.txt',
        live: 'echo hi > out.txt; cat out.txt; ls -l out.txt',
        frames: [
          F(loop(1) + cells([{ v: 'echo', tag: 'word' }, { v: 'hi', tag: 'word' }, { v: '>', tag: 'redirect', state: 'warn' }, { v: 'out.txt', tag: 'target' }]), 'The parser sees a redirection operator. `> out.txt` is not passed to `echo`: it is an instruction for the shell.'),
          F(loop(4) + stack('bash file descriptors', [{ key: '0', label: '/dev/pts/0' }, { key: '1', label: '/dev/pts/0  (saved to fd 10)', state: 'warn' }, { key: '2', label: '/dev/pts/0' }]), '`echo` is a builtin, so there is no child to redirect. Bash first saves its own stdout by duplicating fd 1 to a spare descriptor.'),
          F(loop(4) + stack('bash file descriptors', [{ key: '0', label: '/dev/pts/0' }, { key: '1', label: 'out.txt (O_WRONLY|O_CREAT|O_TRUNC)', state: 'on' }, { key: '2', label: '/dev/pts/0' }, { key: '10', label: '/dev/pts/0 (saved)' }]), 'It opens `out.txt` (creating or truncating it) and `dup2()`s it onto fd 1. Then `echo` writes `hi\\n` to fd 1.'),
          F(loop(6, [0, 1, 2, 3, 4, 5]) + stack('bash file descriptors', [{ key: '0', label: '/dev/pts/0' }, { key: '1', label: '/dev/pts/0 (restored)', state: 'done' }, { key: '2', label: '/dev/pts/0' }]), 'Bash restores fd 1 from the saved copy, so the next command writes to the terminal again. `out.txt` holds 3 bytes.')
        ]
      }
    ]
  });

  /* ── 2. Terminal, line discipline and the shell ───────────── */
  const TTY = ['keyboard', 'terminal emulator', 'pty master', 'line discipline', 'pty slave', 'process'];
  const tty = (on, label = {}) => flow(TTY.map((l, i) => ({ label: l, sub: label[i], state: i === on ? 'on' : i < on ? 'done' : '' })));

  createShellSim({
    id: 'sim-tty-path',
    title: 'A keystroke’s path through the terminal',
    blurb: 'A terminal is a pair of kernel devices with a line discipline between them. Watch what happens to bytes you type, in raw mode and in cooked mode.',
    slugs: ['terminals-ttys-and-ptys', 'case-linux-kernel-in-the-browser'],
    presets: [
      {
        label: 'Cooked mode: typing into cat',
        live: 'tty; stty -a | head -4',
        frames: [
          F(tty(0, { 0: '"h"' }), 'You press `h`. The terminal emulator (here a browser terminal) turns the key into the byte `0x68`.'),
          F(tty(2, { 2: 'write 0x68' }), 'The emulator writes that byte to the **pty master**, the end of the pseudo-terminal it owns.'),
          F(tty(3, { 3: 'ICANON + ECHO' }) + cells([{ v: 'h', state: 'on' }], 'line buffer'), '`cat` is running, so the line discipline is in canonical (cooked) mode. It keeps `h` in a line buffer and, because ECHO is on, sends a copy back so `h` appears on screen.'),
          F(tty(3, { 3: 'erase' }) + cells(['h', 'i', { v: 'x', state: 'err', tag: 'erased' }], 'line buffer'), 'You type `i`, `x`, then Backspace. The line discipline itself removes `x`. `cat` never sees the mistake.'),
          F(tty(5, { 4: '"hi\\n"', 5: 'read() returns 3' }) + cells(['h', 'i', '\\n'], 'delivered'), 'Only on Enter does the whole line `hi\\n` become readable on the **pty slave**, and `cat`’s `read(0, …)` returns 3 bytes.'),
          F(tty(1, { 1: 'draws "hi"' }) + term(['hi', 'hi']), '`cat` writes `hi\\n` to fd 1, which is the same pty slave. The bytes go back through the master to the emulator, which draws them. That is why you see the line twice.')
        ]
      },
      {
        label: 'Ctrl+C while sleep runs',
        live: 'sleep 2; echo "status: $?"',
        frames: [
          F(tty(5, { 5: 'sleep 100' }) + term(['$ sleep 100']), '`sleep 100` is the foreground process group of this terminal.'),
          F(tty(2, { 0: 'Ctrl+C', 2: 'write 0x03' }), 'Ctrl+C is not a signal yet. The emulator just writes the byte `0x03` to the pty master.'),
          F(tty(3, { 3: 'ISIG: 0x03 = INTR' }), 'With ISIG on, the line discipline recognises `0x03` as the INTR character. It does not pass the byte to anyone.'),
          F(tty(5, { 5: 'SIGINT' }) + stack('Foreground process group', [{ key: 'sleep', label: 'receives SIGINT and dies', state: 'err' }]), 'Instead the kernel sends **SIGINT** to every process in the foreground process group. `sleep` has no handler, so it dies.'),
          F(term(['$ sleep 100', '^C', '$ echo $?', '130']) + facts([['$?', '130'], ['why', '128 + 2 (SIGINT)']]), 'Bash sees its child was killed by signal 2 and reports status 128 + 2 = 130. Bash never received the signal: with job control on, it put `sleep` in its own process group and made that group the terminal’s foreground.')
        ]
      },
      {
        label: 'Raw mode: bash and readline',
        live: 'stty -a | grep -o -- "-\\?icanon\\|-\\?echo "',
        frames: [
          F(tty(3, { 3: 'readline: -ICANON -ECHO' }), 'At the prompt, readline switches the terminal out of canonical mode and turns off ECHO. Each byte is delivered to bash immediately.'),
          F(tty(5, { 5: 'bash gets "l"' }) + cells([{ v: 'l', state: 'on' }], 'readline buffer'), 'You type `l`. The line discipline passes it straight through. Readline stores it and echoes it itself.'),
          F(tty(5, { 5: 'bash gets ESC [ D' }) + cells([{ v: 'l' }, { v: 's' }, { v: '←', tag: 'cursor', state: 'warn' }], 'readline buffer'), 'Arrow keys arrive as escape sequences such as `ESC [ D`. Line editing, history and Tab completion all happen inside readline, not in the kernel.'),
          F(tty(3, { 3: 'restored: ICANON ECHO' }) + term(['$ ls', 'out.txt']), 'When you press Enter, readline restores the saved terminal settings before bash runs `ls`, so programs start in normal cooked mode.')
        ]
      }
    ]
  });

  /* ── 3. Exit status ────────────────────────────────────────── */
  createShellSim({
    id: 'sim-exit-status',
    title: 'Exit status, && and ||',
    blurb: 'Every command ends with a number from 0 to 255. Zero means success; everything else is a kind of failure, and `&&`, `||` and `if` branch on it.',
    slugs: ['exit-status-basics', 'arguments-options-and-conventions', 'reading-man-pages-and-help'],
    presets: [
      {
        label: 'What the numbers mean',
        live: 'true; echo $?; false; echo $?; ls /nope; echo $?; nosuchcmd; echo $?',
        frames: [
          F(term(['$ true; echo $?', '0']) + facts([['status', '0'], ['meaning', 'success']]), '`true` does nothing and exits 0. Zero is the only success value.'),
          F(term(['$ false; echo $?', '1']) + facts([['status', '1'], ['meaning', 'general failure']]), '`false` exits 1. Most tools use 1 for an ordinary "no" or failure.'),
          F(term(['$ ls /nope; echo $?', { t: 'ls: cannot access \'/nope\': No such file or directory', state: 'err' }, '2']), 'GNU `ls` uses 2 for serious trouble such as a missing argument. Each program documents its own codes in its man page or `--help`.'),
          F(term(['$ nosuchcmd; echo $?', { t: 'bash: nosuchcmd: command not found', state: 'err' }, '127']), '127 comes from the shell, not the program: lookup failed, so nothing ran.'),
          F(term(['$ ./notes.txt; echo $?', { t: 'bash: ./notes.txt: Permission denied', state: 'err' }, '126']), '126 means the file was found but could not be executed, for example because it has no execute bit.'),
          F(table(['Status', 'Set by', 'Meaning'], [['0', 'program', 'success'], ['1–125', 'program', 'program-specific failure'], ['126', 'shell', 'found, not executable'], ['127', 'shell', 'command not found'], ['128+n', 'shell', 'killed by signal n (130 = SIGINT)']]), 'The full map. Values above 255 wrap around, so `exit 256` is reported as 0.')
        ]
      },
      {
        label: 'Short-circuit with && and ||',
        live: 'false && echo A || echo B; true && false || echo C',
        frames: [
          F(flow([{ label: 'mkdir demo', sub: 'status 0', state: 'done' }, { label: '&&', sub: 'run next on 0' }, { label: 'cd demo', sub: 'runs', state: 'on' }]), '`a && b` runs `b` only if `a` succeeded.'),
          F(flow([{ label: 'grep -q x f', sub: 'status 1', state: 'err' }, { label: '||', sub: 'run next on non-zero' }, { label: 'echo missing', sub: 'runs', state: 'on' }]), '`a || b` runs `b` only if `a` failed.'),
          F(flow([{ label: 'false', sub: '1', state: 'err' }, { label: '&&' }, { label: 'echo A', sub: 'skipped', state: 'dim' }, { label: '||' }, { label: 'echo B', sub: 'runs', state: 'on' }]), '`&&` and `||` have equal precedence and group left to right. `false && echo A` fails as a whole, so `|| echo B` runs.'),
          F(flow([{ label: 'true', sub: '0', state: 'done' }, { label: '&&' }, { label: 'false', sub: '1', state: 'err' }, { label: '||' }, { label: 'echo C', sub: 'runs', state: 'warn' }]), 'The trap: `a && b || c` is not if/else. Here `a` succeeded but `b` failed, so `c` still runs. Use `if a; then b; else c; fi` when that matters.')
        ]
      },
      {
        label: 'Pipelines report the last command',
        live: 'false | true; echo "$? ${PIPESTATUS[*]}"; set -o pipefail; false | true; echo $?',
        frames: [
          F(flow([{ label: 'false', sub: '1', state: 'err' }, { label: 'true', sub: '0', state: 'done', arrow: '|' }]) + facts([['$?', '0']]), 'A pipeline’s status is the status of its **last** command, so the failure of `false` is invisible in `$?`.'),
          F(term(['$ false | true; echo "${PIPESTATUS[@]}"', '1 0']), 'Bash keeps every member’s status in the `PIPESTATUS` array, but you must read it immediately: the next command overwrites it.'),
          F(term(['$ set -o pipefail', '$ false | true; echo $?', '1']), 'With `pipefail`, the pipeline returns the last non-zero status. Scripts that must notice failures inside pipelines turn this on.')
        ]
      }
    ]
  });

  /* ── 4. Path resolution ────────────────────────────────────── */
  const walk = (steps, i) => stack('Resolution', steps.map((s, k) => ({ key: s[0], label: s[1], state: k === i ? 'on' : k < i ? 'done' : 'dim' })));

  createShellSim({
    id: 'sim-path-resolution',
    title: 'Resolving a path one component at a time',
    blurb: 'The kernel resolves a path left to right, one name at a time, starting at `/` for absolute paths or at the current directory for relative ones.',
    slugs: ['filesystem-hierarchy', 'absolute-relative-and-dot-paths', 'cd-pwd-and-the-working-directory'],
    presets: (() => {
      const rel = [['start', 'cwd = /workspace'], ['..', 'parent → /'], ['etc', 'look up "etc" in / → /etc'], ['.', 'same directory → /etc'], ['passwd', 'look up "passwd" in /etc → /etc/passwd']];
      const abs = [['start', 'leading / → root'], ['usr', '/usr'], ['', 'empty component (//) is ignored'], ['bin', '/usr/bin'], ['..', 'parent of /usr/bin → /usr'], ['lib', '/usr/lib']];
      return [
        {
          label: 'Relative: ../etc/./passwd from /workspace',
          live: 'cd /workspace; realpath ../etc/./passwd; ls -l ../etc/./passwd',
          frames: rel.map((s, i) => F(cells(['..', '/', 'etc', '/', '.', '/', 'passwd'].map((c, k) => ({ v: c, state: [[], [0], [2], [4], [6]][i].includes(k) ? 'on' : '' }))) + walk(rel, i),
            ['A relative path does not start with `/`, so resolution starts in the current working directory, `/workspace`.', '`..` is a real directory entry that points to the parent. The parent of `/workspace` is `/`.', 'Each normal name is looked up in the directory reached so far. The process needs search (x) permission on every directory it passes through.', '`.` points to the directory itself, so it changes nothing.', 'The last component names the target: `/etc/passwd`. `realpath` prints that canonical form.'][i]))
        },
        {
          label: 'Absolute: /usr//bin/../lib',
          live: 'realpath /usr//bin/../lib',
          frames: abs.map((s, i) => F(walk(abs, i), ['An absolute path starts at the root directory, no matter where you are.', 'Look up `usr` in `/`.', 'Repeated slashes are legal and mean the same as one slash.', 'Look up `bin` in `/usr`.', '`..` goes back up to `/usr`. If `bin` were a symlink, the kernel would follow it first and `..` would go to the parent of its target.', 'The result is `/usr/lib`.'][i]))
        },
        {
          label: 'cd, cd - and cd with no argument',
          live: 'cd /tmp; pwd; cd -; cd; pwd; echo "HOME=$HOME"',
          frames: [
            F(term(['$ pwd', '/workspace']) + facts([['PWD', '/workspace'], ['OLDPWD', '(unset)']]), 'Every process has a current working directory, kept by the kernel. Bash mirrors it in `PWD`.'),
            F(term(['$ cd /tmp', '$ pwd', '/tmp']) + facts([['PWD', '/tmp'], ['OLDPWD', '/workspace']]), '`cd` changes the shell’s own directory and remembers where it was in `OLDPWD`.'),
            F(term(['$ cd -', '/workspace']) + facts([['PWD', '/workspace'], ['OLDPWD', '/tmp']]), '`cd -` swaps to `OLDPWD` and prints the new directory.'),
            F(term(['$ cd', '$ pwd', '/workspace']) + facts([['PWD', '$HOME'], ['HOME', '/workspace']]), '`cd` with no argument goes to `$HOME`. On this lab machine `HOME` is `/workspace`.')
          ]
        }
      ];
    })()
  });

  /* ── 5. Inodes, hard links and symlinks ───────────────────── */
  const dir = (rows, hi) => table(['name', 'inode'], rows, hi, 'directory /workspace');
  const inodes = (rows, hi) => table(['inode', 'type', 'links', 'data'], rows, hi, 'inode table');

  createShellSim({
    id: 'sim-inode-links',
    title: 'Names, inodes and links',
    blurb: 'A directory is a list of (name, inode number) pairs. The inode holds the file itself. Hard links add names; symlinks store a path.',
    slugs: ['inodes-and-directory-entries', 'hard-links-and-symlinks', 'stat-timestamps-and-metadata', 'listing-files-with-ls', 'file-types-devices-fifos-sockets', 'case-how-ls-reads-a-directory', 'build-tree-clone'],
    presets: [
      {
        label: 'Hard links: ln a b, then rm',
        live: 'cd /workspace; echo hi > a; ln a b; ls -li a b; rm a; cat b; stat -c "%h links" b',
        frames: [
          F(row(dir([['a', '1201']], { 0: 'on' }), inodes([['1201', 'regular', '1', '"hi\\n"']], { 0: 'on' })), '`echo hi > a` allocates inode 1201 and adds the entry `a → 1201` to the directory. The link count is 1.'),
          F(row(dir([['a', '1201'], ['b', '1201']], { 1: 'on' }), inodes([['1201', 'regular', '2', '"hi\\n"']], { 0: 'on' })), '`ln a b` adds a second entry pointing to the **same** inode. No data is copied. The link count becomes 2, and `ls -li` shows 1201 for both.'),
          F(row(dir([['a', '1201'], ['b', '1201']]), inodes([['1201', 'regular', '2', '"hi\\nmore\\n"']], { 0: 'on' })), 'Writing through either name changes the one inode, so both names see `more`. Neither name is the "original".'),
          F(row(dir([['b', '1201']]), inodes([['1201', 'regular', '1', '"hi\\nmore\\n"']], { 0: 'warn' })), '`rm a` is really `unlink()`: it removes one directory entry and decrements the link count. The data stays because `b` still points to it.'),
          F(row(dir([]), inodes([['1201', 'free', '0', '—']], { 0: 'err' })), '`rm b` drops the count to 0. Once no process has the file open, the kernel frees the inode and its blocks.')
        ]
      },
      {
        label: 'Symlinks: ln -s a s, then move a',
        live: 'cd /workspace; echo hi > a; ln -s a s; ls -li a s; mv a a2; cat s; ls -l s',
        frames: [
          F(row(dir([['a', '1201']]), inodes([['1201', 'regular', '1', '"hi\\n"']])), 'Start with one regular file `a`.'),
          F(row(dir([['a', '1201'], ['s', '1305']], { 1: 'on' }), inodes([['1201', 'regular', '1', '"hi\\n"'], ['1305', 'symlink', '1', 'path "a"']], { 1: 'on' })), '`ln -s a s` creates a **new** inode of type symlink whose content is just the text `a`. The target’s link count does not change.'),
          F(row(dir([['a', '1201'], ['s', '1305']], { 0: 'done' }), inodes([['1201', 'regular', '1', '"hi\\n"'], ['1305', 'symlink', '1', 'path "a"']], { 0: 'done' })), '`cat s` opens `s`. The kernel reads the stored path `a` and resolves it again, landing on inode 1201.'),
          F(row(dir([['a2', '1201'], ['s', '1305']], { 1: 'err' }), inodes([['1201', 'regular', '1', '"hi\\n"'], ['1305', 'symlink', '1', 'path "a"']], { 1: 'err' })), 'After `mv a a2`, the stored path `a` no longer resolves. `cat s` fails with "No such file or directory", but `ls -l s` still shows `s -> a`: a dangling symlink.')
        ]
      },
      {
        label: 'How ls -l reads a directory',
        live: 'cd /workspace; strace -e trace=openat,getdents64,statx,newfstatat,lstat ls -l 2>&1 >/dev/null | tail -8',
        frames: [
          F(flow([{ label: 'openat(".", O_DIRECTORY)', state: 'on' }, 'getdents64', 'stat each name', 'print']), '`ls` opens the directory like a file, asking for a directory descriptor.'),
          F(flow([{ label: 'openat', state: 'done' }, { label: 'getdents64', state: 'on' }, 'stat each name', 'print']) + table(['d_ino', 'd_type', 'd_name'], [['1201', 'DT_REG', 'a'], ['1305', 'DT_LNK', 's'], ['1188', 'DT_DIR', '.'], ['1', 'DT_DIR', '..']]), '`getdents64()` returns raw entries: inode number, a type hint and the name. Plain `ls` can stop here; that is why it is fast on huge directories.'),
          F(flow([{ label: 'openat', state: 'done' }, { label: 'getdents64', state: 'done' }, { label: 'stat each name', state: 'on' }, 'print']) + table(['name', 'mode', 'links', 'size', 'mtime'], [['a', '-rw-r--r--', '1', '3', '10:02'], ['s', 'lrwxrwxrwx', '1', '1', '10:02']]), '`-l` needs the inode fields (mode, owner, size, times), so `ls` makes one `stat`-family call per name, and `readlink` for symlinks.'),
          F(flow([{ label: 'openat', state: 'done' }, { label: 'getdents64', state: 'done' }, { label: 'stat each name', state: 'done' }, { label: 'print', state: 'on' }]) + term(['$ ls -l', 'total 4', '-rw-r--r-- 1 user user 3 Dec  5 10:02 a', 'lrwxrwxrwx 1 user user 1 Dec  5 10:02 s -> a']), 'Finally it sorts by name and formats the columns. Names live only in directories; everything else came from inodes.')
        ]
      }
    ]
  });

  /* ── 6. How wc counts ──────────────────────────────────────── */
  const chars = (str, hiFrom, hiTo, tagFn) => cells([...str].map((c, i) => ({ v: c === '\n' ? '\\n' : c, state: i >= hiFrom && i < hiTo ? 'on' : i < hiFrom ? 'done' : '', tag: tagFn ? tagFn(c, i) : '' })));

  createShellSim({
    id: 'sim-wc-counter',
    title: 'How wc counts lines, words and bytes',
    blurb: '`wc` makes one pass over the bytes. A line is a newline character, a word is a run of non-blank characters, and bytes are not characters.',
    slugs: ['counting-with-wc', 'build-wc-clone', 'cat-tac-and-concatenation', 'head-tail-and-follow'],
    presets: [
      {
        label: '"hi there\\nok\\n"',
        live: 'printf "hi there\\nok\\n" | wc',
        frames: [
          F(chars('hi there\nok\n', 0, 0) + facts([['lines', '0'], ['words', '0'], ['bytes', '0']]), 'Twelve bytes in total. `wc` starts with three counters at zero and an "inside a word" flag set to false.'),
          F(chars('hi there\nok\n', 0, 2) + facts([['lines', '0'], ['words', '1'], ['bytes', '2']]), '`h` is non-blank and we were outside a word, so a word starts: words = 1.'),
          F(chars('hi there\nok\n', 2, 3, (c, i) => i === 2 ? 'blank' : '') + facts([['lines', '0'], ['words', '1'], ['bytes', '3']]), 'A space ends the word. Only the transition from blank to non-blank counts, so runs of spaces never add words.'),
          F(chars('hi there\nok\n', 3, 9, (c, i) => i === 8 ? 'line' : '') + facts([['lines', '1'], ['words', '2'], ['bytes', '9']]), '`there` is word 2. The `\\n` byte adds 1 to lines and also counts as a blank.'),
          F(chars('hi there\nok\n', 9, 12, (c, i) => i === 11 ? 'line' : '') + facts([['lines', '2'], ['words', '3'], ['bytes', '12']]), '`ok\\n` gives word 3 and line 2. Output: `2 3 12`.')
        ]
      },
      {
        label: 'No trailing newline: "a b"',
        live: 'printf "a b" | wc -l; printf "a b" | wc -w',
        frames: [
          F(chars('a b', 0, 3) + facts([['lines', '0'], ['words', '2'], ['bytes', '3']]), '`wc -l` counts newline characters, not "lines of text". A file without a final newline reports one line fewer than you might expect, here 0.'),
          F(term(['$ printf "a b" | wc -l', '0', '$ printf "a b\\n" | wc -l', '1']), 'This is why POSIX defines a text file as ending in a newline, and why editors add one.')
        ]
      },
      {
        label: 'Bytes vs characters: "héllo\\n"',
        live: 'printf "h\\xc3\\xa9llo\\n" | wc -c; printf "h\\xc3\\xa9llo\\n" | wc -m; printf "h\\xc3\\xa9llo\\n" | LC_ALL=C wc -m',
        frames: [
          F(cells([{ v: 'h', tag: '68' }, { v: 'é', tag: 'c3 a9', state: 'warn' }, { v: 'l', tag: '6c' }, { v: 'l', tag: '6c' }, { v: 'o', tag: '6f' }, { v: '\\n', tag: '0a' }]) + facts([['-c bytes', '7'], ['-m chars', '6']]), 'In UTF-8, `é` takes two bytes. `wc -c` counts 7 bytes; `wc -m` decodes characters and counts 6.'),
          F(facts([['locale', 'C'], ['-m chars', '7']]) + term(['$ printf "h\\xc3\\xa9llo\\n" | LC_ALL=C wc -m', '7']), 'Character counting depends on the locale. Under `LC_ALL=C` every byte is a character, so `-m` reports 7 as well.')
        ]
      }
    ]
  });

  /* ── 7. Bytes on disk: UTF-8 and line endings ─────────────── */
  const bits = (groups) => cells(groups.map(g => (typeof g === 'string' ? { v: g } : g)));

  createShellSim({
    id: 'sim-utf8-bytes',
    title: 'Characters to bytes: UTF-8 and line endings',
    blurb: 'Files hold bytes. See how a code point becomes UTF-8 bytes, and why a Windows line ending breaks shell scripts.',
    slugs: ['encodings-utf8-and-line-endings', 'inspecting-files-file-od-hexdump', 'comparing-files-diff-cmp-comm'],
    presets: [
      {
        label: 'Encode é (U+00E9)',
        live: 'printf "\\xc3\\xa9\\n" | od -An -tx1 -c',
        frames: [
          F(facts([['character', 'é'], ['code point', 'U+00E9'], ['decimal', '233']]), 'Unicode gives `é` the number 0xE9. It is above 0x7F, so it cannot be a single ASCII byte.'),
          F(bits(['0', '0', '0', { v: '1', state: 'on' }, { v: '1', state: 'on' }, { v: '1', state: 'on' }, { v: '0', state: 'on' }, { v: '1', state: 'on' }, { v: '0', state: 'on' }, { v: '0', state: 'on' }, { v: '1', state: 'on' }]), 'Values up to 0x7FF fit in 11 bits: `000 1110 1001`.'),
          F(bits([{ v: '110', tag: 'lead' }, { v: '00011', state: 'on' }, { v: '10', tag: 'cont' }, { v: '101001', state: 'on' }]), 'A two-byte sequence is `110xxxxx 10xxxxxx`. The first 5 bits go in the lead byte and the last 6 in the continuation byte.'),
          F(cells([{ v: 'c3', tag: '11000011', state: 'done' }, { v: 'a9', tag: '10101001', state: 'done' }]), 'Result: bytes `c3 a9`. `od -tx1` and `hexdump -C` show exactly these.')
        ]
      },
      {
        label: 'Encode € (U+20AC)',
        live: 'printf "\\xe2\\x82\\xac\\n" | od -An -tx1',
        frames: [
          F(facts([['character', '€'], ['code point', 'U+20AC'], ['bits', '0010 0000 1010 1100']]), '0x20AC needs 16 bits, so UTF-8 uses three bytes.'),
          F(bits([{ v: '1110', tag: 'lead' }, { v: '0010', state: 'on' }, { v: '10', tag: 'cont' }, { v: '000010', state: 'on' }, { v: '10', tag: 'cont' }, { v: '101100', state: 'on' }]), 'The pattern is `1110xxxx 10xxxxxx 10xxxxxx`: 4 + 6 + 6 = 16 bits.'),
          F(cells([{ v: 'e2', state: 'done' }, { v: '82', state: 'done' }, { v: 'ac', state: 'done' }]), 'Result: `e2 82 ac`. One character, three bytes, which is why `wc -c` and `wc -m` disagree.')
        ]
      },
      {
        label: 'CRLF: why a script fails with $\'\\r\'',
        live: 'printf "ls\\r\\n" > crlf.sh; od -c crlf.sh; bash crlf.sh; tr -d "\\r" < crlf.sh > lf.sh; bash lf.sh',
        frames: [
          F(cells(['l', 's', { v: '\\r', tag: '0d', state: 'err' }, { v: '\\n', tag: '0a' }]), 'A file saved on Windows ends each line with two bytes: carriage return `0d` and line feed `0a`. Unix tools only treat `0a` as the end of a line.'),
          F(cells([{ v: 'ls\\r', tag: 'word 0', state: 'err' }]), 'Bash ends the line at `\\n`, so the `\\r` stays glued to the last word. The command name is now `ls\\r`, three bytes, and no program has that name.'),
          F(term(['$ bash crlf.sh', { t: "crlf.sh: line 1: $'ls\\r': command not found", state: 'err' }]), 'The classic symptom. Bash shows the hidden byte as `$\'\\r\'` in the error.'),
          F(term(['$ tr -d "\\r" < crlf.sh > lf.sh', '$ od -c lf.sh', '0000000   l   s  \\n', { t: '$ bash lf.sh', state: 'done' }, 'a  crlf.sh  lf.sh']), 'Deleting the `\\r` bytes fixes it. `file` reports "with CRLF line terminators" before the fix, and `cmp` shows the first differing byte.')
        ]
      }
    ]
  });
})();
