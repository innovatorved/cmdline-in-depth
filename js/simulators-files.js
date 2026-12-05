/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 2 visualizers (modules 4–6)
   Globs, find, permission bits, regex, sed and awk. Mode strings and
   byte values are exact; PIDs, paths and temp names are illustrative.
   The "Try it" command prints the real values on the lab machine.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, table, flow, tree, cells, stack, facts, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });
  const rng = (a, b, s) => Object.fromEntries(Array.from({ length: b - a }, (_, k) => [a + k, s]));

  /* ── 4a. Globs, brace expansion and dotfiles ──────────────── */
  const DIR = ['a1.txt', 'a2.log', 'b.txt', 'notes.md'];
  const names = (list, hi = {}) => cells(list.map((n, i) => ({ v: n, state: hi[i] || '' })), 'ls of the test directory');

  createShellSim({
    id: 'sim-glob-matching',
    title: 'Globs, brace expansion and dotfiles',
    blurb: 'The shell expands a pattern against the directory listing before the command runs. Brace expansion happens earlier, and it never looks at the disk.',
    slugs: ['glob-patterns-and-brace-expansion', 'extended-globs-dotglob-nullglob'],
    presets: [
      {
        label: 'Brace expansion, then glob: echo {a,b}*.txt',
        live: 'cd "$(mktemp -d /tmp/glob.XXXX)" && touch a1.txt a2.log b.txt notes.md && echo {a,b}*.txt',
        frames: [
          F(term(['$ echo {a,b}*.txt']) + names(DIR), 'Nothing has been expanded yet. The directory listing below is what the glob step will read.'),
          F(cells([{ v: 'a*.txt', tag: 'from {a,b}' }, { v: 'b*.txt', tag: 'from {a,b}' }], 'after brace expansion') + names(DIR), 'Brace expansion is textual: `{a,b}` becomes two words, `a*.txt` and `b*.txt`. It does not look at the disk, and it runs before glob matching.'),
          F(cells([{ v: 'a*.txt', state: 'on' }, { v: 'b*.txt' }], 'after brace expansion') + names(DIR, { 0: 'on', 1: 'dim' }), '`a*.txt` is tested against each name. `*` matches any run of characters, including none. `a1.txt` matches; `a2.log` does not end in `.txt`.'),
          F(cells([{ v: 'a*.txt' }, { v: 'b*.txt', state: 'on' }], 'after brace expansion') + names(DIR, { 2: 'on', 1: 'dim', 3: 'dim' }), '`b*.txt` matches `b.txt`, with zero characters standing in for `*`. The matches for each word are sorted.'),
          F(term(['$ echo {a,b}*.txt', 'a1.txt b.txt']), 'The command receives the matches as separate words. A pattern with no matches would be passed through as literal text, as the nullglob example shows.')
        ]
      },
      {
        label: 'Dotfiles: echo * before and after dotglob',
        live: 'cd "$(mktemp -d /tmp/glob.XXXX)" && touch .hidden a.txt b.txt && echo *; shopt -s dotglob; echo *; shopt -u dotglob',
        frames: [
          F(term(['$ echo *']) + names(['.hidden', 'a.txt', 'b.txt']), 'The listing includes `.hidden`, but `*` will not match it. By default a leading dot has to be typed in the pattern.'),
          F(term(['$ echo *', 'a.txt b.txt']) + names(['.hidden', 'a.txt', 'b.txt'], { 0: 'dim', 1: 'on', 2: 'on' }), 'The matches are `a.txt` and `b.txt`. The same rule keeps `.` and `..` out of `*`.'),
          F(term(['$ shopt -s dotglob', '$ echo *', '.hidden a.txt b.txt']) + names(['.hidden', 'a.txt', 'b.txt'], { 0: 'on', 1: 'on', 2: 'on' }), '`shopt -s dotglob` lets `*` match names that start with a dot. Bash 5.2 and later still never match `.` and `..`, because globskipdots is on by default.')
        ]
      },
      {
        label: 'No matches: nullglob',
        live: 'cd "$(mktemp -d /tmp/glob.XXXX)" && echo *.zip; shopt -s nullglob; echo "[$(echo *.zip)]"; shopt -u nullglob',
        frames: [
          F(term(['$ echo *.zip', '*.zip']) + names(['.hidden', 'a.txt', 'b.txt']), 'No name ends in `.zip`. By default bash leaves the pattern unchanged, so `echo` prints the literal text `*.zip`. A command such as `ls *.zip` then reports that no file named `*.zip` exists.'),
          F(term(['$ shopt -s nullglob', '$ echo *.zip', '']) + facts([['nullglob', 'on'], ['no matches', 'the word is removed']]), 'With `nullglob` on, a pattern with no matches disappears from the command line. `echo` receives no arguments and prints an empty line.'),
          F(term(['$ echo "[$(echo *.zip)]"', '[]']) + facts([['scope', 'the whole shell, including $(...)']]), 'The setting also affects `for f in *.zip`, which otherwise runs once with a literal name. It stays on until you run `shopt -u nullglob`.')
        ]
      }
    ]
  });

  /* ── 4b. find: tests, actions and -exec ───────────────────── */
  const FT = [{ d: 0, label: '.' }, { d: 1, label: 'src' }, { d: 2, label: 'main.c' }, { d: 2, label: 'util.h' }, { d: 1, label: 'tests' }, { d: 2, label: 't1.c' }];
  const FR = [
    { name: 'no', type: 'not checked', print: null },
    { name: 'no', type: 'not checked', print: null },
    { name: 'yes', type: 'yes', print: './src/main.c' },
    { name: 'no', type: 'not checked', print: null },
    { name: 'no', type: 'not checked', print: null },
    { name: 'yes', type: 'yes', print: './tests/t1.c' }
  ];
  const FNOTE = [
    '`find` starts at `.` and tests that entry first. The name test fails, so `-type f` is skipped. `-and` is implied between tests, and evaluation stops at the first false one.',
    '`src` is a directory. The name test fails, so nothing is printed. `find` still descends into it: the expression decides what is printed, not what is walked.',
    '`src/main.c` passes both tests, so `-print` runs. The path keeps the `./` prefix because the search started at `.`.',
    '`util.h` fails the name test, so `-type f` is never evaluated for it.',
    '`tests` is a directory, so the walk continues into it.',
    '`tests/t1.c` passes both tests and is printed. This example is sorted for reading. Real `find` prints in the order the filesystem returns entries, which is not guaranteed to be sorted.'
  ];
  const visit = i => {
    const r = FR[i];
    const printed = FR.slice(0, i + 1).map(x => x.print).filter(Boolean);
    return tree(FT.map((o, k) => ({ ...o, state: k === i ? 'on' : k < i ? 'done' : 'dim' })))
      + table(['test, left to right', 'result'], [["-name '*.c'", r.name], ['-type f', r.type], ['-print', r.print ? 'prints ' + r.print : 'nothing printed']])
      + term(["$ find . -name '*.c' -type f", ...printed]);
  };

  createShellSim({
    id: 'sim-find-traversal',
    title: 'find: walk, test left to right, then act',
    blurb: '`find` walks a tree and checks each entry against a list of tests, left to right, stopping at the first false one. The action decides what happens to entries that pass.',
    slugs: ['finding-files-with-find', 'find-exec-and-xargs'],
    presets: [
      {
        label: "Walking the tree: find . -name '*.c' -type f",
        live: 'cd "$(mktemp -d /tmp/find.XXXX)" && mkdir -p src tests && touch src/main.c src/util.h tests/t1.c && find . -name "*.c" -type f',
        frames: FNOTE.map((n, i) => F(visit(i), n))
      },
      {
        label: 'One process per file (\\;) or one for all (+)',
        live: 'cd "$(mktemp -d /tmp/find.XXXX)" && mkdir -p src tests && touch src/main.c tests/t1.c && find . -name "*.c" -exec echo one {} \\; && find . -name "*.c" -exec echo many {} +',
        frames: [
          F(cells([{ v: './src/main.c', state: 'on' }, { v: './tests/t1.c' }], 'what find found') + term(["$ find . -name '*.c' -exec echo one {} \\;"]), '`find` finds the matches itself. `-exec` names a command to run for them, and the `;` ends it. The shell would read a bare `;` as the end of its own command, so it is escaped as `\\;`.'),
          F(stack('processes started by find', [{ key: '1', label: 'echo one ./src/main.c', state: 'on' }]), 'With `\\;`, find runs the command once for each file. Every run is a fresh fork and exec.'),
          F(stack('processes started by find', [{ key: '1', label: 'echo one ./src/main.c', state: 'done' }, { key: '2', label: 'echo one ./tests/t1.c', state: 'on' }]), 'The second file gets its own process. A tree with ten thousand matches means ten thousand starts of the program.'),
          F(stack('processes started by find', [{ key: '1', label: 'echo many ./src/main.c ./tests/t1.c', state: 'on' }]), 'With `+`, find packs as many names as fit into one command line and runs the program once with all of them. The `{}` must come directly before the `+`.'),
          F(term(['$ find . -name "*.c" -exec echo one {} \\;', 'one ./src/main.c', 'one ./tests/t1.c', '$ find . -name "*.c" -exec echo many {} +', 'many ./src/main.c ./tests/t1.c']), 'Both forms print the same files. The order follows directory reading order, which is not sorted, so your output may list them differently.')
        ]
      },
      {
        label: 'Names with spaces: -print0 and xargs -0',
        live: 'cd "$(mktemp -d /tmp/find.XXXX)" && mkdir "my dir" && touch "my dir/a b.c" && find . -name "*.c" -print0 | xargs -0 echo got:',
        frames: [
          F(flow([{ label: 'find -print0', sub: 'names end in NUL', state: 'on' }, { label: 'xargs -0', sub: 'splits on NUL only' }, { label: 'echo got:', sub: 'one run' }]), '`-print0` ends each name with a NUL byte instead of a newline. A file name can contain spaces or newlines, but never a NUL, so the boundary is unambiguous.'),
          F(table(['input to xargs', 'arguments it passes'], [['./my dir/a b.c, newline ending (no -print0)', '3 words: ./my, dir/a, b.c'], ['./my dir/a b.c, NUL ending (-print0 with -0)', '1 name: ./my dir/a b.c']], { 0: 'err', 1: 'done' }), 'Without `-0`, `xargs` splits its input on blanks, so one file name becomes three arguments and the command fails on each.'),
          F(term(['$ find . -name "*.c" -print0 | xargs -0 echo got:', 'got: ./my dir/a b.c']), 'With `-0` the name arrives as one argument with its spaces intact.')
        ]
      }
    ]
  });

  /* ── 5a. Permission bits, chmod and umask ─────────────────── */
  const symCells = (s, hi = []) => cells([...s].map((c, i) => ({ v: c, state: hi.includes(i) ? 'on' : '', tag: ['type', 'owner', '', '', 'group', '', '', 'other', '', ''][i] })));
  const octalOf = s => [s.slice(1, 4), s.slice(4, 7), s.slice(7, 10)].map(t => [...t].reduce((n, c, i) => n + (c === '-' ? 0 : [4, 2, 1][i]), 0)).join('');

  createShellSim({
    id: 'sim-permission-bits',
    title: 'Reading, changing and defaulting permission bits',
    blurb: 'A mode is nine bits in three triplets. Decode one, change it with chmod, then see how umask produces the defaults for new files and directories.',
    slugs: ['reading-permission-bits', 'chmod-symbolic-and-octal', 'umask-and-default-permissions'],
    presets: [
      {
        label: 'Decode -rw-r----- (640)',
        live: 'f="$(mktemp -d /tmp/perm.XXXX)/p.txt"; touch "$f"; chmod 640 "$f"; stat -c "%a %A %n" "$f"',
        frames: [
          F(symCells('-rw-r-----') + facts([['mode', '-rw-r-----']]), 'The first character is the file type: `-` regular file, `d` directory, `l` symlink. The next nine are three triplets: owner, group and other, each with `r`, `w` and `x`.'),
          F(symCells('-rw-r-----', [1, 2, 3]) + table(['class', 'bits', 'value'], [['owner', 'rw-', '6'], ['group', 'r--', '4'], ['other', '---', '0']], { 0: 'on' }), 'Each letter has a value: `r` is 4, `w` is 2 and `x` is 1. A triplet is the sum of the letters that are set, so `rw-` is 4 + 2 = 6.'),
          F(symCells('-rw-r-----', [4, 5, 6]) + table(['class', 'bits', 'value'], [['owner', 'rw-', '6'], ['group', 'r--', '4'], ['other', '---', '0']], { 1: 'on' }), 'The group triplet `r--` is 4.'),
          F(symCells('-rw-r-----', [7, 8, 9]) + table(['class', 'bits', 'value'], [['owner', 'rw-', '6'], ['group', 'r--', '4'], ['other', '---', '0']], { 2: 'on' }) + facts([['octal', octalOf('-rw-r-----')]]), '`---` is 0. Together the octal mode is 640, which is what `chmod 640` sets.')
        ]
      },
      {
        label: 'chmod: symbolic steps, then octal',
        live: 'f="$(mktemp -d /tmp/perm.XXXX)/p.txt"; touch "$f"; chmod 644 "$f"; stat -c "%a %A" "$f"; chmod u+x,g-r "$f"; stat -c "%a %A" "$f"; chmod 755 "$f"; stat -c "%a %A" "$f"',
        frames: [
          F(symCells('-rw-r--r--') + facts([['mode', '-rw-r--r--'], ['octal', '644']]), 'The starting point. `chmod` takes an octal number, which sets all nine bits at once, or symbolic letters, which change only the bits you name.'),
          F(symCells('-rwxr--r--', [3]) + facts([['command', 'chmod u+x'], ['octal', octalOf('-rwxr--r--')]]), '`u+x` adds execute for the owner. Group and other are left alone, and the change is relative to the current mode.'),
          F(symCells('-rwx---r--', [4, 5, 6]) + facts([['command', 'chmod g-r'], ['octal', octalOf('-rwx---r--')]]), '`g-r` removes read from the group. Only the named bit changes; the owner keeps `rwx`.'),
          F(symCells('-rwxr-xr-x', [4, 5, 6, 7, 8, 9]) + facts([['command', 'chmod 755'], ['octal', octalOf('-rwxr-xr-x')]]), '`755` sets all nine bits in one step, so it does not matter what they were before.')
        ]
      },
      {
        label: 'umask 022 gives 644 files and 755 directories',
        live: 'd=$(mktemp -d /tmp/umask.XXXX); (umask 022; touch "$d/f"; mkdir "$d/d"); stat -c "%a %A %n" "$d/f" "$d/d"',
        frames: [
          F(table(['', 'files', 'directories'], [['base requested by the program', '666  rw-rw-rw-', '777  rwxrwxrwx'], ['bits removed by umask 022', '----w--w-', '----w--w-'], ['result', '644  rw-r--r--', '755  rwxr-xr-x']], { 2: 'done' }), '`umask` is a mask of bits to remove from the mode a program asks for. Each bit set in the mask is cleared from the default.'),
          F(cells([...'rw-rw-rw-'].map((c, i) => ({ v: c, state: [4, 7].includes(i) ? 'err' : '' })), 'files: base 666 with 022 applied') + facts([['result', '644']]), 'A new file starts at 666, which has no execute bits. The mask removes group and other write, leaving `rw-r--r--`.'),
          F(cells([...'rwxrwxrwx'].map((c, i) => ({ v: c, state: [4, 7].includes(i) ? 'err' : '' })), 'directories: base 777 with 022 applied') + facts([['result', '755']]), 'A new directory starts at 777, so it gets execute bits, which are what make it enterable. The same mask gives 755.'),
          F(term(['$ d=$(mktemp -d /tmp/umask.XXXX); (umask 022; touch "$d/f"; mkdir "$d/d")', '$ stat -c "%a %A %n" "$d/f" "$d/d"', '644 -rw-r--r-- /tmp/umask.XXXX/f', '755 drwxr-xr-x /tmp/umask.XXXX/d']), 'The parentheses run `umask` in a subshell, so your shell keeps its own mask. `chmod` ignores umask, so the mask only shapes new files and directories.')
        ]
      }
    ]
  });

  /* ── 5b. How the kernel checks a permission ───────────────── */
  createShellSim({
    id: 'sim-kernel-permission-check',
    title: 'How the kernel decides who may access a file',
    blurb: 'The kernel picks one class (owner, group or other) and uses only that class’s bits. Directories read r, w and x differently, and the sticky bit limits who can delete.',
    slugs: ['case-how-the-kernel-checks-permissions', 'users-groups-uids-gids', 'directory-permissions', 'setuid-setgid-sticky-bit', 'deleting-safely-with-rm'],
    presets: [
      {
        label: 'Owner class wins, even when the group is open',
        live: 'cd "$(mktemp -d /tmp/perm.XXXX)" && touch own.txt && chmod 070 own.txt && cat own.txt; echo "status $?"; stat -c "%a %A" own.txt',
        frames: [
          F(symCells('----rwx---') + facts([['process', 'uid 1000, gid 1000'], ['file', 'owner 1000, group 1000'], ['mode', '070']]), 'The kernel knows the process’s uid and gid, and the file’s owner and group. It picks exactly one class for the check and tries them in order: owner, group, other.'),
          F(flow([{ label: 'owner?', sub: 'uid 1000 = owner 1000: yes', state: 'on' }, { label: 'group?', sub: 'not checked', state: 'dim' }, { label: 'other?', sub: 'not checked', state: 'dim' }]), 'The first match wins. The owner matches, so the group bits are never looked at, even though the group would allow everything.'),
          F(table(['request', 'owner bits', 'allowed?'], [['read', '---', 'no'], ['write', '---', 'no']], { 0: 'err', 1: 'err' }), 'The owner triplet `---` has no `r` or `w`, so the kernel refuses the open with EACCES. Being in a group with `rwx` makes no difference here.'),
          F(term(['$ cat own.txt', { t: 'cat: own.txt: Permission denied', state: 'err' }, '$ echo $?', '1']), 'The refusal comes from `open()`. A file can deny its owner while allowing the group. The fix is to change the owner bits.')
        ]
      },
      {
        label: 'Directory bits: r lists, x enters',
        live: 'd=$(mktemp -d /tmp/perm.XXXX); mkdir "$d/box"; touch "$d/box/f"; chmod 644 "$d/box"; ls "$d/box"; (cd "$d/box" && echo entered); chmod 755 "$d/box"; (cd "$d/box" && echo entered)',
        frames: [
          F(table(['bit on a directory', 'lets you'], [['r', 'list the names, as ls does'], ['w', 'add, rename or delete names inside'], ['x', 'enter it with cd and reach entries by name']]), 'A directory’s bits mean something different from a file’s. The `x` bit is the one that lets you pass through.'),
          F(symCells('drw-r--r--', [1, 2]) + facts([['mode', 'drw-r--r--'], ['octal', octalOf('drw-r--r--')]]), 'The owner has `r` and `w` but no `x`. The owner class applies here, so the owner’s bits decide.'),
          F(term(['$ ls box', 'f', '$ cd box', { t: 'bash: cd: box: Permission denied', state: 'err' }]), '`ls` works because `r` allows the names to be read. `cd` needs `x`, so it fails. The names can be seen but not reached.'),
          F(term(['$ chmod 755 box', '$ cd box && echo entered', 'entered']) + facts([['trap', 'ls -l cannot read metadata without x']]), 'With `x` added, `cd` and access by name work. Read without execute is a trap: `ls -l` can list names but cannot read their metadata, so it shows placeholders.')
        ]
      },
      {
        label: 'Sticky /tmp: who may delete',
        live: 'ls -ld /tmp; stat -c "%a %A %U %n" /tmp',
        frames: [
          F(facts([['directory', '/tmp'], ['owner', 'root (typical)'], ['mode', 'drwxrwxrwt'], ['octal', '1777']]), 'On most Linux systems `/tmp` is 1777. Everyone can create files in it, and the `t` at the end is the sticky bit.'),
          F(table(['question', 'answer for bob'], [['can bob add or remove names in /tmp?', 'yes: "other" has w'], ['is the sticky bit set?', 'yes (t)'], ['does bob own /tmp or alice.txt?', 'no'], ['is bob root?', 'no']]), 'Write access to a directory would normally let bob delete any entry in it. The sticky bit adds a rule: only the file’s owner, the directory’s owner or root may remove or rename an entry.'),
          F(term(['$ rm /tmp/alice.txt', { t: "rm: cannot remove '/tmp/alice.txt': Operation not permitted", state: 'err' }]), 'The kernel refuses `unlink()` with EPERM. Whether bob can write to alice.txt does not matter, because deleting changes the directory, and the sticky rule controls that.'),
          F(flow([{ label: 'dir w?', sub: 'other has w: yes', state: 'done' }, { label: 'sticky?', sub: 'set', state: 'done' }, { label: 'owns file or dir?', sub: 'no', state: 'err' }, { label: 'unlink', sub: 'EPERM', state: 'err' }]), 'The checks run in this order. Only if bob were alice, the directory’s owner or root would `unlink()` succeed.')
        ]
      }
    ]
  });

  /* ── 6a. Regular expressions, one position at a time ──────── */
  const lc = (s, st = {}, tags = {}) => cells([...s].map((c, i) => ({ v: c, state: st[i] || '', tag: tags[i] || '' })));

  createShellSim({
    id: 'sim-regex-matcher',
    title: 'Matching a regex one position at a time',
    blurb: '`grep` tries a match at each position, leftmost first, and the pattern decides how far the match runs. BRE and ERE differ mainly in which characters need a backslash.',
    slugs: ['regular-expressions-bre-ere', 'searching-with-grep'],
    presets: [
      {
        label: 'Digits: [0-9]+ in "port 8080 open"',
        live: "echo 'port 8080 open' | grep -o -E '[0-9]+'",
        frames: [
          F(lc('port 8080 open') + facts([['pattern', '[0-9]+'], ['meaning', 'one or more digits']]), '`grep` tries a match at position 0, then 1, and so on. It reports the leftmost position where a match succeeds, and at that position the longest one.'),
          F(lc('port 8080 open', rng(0, 5, 'dim')), 'Positions 0 to 4 are `p`, `o`, `r`, `t` and a space. None is a digit, so each attempt fails at once.'),
          F(lc('port 8080 open', { 5: 'on' }) + facts([['position 5', '8 matches [0-9]']]), 'Position 5 is `8`, which matches. The `+` means the atom must match at least once. It has not finished, so the matcher keeps going.'),
          F(lc('port 8080 open', rng(5, 9, 'on')) + facts([['match', '8080'], ['start', '5'], ['end', '9 (exclusive)']]), 'Each next character is a digit until position 9, a space, which fails. The match is `8080`.'),
          F(term(["$ echo 'port 8080 open' | grep -o -E '[0-9]+'", '8080']), '`-o` prints only the matched text, one match per line. Without `-E`, the `+` would be an ordinary character, and this pattern would not match.')
        ]
      },
      {
        label: 'BRE vs ERE: a+ in "caat a+b"',
        live: "echo 'caat a+b' | grep -o 'a+'; echo 'caat a+b' | grep -o -E 'a+'",
        frames: [
          F(table(['pattern', 'grep (BRE)', 'grep -E (ERE)'], [['a+', 'a plus sign, literally', 'one or more a'], ['a\\+', 'one or more a (GNU extension)', 'a plus sign, literally']]), 'The same characters mean different things in the two dialects. In BRE, `+` and `?` are ordinary; in ERE they are operators.'),
          F(lc('caat a+b', { 5: 'on', 6: 'on' }) + term(["$ echo 'caat a+b' | grep -o 'a+'", 'a+']), 'In BRE, `+` is an ordinary character. `a+` matches the two characters `a+`, so that is the output.'),
          F(lc('caat a+b', { 1: 'on', 2: 'on', 5: 'on' }) + term(["$ echo 'caat a+b' | grep -o -E 'a+'", 'aa', 'a']), 'With `-E`, `+` means one or more of the previous atom. The run `aa` is one match, and the lone `a` before `+b` is another.'),
          F(term(["$ echo 'caat a+b' | grep -o 'a+'", 'a+', "$ echo 'caat a+b' | grep -o -E 'a+'", 'aa', 'a']), 'Same text, two dialects. Use `-E` when you want operators without backslashes.')
        ]
      },
      {
        label: 'Greedy .* vs [^>]* in <b>bold</b>',
        live: "echo '<b>bold</b>' | grep -o '<.*>'; echo '<b>bold</b>' | grep -o '<[^>]*>'",
        frames: [
          F(lc('<b>bold</b>') + facts([['pattern', '<.*>'], ['.*', 'as many characters as possible']]), '`.` matches any one character and `*` repeats it. Both try to match as much as they can.'),
          F(lc('<b>bold</b>', rng(0, 11, 'on')) + term(["$ echo '<b>bold</b>' | grep -o '<.*>'", '<b>bold</b>']), 'Starting at the first `<`, `.*` runs to the end of the line. The last `>` is the longest possible end, so one match covers the whole line.'),
          F(lc('<b>bold</b>', { 0: 'on', 1: 'on', 2: 'on' }) + facts([['pattern', '<[^>]*>'], ['[^>]', 'any character except >']]), '`[^>]*` cannot pass a `>`, so it stops at the first one. The first match is `<b>`.'),
          F(lc('<b>bold</b>', { ...rng(0, 3, 'dim'), ...rng(7, 11, 'on') }), 'The search continues after the first match. The next `<` is at position 7, which gives `</b>`.'),
          F(term(["$ echo '<b>bold</b>' | grep -o '<[^>]*>'", '<b>', '</b>']), 'Excluding `>` makes the match end at the nearest `>`, which is usually what you want for tags.')
        ]
      }
    ]
  });

  /* ── 6b. sed and awk, one record at a time ─────────────────── */
  const SED = [['the cat sat', 'the dog sat', 'the dog sat'], ['a cat', 'a dog', '(nothing printed)'], ['cat cat', 'dog cat', 'dog cat']];
  const sedTable = n => table(['input line', 'after s/cat/dog/', 'printed'],
    SED.map((r, i) => (i < n ? r : ['', '', ''])),
    Object.fromEntries(Array.from({ length: n }, (_, i) => [i, i === n - 1 ? 'on' : 'done'])),
    'sed: one input line at a time');
  const AW = [['north', 'tea', '2'], ['south', 'cup', '1'], ['north', 'cup', '3']];
  const awRecord = r => cells(r.map((v, i) => ({ v, tag: '$' + (i + 1) })), 'record (NF = 3)');

  createShellSim({
    id: 'sim-sed-awk-stepper',
    title: 'sed and awk, one record at a time',
    blurb: '`sed` edits one line at a time through a buffer. `awk` splits each record into fields, tests a pattern, runs an action, and can total values in an array.',
    slugs: ['stream-editing-with-sed', 'awk-fields-patterns-actions', 'awk-aggregation-and-reports'],
    presets: [
      {
        label: "sed: s/cat/dog/ then 2d",
        live: "printf 'the cat sat\\na cat\\ncat cat\\n' | sed -e 's/cat/dog/' -e '2d'",
        frames: [
          F(sedTable(0), '`sed` reads one input line at a time into a buffer called the pattern space. The commands run in order on that buffer, and at the end of the cycle the buffer is printed unless a command deleted it.'),
          F(sedTable(1), 'Line 1 is loaded. `s/cat/dog/` replaces the first `cat` on the line. `2d` checks the line number, which is 1, so it does not apply.'),
          F(sedTable(2), 'Line 2: `s` replaces `cat`, then `2d` matches line 2 and deletes the pattern space. The cycle ends without printing, so nothing is output.'),
          F(sedTable(3), 'Line 3: `s` replaces only the first `cat`, not the second. `2d` does not apply, so the line is printed as `dog cat`.'),
          F(term(["$ printf 'the cat sat\\na cat\\ncat cat\\n' | sed -e 's/cat/dog/' -e '2d'", 'the dog sat', 'dog cat']), 'Each `-e` expression is applied in order to every line. `s` replaces the first match per line unless you add the `g` flag.')
        ]
      },
      {
        label: 'awk: total a value per key',
        live: "printf 'north tea 2\\nsouth cup 1\\nnorth cup 3\\n' | awk '{ sum[$1] += $3 } END { for (r in sum) print r, sum[r] }' | sort",
        frames: [
          F(awRecord(AW[0]) + table(['key', 'sum'], []), 'awk reads one record at a time and splits it into fields on blanks by default. `$1` is the first field, `$3` the third, and `NF` is the count.'),
          F(awRecord(AW[0]) + table(['key', 'sum'], [['north', '2']], { 0: 'on' }), '`sum[$1] += $3` adds `$3` to the entry for the key `$1`. An entry is created the first time its key is used, starting at 0.'),
          F(awRecord(AW[1]) + table(['key', 'sum'], [['north', '2'], ['south', '1']], { 1: 'on' }), 'A new key, `south`, gets its own entry. The `north` total is unchanged.'),
          F(awRecord(AW[2]) + table(['key', 'sum'], [['north', '5'], ['south', '1']], { 0: 'on' }), '`north` appears again, so 3 is added to its existing total: 2 + 3 = 5.'),
          F(term(["$ printf 'north tea 2\\nsouth cup 1\\nnorth cup 3\\n' | awk '{ sum[$1] += $3 } END { for (r in sum) print r, sum[r] }' | sort", 'north 5', 'south 1']), '`END` runs once after the last record. `for (r in sum)` visits each key in an order awk does not define, so the example pipes the output into `sort`.')
        ]
      },
      {
        label: 'awk: pattern decides, action runs',
        live: "printf 'root 0\\nalice 1000\\nbob 1001\\n' | awk '$2 >= 1000 { print $1 }'",
        frames: [
          F(table(['record', '$2 >= 1000 ?', 'action'], [['root 0', '', ''], ['alice 1000', '', ''], ['bob 1001', '', '']]), 'A rule is a pattern followed by an action in braces. awk tests the pattern on each record. If the test is true, the action runs.'),
          F(table(['record', '$2 >= 1000 ?', 'action'], [['root 0', 'no', 'skipped'], ['alice 1000', '', ''], ['bob 1001', '', '']], { 0: 'dim' }), 'For `root 0`, `$2` is 0, so the test is false and the action is skipped.'),
          F(table(['record', '$2 >= 1000 ?', 'action'], [['root 0', 'no', 'skipped'], ['alice 1000', 'yes', 'print $1'], ['bob 1001', 'yes', 'print $1']], { 1: 'on' }), 'For `alice 1000` the test is true, so `print $1` runs and prints `alice`. The comparison is numeric because the field holds a number.'),
          F(term(["$ printf 'root 0\\nalice 1000\\nbob 1001\\n' | awk '$2 >= 1000 { print $1 }'", 'alice', 'bob']), 'The same process repeats for `bob`. Only the records that pass the pattern reach the action.')
        ]
      }
    ]
  });
})();
