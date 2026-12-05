/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 5 visualizers (modules 13–15)
   Scripting basics, functions and parameter expansion, robust
   scripts. Live commands run on the lab machine (bash 5.3).
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, table, flow, cells, stack, facts, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });
  // A row of steps: earlier steps are done, `on` is the current one.
  const seq = (steps, on) => flow(steps.map((l, i) => ({ label: l, state: i === on ? 'on' : i < on ? 'done' : '' })));

  /* ── 1. How the kernel runs a script ───────────────────────── */
  const RUN = ['execve() on ./hello.sh', 'kernel reads the first bytes', 'sees #! and parses the line', 'argv rebuilt, interpreter started', 'bash reads the script'];
  const NOSB = ['execve() on ./plain.sh', 'no #! bytes', 'execve() returns ENOEXEC', 'bash runs the file itself', 'commands run in a subshell'];
  const ENV = ['execve() on ./envsb.sh', 'sees #! /usr/bin/env bash', 'runs /usr/bin/env bash ./envsb.sh', 'env calls execvp("bash")', 'execvp searches PATH'];

  createShellSim({
    id: 'sim-script-kernel-exec',
    title: 'How the kernel runs a script',
    blurb: 'A script is only a file. The kernel decides how to run it from its first bytes: a `#!` line names an interpreter, and a file without one falls back to the shell.',
    slugs: ['first-script-and-shebang', 'case-how-the-kernel-runs-a-script'],
    presets: [
      {
        label: 'With #!/bin/bash',
        live: "printf '#!/bin/bash\\necho \"argv0=$0 args=$*\"\\n' > /tmp/shebang-demo.sh; chmod +x /tmp/shebang-demo.sh; /tmp/shebang-demo.sh a b",
        frames: [
          F(seq(RUN, 0) + term(['$ ./hello.sh a b']), 'You type `./hello.sh a b`. Bash forks a child, and the child calls `execve()` on the file, passing the words as `argv`.'),
          F(seq(RUN, 1) + cells([{ v: '#', tag: '0x23', state: 'on' }, { v: '!', tag: '0x21', state: 'on' }, '/', 'b', 'i', 'n', '/', 'b', 'a', 's', 'h'], 'first bytes of hello.sh'), 'The kernel checks the first two bytes. `#!` (0x23 0x21) marks a script. Anything else goes to the other binary formats it knows, such as ELF executables.'),
          F(seq(RUN, 2) + term([{ t: '#!/bin/bash', state: 'on' }]), 'The rest of that first line is read up to a newline. Linux reads only a short prefix of the line (256 bytes on current kernels), so keep shebang lines short.'),
          F(seq(RUN, 3) + stack('argv of the new process', [{ key: '0', label: '/bin/bash' }, { key: '1', label: './hello.sh', state: 'on' }, { key: '2', label: 'a' }, { key: '3', label: 'b' }]), 'The kernel starts the interpreter with the script path and the original arguments, as `/bin/bash ./hello.sh a b`. The kernel never runs the script’s commands itself.'),
          F(seq(RUN, 4) + term(['$ ./hello.sh a b', 'argv0=./hello.sh args=a b']), 'Bash reads the file and runs it. `$0` is `./hello.sh`, because that is the path the kernel passed as argv[1].')
        ]
      },
      {
        label: 'No shebang: the shell takes over',
        live: "printf 'echo ran by bash ${BASH_VERSION:+yes}\\n' > /tmp/plain.sh; chmod +x /tmp/plain.sh; /tmp/plain.sh",
        frames: [
          F(seq(NOSB, 0) + term(['$ ./plain.sh']), 'The same first step: the kernel is asked to run `./plain.sh`.'),
          F(seq(NOSB, 1) + cells([{ v: 'e', tag: '0x65' }, { v: 'c', tag: '0x63' }, { v: 'h', tag: '0x68' }, { v: 'o', tag: '0x6f' }], 'first bytes of plain.sh'), 'The bytes spell `echo`, not `#!`, so there is no interpreter line to follow.'),
          F(seq(NOSB, 2) + stack('Child process', [{ key: 'errno', label: 'execve fails: ENOEXEC (Exec format error)', state: 'err' }]), 'The kernel refuses the file with ENOEXEC. Bash recognises that error and does not report it to you.'),
          F(seq(NOSB, 3) + stack('Child process', [{ key: 'bash', label: 'forked copy of bash reads plain.sh as commands', state: 'on' }]), 'Bash forks a subshell and runs the file’s lines as shell commands there. That is why variables set inside such a file do not reach your prompt.'),
          F(seq(NOSB, 4) + term(['$ ./plain.sh', 'ran by bash yes']), 'Bash can run a file without a shebang, which is why such scripts work at all. Scripts meant for other shells still need the right `#!` line, because shells differ.')
        ]
      },
      {
        label: '#!/usr/bin/env bash searches PATH',
        live: "printf '#!/usr/bin/env bash\\necho ran via env: $BASH_VERSION\\n' > /tmp/envsb.sh; chmod +x /tmp/envsb.sh; /tmp/envsb.sh",
        frames: [
          F(seq(ENV, 1) + term([{ t: '#!/usr/bin/env bash', state: 'on' }]), 'The interpreter is `/usr/bin/env`, a real program, and its argument is `bash`. The kernel does not need to know where bash lives.'),
          F(seq(ENV, 2) + stack('argv of the new process', [{ key: '0', label: '/usr/bin/env' }, { key: '1', label: 'bash', state: 'on' }, { key: '2', label: './envsb.sh' }]), 'The kernel runs `/usr/bin/env bash ./envsb.sh`. Linux passes all text after the interpreter as one argument, so `#!/usr/bin/env -S bash -eu` is the form that lets env split options.'),
          F(seq(ENV, 3) + table(['PATH entry', 'has bash?'], [['/usr/local/bin', 'no'], ['/usr/bin', 'yes, first match']], { 1: 'on' }, 'illustrative PATH'), 'env calls execvp(), which tries each PATH directory from left to right and runs the first bash it finds. The entries here are an example; your PATH decides.'),
          F(seq(ENV, 4) + term(['$ ./envsb.sh', 'ran via env: 5.3.0(1)-release']), 'Bash now runs the file. The version is for example only. Because the lookup goes through PATH, the same script can run a different bash on another machine.')
        ]
      }
    ]
  });

  /* ── 2. Positional parameters and quoting ──────────────────── */
  const L = 'abcdefghijk'.split('');
  createShellSim({
    id: 'sim-positional-params',
    title: 'Positional parameters and quoting',
    blurb: 'Arguments arrive as `$1`, `$2` and so on. Whether `"$@"`, `"$*"` or a bare `$@` keeps an argument with a space intact depends only on the quotes.',
    slugs: ['positional-parameters'],
    presets: [
      {
        label: 'Quoting "$@", "$*" and $@',
        live: "set -- one \"two words\" three; printf '[%s]\\n' \"$@\"; echo ---; printf '[%s]\\n' \"$*\"; echo ---; printf '[%s]\\n' $@",
        frames: [
          F(cells([{ v: 'one', tag: '$1' }, { v: 'two words', tag: '$2' }, { v: 'three', tag: '$3' }], 'set -- one "two words" three') + facts([['$#', '3']]), '`set --` replaces the positional parameters. The quotes make `two words` one argument, so `$#` is 3.'),
          F(table(['iteration', 'printf output'], [['1', '[one]'], ['2', '[two words]'], ['3', '[three]']], { 0: 'on', 1: 'on', 2: 'on' }, 'for x in "$@"'), '`"$@"` expands to one word per argument, and each word is kept whole. The loop runs three times and the space inside `two words` survives.'),
          F(table(['iteration', 'printf output'], [['1', '[one two words three]']], { 0: 'on' }, 'for x in "$*"'), '`"$*"` joins every argument into one word, separated by the first character of IFS (a space by default). The loop runs once.'),
          F(table(['iteration', 'printf output'], [['1', '[one]'], ['2', '[two]'], ['3', '[words]'], ['4', '[three]']], { 1: 'err', 2: 'err' }, 'for x in $@'), 'An unquoted `$@` is split on blanks, so `two words` becomes two arguments and the loop runs four times. Quote it unless you want that splitting.'),
          F(term(["$ printf '[%s]\\n' \"$@\"", '[one]', '[two words]', '[three]']), 'The same rule applies to any command. `"$@"` is the form for passing arguments on, as in `grep "$@"` or `cp "$@" dest/`.')
        ]
      },
      {
        label: 'Numbers past nine, and shift',
        live: 'set -- a b c d e f g h i j k; echo $# $1 ${10} $9; shift 2; echo $# $1',
        frames: [
          F(cells(L.map((c, i) => ({ v: c, tag: i === 9 ? '${10}' : '$' + (i + 1), state: i === 9 ? 'on' : '' })), 'eleven arguments'), 'There are eleven arguments. `$10` would mean `$1` followed by a 0, so the tenth argument has to be written `${10}`.'),
          F(cells(L.map((c, i) => ({ v: c, tag: i === 9 ? '${10}' : '$' + (i + 1), state: i === 0 || i === 8 ? 'on' : '' })), 'eleven arguments') + facts([['$#', '11'], ['$1', 'a'], ['$9', 'i'], ['${10}', 'j']]), 'Positional parameters past nine need braces. `echo $# $1 ${10} $9` prints `11 a j i`.'),
          F(cells(L.slice(2).map((c, i) => ({ v: c, tag: '$' + (i + 1), state: i === 0 ? 'on' : '' })), 'after shift 2') + facts([['$#', '9'], ['$1', 'c']]), '`shift 2` drops the first two arguments and renumbers the rest. `$#` falls by 2. Only the current parameters change.'),
          F(term(['$ set -- a b c d e f g h i j k', '$ echo $# $1 ${10} $9', '11 a j i', '$ shift 2; echo $# $1', '9 c']), 'The live command runs exactly these steps.')
        ]
      },
      {
        label: 'The script name in $0',
        live: `printf '#!/bin/bash\\necho "0=$0 #=$# @=$@"\\n' > /tmp/pp.sh; chmod +x /tmp/pp.sh; /tmp/pp.sh 'a b' c`,
        frames: [
          F(cells([{ v: '/tmp/pp.sh', tag: '$0' }, { v: 'a b', tag: '$1' }, { v: 'c', tag: '$2' }], 'the command line'), 'The kernel gives the interpreter the script path, and bash sets `$0` to the path it was started with.'),
          F(facts([['$0', '/tmp/pp.sh'], ['$#', '2'], ['$1', 'a b'], ['$2', 'c']]), 'Inside the script `$#` counts only the arguments after the script name. The quoted `a b` stays a single parameter.'),
          F(term(["$ /tmp/pp.sh 'a b' c", '0=/tmp/pp.sh #=2 @=a b c']), 'Echoing `"@=$@"` joins the arguments with spaces, which hides the boundary between `a b` and `c`. A loop over `"$@"` shows the real arguments.')
        ]
      }
    ]
  });

  /* ── 3. getopts, one word at a time ───────────────────────── */
  const GW = ['-v', '-o', 'out.txt', '--', 'file'];
  const gwCells = (on, done) => cells(GW.map((w, i) => ({ v: w, tag: '$' + (i + 1), state: on.includes(i) ? 'on' : done.includes(i) ? 'done' : '' })), 'set -- -v -o out.txt -- file');
  const gwFacts = (optind, opt, optarg) => facts([['OPTIND', optind], ['opt', opt], ['OPTARG', optarg]]);

  createShellSim({
    id: 'sim-getopts-stepper',
    title: 'Stepping through getopts',
    blurb: '`getopts` reads one option per call and keeps its place in `OPTIND`. Watch `-v -o out.txt -- file` split into flags, an argument and the operands that remain.',
    slugs: ['option-parsing-with-getopts'],
    presets: [
      {
        label: 'Normal run: -v -o out.txt -- file',
        live: 'OPTIND=1; unset OPTARG; set -- -v -o out.txt -- file; while getopts "vo:" opt; do echo "opt=$opt OPTARG=$OPTARG OPTIND=$OPTIND"; done; shift $((OPTIND-1)); echo "rest: $*"',
        frames: [
          F(gwCells([], []) + gwFacts(1, '(none yet)', '(unset)'), '`getopts` keeps its place in `OPTIND`, which starts at 1. Each call handles one option letter and stores it in `opt`.'),
          F(gwCells([0], []) + gwFacts(2, 'v', '(unset)'), 'The first call reads `-v`. The `v` letter takes no argument, so the word is used up and `OPTIND` moves to 2.'),
          F(gwCells([1, 2], [0]) + gwFacts(4, 'o', 'out.txt'), 'The optstring `vo:` says `-o` takes an argument. `getopts` takes the next word, `out.txt`, stores it in `OPTARG`, and moves `OPTIND` past both words.'),
          F(gwCells([3], [0, 1, 2]) + gwFacts(5, '?', '(unset)'), 'The word `--` ends option parsing. It is consumed, `getopts` returns false, and the loop stops. `OPTIND` is now 5.'),
          F(gwCells([4], [0, 1, 2, 3]) + facts([['shift $((OPTIND-1))', 'shift 4'], ['$1', 'file']]), '`shift $((OPTIND-1))` removes the four words that were options, their argument and the `--`. What remains are the operands.'),
          F(term(['opt=v OPTARG= OPTIND=2', 'opt=o OPTARG=out.txt OPTIND=4', 'rest: file']), 'The same idiom works in any script: loop with `while getopts`, shift by `OPTIND-1`, then read the operands from `"$@"`.')
        ]
      },
      {
        label: 'Errors with a leading colon',
        live: 'OPTIND=1; set -- -x -o; while getopts ":vo:" opt; do echo "opt=$opt OPTARG=$OPTARG"; done',
        frames: [
          F(table(['optstring', 'effect'], [['vo:', '-v is a flag, -o takes an argument; bash prints its own errors'], [':vo:', 'silent: getopts reports the problem in opt and OPTARG']], { 1: 'on' }), 'A leading colon switches to silent error reporting. Your `case` then decides what to say, which is why many scripts start the optstring with one.'),
          F(facts([['word', '-x'], ['opt', '?'], ['OPTARG', 'x']]), 'The letter `x` is not in the optstring. `opt` becomes `?` and `OPTARG` holds the bad letter.'),
          F(facts([['word', '-o (last word)'], ['opt', ':'], ['OPTARG', 'o']]), 'The letter `o` needs an argument and none follows. With the colon, `opt` becomes `:` and `OPTARG` names the option.'),
          F(term(['opt=? OPTARG=x', 'opt=: OPTARG=o']), 'Both problems were found without any message on stderr. Without the leading colon, the same `-x` prints `illegal option -- x` instead.')
        ]
      },
      {
        label: 'Without the colon: bash reports it',
        live: 'OPTIND=1; set -- -x; while getopts "vo:" opt; do echo "opt=$opt"; done; echo done',
        frames: [
          F(facts([['word', '-x'], ['letter x in vo:?', 'no']]), 'The optstring is `vo:` and `-x` is not in it. In the default mode `getopts` reports the bad letter itself.'),
          F(term([{ t: 'bash: illegal option -- x', state: 'err' }, 'opt=?', 'done']), 'bash prints `illegal option -- x` on stderr. The prefix is the shell or script name, so a script shows its own name. The loop continues until `getopts` runs out of words.')
        ]
      }
    ]
  });

  /* ── 4. Parameter expansion on one value ──────────────────── */
  const PX = [
    ['${path}', '/var/log/app.tar.gz', 'the value'],
    ['${#path}', '19', 'length in characters'],
    ['${path#*/}', 'var/log/app.tar.gz', 'drop shortest prefix matching */'],
    ['${path##*/}', 'app.tar.gz', 'drop longest prefix matching */ (basename)'],
    ['${path%.*}', '/var/log/app.tar', 'drop shortest suffix matching .*'],
    ['${path%%.*}', '/var/log/app', 'drop longest suffix matching .*'],
    ['${path/log/LOG}', '/var/LOG/app.tar.gz', 'replace first match'],
    ['${path//./_}', '/var/log/app_tar_gz', 'replace every match'],
    ['${path^^}', '/VAR/LOG/APP.TAR.GZ', 'uppercase everything'],
    ['${path:1:3}', 'var', 'offset 1, length 3']
  ];
  const pxTable = cur => table(['expression', 'result', 'meaning'], PX, Object.fromEntries(cur.map(i => [i, 'on'])), 'path=/var/log/app.tar.gz');

  const DEF = [
    ['${v:-d}', 'd', 'd', 'x'],
    ['${v-d}', 'd', '(empty)', 'x'],
    ['${v:=d}', 'd, sets v', 'd, sets v', 'x'],
    ['${v:+a}', '(empty)', '(empty)', 'a'],
    ['${v:?msg}', 'error', 'error', 'x']
  ];
  const defTable = hi => table(['expression', 'v unset', 'v=""', 'v=x'], DEF, hi);

  createShellSim({
    id: 'sim-param-expansion',
    title: 'Parameter expansion on one value',
    blurb: 'Parameter expansion changes the value of a variable without starting a subprocess. Each operator is a small pattern or rule applied to the same string.',
    slugs: ['defaults-and-alternates', 'trimming-and-substitution', 'length-substrings-and-case'],
    presets: [
      {
        label: 'Trim, replace and slice /var/log/app.tar.gz',
        live: 'path=/var/log/app.tar.gz; echo "${#path} ${path##*/} ${path%%.*} ${path//./_} ${path:1:3} ${path^^}"',
        frames: [
          F(pxTable([0, 1]), 'Start with the value. `${path}` gives it back, and `${#path}` counts its 19 characters, slashes and dots included.'),
          F(pxTable([2, 3]), 'Prefix removal matches patterns. `#` removes the shortest match from the start and `##` the longest. The `*/` pattern ends at a slash, so the two results differ.'),
          F(pxTable([4, 5]), 'Suffix removal mirrors it: `%` removes the shortest match from the end and `%%` the longest. `${path%%.*}` strips from the first dot onward.'),
          F(pxTable([6, 7]), 'Replacement uses `/` for the first match and `//` for every match. In a pattern the dot is an ordinary character, so only the dots change.'),
          F(pxTable([8, 9]), '`^^` makes every letter uppercase. `:1:3` starts at offset 1 (offsets begin at 0) and takes 3 characters, giving `var`.'),
          F(term(['$ path=/var/log/app.tar.gz; echo "${#path} ${path##*/} ${path%%.*} ${path//./_} ${path:1:3} ${path^^}"', '19 app.tar.gz /var/log/app app_tar_gz var /VAR/LOG/APP.TAR.GZ']), 'The live command shows the same results from the real shell. The operators never start a subprocess.')
        ]
      },
      {
        label: 'Defaults and alternates',
        live: 'unset v; echo "[${v:-d}] [${v-d}] [${v:+a}]"; v=; echo "[${v:-d}] [${v-d}] [${v:+a}]"; v=x; echo "[${v:-d}] [${v-d}] [${v:+a}]"',
        frames: [
          F(defTable({}), 'Five forms, one variable, three states. The colon makes an empty value count as unset, so `:-` and `-` differ only when v is empty.'),
          F(defTable({ 0: 'on', 1: 'on' }), '`${v:-d}` gives `d` when v is unset or empty and leaves v alone. `${v-d}` gives `d` only when v is unset.'),
          F(defTable({ 2: 'on' }), '`${v:=d}` does what `:-` does and also assigns `d` to v. Afterwards v really holds `d`, so later checks see a value.'),
          F(defTable({ 3: 'on', 4: 'on' }), '`${v:+a}` gives `a` only when v is set and not empty, the reverse of `:-`. `${v:?msg}` prints an error and stops when v is unset or empty, which suits a required argument.'),
          F(term(['[d] [d] []', '[d] [] []', '[x] [x] [a]']), 'The live command runs the three states in turn. Each line is one column of the table above.')
        ]
      }
    ]
  });

  /* ── 5. Pipelines and subshells ───────────────────────────── */
  createShellSim({
    id: 'sim-subshell-vars',
    title: 'Why a variable set in a pipeline disappears',
    blurb: 'Every part of a pipeline runs in its own process, so a `while` loop at the end of a pipe changes a copy of the variables. Here are three ways to keep the change.',
    slugs: ['case-subshells-and-vanishing-variables', 'reading-input-with-read'],
    presets: [
      {
        label: 'echo x | while read l; do n=1; done',
        live: 'unset n; echo x | while read l; do n=1; done; echo "n=${n-unset}"',
        frames: [
          F(flow([{ label: 'echo x', sub: 'part 1', state: 'dim' }, { label: 'while read l; do n=1; done', sub: 'part 2', arrow: '|', state: 'on' }]), 'The `|` makes a pipeline. Bash starts each part of a pipeline in its own process, and the loop is one of those parts.'),
          F(stack('Processes', [{ key: 'bash', label: 'interactive shell: n unset' }, { key: 'echo', label: 'child 1: runs echo, writes to the pipe' }, { key: 'bash', label: 'child 2: the loop sets n=1 in its own memory', state: 'on' }]), 'The `n=1` changes child 2’s copy of the variables. The shell that prints the result never sees that assignment.'),
          F(facts([['n in the shell', 'unset'], ['n in child 2', '1, until the child exits']]), 'When the pipeline finishes, child 2 exits and takes its copy with it. Nothing is merged back into the parent.'),
          F(term(['$ unset n; echo x | while read l; do n=1; done', '$ echo "n=${n-unset}"', 'n=unset']), 'The result is `n=unset`. The loop worked; the variable only lived inside the child.')
        ]
      },
      {
        label: 'lastpipe: last part stays in the shell',
        live: "bash -c 'shopt -s lastpipe; echo x | while read l; do n=1; done; echo \"n=${n-unset}\"'",
        frames: [
          F(table(['pipeline part', 'where it runs'], [['echo x', 'child process'], ['while read ... (last part)', 'child by default; current shell with lastpipe']], { 1: 'on' }), 'The `lastpipe` option, available since bash 4.2, runs the last part of a pipeline in the current shell.'),
          F(stack('Processes with lastpipe', [{ key: 'bash', label: 'current shell: runs the loop, n=1 stays', state: 'on' }, { key: 'echo', label: 'child: runs echo x into the pipe' }]), 'It only has an effect when job control is off, which is true in a script or `bash -c` but not in an interactive terminal.'),
          F(term(["$ bash -c 'shopt -s lastpipe; echo x | while read l; do n=1; done; echo \"n=${n-unset}\"'", 'n=1']), 'The interactive shell has job control on, so the same line typed at the prompt still prints `n=unset`. Test it inside `bash -c` or a script.')
        ]
      },
      {
        label: 'Process substitution keeps the loop in the shell',
        live: "bash -c 'while read l; do n=1; done < <(echo x); echo \"n=${n-unset}\"'",
        frames: [
          F(stack('Processes', [{ key: 'bash', label: 'current shell: runs the loop, reads from /dev/fd/63', state: 'on' }, { key: 'echo', label: 'child: runs echo x, writes to the other end' }]), '`< <(cmd)` starts `cmd` in a child and gives the loop a file name to read from. The loop is not part of a pipeline, so it stays in the current shell.'),
          F(term(['$ while read l; do n=1; done < <(echo x)', '$ echo "n=${n-unset}"', 'n=1']), 'Same data, same loop, but the `n=1` reaches the shell.'),
          F(table(['fix', 'loop runs in the shell?'], [['cmd | while ... (default)', 'no'], ['lastpipe, in bash -c or a script', 'yes, last part only'], ['while ... done < <(cmd)', 'yes'], ['while ... done < file', 'yes, once the data is in a file']], { 0: 'err' }), 'The default pipeline is the one that loses the variable. Process substitution is bash and not POSIX sh, so use `done < file` in plain sh scripts.')
        ]
      }
    ]
  });

  /* ── 6. set -e exceptions and trap cleanup ────────────────── */
  const EXC = [
    ['plain failing command', 'exits the shell'],
    ['if or while condition', 'does not exit'],
    ['left side of && or ||', 'does not exit; the command after the last operator still does'],
    ['command negated with !', 'does not exit'],
    ['function body, when f runs in such a context', 'does not exit']
  ];
  const excTable = hi => table(['context', 'set -e effect'], EXC, hi);

  createShellSim({
    id: 'sim-errexit-traps',
    title: 'set -e exceptions and trap cleanup',
    blurb: '`set -e` stops a script when a command fails, but it skips a few contexts. A trap runs cleanup on exit, and the order of EXIT, ERR and INT decides what runs when.',
    slugs: ['errexit-nounset-pipefail', 'when-set-e-does-not-exit', 'trap-and-cleanup', 'temporary-files-with-mktemp'],
    presets: [
      {
        label: 'Where set -e does not exit',
        live: `bash -c 'set -e; if false; then echo no; fi; echo "after if"; false || echo "after ||"; ! false; echo "after !"; f() { false; echo "inside f"; }; f || echo "f failed"; false; echo "never printed"'`,
        frames: [
          F(excTable({ 0: 'err' }), '`set -e` ends the shell when a command fails. The rows below are the exceptions; the first row is the default rule.'),
          F(excTable({ 1: 'on' }), 'An `if`, `while` or `until` condition is a test. Its failure is an expected answer, so the shell goes on to the body or past the loop.'),
          F(excTable({ 2: 'on' }), 'In `a || b`, a failing `a` is the reason `b` runs. The exemption covers each command in the list except the one after the final operator.'),
          F(excTable({ 3: 'on' }), 'A command negated with `!` does not trigger `set -e`, so `! false` continues.'),
          F(excTable({ 4: 'on' }), 'Inside a function running in one of those contexts, errexit is off for every command in its body. So `f || handle` can hide a failure in the middle of `f`.'),
          F(term(["$ bash -c '... f || echo \"f failed\"; false; echo \"never printed\"'", 'after if', 'after ||', 'after !', 'inside f']), 'The last `false` is a plain failing command, so the shell exits there. `never printed` and `f failed` are missing from the output, as the rules predict.')
        ]
      },
      {
        label: 'Pipelines without pipefail',
        live: "bash -c 'set -e; false | true; echo \"pipeline survived: $?\"; set -o pipefail; false | true; echo \"not reached\"'",
        frames: [
          F(flow([{ label: 'false', sub: 'status 1', state: 'err' }, { label: 'true', sub: 'status 0', state: 'done', arrow: '|' }]) + facts([['pipeline status', '0']]), 'A pipeline returns the status of its last command. The failure of `false` is invisible to `set -e`.'),
          F(term(['$ set -e', '$ false | true; echo "pipeline survived: $?"', 'pipeline survived: 0']), 'Without `pipefail` the script carries on as if the pipeline had worked.'),
          F(flow([{ label: 'false', sub: 'status 1', state: 'err' }, { label: 'true', sub: 'status 0', arrow: '|' }, { label: 'pipeline status', sub: '1 with pipefail', state: 'err', arrow: '→' }]), 'With `set -o pipefail` the pipeline returns the last non-zero status, here 1. `set -e` stops the script on that line, so `not reached` never prints.')
        ]
      },
      {
        label: 'mktemp, EXIT, ERR and INT order',
        live: `bash -c 'set -e; t=$(mktemp); trap "echo cleanup \\$t; rm -f \\$t" EXIT; trap "echo ERR trap fired" ERR; echo data > "$t"; false'`,
        frames: [
          F(term(['$ t=$(mktemp)', '$ echo "$t"', '/tmp/tmp.Xa7Kq2']), '`mktemp` creates a new empty file with mode 600 and prints its name. The random name stops another user from predicting it and creating a symlink first. The name shown is an example.'),
          F(stack('Traps set in the script', [{ key: 'EXIT', label: 'runs when the shell exits, for any reason' }, { key: 'ERR', label: 'runs when a command fails, before the exit under set -e' }, { key: 'INT', label: 'runs on Ctrl+C (SIGINT)', state: 'dim' }]), 'The trap text expands `$t` only when the trap runs, not when it is set. So the EXIT trap removes whichever file the shell created.'),
          F(term([{ t: '$ echo data > "$t"', state: 'done' }, { t: '$ false', state: 'on' }, { t: 'ERR trap fired', state: 'err' }]), 'Under `set -e`, `false` fails. The ERR trap runs first, while the shell is still alive.'),
          F(term(['cleanup /tmp/tmp.Xa7Kq2']) + facts([['exit status', '1'], ['temp file', 'removed by the EXIT trap']]), 'Then the shell exits with status 1. The EXIT trap runs on every exit path, so cleanup still happens after an error.'),
          F(stack('Ctrl+C during the same script', [{ key: 'INT', label: 'INT trap runs: exit 130', state: 'on' }, { key: 'EXIT', label: 'runs because exit was called, so cleanup still happens' }]), 'A handler for INT that calls `exit 130` leads to the EXIT trap as well. The status 130 is 128 plus SIGINT (2).')
        ]
      }
    ]
  });
})();
