/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 3 visualizers (modules 7–9)
   Streams and redirection, expansion and quoting, environment and
   startup files. PIDs, fd numbers and dates are illustrative; the
   "Try it" command prints the real values on the lab machine.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, flow, cells, stack, facts, row, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });

  /* ── 1. File descriptors and redirections ─────────────────── */
  const TERM = '/dev/pts/0';
  const fdTable = (title, rows) => stack(title, rows.map(([key, label, state]) => ({ key, label, state })));
  const W = (v, tag, state) => ({ v, tag, state });

  createShellSim({
    id: 'sim-fd-redirections',
    title: 'Redirections change the file descriptor table',
    blurb: 'Redirections are applied left to right, before the command runs. `>file 2>&1` and `2>&1 >file` look alike, but they send stderr to different places.',
    slugs: ['stdin-stdout-stderr', 'output-redirection', 'redirecting-stderr', 'case-file-descriptors-and-dup2', 'input-redirection-and-here-docs'],
    presets: [
      {
        label: 'Stdout first: ls /nope >out.txt 2>&1',
        live: 'ls /nope >out.txt 2>&1; echo "status $?"; cat out.txt',
        frames: [
          F(row(fdTable('Before the command', [['0', TERM], ['1', TERM], ['2', TERM]]), term(['$ ls /nope >out.txt 2>&1'])), 'Bash starts with fds 0, 1 and 2 all pointing at the terminal. Redirections change this table before `ls` runs, and `ls` inherits whatever the table says.'),
          F(fdTable('After >out.txt', [['0', TERM], ['1', 'out.txt (opened as fd 3, then dup2 onto fd 1; fd 3 is closed)', 'on'], ['2', TERM]]), 'Bash calls `open()` on `out.txt` with `O_WRONLY|O_CREAT|O_TRUNC`, then `dup2()` makes fd 1 point at that file. The spare descriptor (fd 3 for example) is closed afterwards.'),
          F(fdTable('After 2>&1', [['0', TERM], ['1', 'out.txt', 'on'], ['2', 'out.txt (copy of fd 1)', 'on']]), '`2>&1` means “make fd 2 a copy of whatever fd 1 is now”. Fd 1 already points at the file, so both descriptors share one open file.'),
          F(row(fdTable('ls runs with that table', [['0', TERM], ['1', 'out.txt', 'done'], ['2', 'out.txt', 'done']]), term(['$ cat out.txt', { t: "ls: cannot access '/nope': No such file or directory", state: 'err' }])), 'The error is written to fd 2, which is the file, so nothing appears on the terminal while `ls` runs. Reading the file shows the message.')
        ]
      },
      {
        label: 'Stderr first: ls /nope 2>&1 >out.txt',
        live: 'ls /nope 2>&1 >out.txt; echo "status $?"; wc -c out.txt',
        frames: [
          F(row(fdTable('Before the command', [['0', TERM], ['1', TERM], ['2', TERM]]), term(['$ ls /nope 2>&1 >out.txt'])), 'Same starting table, but the operators are in the opposite order. Order is the whole difference.'),
          F(fdTable('After 2>&1', [['0', TERM], ['1', TERM], ['2', 'terminal (copy of fd 1, which is still the terminal)', 'warn']]), '`2>&1` runs first, while fd 1 still points at the terminal. So fd 2 becomes a copy of the terminal, not of the file.'),
          F(fdTable('After >out.txt', [['0', TERM], ['1', 'out.txt', 'on'], ['2', TERM, 'warn']]), 'Now fd 1 is moved to the file, but fd 2 keeps its old target. Nothing re-points it.'),
          F(term(['$ ls /nope 2>&1 >out.txt', { t: "ls: cannot access '/nope': No such file or directory", state: 'err' }, '$ wc -c out.txt', '0 out.txt']), '`ls` writes its error to fd 2, which is still the terminal. The message is printed, and `out.txt` stays empty.')
        ]
      },
      {
        label: 'Input: wc -l < names.txt',
        live: 'printf "a\\nb\\n" > names.txt; wc -l < names.txt; wc -l names.txt',
        frames: [
          F(row(fdTable('Before the command', [['0', TERM], ['1', TERM], ['2', TERM]]), term(['$ wc -l < names.txt'])), '`<` opens a file for reading and makes it fd 0. Like `>`, it is set up before `wc` starts.'),
          F(fdTable('After < names.txt', [['0', 'names.txt (read only, O_RDONLY)', 'on'], ['1', TERM], ['2', TERM]]), '`wc` never sees the name `names.txt`. It only reads whatever is on fd 0.'),
          F(term(['$ wc -l < names.txt', '2']) + facts([['arguments to wc', 'none'], ['output', 'just the count']]), 'With no filename argument, `wc` prints only the number. `wc -l names.txt` prints the name as well, which is why the two forms look different.')
        ]
      }
    ]
  });

  /* ── 2. Pipes ─────────────────────────────────────────────── */
  createShellSim({
    id: 'sim-pipeline-wiring',
    title: 'How a pipeline is wired',
    blurb: 'A pipe is a kernel buffer with a write end and a read end. The shell creates it, forks one child per command, and wires each child to its end before `exec`.',
    slugs: ['pipes-and-pipelines', 'tee-and-splitting-output'],
    presets: [
      {
        label: 'yes | head -1',
        live: 'yes | head -1; echo "${PIPESTATUS[*]}"',
        frames: [
          F(flow([{ label: 'yes', sub: 'writes "y" forever' }, { label: 'head -1', sub: 'reads one line, exits', arrow: '|' }]), 'Two commands joined by `|`. Both are started, and the pipe connects their standard streams. Nothing runs one after the other.'),
          F(stack('Bash, after pipe(fds)', [{ key: '3', label: 'read end of the pipe', state: 'on' }, { key: '4', label: 'write end of the pipe', state: 'on' }, { key: '0 to 2', label: 'terminal (unchanged)' }]), '`pipe()` creates a kernel buffer and returns two descriptors, one to read and one to write. Bash holds both for now (fds 3 and 4, for example).'),
          F(stack('Child for yes, after fork()', [{ key: '1', label: 'pipe write end (dup2(4, 1)), then close 3 and 4', state: 'on' }, { key: '0', label: 'terminal' }, { key: '2', label: 'terminal' }]), 'The child calls `dup2()` so fd 1 is the pipe, closes the spare copies, then `execve()`s `yes`. `yes` just writes to stdout and never learns it is a pipe.'),
          F(stack('Child for head -1, after fork()', [{ key: '0', label: 'pipe read end (dup2(3, 0)), then close 3 and 4', state: 'on' }, { key: '1', label: 'terminal' }, { key: '2', label: 'terminal' }]), 'The second child does the same with fd 0. Each child changes only its own table, so the shell’s table is untouched.'),
          F(stack('Bash, parent', [{ key: '0', label: 'terminal' }, { key: '1', label: 'terminal' }, { key: '2', label: 'terminal' }]), 'The parent closes fds 3 and 4 and waits. This matters: a reader gets end-of-file only when every copy of the write end is closed. If the shell kept fd 4 open, a reader such as `cat` would wait forever.'),
          F(term(['$ yes | head -1', 'y']) + facts([['head -1', 'exit 0'], ['yes', 'killed by SIGPIPE (signal 13)'], ['PIPESTATUS', '141 0']]), '`head` exits after one line and closes the read end. The next write by `yes` fails, so the kernel sends SIGPIPE. With no handler `yes` dies, and its status is 128 + 13 = 141 (usually).')
        ]
      },
      {
        label: "tee: copy a stream to a file",
        live: "printf 'hi\\n' | tee tee-demo.txt | wc -c; cat tee-demo.txt",
        frames: [
          F(flow([{ label: "printf 'hi\\n'", sub: 'writes 3 bytes' }, { label: 'tee tee-demo.txt', sub: 'copies to two places', arrow: '|' }, { label: 'wc -c', sub: 'prints 3', arrow: '|' }]), 'A pipeline can have a fork in it. `tee` reads its input once and sends each chunk to two destinations.'),
          F(stack('Inside tee', [{ key: '0', label: 'pipe from printf (read end)' }, { key: '1', label: 'pipe to wc -c (write end)', state: 'on' }, { key: '3', label: 'tee-demo.txt (opened by tee itself)', state: 'on' }]), '`tee` opens the named file itself. The shell only wired up the pipe. The file is an extra output that `tee` manages.'),
          F(term(["$ printf 'hi\\n' | tee tee-demo.txt | wc -c", '3']), '`wc -c` receives the same `hi` and newline and prints 3. The terminal shows only that count, because the file copy never reaches stdout. Use `tee -a` to append instead of overwriting.'),
          F(term(['$ cat tee-demo.txt', 'hi']) + facts([['bytes in file', '3 (h, i, newline)']]), 'The file holds the second copy of the stream. Nothing was buffered for later: each chunk went to both outputs as it arrived.')
        ]
      }
    ]
  });

  /* ── 3. Expansion order ───────────────────────────────────── */
  createShellSim({
    id: 'sim-expansion-order',
    title: 'The order of shell expansions',
    blurb: 'Bash rewrites each word in a fixed sequence: braces, tilde, parameters and substitutions, word splitting, pathnames, then quote removal.',
    slugs: ['order-of-shell-expansions', 'variable-and-parameter-expansion', 'command-substitution', 'arithmetic-expansion', 'case-how-bash-parses-a-line'],
    presets: [
      {
        label: 'echo ~/"$name" $(date +%Y) *.txt',
        live: 'name="my docs"; printf "[%s]\\n" ~/"$name" $(date +%Y) *.txt',
        frames: [
          F(cells([W('echo', 'word 0'), W('~/"$name"', 'word 1'), W('$(date +%Y)', 'word 2'), W('*.txt', 'word 3')], 'the line as typed'), 'Bash parses the line into four words. Nothing is expanded yet, so each word is still its literal text.'),
          F(cells([W('echo', 'word 0'), W('/workspace/"$name"', 'word 1', 'on'), W('$(date +%Y)', 'word 2'), W('*.txt', 'word 3')], 'after tilde expansion'), 'Tilde expansion turns an unquoted `~` at the start of a word into `$HOME`, which is `/workspace` here. The quoted `"$name"` is not touched yet. There are no braces, so brace expansion changed nothing.'),
          F(cells([W('echo', 'word 0'), W('/workspace/"my docs"', 'word 1', 'on'), W('2026', 'word 2', 'on'), W('*.txt', 'word 3')], 'after parameter expansion and command substitution'), 'Parameter expansion and command substitution run in one left-to-right pass. `$name` becomes `my docs`, and `$(date +%Y)` runs `date` in a subshell and uses its output without the trailing newline. Arithmetic `$((...))` happens in this pass too.'),
          F(cells([W('echo', 'word 0'), W('/workspace/"my docs"', 'word 1'), W('2026', 'word 2'), W('*.txt', 'word 3')], 'after word splitting'), 'Word splitting only looks at unquoted results, and only at characters in `IFS`. The space in `my docs` came from a quoted expansion, and `2026` has no spaces, so nothing splits.'),
          F(cells([W('echo', 'word 0'), W('/workspace/"my docs"', 'word 1'), W('2026', 'word 2'), W('draft.txt', 'word 3', 'on'), W('todo.txt', 'word 4', 'on')], 'after pathname expansion'), '`*.txt` is matched against the current directory, and each match becomes its own word in sorted order. The file names here are examples. With no matches the pattern stays literal, unless `nullglob` is set.'),
          F(row(cells([W('echo', 'word 0'), W('/workspace/my docs', 'word 1'), W('2026', 'word 2'), W('draft.txt', 'word 3'), W('todo.txt', 'word 4')], 'after quote removal'), term(['$ echo ~/"$name" $(date +%Y) *.txt', '/workspace/my docs 2026 draft.txt todo.txt'])), 'Quote removal runs last. The quotes did their job of protecting the space, so they are dropped now. `echo` prints the words joined by single spaces, so it cannot show the boundaries. `printf "[%s]\\n"` with brackets does.')
        ]
      },
      {
        label: 'Brace before parameter: echo {$x,$((x+1))}',
        live: 'x=3; echo {$x,$((x+1))}; echo "{$x,$((x+1))}"',
        frames: [
          F(cells([W('echo', 'word 0'), W('{$x,$((x+1))}', 'word 1')], 'as typed'), 'Two words on the line. The braces are part of the second word and nothing has been evaluated.'),
          F(cells([W('echo', 'word 0'), W('$x', 'word 1', 'on'), W('$((x+1))', 'word 2', 'on')], 'after brace expansion'), 'Brace expansion runs first and does not look at `$` at all. It splits `{a,b}` at the comma into two words, and each one still has an unexpanded `$` inside.'),
          F(cells([W('echo', 'word 0'), W('3', 'word 1', 'on'), W('4', 'word 2', 'on')], 'after parameter and arithmetic expansion'), '`$x` becomes `3` and `$((x+1))` becomes `4`, in the same left-to-right pass. Those results are not split again.'),
          F(term(['$ x=3; echo {$x,$((x+1))}', '3 4', '$ echo "{$x,$((x+1))}"', '{3,4}']), 'Quotes stop brace expansion but not parameter or arithmetic expansion. The quoted line keeps its braces, but `$x` and `$((x+1))` still expand inside them.')
        ]
      }
    ]
  });

  /* ── 4. Word splitting and quoting ────────────────────────── */
  const chars = (s, caption) => cells([...s].map(c => ({ v: c, state: c === ' ' ? 'warn' : '' })), caption);

  createShellSim({
    id: 'sim-word-splitting',
    title: 'Word splitting and quoting a value with spaces',
    blurb: 'An unquoted variable is split into words at spaces, tabs and newlines. A filename with a space breaks unless the expansion is quoted.',
    slugs: ['word-splitting-and-ifs', 'filenames-with-spaces-and-dashes', 'single-double-and-ansi-c-quotes'],
    presets: [
      {
        label: 'ls $f versus ls "$f"',
        live: 'f="my file.txt"; touch "$f"; ls $f; echo "status $?"; ls "$f"',
        frames: [
          F(row(chars('my file.txt', 'value of f'), facts([['IFS', 'space, tab, newline (default)']])), 'One variable holds one string with a space in it. The shell only sees characters; it does not know the value is a filename.'),
          F(cells([{ v: 'ls', tag: 'word 0' }, { v: 'my', tag: 'word 1', state: 'on' }, { v: 'file.txt', tag: 'word 2', state: 'on' }], 'ls $f, unquoted'), 'Unquoted `$f` is split at every character in `IFS`. The space is in `IFS`, so the value becomes two words, and `ls` starts with two arguments.'),
          F(term(['$ ls $f', { t: "ls: cannot access 'my': No such file or directory", state: 'err' }, { t: "ls: cannot access 'file.txt': No such file or directory", state: 'err' }]), 'Neither word names a real file, so `ls` fails on both. The file `my file.txt` does exist, but `ls` never asked for it.'),
          F(cells([{ v: 'ls', tag: 'word 0' }, { v: 'my file.txt', tag: 'word 1', state: 'done' }], 'ls "$f", quoted'), 'Inside double quotes the expansion is not split, so `ls` gets one word that contains the space.'),
          F(term(['$ ls "$f"', 'my file.txt']), 'Quote every expansion of a value that might contain spaces. The same rule covers `"$@"` when you pass argument lists along.')
        ]
      },
      {
        label: 'IFS=: changes what splits',
        live: 'IFS=:; x="a:b c"; set -- $x; printf "[%s]\\n" "$@"; unset IFS',
        frames: [
          F(facts([['IFS (default)', 'space, tab, newline'], ['x', 'a:b c']]), 'Word splitting uses the characters in `IFS` as separators. The default has three. Here `x` holds a colon and a space.'),
          F(cells([{ v: 'a' }, { v: ':', tag: 'IFS', state: 'warn' }, { v: 'b' }, { v: ' ' }, { v: 'c' }], 'x="a:b c", with IFS=:'), 'With `IFS=:`, only the colon separates words. The space is ordinary text now.'),
          F(cells([{ v: 'a', tag: 'word 1', state: 'on' }, { v: 'b c', tag: 'word 2', state: 'on' }], 'set -- $x'), '`set --` takes the words from the unquoted `$x`. The split gives `a` and `b c`.'),
          F(term(['$ printf "[%s]\\n" "$@"', '[a]', '[b c]', '$ unset IFS']), '`unset IFS` restores the default. Leaving `IFS` changed affects every later unquoted expansion in this shell.')
        ]
      },
      {
        label: "Quotes: '$name', \"$name\", $'a\\tb'",
        live: "name=\"x y\"; printf \"[%s]\\n\" '$name' \"$name\" $'a\\tb'",
        frames: [
          F(cells([{ v: "'$name'", tag: 'single', state: 'dim' }, { v: '"$name"', tag: 'double', state: 'on' }, { v: "$'a\\tb'", tag: 'ANSI-C', state: 'on' }], 'three words, three kinds of quotes'), 'Single quotes keep everything literal. Double quotes allow `$` expansion but stop splitting. `$\'...\'` is the only form that turns backslash escapes such as `\\t` into characters.'),
          F(cells([{ v: '$name', tag: 'literal', state: 'dim' }, { v: 'x y', tag: 'expanded', state: 'on' }, { v: 'a<TAB>b', tag: 'escape', state: 'on' }], 'what each word becomes'), 'Each word gives exactly one argument, so `printf` prints three lines. The first is not expanded because of the single quotes.'),
          F(term(["$ name=\"x y\"", "$ printf \"[%s]\\n\" '$name' \"$name\" $'a\\tb'", '[$name]', '[x y]', '[a\\tb]']), 'The last line contains a real tab character, shown here as `\\t`.')
        ]
      }
    ]
  });

  /* ── 5. Environment and inheritance ───────────────────────── */
  createShellSim({
    id: 'sim-env-inheritance',
    title: 'Shell variables, exports and exec',
    blurb: 'A variable stays private to the shell until it is exported. A child gets a copy of the exported set when it starts, and nothing a child changes comes back.',
    slugs: ['shell-vs-environment-variables', 'export-and-inheritance', 'case-execve-and-the-environment'],
    presets: [
      {
        label: 'Shell variable vs exported variable',
        live: "A=1; export B=2; bash -c 'echo \"A=[$A] B=[$B]\"'",
        frames: [
          F(row(stack('Shell memory', [{ key: 'A', label: '1 (shell variable)' }, { key: 'B', label: '2 (shell variable)' }]), stack('Environment block', [{ key: 'B', label: '2 (exported)', state: 'on' }])), '`export B` copies `B` into the environment block. `A` stays only in the shell’s own memory. The environment block is what a program receives when it starts.'),
          F(row(stack('Child after fork()', [{ key: 'A', label: '1 (copied with the whole process)', state: 'dim' }, { key: 'B', label: '2 (copied)' }]), stack('Child environment', [{ key: 'B', label: '2', state: 'on' }])), '`fork()` copies the whole shell, including `A`. Being in memory is still not enough, though: the next step builds the new program’s environment from the exported set.'),
          F(stack('Child after execve("/bin/bash", argv, envp)', [{ key: 'A', label: 'gone: the new program has its own memory', state: 'err' }, { key: 'B', label: 'envp contains "B=2"', state: 'on' }]), '`execve()` discards the old memory image and takes the environment as the array `envp`. That array holds only exported names, so the new bash has no `A`.'),
          F(term(["$ A=1; export B=2; bash -c 'echo \"A=[$A] B=[$B]\"'", 'A=[] B=[2]']), 'The child prints `A=[]` and `B=[2]`. Exporting is the only way to pass a variable to any program the shell starts.')
        ]
      },
      {
        label: 'Child changes never flow back',
        live: "export B=2; bash -c 'export B=3; echo \"child B=$B\"'; echo \"parent B=$B\"",
        frames: [
          F(stack('Parent shell', [{ key: 'B', label: '2 (exported)', state: 'on' }]), 'The parent shell has `B=2` in its own memory and in its environment.'),
          F(row(stack('Parent shell', [{ key: 'B', label: '2', state: 'dim' }]), stack('Child bash (fork, then execve)', [{ key: 'B', label: '2 (inherited copy)', state: 'on' }])), 'The child gets its own copy of the environment. Changing that copy cannot touch the parent’s memory, because the two are separate.'),
          F(row(stack('Parent shell', [{ key: 'B', label: '2', state: 'dim' }]), stack('Child bash', [{ key: 'B', label: '3 (child runs export B=3)', state: 'warn' }])), 'Inside the child, `export B=3` changes only the child’s variable and the environment that the child passes to its own children.'),
          F(row(stack('Parent shell', [{ key: 'B', label: '2 (unchanged)', state: 'done' }]), term(["$ export B=2; bash -c 'export B=3; echo \"child B=$B\"'", 'child B=3', '$ echo "parent B=$B"', 'parent B=2'])), 'Environment only flows down. A script runs as a child, so a `cd` or `export` inside it cannot change your interactive shell. Use `source` to run a file in the current shell.')
        ]
      }
    ]
  });

  /* ── 6. Startup files ─────────────────────────────────────── */
  const files = rows => stack('Files read, in order', rows.map(([key, label, state]) => ({ key, label, state })));

  createShellSim({
    id: 'sim-startup-files',
    title: 'Which startup files bash reads',
    blurb: 'Bash reads different files for login shells, for interactive shells that are not login shells, and for scripts.',
    slugs: ['login-and-interactive-shells', 'startup-files-bashrc-profile'],
    presets: [
      {
        label: 'Login shell: bash -l',
        live: "bash -l -c 'shopt -q login_shell && echo \"login shell: yes\"'",
        frames: [
          F(row(term(['$ bash -l']), files([['1', '/etc/profile', 'dim'], ['2', '~/.bash_profile (first of the next three that exists)', 'dim'], ['3', '~/.bash_login', 'dim'], ['4', '~/.profile', 'dim']])), 'A login shell is started by `login`, by `ssh`, or with `bash -l`. Bash reads a fixed list of files for this case.'),
          F(files([['1', '/etc/profile (system-wide defaults)', 'on'], ['2', '~/.bash_profile', 'dim'], ['3', '~/.bash_login', 'dim'], ['4', '~/.profile', 'dim']]), 'First comes `/etc/profile`, which usually sets system-wide defaults such as `PATH`.'),
          F(files([['1', '/etc/profile', 'done'], ['2', '~/.bash_profile', 'on'], ['3', '~/.bash_login', 'dim'], ['4', '~/.profile', 'dim']]), 'Then bash reads the first of `~/.bash_profile`, `~/.bash_login` and `~/.profile` that exists. The other two are skipped, even if they exist too.'),
          F(row(files([['1', '/etc/profile', 'done'], ['2', '~/.bash_profile', 'done'], ['5', '~/.bash_logout (read when the login shell exits)', 'warn']]), term(['$ bash -l', '(prompt shown; the session runs)'])), 'When a login shell exits, it reads `~/.bash_logout`. Interactive non-login shells never read `~/.bash_profile`. A common pattern is to have `~/.bash_profile` source `~/.bashrc`, so both kinds of shell get the same setup.')
        ]
      },
      {
        label: 'Interactive, not login: bash -i',
        live: "bash -i -c 'shopt -q login_shell || echo \"not a login shell\"; case $- in *i*) echo interactive;; esac' </dev/null",
        frames: [
          F(row(term(['$ bash -i']), files([['1', '~/.bashrc', 'dim']])), 'A new terminal tab usually starts an interactive shell that is not a login shell. Bash reads the profile files only for login shells, so they are skipped.'),
          F(files([['1', '~/.bashrc', 'on']]), 'An interactive non-login shell reads `~/.bashrc`. This is where aliases, functions and `PS1` are normally set, because the shell needs them each time it prompts.'),
          F(files([['1', '~/.bashrc (done)', 'done']]) + facts([['read', 'profile files: no'], ['interactive', 'yes']]), 'Variables set in `~/.bashrc` are shell variables unless you `export` them. A program started from this shell only inherits the exported ones.')
        ]
      },
      {
        label: 'Non-interactive: bash -c, and BASH_ENV',
        live: "echo 'echo \"from BASH_ENV\"' > /tmp/env-demo.sh; BASH_ENV=/tmp/env-demo.sh bash -c 'echo main'",
        frames: [
          F(row(term(["$ bash -c 'echo main'", 'main']), files([['1', 'no profile files', 'dim'], ['2', '~/.bashrc', 'dim']])), 'A non-interactive shell, such as `bash -c` or a script, reads none of the profile files and not `~/.bashrc`.'),
          F(files([['$BASH_ENV', 'the file named by BASH_ENV, if the variable is set', 'on']]), 'A non-interactive bash checks for `BASH_ENV`. If it is set, bash reads and runs that file before the command. This is the only startup hook a script gets.'),
          F(term(["$ BASH_ENV=/tmp/env-demo.sh bash -c 'echo main'", 'from BASH_ENV', 'main']), 'The variable has to be in the environment of the child bash. Putting `BASH_ENV=...` in front of the command does that. A plain `BASH_ENV=...` line in your shell would not reach `bash -c`.')
        ]
      }
    ]
  });
})();
