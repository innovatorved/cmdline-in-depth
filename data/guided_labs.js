// Command Line In Depth: guided terminal labs keyed by unit slug.
// Each step's `setup` and `check` run as root inside the lab machine; `check`
// passes on exit 0 and its stdout is shown to the learner when it fails.
// Checks cannot see the learner's shell state (variables, aliases), so every
// step asks for evidence written under /workspace.
window.GUIDED_LABS = window.GUIDED_LABS_DATA = {
  "what-happens-when-you-type-a-command": {
    title: "Trace one command from keypress to kernel",
    summary: "Find your terminal, your shell process, and the execve call that starts a program.",
    steps: [
      {
        id: "tty",
        title: "Name your terminal",
        instructions: ["Every interactive shell reads from a terminal device. Print yours and save it:", "```bash\ntty > tty.txt\n```"],
        hint: "`tty` prints the device connected to standard input, such as `/dev/pts/0`.",
        check: 'grep -Eqx "/dev/pts/[0-9]+" /workspace/tty.txt 2>/dev/null || { echo "tty.txt should contain a path like /dev/pts/0"; exit 1; }'
      },
      {
        id: "shell-pid",
        title: "Find the shell's process",
        instructions: ["`$$` expands to the process ID of the shell itself. Save it:", "```bash\necho $$ > shell-pid.txt\n```", "Then run `ps -o pid,ppid,tty,comm` and notice that `ps` is a child of that PID."],
        hint: "Write only the number. `echo $$ > shell-pid.txt` does exactly that.",
        check: 'p=$(tr -d "[:space:]" 2>/dev/null < /workspace/shell-pid.txt); case "$p" in ""|*[!0-9]*) echo "shell-pid.txt should contain one number"; exit 1;; esac; test "$(cat /proc/$p/comm 2>/dev/null)" = bash || { echo "PID $p is not a running bash process"; exit 1; }'
      },
      {
        id: "execve",
        title: "Catch the execve",
        instructions: ["Running `ls` makes the kernel replace a process image with the `ls` program. Record the system call that does it:", "```bash\nstrace -e trace=execve -o trace.txt ls\n```", "Open `trace.txt` and find the line that starts with `execve(`."],
        hint: "`-o trace.txt` sends strace's report to the file instead of the terminal.",
        check: 'grep -Eq "^execve\\(\\"[^\\"]*/ls\\"" /workspace/trace.txt 2>/dev/null || { echo "trace.txt should contain an execve line for ls"; exit 1; }'
      }
    ]
  },

  "terminals-ttys-and-ptys": {
    title: "Inspect your pseudo-terminal",
    summary: "Read the line discipline settings, see the file descriptors wired to the pty, and end input with Ctrl-D.",
    steps: [
      {
        id: "stty",
        title: "Read the line discipline settings",
        instructions: ["The kernel's terminal line discipline decides which keys become signals. Save its settings:", "```bash\nstty -a > stty.txt\n```", "Find the line that maps `intr` to `^C`."],
        hint: "`stty -a` prints every setting of the terminal on standard input.",
        check: 'grep -q "intr = ^C" /workspace/stty.txt 2>/dev/null || { echo "stty.txt should contain the output of stty -a"; exit 1; }'
      },
      {
        id: "fds",
        title: "See the wiring",
        instructions: ["Standard input, output and error of your shell all point at the pty. List them:", "```bash\nls -l /proc/$$/fd > fds.txt\n```"],
        hint: "`/proc/$$/fd` holds one symlink per open file descriptor of the shell.",
        check: 'grep -Eq " 0 -> /dev/pts/[0-9]+" /workspace/fds.txt 2>/dev/null || { echo "fds.txt should show fd 0 pointing at /dev/pts/N"; exit 1; }'
      },
      {
        id: "eof",
        title: "End input with Ctrl-D",
        instructions: ["Run `cat > notes.txt`, type a line or two, then press **Ctrl-D** on an empty line.", "Ctrl-D is not a signal: the line discipline hands `cat` a zero-byte read, which `cat` treats as end of file."],
        hint: "If the cursor sits after text, press Enter first, then Ctrl-D.",
        check: 'test -s /workspace/notes.txt || { echo "notes.txt is empty. Type some text before Ctrl-D."; exit 1; }'
      }
    ]
  },

  "shell-read-parse-execute-loop": {
    title: "Watch the shell split and expand",
    summary: "Use quoting, brace expansion and tilde expansion, and check exactly which words reach the program.",
    steps: [
      {
        id: "quoted",
        title: "One word with a space",
        instructions: ["Create a single file whose name is `my notes.txt`, space included.", "Without quotes, the shell splits that into two words and creates two files."],
        hint: "`touch 'my notes.txt'` keeps the space inside one word.",
        check: 'test -f "/workspace/my notes.txt" || { echo "No file named \\"my notes.txt\\" (with the space) in /workspace"; exit 1; }'
      },
      {
        id: "braces",
        title: "Brace expansion",
        instructions: ["Create `day1.log` through `day5.log` with a single short command, letting the shell generate the names."],
        hint: "`touch day{1..5}.log` expands to five words before `touch` runs.",
        check: 'for i in 1 2 3 4 5; do test -f /workspace/day$i.log || { echo "day$i.log is missing"; exit 1; }; done'
      },
      {
        id: "tilde",
        title: "Expansion order",
        instructions: ["Brace expansion happens before tilde expansion. Save what the shell turns `~/{a,b}` into:", "```bash\necho ~/{a,b} > expanded.txt\n```", "Run it again with `set -x` first to watch the expanded command, and `set +x` to stop."],
        hint: "Your home directory in the lab is `/workspace`.",
        check: 'h=$(getent passwd user | cut -d: -f6); test "$(cat /workspace/expanded.txt 2>/dev/null)" = "$h/a $h/b" || { echo "expanded.txt should contain: $h/a $h/b"; exit 1; }'
      }
    ]
  },

  "builtins-programs-aliases-functions": {
    title: "Ask the shell what a name means",
    summary: "Classify names with type, find both versions of echo, and write a function of your own.",
    steps: [
      {
        id: "type-a",
        title: "Two echos",
        instructions: ["`echo` exists both inside bash and as a program on disk. List every match:", "```bash\ntype -a echo > echo.txt\n```"],
        hint: "`type -a` reports every alias, function, builtin and file for a name, in lookup order.",
        check: 'grep -q "echo is a shell builtin" /workspace/echo.txt 2>/dev/null && grep -Eq "echo is /(usr/)?bin/echo" /workspace/echo.txt || { echo "echo.txt should list the builtin and /bin/echo"; exit 1; }'
      },
      {
        id: "type-t",
        title: "One word per kind",
        instructions: ["Classify four names at once and save the result:", "```bash\ntype -t cd ls [[ printf > kinds.txt\n```", "Predict the four words before you look."],
        hint: "`type -t` prints one of: alias, keyword, function, builtin, file.",
        check: 'test "$(tr "\\n" " " 2>/dev/null < /workspace/kinds.txt)" = "builtin file keyword builtin " || { echo "kinds.txt should read: builtin, file, keyword, builtin (one per line)"; exit 1; }'
      },
      {
        id: "function",
        title: "Write a function",
        instructions: ["Create `funcs.sh` that defines a function `greet` so that `greet world` prints exactly `hello, world`.", "Load it into your shell with `source funcs.sh`, then run `type greet`."],
        hint: "`greet() { echo \"hello, $1\"; }` inside funcs.sh. `$1` is the first argument.",
        check: 'out=$(cd /workspace && bash -c ". ./funcs.sh && greet world" 2>&1); test "$out" = "hello, world" || { echo "greet world printed: $out"; exit 1; }'
      }
    ]
  },

  "arguments-options-and-conventions": {
    title: "Control exactly what reaches argv",
    summary: "Remove a file that looks like an option, pass precise arguments, and use a GNU long option.",
    steps: [
      {
        id: "dash-file",
        title: "Remove the file named -n",
        setup: 'cd /workspace && touch ./-n keep.txt && chown user:user ./-n keep.txt',
        instructions: ["There is a file named `-n` in `/workspace`. Delete it, and only it.", "`rm -n` fails because `rm` reads `-n` as an option."],
        hint: "`--` ends the options, so `rm -- -n` works. So does `rm ./-n`.",
        check: 'test ! -e /workspace/-n || { echo "-n still exists"; exit 1; }; test -e /workspace/keep.txt || { echo "keep.txt was deleted too"; exit 1; }'
      },
      {
        id: "argv",
        title: "Exactly three arguments",
        setup: 'printf "%s\\n" "#!/bin/sh" "for a in \\"\\$@\\"; do printf \\"[%s]\\\\n\\" \\"\\$a\\"; done" > /workspace/showargs && chmod 755 /workspace/showargs && chown user:user /workspace/showargs',
        instructions: ["`./showargs` prints each argument it receives in brackets. Make it receive exactly these three arguments: `a b` (with the space), `-c`, and `d`. Save the output:", "```bash\n./showargs ... > args.txt\n```"],
        hint: "Quote the first argument: `./showargs 'a b' -c d > args.txt`.",
        check: 'test "$(cat /workspace/args.txt 2>/dev/null)" = "$(printf "[a b]\\n[-c]\\n[d]")" || { echo "args.txt should contain [a b], [-c] and [d] on three lines"; exit 1; }'
      },
      {
        id: "long-option",
        title: "A GNU long option",
        setup: 'mkdir -p /workspace/sizes && cd /workspace/sizes && head -c 10 /dev/zero > small && head -c 5000 /dev/zero > big && head -c 900 /dev/zero > mid && chown -R user:user /workspace/sizes',
        instructions: ["List the files in `sizes/`, one name per line, largest first, using the long option `--sort`. Save it as `sorted.txt`.", "Check `ls --help` for the values `--sort` accepts."],
        hint: "`ls -1 --sort=size sizes > sorted.txt`",
        check: 'test "$(tr "\\n" " " 2>/dev/null < /workspace/sorted.txt)" = "big mid small " || { echo "sorted.txt should list big, mid, small"; exit 1; }'
      }
    ]
  },

  "reading-man-pages-and-help": {
    title: "Find answers without a search engine",
    summary: "Use the help builtin, --help output, and man page sections to answer real questions.",
    steps: [
      {
        id: "help-cd",
        title: "Ask a builtin",
        instructions: ["`cd` is a builtin, so its documentation lives in bash: run `help cd`.", "Which option makes `cd` use the physical directory structure without following symbolic links? Write just the option (for example `-X`) into `cd-option.txt`."],
        hint: "Look for the line that mentions \"physical directory structure\".",
        check: 'v=$(tr -d "[:space:]" 2>/dev/null < /workspace/cd-option.txt); test "$v" = "-P" || { echo "Not quite. Read help cd again."; exit 1; }'
      },
      {
        id: "ls-help",
        title: "Ask a program",
        instructions: ["`ls` is a program, so it documents itself with `--help`.", "Find the long option that prints sizes like `1K 234M 2G`, and write it (for example `--some-option`) into `ls-option.txt`."],
        hint: "`ls --help | grep -i human`",
        check: 'v=$(tr -d "[:space:]" 2>/dev/null < /workspace/ls-option.txt); test "$v" = "--human-readable" || { echo "Not quite. Search ls --help for human."; exit 1; }'
      },
      {
        id: "section",
        title: "Pick the manual section",
        instructions: ["On a full system, `man open` could show a command or the system call. Which manual section documents system calls such as `openat` and `read`? Write the section number into `section.txt`."],
        hint: "Section 1 is commands, 3 is library functions.",
        check: 'test "$(tr -d "[:space:]" 2>/dev/null < /workspace/section.txt)" = 2 || { echo "Not quite. Commands are section 1 and library calls section 3."; exit 1; }'
      }
    ]
  },

  "system-calls-the-kernel-boundary": {
    title: "Watch programs talk to the kernel",
    summary: "Trace the openat, read and write calls behind cat, count syscalls, and catch an ENOENT.",
    steps: [
      {
        id: "cat-trace",
        title: "Trace cat",
        setup: 'echo "hello from a file" > /workspace/hello.txt && chown user:user /workspace/hello.txt',
        instructions: ["Trace every system call `cat` makes while printing `hello.txt`:", "```bash\nstrace -o cat-trace.txt cat hello.txt\n```", "In `cat-trace.txt`, find the `openat` of hello.txt, the `read` of its bytes, and the `write(1, ...)` to your terminal."],
        hint: "strace's own report goes to the file, while cat's output still reaches the terminal.",
        check: 'f=/workspace/cat-trace.txt; grep -q "openat(.*hello.txt" $f 2>/dev/null && grep -q "^write(1, \\"hello from a file" $f || { echo "cat-trace.txt should show cat opening hello.txt and writing it to fd 1"; exit 1; }'
      },
      {
        id: "summary",
        title: "Count the calls",
        instructions: ["Let strace count instead of list. Summarize a recursive listing:", "```bash\nstrace -c -o summary.txt ls -R /usr/share > /dev/null\n```", "Which system call reads directory entries?"],
        hint: "`-c` prints a table of calls, counts and errors when the program exits.",
        check: 'grep -q "getdents64" /workspace/summary.txt 2>/dev/null && grep -q "total" /workspace/summary.txt || { echo "summary.txt should hold an strace -c table for ls -R"; exit 1; }'
      },
      {
        id: "enoent",
        title: "Catch the error at the source",
        instructions: ["`cat /nope` prints \"No such file or directory\". Find where that message comes from:", "```bash\nstrace -e trace=openat -o enoent.txt cat /nope\n```"],
        hint: "The kernel returns -1 with errno ENOENT, and cat turns that into the message.",
        check: 'grep -q "\\"/nope\\".*ENOENT" /workspace/enoent.txt 2>/dev/null || { echo "enoent.txt should show openat of /nope failing with ENOENT"; exit 1; }'
      }
    ]
  },

  "exit-status-basics": {
    title: "Read and produce exit statuses",
    summary: "Capture $?, see 127 and PIPESTATUS, and write a script whose exit status means something.",
    steps: [
      {
        id: "ls-status",
        title: "Save a failure status",
        instructions: ["Run `ls /nope`, then immediately save its exit status:", "```bash\nls /nope; echo $? > status.txt\n```"],
        hint: "`$?` holds the status of the most recent command, so nothing can run in between.",
        check: 'test "$(tr -d "[:space:]" 2>/dev/null < /workspace/status.txt)" = 2 || { echo "status.txt should hold the exit status of ls /nope"; exit 1; }'
      },
      {
        id: "not-found",
        title: "Command not found",
        instructions: ["Run a command that does not exist, such as `nosuchcmd`, and save its exit status into `notfound.txt`."],
        hint: "`nosuchcmd; echo $? > notfound.txt`",
        check: 'test "$(tr -d "[:space:]" 2>/dev/null < /workspace/notfound.txt)" = 127 || { echo "notfound.txt should hold the status bash uses for command not found"; exit 1; }'
      },
      {
        id: "pipestatus",
        title: "Every status in a pipeline",
        instructions: ["`$?` only reports the last command of a pipeline. Save all of them:", "```bash\nfalse | true; echo \"${PIPESTATUS[@]}\" > pipestatus.txt\n```"],
        hint: "PIPESTATUS is an array with one entry per pipeline stage.",
        check: 'test "$(cat /workspace/pipestatus.txt 2>/dev/null)" = "1 0" || { echo "pipestatus.txt should contain: 1 0"; exit 1; }'
      },
      {
        id: "script",
        title: "A script that reports",
        instructions: ["Write `isfile.sh` so that `bash isfile.sh PATH` exits 0 when PATH is a regular file and 1 otherwise. It doesn't need to print anything."],
        hint: "A script's status is that of its last command: `[ -f \"$1\" ]` is enough.",
        check: 'cd /workspace && bash isfile.sh /etc/passwd || { echo "isfile.sh /etc/passwd should exit 0"; exit 1; }; bash isfile.sh /nope; test $? -eq 1 || { echo "isfile.sh /nope should exit 1"; exit 1; }; bash isfile.sh /etc; test $? -eq 1 || { echo "isfile.sh /etc (a directory) should exit 1"; exit 1; }'
      }
    ]
  },

  "case-linux-kernel-in-the-browser": {
    title: "Investigate the machine you're on",
    summary: "Identify the kernel, CPU count and filesystems of the lab machine from inside it.",
    steps: [
      {
        id: "kernel",
        title: "Which kernel?",
        instructions: ["Save the kernel release into `kernel.txt`:", "```bash\nuname -r > kernel.txt\n```", "Then read `/proc/version` to see what compiled it."],
        hint: "`uname -r` prints only the release, such as `7.3.4+`.",
        check: 'test "$(cat /workspace/kernel.txt 2>/dev/null)" = "$(uname -r)" || { echo "kernel.txt should contain the output of uname -r"; exit 1; }'
      },
      {
        id: "cpus",
        title: "How many CPUs?",
        instructions: ["Write the number of CPUs the kernel sees into `cpus.txt`."],
        hint: "`nproc > cpus.txt`, or count the `processor` lines in /proc/cpuinfo.",
        check: 'test "$(tr -d "[:space:]" 2>/dev/null < /workspace/cpus.txt)" = "$(nproc)" || { echo "cpus.txt should contain the CPU count"; exit 1; }'
      },
      {
        id: "rootfs",
        title: "What is / made of?",
        instructions: ["Run `mount` and find two things: the filesystem type mounted on `/`, and the device that holds the read-only distro image.", "Write the type into `rootfs.txt` and the device path (it starts with `/dev/`) into `device.txt`."],
        hint: "Look for the line ending in `type erofs (ro,...)` for the device, and the line `... on / type ...` for the root.",
        check: 'test "$(tr -d "[:space:]" 2>/dev/null < /workspace/rootfs.txt)" = "$(awk \'$2=="/"{t=$3} END{print t}\' /proc/mounts)" || { echo "rootfs.txt should hold the filesystem type of /"; exit 1; }; test "$(tr -d "[:space:]" 2>/dev/null < /workspace/device.txt)" = "$(awk \'$3=="erofs"{print $1; exit}\' /proc/mounts)" || { echo "device.txt should hold the device of the erofs mount"; exit 1; }'
      }
    ]
  },

  "build-command-explainer": {
    title: "Build the explain script",
    summary: "Write /workspace/explain, a script that reports what kind of command each name is.",
    steps: [
      {
        id: "skeleton",
        title: "An executable script",
        instructions: ["Create `explain` in `/workspace` with a `#!/usr/bin/env bash` shebang and make it executable with `chmod +x explain`."],
        hint: "The first line must start with `#!`, and `ls -l explain` should show `x` bits.",
        check: 'f=/workspace/explain; test -f $f || { echo "explain does not exist yet"; exit 1; }; head -n1 $f | grep -q "^#!" || { echo "The first line needs a shebang"; exit 1; }; test -x $f || { echo "explain is not executable. Run chmod +x explain"; exit 1; }'
      },
      {
        id: "kinds",
        title: "Report the kind",
        instructions: ["For every name given, `./explain` prints a line that includes the name and its kind from `type -t`. For files, include the path from `command -v`.", "Try `./explain cd ls printf '[['`."],
        hint: "Loop with `for name in \"$@\"`, and call `type -t \"$name\"` inside.",
        check: 'out=$(cd /workspace && ./explain cd ls "[[" 2>&1); echo "$out" | grep "cd" | grep -q builtin || { echo "The cd line should say builtin. Got: $out"; exit 1; }; echo "$out" | grep -q "$(command -v ls)" || { echo "The ls line should include its path $(command -v ls)"; exit 1; }; echo "$out" | grep -q keyword || { echo "[[ should be reported as a keyword"; exit 1; }'
      },
      {
        id: "status",
        title: "A meaningful exit status",
        instructions: ["`./explain` exits 0 when every name was found and 1 when any name was not. Try `./explain ls nosuchcmd; echo $?`."],
        hint: "Keep a variable such as `status=0`, set it to 1 when `type -t` finds nothing, and `exit \"$status\"` at the end.",
        check: 'cd /workspace && ./explain cd ls >/dev/null 2>&1 || { echo "./explain cd ls should exit 0"; exit 1; }; ./explain ls nosuchcmd >/dev/null 2>&1; test $? -eq 1 || { echo "./explain ls nosuchcmd should exit 1"; exit 1; }'
      }
    ]
  },

  "filesystem-hierarchy": {
    "title": "Map the top of the filesystem",
    "summary": "List the root directory, read the kernel version from /proc, and identify the distribution from /etc.",
    "steps": [
      {
        "id": "top-level",
        "title": "List the top level",
        "instructions": [
          "Save the names in the root directory to a file, one name per line:",
          "```bash\nls -1 / > top-level.txt\n```",
          "Compare the names with the table of directories in the lesson."
        ],
        "hint": "ls -1 prints one name per line, and the redirection saves the output in /workspace.",
        "check": "cd /workspace\nfor d in etc usr proc var tmp dev; do\n  grep -qx \"$d\" top-level.txt 2>/dev/null || { echo \"top-level.txt should list $d\"; exit 1; }\ndone"
      },
      {
        "id": "version",
        "title": "Read the kernel version",
        "instructions": [
          "The file under /proc is generated by the kernel when you read it. Save its contents:",
          "```bash\ncat /proc/version > kernel.txt\n```"
        ],
        "hint": "cat /proc/version prints one line that starts with the words Linux version.",
        "check": "cd /workspace\ngrep -q \"^Linux version \" kernel.txt 2>/dev/null || { echo \"kernel.txt should start with Linux version\"; exit 1; }"
      },
      {
        "id": "distro",
        "title": "Identify the distribution",
        "instructions": [
          "The file /etc/os-release describes the userland. Save its ID line:",
          "```bash\ngrep '^ID=' /etc/os-release > distro.txt\n```"
        ],
        "hint": "The line you want begins with ID= and is the only such line in the file.",
        "check": "cd /workspace\ngrep -qx \"ID=alpine\" distro.txt 2>/dev/null || { echo \"distro.txt should contain the line ID=alpine\"; exit 1; }"
      }
    ]
  },

  "absolute-relative-and-dot-paths": {
    "title": "Name one directory three ways",
    "summary": "Create a nested directory, resolve a path with dot segments, and express it relative to /workspace.",
    "steps": [
      {
        "id": "make-tree",
        "title": "Create nested directories",
        "instructions": [
          "Create a directory three levels deep with one command:",
          "```bash\ncd /workspace\nmkdir -p demo/a/b\n```"
        ],
        "hint": "mkdir -p creates every missing parent directory in the path.",
        "check": "test -d /workspace/demo/a/b || { echo \"demo/a/b should exist under /workspace\"; exit 1; }"
      },
      {
        "id": "canonical",
        "title": "Resolve a path with dot segments",
        "instructions": [
          "Ask realpath for the canonical absolute form of a path that goes up and back down. Save the result:",
          "```bash\nrealpath -m /workspace/demo/./a/../a/b > /workspace/canonical.txt\n```"
        ],
        "hint": "realpath removes the dot segments. -m accepts names even if some parts are missing.",
        "check": "test \"$(cat /workspace/canonical.txt 2>/dev/null)\" = \"/workspace/demo/a/b\" || { echo \"canonical.txt should contain /workspace/demo/a/b\"; exit 1; }"
      },
      {
        "id": "relative",
        "title": "Express the path relative to /workspace",
        "instructions": [
          "Ask realpath for the same directory as a path relative to /workspace:",
          "```bash\nrealpath --relative-to=/workspace /workspace/demo/a/../a/b > /workspace/relative.txt\n```"
        ],
        "hint": "The --relative-to option takes the base directory as its argument.",
        "check": "test \"$(cat /workspace/relative.txt 2>/dev/null)\" = \"demo/a/b\" || { echo \"relative.txt should contain demo/a/b\"; exit 1; }"
      }
    ]
  },

  "cd-pwd-and-the-working-directory": {
    "title": "Track the working directory",
    "summary": "Record your directory, compare logical and physical paths through a link, and return with cd -.",
    "steps": [
      {
        "id": "where",
        "title": "Record where you are",
        "instructions": [
          "Make a directory, move into it, and save the output of pwd in /workspace:",
          "```bash\ncd /workspace\nmkdir -p demo/a\ncd demo/a\npwd > /workspace/where.txt\n```"
        ],
        "hint": "pwd prints the absolute path of the directory you are in.",
        "check": "test \"$(cat /workspace/where.txt 2>/dev/null)\" = \"/workspace/demo/a\" || { echo \"where.txt should contain /workspace/demo/a\"; exit 1; }"
      },
      {
        "id": "physical",
        "title": "Compare logical and physical paths",
        "instructions": [
          "Create a symbolic link to the directory and move into the link. Save both views of the current directory:",
          "```bash\ncd /workspace\nln -sfn /workspace/demo/a shortcut\ncd shortcut\npwd > /workspace/logical.txt\npwd -P > /workspace/physical.txt\n```"
        ],
        "hint": "The logical path keeps the name you used. The -P option resolves the link.",
        "check": "test \"$(cat /workspace/logical.txt 2>/dev/null)\" = \"/workspace/shortcut\" || { echo \"logical.txt should contain /workspace/shortcut\"; exit 1; }\ntest \"$(cat /workspace/physical.txt 2>/dev/null)\" = \"/workspace/demo/a\" || { echo \"physical.txt should contain /workspace/demo/a\"; exit 1; }"
      },
      {
        "id": "back",
        "title": "Return with cd minus",
        "instructions": [
          "Go to /tmp, then return with cd -, and save the directory you are in:",
          "```bash\ncd /workspace\ncd /tmp\ncd -\npwd > /workspace/back.txt\n```"
        ],
        "hint": "cd - goes back to the directory you were in before the last cd.",
        "check": "test \"$(cat /workspace/back.txt 2>/dev/null)\" = \"/workspace\" || { echo \"back.txt should contain /workspace\"; exit 1; }"
      }
    ]
  },

  "listing-files-with-ls": {
    "title": "Read ls output three ways",
    "summary": "Produce a long listing, reveal hidden entries, and sort by size.",
    "steps": [
      {
        "id": "long",
        "title": "Make a long listing",
        "setup": "cd /workspace\nmkdir -p listing\nprintf 'alpha\\n' > listing/a.txt\nprintf 'bravo bravo bravo\\n' > listing/b.txt\n: > listing/.hidden\n",
        "instructions": [
          "The directory listing holds two files and one hidden file. Save the long listing:",
          "```bash\nls -l listing > long.txt\n```"
        ],
        "hint": "Each line of the long listing ends with the name of one entry.",
        "check": "cd /workspace\ngrep -q \"^-.* a.txt$\" long.txt 2>/dev/null || { echo \"long.txt should list a.txt in long format\"; exit 1; }\ngrep -q \"^-.* b.txt$\" long.txt 2>/dev/null || { echo \"long.txt should list b.txt in long format\"; exit 1; }"
      },
      {
        "id": "all",
        "title": "Show hidden entries",
        "instructions": [
          "Save a listing that includes hidden entries and the dot entries:",
          "```bash\nls -la listing > all.txt\n```"
        ],
        "hint": "The -a option includes names that start with a dot.",
        "check": "cd /workspace\ngrep -q \"[.]hidden$\" all.txt 2>/dev/null || { echo \"all.txt should include .hidden\"; exit 1; }\ngrep -q \" [.][.]$\" all.txt 2>/dev/null || { echo \"all.txt should include the .. entry\"; exit 1; }"
      },
      {
        "id": "by-size",
        "title": "Sort by size",
        "instructions": [
          "Save a long listing sorted by size, largest first:",
          "```bash\nls -lS listing > by-size.txt\n```"
        ],
        "hint": "The -S option sorts by size with the largest entry first.",
        "check": "cd /workspace\nfirst=$(grep -v \"^total\" by-size.txt 2>/dev/null | head -n 1)\ncase \"$first\" in\n  *\" b.txt\") ;;\n  *) echo \"b.txt should be the first entry in by-size.txt\"; exit 1 ;;\nesac"
      }
    ]
  },

  "inodes-and-directory-entries": {
    "title": "See an inode and a second name",
    "summary": "Read an inode number, then create a hard link and confirm that both names share it.",
    "steps": [
      {
        "id": "inode-number",
        "title": "Read the inode number",
        "setup": "cd /workspace\nmkdir -p inodes\nprintf 'original\\n' > inodes/original.txt\n",
        "instructions": [
          "Print the inode number of the file, together with its name:",
          "```bash\nls -i inodes/original.txt > inode.txt\n```"
        ],
        "hint": "ls -i puts the inode number in front of each entry.",
        "check": "cd /workspace\ngrep -Eq \"^[0-9]+ inodes/original.txt$\" inode.txt 2>/dev/null || { echo \"inode.txt should hold an inode number followed by inodes/original.txt\"; exit 1; }"
      },
      {
        "id": "hard-link",
        "title": "Create a hard link",
        "instructions": [
          "Create a second name for the same inode:",
          "```bash\nln inodes/original.txt inodes/alias.txt\n```",
          "Then run ls -li inodes to see that both names share one number."
        ],
        "hint": "ln without -s creates a hard link. Both names must show the same inode number.",
        "check": "cd /workspace\ntest -f inodes/alias.txt || { echo \"inodes/alias.txt should exist\"; exit 1; }\ntest \"$(stat -c %i inodes/original.txt)\" = \"$(stat -c %i inodes/alias.txt)\" || { echo \"the two names should share an inode\"; exit 1; }\ntest \"$(stat -c %h inodes/original.txt)\" = \"2\" || { echo \"the link count should be 2\"; exit 1; }"
      }
    ]
  },

  "hard-links-and-symlinks": {
    "title": "Build hard and symbolic links",
    "summary": "Create a hard link, a symbolic link, and a dangling link, and check each one.",
    "steps": [
      {
        "id": "hard",
        "title": "Create a hard link",
        "setup": "cd /workspace\nmkdir -p links\nprintf 'target data\\n' > links/target.txt\n",
        "instructions": [
          "Make a hard link named hard.txt to links/target.txt:",
          "```bash\nln links/target.txt links/hard.txt\n```"
        ],
        "hint": "Use ln with no -s option, and check the link count with stat -c %h.",
        "check": "cd /workspace\ntest -f links/hard.txt || { echo \"links/hard.txt should exist\"; exit 1; }\ntest \"$(stat -c %i links/target.txt)\" = \"$(stat -c %i links/hard.txt)\" || { echo \"hard.txt should share the inode of target.txt\"; exit 1; }"
      },
      {
        "id": "soft",
        "title": "Create a symbolic link",
        "instructions": [
          "Make a symbolic link named soft.txt whose target is the file name target.txt:",
          "```bash\ncd links\nln -s target.txt soft.txt\ncd ..\n```"
        ],
        "hint": "The target text is stored as written. Because the link is in links/, a name without a slash is resolved from links/.",
        "check": "cd /workspace\ntest -L links/soft.txt || { echo \"links/soft.txt should be a symbolic link\"; exit 1; }\ntest \"$(readlink links/soft.txt)\" = \"target.txt\" || { echo \"the link should store target.txt\"; exit 1; }\ngrep -q \"target data\" links/soft.txt || { echo \"reading the link should show the target data\"; exit 1; }"
      },
      {
        "id": "dangling",
        "title": "Create a dangling link",
        "instructions": [
          "Make a symbolic link to a file that does not exist:",
          "```bash\nln -s missing.txt links/dangling.txt\n```",
          "Check that the link exists but its target does not."
        ],
        "hint": "test -L is true for the link itself, and test -e follows the link and fails.",
        "check": "cd /workspace\ntest -L links/dangling.txt || { echo \"links/dangling.txt should be a symbolic link\"; exit 1; }\nif test -e links/dangling.txt; then echo \"the target of dangling.txt should be missing\"; exit 1; fi"
      }
    ]
  },

  "stat-timestamps-and-metadata": {
    "title": "Read metadata with stat",
    "summary": "Read a file size, identify a directory with a format string, and set an exact epoch time.",
    "steps": [
      {
        "id": "size",
        "title": "Read the size in bytes",
        "setup": "cd /workspace\nmkdir -p meta\nprintf 'hello world\\n' > meta/data.txt\n",
        "instructions": [
          "Save only the size of meta/data.txt in bytes:",
          "```bash\nstat -c %s meta/data.txt > size.txt\n```"
        ],
        "hint": "The format directive %s prints the size in bytes.",
        "check": "cd /workspace\ntest \"$(cat size.txt 2>/dev/null)\" = \"12\" || { echo \"size.txt should contain 12\"; exit 1; }"
      },
      {
        "id": "type",
        "title": "Identify the type",
        "instructions": [
          "Save the file type of the meta directory as a word:",
          "```bash\nstat -c %F meta > type.txt\n```"
        ],
        "hint": "The directive %F prints the type, such as regular file or directory.",
        "check": "cd /workspace\ntest \"$(cat type.txt 2>/dev/null)\" = \"directory\" || { echo \"type.txt should contain directory\"; exit 1; }"
      },
      {
        "id": "epoch",
        "title": "Set and read an exact time",
        "instructions": [
          "Set the modification time of meta/data.txt to the epoch second 1000000000, then save that value:",
          "```bash\ntouch -d @1000000000 meta/data.txt\nstat -c %Y meta/data.txt > epoch.txt\n```"
        ],
        "hint": "The at sign in front of a number tells touch -d to read seconds since the epoch.",
        "check": "cd /workspace\ntest \"$(stat -c %Y meta/data.txt)\" = \"1000000000\" || { echo \"meta/data.txt should have mtime 1000000000\"; exit 1; }\ntest \"$(cat epoch.txt 2>/dev/null)\" = \"1000000000\" || { echo \"epoch.txt should contain 1000000000\"; exit 1; }"
      }
    ]
  },

  "file-types-devices-fifos-sockets": {
    "title": "Find entries by type",
    "summary": "Create a named pipe, a symbolic link, and a regular file, then find each one by type.",
    "steps": [
      {
        "id": "fifo",
        "title": "Find the named pipe",
        "setup": "cd /workspace\nmkdir -p types\n: > types/regular.txt\nmkfifo types/pipe\nln -sfn regular.txt types/link\n",
        "instructions": [
          "The directory types holds a regular file, a named pipe, and a symbolic link. Save the names of the pipes:",
          "```bash\nfind types -maxdepth 1 -type p > fifos.txt\n```"
        ],
        "hint": "The find test -type p selects named pipes.",
        "check": "cd /workspace\ntest \"$(cat fifos.txt 2>/dev/null)\" = \"types/pipe\" || { echo \"fifos.txt should contain types/pipe\"; exit 1; }"
      },
      {
        "id": "device",
        "title": "Read the type of a device",
        "instructions": [
          "Save the type of /dev/null as a word:",
          "```bash\nstat -c %F /dev/null > device.txt\n```"
        ],
        "hint": "stat -c %F prints the file type. /dev/null is a device file.",
        "check": "cd /workspace\ntest \"$(cat device.txt 2>/dev/null)\" = \"character special file\" || { echo \"device.txt should contain character special file\"; exit 1; }"
      },
      {
        "id": "link",
        "title": "Find the symbolic link",
        "instructions": [
          "Save the names of the symbolic links in types:",
          "```bash\nfind types -maxdepth 1 -type l > links.txt\n```"
        ],
        "hint": "The find test -type l selects symbolic links.",
        "check": "cd /workspace\ntest \"$(cat links.txt 2>/dev/null)\" = \"types/link\" || { echo \"links.txt should contain types/link\"; exit 1; }"
      }
    ]
  },

  "build-tree-clone": {
    "title": "Build mytree.sh step by step",
    "summary": "Create a sample tree, then write a script that prints it with indentation and sorted entries.",
    "steps": [
      {
        "id": "sample",
        "title": "Create the sample tree",
        "instructions": [
          "Create this tree under /workspace: a.txt at the top, sub/b.txt, and sub/deeper/c.txt:",
          "```bash\ncd /workspace\nmkdir -p sample/sub/deeper\necho one > sample/a.txt\necho two > sample/sub/b.txt\necho three > sample/sub/deeper/c.txt\n```"
        ],
        "hint": "mkdir -p creates the nested directories in one command.",
        "check": "cd /workspace\ntest -f sample/a.txt && test -f sample/sub/b.txt && test -f sample/sub/deeper/c.txt || { echo \"the sample tree is incomplete\"; exit 1; }"
      },
      {
        "id": "script",
        "title": "Write mytree.sh",
        "instructions": [
          "Write /workspace/mytree.sh. It takes one directory argument and prints the entries under it. Sort them, indent each level by two spaces, add a slash after each directory, skip names that start with a dot, and recurse into directories that are not symbolic links.",
          "Start with a for loop over the directory glob, then move the loop into a function that takes a depth argument.",
          "Run it with: bash mytree.sh sample"
        ],
        "hint": "Test -L before -d so a symbolic link is printed by name and never followed. Pass depth + 1 when you recurse.",
        "check": "cd /workspace\ntest -f mytree.sh || { echo \"mytree.sh is missing\"; exit 1; }\nexpected=$(printf 'a.txt\\nsub/\\n  b.txt\\n  deeper/\\n    c.txt')\nactual=$(bash mytree.sh sample 2>&1)\n[ \"$actual\" = \"$expected\" ] || { echo \"mytree.sh sample printed the wrong listing\"; exit 1; }"
      }
    ]
  },

  "cat-tac-and-concatenation": {
    "title": "Join, reverse and number files",
    "summary": "Concatenate two files, reverse the result with tac, and number the lines with cat -n.",
    "steps": [
      {
        "id": "join",
        "title": "Join two files",
        "setup": "cd /workspace\nprintf 'alpha\\nbeta\\n' > a.txt\nprintf 'gamma\\n' > b.txt\n",
        "instructions": [
          "The directory holds a.txt and b.txt. Join them, in order, into joined.txt:",
          "```bash\ncat a.txt b.txt > joined.txt\n```"
        ],
        "hint": "cat copies its inputs in the order you name them.",
        "check": "cd /workspace\nprintf 'alpha\\nbeta\\ngamma\\n' | cmp -s - joined.txt 2>/dev/null || { echo \"joined.txt should hold alpha, beta and gamma, one per line\"; exit 1; }"
      },
      {
        "id": "reverse",
        "title": "Reverse the lines",
        "instructions": [
          "Reverse the joined file so the last line comes first, and save it:",
          "```bash\ntac joined.txt > reversed.txt\n```"
        ],
        "hint": "tac is cat spelled backward.",
        "check": "cd /workspace\nprintf 'gamma\\nbeta\\nalpha\\n' | cmp -s - reversed.txt 2>/dev/null || { echo \"reversed.txt should hold gamma, beta and alpha\"; exit 1; }"
      },
      {
        "id": "number",
        "title": "Number the lines",
        "instructions": [
          "Write the joined file with line numbers:",
          "```bash\ncat -n joined.txt > numbered.txt\n```"
        ],
        "hint": "The -n option of cat adds the numbers.",
        "check": "cd /workspace\nprintf '     1\\talpha\\n     2\\tbeta\\n     3\\tgamma\\n' | cmp -s - numbered.txt 2>/dev/null || { echo \"numbered.txt should list the three lines with cat -n numbering\"; exit 1; }"
      }
    ]
  },

  "head-tail-and-follow": {
    "title": "Take the start and end of a file",
    "summary": "Read the first lines, the last lines, and a range that starts in the middle.",
    "steps": [
      {
        "id": "head",
        "title": "Take the first lines",
        "setup": "cd /workspace\nseq 1 100 > numbers.txt\n",
        "instructions": [
          "Save the first three lines of numbers.txt to first.txt:",
          "```bash\nhead -n 3 numbers.txt > first.txt\n```"
        ],
        "hint": "head -n sets how many lines to print.",
        "check": "cd /workspace\nprintf '1\\n2\\n3\\n' | cmp -s - first.txt 2>/dev/null || { echo \"first.txt should hold 1, 2 and 3\"; exit 1; }"
      },
      {
        "id": "tail",
        "title": "Take the last lines",
        "instructions": [
          "Save the last two lines to last.txt:",
          "```bash\ntail -n 2 numbers.txt > last.txt\n```"
        ],
        "hint": "tail -n with a plain number counts from the end.",
        "check": "cd /workspace\nprintf '99\\n100\\n' | cmp -s - last.txt 2>/dev/null || { echo \"last.txt should hold 99 and 100\"; exit 1; }"
      },
      {
        "id": "from-line",
        "title": "Start from a line",
        "instructions": [
          "Save everything from line 98 to the end:",
          "```bash\ntail -n +98 numbers.txt > from98.txt\n```"
        ],
        "hint": "A plus sign before the number counts from the beginning of the file.",
        "check": "cd /workspace\nprintf '98\\n99\\n100\\n' | cmp -s - from98.txt 2>/dev/null || { echo \"from98.txt should hold 98, 99 and 100\"; exit 1; }"
      }
    ]
  },

  "paging-with-less": {
    "title": "Use less without a keyboard",
    "summary": "Read the pager version, and run less on a pipe-safe file so its output can be captured.",
    "steps": [
      {
        "id": "version",
        "title": "Read the pager version",
        "instructions": [
          "Save the first line of the version output of less:",
          "```bash\nless --version | head -n 1 > less-version.txt\n```"
        ],
        "hint": "less --version prints a line that starts with the word less.",
        "check": "cd /workspace\ngrep -q \"^less \" less-version.txt 2>/dev/null || { echo \"less-version.txt should start with the word less\"; exit 1; }"
      },
      {
        "id": "pipe-copy",
        "title": "Run less with output redirected",
        "setup": "cd /workspace\nseq 1 5 > small.txt\n",
        "instructions": [
          "less copies its input when its output is not a terminal. Run it on small.txt with the output saved:",
          "```bash\nless small.txt > piped.txt\n```"
        ],
        "hint": "The output is redirected, so less does not start its interactive screen.",
        "check": "cd /workspace\nprintf '1\\n2\\n3\\n4\\n5\\n' | cmp -s - piped.txt 2>/dev/null || { echo \"piped.txt should copy the five lines of small.txt\"; exit 1; }"
      }
    ]
  },

  "counting-with-wc": {
    "title": "Count lines, words and bytes",
    "summary": "Count the lines, words and bytes of a small file and save each count.",
    "steps": [
      {
        "id": "lines",
        "title": "Count lines",
        "setup": "cd /workspace\nprintf 'one two\\nthree\\n' > words.txt\n",
        "instructions": [
          "Save the number of lines in words.txt, without the file name:",
          "```bash\nwc -l < words.txt > lines.txt\n```"
        ],
        "hint": "Redirect the file into wc instead of naming it.",
        "check": "cd /workspace\ntest \"$(tr -d ' ' < lines.txt 2>/dev/null)\" = \"2\" || { echo \"lines.txt should contain 2\"; exit 1; }"
      },
      {
        "id": "words",
        "title": "Count words",
        "instructions": [
          "Save the number of words in words.txt:",
          "```bash\nwc -w < words.txt > words-count.txt\n```"
        ],
        "hint": "The -w option counts whitespace-separated words.",
        "check": "cd /workspace\ntest \"$(tr -d ' ' < words-count.txt 2>/dev/null)\" = \"3\" || { echo \"words-count.txt should contain 3\"; exit 1; }"
      },
      {
        "id": "bytes",
        "title": "Count bytes",
        "instructions": [
          "Save the number of bytes in words.txt:",
          "```bash\nwc -c < words.txt > bytes.txt\n```"
        ],
        "hint": "The -c option counts bytes, including the newlines.",
        "check": "cd /workspace\ntest \"$(tr -d ' ' < bytes.txt 2>/dev/null)\" = \"14\" || { echo \"bytes.txt should contain 14\"; exit 1; }"
      }
    ]
  },

  "encodings-utf8-and-line-endings": {
    "title": "Measure bytes and line endings",
    "summary": "Count the bytes of a UTF-8 word, count carriage returns, and identify a CRLF file.",
    "steps": [
      {
        "id": "utf8-bytes",
        "title": "Count bytes of a UTF-8 word",
        "setup": "cd /workspace\nprintf 'caf\\303\\251\\n' > utf8.txt\nprintf 'dos line\\r\\n' > dos.txt\n",
        "instructions": [
          "The file utf8.txt holds the word café and a newline. Save its size in bytes:",
          "```bash\nwc -c < utf8.txt > bytes.txt\n```"
        ],
        "hint": "The accented letter takes two bytes in UTF-8.",
        "check": "cd /workspace\ntest \"$(tr -d ' ' < bytes.txt 2>/dev/null)\" = \"6\" || { echo \"bytes.txt should contain 6\"; exit 1; }"
      },
      {
        "id": "carriage-returns",
        "title": "Count carriage returns",
        "instructions": [
          "The file dos.txt uses CRLF endings. Count its carriage returns by deleting every other byte and counting what is left:",
          "```bash\ntr -cd '\\r' < dos.txt | wc -c > cr.txt\n```"
        ],
        "hint": "tr -cd keeps only the characters you name, and the complement option makes that set the ones to delete.",
        "check": "cd /workspace\ntest \"$(tr -d ' ' < cr.txt 2>/dev/null)\" = \"1\" || { echo \"cr.txt should contain 1\"; exit 1; }"
      },
      {
        "id": "identify",
        "title": "Identify the line endings",
        "instructions": [
          "Save the report that file gives for dos.txt:",
          "```bash\nfile dos.txt > kind.txt\n```"
        ],
        "hint": "file names the line terminators it finds.",
        "check": "cd /workspace\ngrep -q \"CRLF\" kind.txt 2>/dev/null || { echo \"kind.txt should mention CRLF\"; exit 1; }"
      }
    ]
  },

  "inspecting-files-file-od-hexdump": {
    "title": "Identify a gzip file by its bytes",
    "summary": "Ask file for the type of an unknown file, then read its first three bytes.",
    "steps": [
      {
        "id": "type",
        "title": "Identify the type",
        "setup": "cd /workspace\nprintf 'hello\\n' | gzip > data.gz\n",
        "instructions": [
          "Save the report that file gives for data.gz:",
          "```bash\nfile data.gz > type.txt\n```"
        ],
        "hint": "file reads the first bytes of the file, not its name.",
        "check": "cd /workspace\ngrep -q \"gzip compressed data\" type.txt 2>/dev/null || { echo \"type.txt should say gzip compressed data\"; exit 1; }"
      },
      {
        "id": "signature",
        "title": "Read the signature bytes",
        "instructions": [
          "Save the first three bytes of data.gz in hexadecimal, without an address column:",
          "```bash\nod -An -tx1 -N3 data.gz > magic.txt\n```"
        ],
        "hint": "-N3 limits the read to three bytes and -tx1 prints each as hexadecimal.",
        "check": "cd /workspace\nset -- $(cat magic.txt 2>/dev/null)\n[ \"$*\" = \"1f 8b 08\" ] || { echo \"magic.txt should hold the bytes 1f 8b 08\"; exit 1; }"
      }
    ]
  },

  "comparing-files-diff-cmp-comm": {
    "title": "Compare two versions of a file",
    "summary": "Save a diff, find the first differing byte with cmp, and list the lines unique to the old file with comm.",
    "steps": [
      {
        "id": "diff",
        "title": "Save the diff",
        "setup": "cd /workspace\nprintf 'a\\nb\\nc\\n' > old.txt\nprintf 'a\\nB\\nc\\nd\\n' > new.txt\n",
        "instructions": [
          "Save the normal diff of old.txt and new.txt. diff exits with status 1 when the files differ, which is expected:",
          "```bash\ndiff old.txt new.txt > changes.diff\n```"
        ],
        "hint": "The diff output has a change command such as 2c2, then the old and new lines.",
        "check": "cd /workspace\nprintf '2c2\\n< b\\n---\\n> B\\n3a4\\n> d\\n' | cmp -s - changes.diff 2>/dev/null || { echo \"changes.diff should hold the normal diff of the two files\"; exit 1; }"
      },
      {
        "id": "first-difference",
        "title": "Find the first difference",
        "instructions": [
          "Save the message that cmp prints for the two files:",
          "```bash\ncmp old.txt new.txt > cmp.txt 2>&1\n```"
        ],
        "hint": "cmp stops at the first byte that differs and reports its position.",
        "check": "cd /workspace\ntest \"$(cat cmp.txt 2>/dev/null)\" = \"old.txt new.txt differ: char 3, line 2\" || { echo \"cmp.txt should report the first difference at char 3, line 2\"; exit 1; }"
      },
      {
        "id": "unique",
        "title": "List lines unique to the old file",
        "instructions": [
          "comm needs sorted input, so sort both files first. Then save the lines that appear only in the old file:",
          "```bash\nsort old.txt > old.sorted\nsort new.txt > new.sorted\ncomm -23 old.sorted new.sorted > only-old.txt\n```"
        ],
        "hint": "-23 suppresses the columns for common lines and for lines unique to the second file.",
        "check": "cd /workspace\nprintf 'b\\n' | cmp -s - only-old.txt 2>/dev/null || { echo \"only-old.txt should contain just the line b\"; exit 1; }"
      }
    ]
  },

  "editing-with-nano-and-vim": {
    "title": "Edit a file without a screen",
    "summary": "Run vim in silent Ex mode to append and substitute text, and save the nano version.",
    "steps": [
      {
        "id": "append",
        "title": "Append a word with vim",
        "setup": "cd /workspace\nprintf 'hello\\n' > note.txt\n",
        "instructions": [
          "Run vim in silent Ex mode. It moves to the end of the first line, appends a word, then writes and quits:",
          "```bash\nvim -es -c 'normal A world' -c wq note.txt\n```"
        ],
        "hint": "Each -c option runs one command. The normal command runs keys as if you had typed them in normal mode.",
        "check": "cd /workspace\ntest \"$(cat note.txt 2>/dev/null)\" = \"hello world\" || { echo \"note.txt should contain: hello world\"; exit 1; }"
      },
      {
        "id": "version",
        "title": "Check the nano version",
        "instructions": [
          "Save the first line of nano's version output:",
          "```bash\nnano --version | head -n 1 > nano-version.txt\n```"
        ],
        "hint": "The first line names the editor and its release.",
        "check": "cd /workspace\ngrep -q \"GNU nano\" nano-version.txt 2>/dev/null || { echo \"nano-version.txt should contain GNU nano\"; exit 1; }"
      },
      {
        "id": "substitute",
        "title": "Substitute a word with vim",
        "instructions": [
          "Replace the first hello with HELLO, then write and quit:",
          "```bash\nvim -es -c '%s/hello/HELLO/' -c wq note.txt\n```"
        ],
        "hint": "%s applies a substitution to every line, and the trailing slash ends the pattern.",
        "check": "cd /workspace\ntest \"$(cat note.txt 2>/dev/null)\" = \"HELLO world\" || { echo \"note.txt should contain: HELLO world\"; exit 1; }"
      }
    ]
  },

  "build-wc-clone": {
    "title": "Build mywc.sh step by step",
    "summary": "Create a sample file, then write a script that prints lines, words, bytes and the name.",
    "steps": [
      {
        "id": "sample",
        "title": "Create the sample file",
        "instructions": [
          "Create sample.txt with two lines, one two and three:",
          "```bash\ncd /workspace\nprintf 'one two\\nthree\\n' > sample.txt\n```"
        ],
        "hint": "printf writes the text, and \\n is a newline.",
        "check": "cd /workspace\nprintf 'one two\\nthree\\n' | cmp -s - sample.txt 2>/dev/null || { echo \"sample.txt should hold one two and three on two lines\"; exit 1; }"
      },
      {
        "id": "script",
        "title": "Write mywc.sh",
        "instructions": [
          "Write /workspace/mywc.sh following the specification in the build. Use wc for lines and bytes, and a read loop with set -f for words. Run it with: bash mywc.sh sample.txt",
          "The output must be exactly: 2 3 14 sample.txt"
        ],
        "hint": "Count the words with set -- on each line and add the number of positional parameters.",
        "check": "cd /workspace\ntest -f mywc.sh || { echo \"mywc.sh is missing\"; exit 1; }\n[ \"$(bash mywc.sh sample.txt 2>&1)\" = \"2 3 14 sample.txt\" ] || { echo \"bash mywc.sh sample.txt should print: 2 3 14 sample.txt\"; exit 1; }"
      }
    ]
  },

  "creating-files-and-directories": {
    "title": "Create paths, files and check exit status",
    "summary": "Create nested directories, prove that touch keeps contents, and record the status of a failing mkdir.",
    "steps": [
      {
        "id": "nested",
        "title": "Create nested directories",
        "instructions": [
          "Create the directory lab/deep/er/path, with all of its parents, in one command:",
          "```bash\ncd /workspace\nmkdir -p lab/deep/er/path\n```"
        ],
        "hint": "mkdir -p creates every missing level.",
        "check": "cd /workspace\ntest -d lab/deep/er/path || { echo \"lab/deep/er/path should exist\"; exit 1; }"
      },
      {
        "id": "touch-keeps",
        "title": "Touch an existing file",
        "setup": "cd /workspace\nprintf 'keep\\n' > keep.txt\n",
        "instructions": [
          "Run touch on keep.txt, then save its contents to after-touch.txt:",
          "```bash\ntouch keep.txt\ncat keep.txt > after-touch.txt\n```"
        ],
        "hint": "touch updates times only. The contents must still read keep.",
        "check": "cd /workspace\nprintf 'keep\\n' | cmp -s - after-touch.txt 2>/dev/null || { echo \"after-touch.txt should hold keep\"; exit 1; }"
      },
      {
        "id": "status",
        "title": "Record a failing mkdir",
        "instructions": [
          "Run mkdir without -p on a directory that already exists. Save its exit status:",
          "```bash\nmkdir lab/deep/er/path 2>/dev/null\necho $? > mkdir-status.txt\n```"
        ],
        "hint": "The status variable $? holds the exit status of the last command.",
        "check": "cd /workspace\ntest \"$(cat mkdir-status.txt 2>/dev/null)\" = \"1\" || { echo \"mkdir-status.txt should contain 1\"; exit 1; }"
      }
    ]
  },

  "copy-move-and-rename": {
    "title": "Copy, rename and move",
    "summary": "Copy a file and a directory, rename a file, then move it into a directory.",
    "steps": [
      {
        "id": "copy",
        "title": "Copy a file and a directory",
        "setup": "cd /workspace\nmkdir -p src\nprintf 'data\\n' > src/file.txt\n",
        "instructions": [
          "Copy the file to copy.txt, and copy the directory src to backup:",
          "```bash\ncp src/file.txt copy.txt\ncp -r src backup\n```"
        ],
        "hint": "A directory copy needs the recursive option.",
        "check": "cd /workspace\nprintf 'data\\n' | cmp -s - copy.txt 2>/dev/null || { echo \"copy.txt should hold data\"; exit 1; }\ntest -f backup/file.txt || { echo \"backup/file.txt should exist\"; exit 1; }"
      },
      {
        "id": "rename",
        "title": "Rename a file",
        "instructions": [
          "Rename copy.txt to renamed.txt:",
          "```bash\nmv copy.txt renamed.txt\n```"
        ],
        "hint": "mv with two names inside one directory is a rename.",
        "check": "cd /workspace\ntest ! -e copy.txt || { echo \"copy.txt should be gone\"; exit 1; }\nprintf 'data\\n' | cmp -s - renamed.txt 2>/dev/null || { echo \"renamed.txt should hold data\"; exit 1; }"
      },
      {
        "id": "move-into",
        "title": "Move a file into a directory",
        "instructions": [
          "Create the directory dest and move renamed.txt into it:",
          "```bash\nmkdir -p dest\nmv renamed.txt dest/\n```"
        ],
        "hint": "When the destination is an existing directory, mv puts the file inside it.",
        "check": "cd /workspace\ntest -f dest/renamed.txt || { echo \"dest/renamed.txt should exist\"; exit 1; }\ntest ! -e renamed.txt || { echo \"renamed.txt should have moved\"; exit 1; }"
      }
    ]
  },

  "deleting-safely-with-rm": {
    "title": "Remove safely",
    "summary": "Use rmdir on an empty directory, see its refusal on a full one, and remove a file in verbose mode.",
    "steps": [
      {
        "id": "rmdir-empty",
        "title": "Remove an empty directory",
        "setup": "cd /workspace\nmkdir -p trash/empty trash/full\n: > trash/a.txt\n: > trash/full/b.txt\n",
        "instructions": [
          "Remove the empty directory trash/empty with rmdir:",
          "```bash\nrmdir trash/empty\n```"
        ],
        "hint": "rmdir succeeds only when the directory has no entries.",
        "check": "cd /workspace\ntest ! -e trash/empty || { echo \"trash/empty should be removed\"; exit 1; }"
      },
      {
        "id": "rmdir-refuse",
        "title": "See rmdir refuse a full directory",
        "instructions": [
          "Try rmdir on trash/full and save its error message:",
          "```bash\nrmdir trash/full 2> rmdir-error.txt\n```"
        ],
        "hint": "The error goes to standard error, so redirect that stream.",
        "check": "cd /workspace\ngrep -q \"Directory not empty\" rmdir-error.txt 2>/dev/null || { echo \"rmdir-error.txt should mention Directory not empty\"; exit 1; }\ntest -d trash/full || { echo \"trash/full should still exist\"; exit 1; }"
      },
      {
        "id": "rm-verbose",
        "title": "Remove a file in verbose mode",
        "instructions": [
          "Remove trash/a.txt and save the message rm prints:",
          "```bash\nrm -v trash/a.txt > removed.txt\n```"
        ],
        "hint": "-v prints one line for each name it removes.",
        "check": "cd /workspace\ntest \"$(cat removed.txt 2>/dev/null)\" = \"removed 'trash/a.txt'\" || { echo \"removed.txt should contain: removed 'trash/a.txt'\"; exit 1; }\ntest ! -e trash/a.txt || { echo \"trash/a.txt should be gone\"; exit 1; }"
      }
    ]
  },

  "glob-patterns-and-brace-expansion": {
    "title": "Match names and expand braces",
    "summary": "See what a glob matches, use a single-character glob, and create a grid of directories with braces.",
    "steps": [
      {
        "id": "glob-txt",
        "title": "Match text files",
        "setup": "cd /workspace\nmkdir -p globs\n: > globs/a.txt\n: > globs/b.txt\n: > globs/c.log\n: > globs/.hidden.txt\n",
        "instructions": [
          "Save what the pattern globs/*.txt expands to:",
          "```bash\necho globs/*.txt > txt-list.txt\n```"
        ],
        "hint": "The shell expands the pattern, so echo prints the matching names.",
        "check": "cd /workspace\ntest \"$(cat txt-list.txt 2>/dev/null)\" = \"globs/a.txt globs/b.txt\" || { echo \"txt-list.txt should contain: globs/a.txt globs/b.txt\"; exit 1; }"
      },
      {
        "id": "braces",
        "title": "Create a grid of directories",
        "instructions": [
          "Create the four directories backup/2025/jan, backup/2025/feb, backup/2026/jan and backup/2026/feb with one brace expression:",
          "```bash\nmkdir -p backup/{2025,2026}/{jan,feb}\n```"
        ],
        "hint": "Two brace groups inside one word produce every combination.",
        "check": "cd /workspace\nfor d in backup/2025/jan backup/2025/feb backup/2026/jan backup/2026/feb; do\n  test -d \"$d\" || { echo \"$d should exist\"; exit 1; }\ndone"
      },
      {
        "id": "single-char",
        "title": "Match one character",
        "instructions": [
          "Save what globs/?.log expands to:",
          "```bash\necho globs/?.log > question.txt\n```"
        ],
        "hint": "The question mark matches exactly one character.",
        "check": "cd /workspace\ntest \"$(cat question.txt 2>/dev/null)\" = \"globs/c.log\" || { echo \"question.txt should contain globs/c.log\"; exit 1; }"
      }
    ]
  },

  "extended-globs-dotglob-nullglob": {
    "title": "Turn on dotglob, extglob and nullglob",
    "summary": "Compare the default glob with dotglob, use an alternation with extglob, and show nullglob on an empty match.",
    "steps": [
      {
        "id": "dotglob",
        "title": "Include hidden names",
        "setup": "cd /workspace\nmkdir -p eg\n: > eg/a.txt\n: > eg/b.txt\n: > eg/.secret\n: > eg/c.md\n",
        "instructions": [
          "In a subshell, turn on dotglob, then save what eg/* expands to:",
          "```bash\n(shopt -s dotglob; echo eg/* > dotglob.txt)\n```"
        ],
        "hint": "The parentheses keep the option change out of your interactive shell.",
        "check": "cd /workspace\ntest \"$(tr -s ' \\n' '\\n' < dotglob.txt 2>/dev/null | sort)\" = \"$(printf 'eg/.secret\\neg/a.txt\\neg/b.txt\\neg/c.md' | sort)\" || { echo \"dotglob.txt should list all four names, including eg/.secret\"; exit 1; }"
      },
      {
        "id": "extglob",
        "title": "Match alternatives",
        "instructions": [
          "Turn on extglob on its own line, then save what eg/@(a|b).txt expands to. The option must be set before the pattern is read, so keep it on a separate line:",
          "```bash\nshopt -s extglob\necho eg/@(a|b).txt > extglob.txt\n```"
        ],
        "hint": "@(a|b) matches exactly one of the two alternatives.",
        "check": "cd /workspace\ntest \"$(cat extglob.txt 2>/dev/null)\" = \"eg/a.txt eg/b.txt\" || { echo \"extglob.txt should contain: eg/a.txt eg/b.txt\"; exit 1; }"
      },
      {
        "id": "nullglob",
        "title": "Expand an empty match to nothing",
        "instructions": [
          "In a subshell, turn on nullglob, then save what eg/*.zip expands to. There are no zip files, so the output is one empty line:",
          "```bash\n(shopt -s nullglob; echo eg/*.zip > nullglob.txt)\n```"
        ],
        "hint": "Without nullglob the output would be the literal text eg/*.zip.",
        "check": "cd /workspace\ntest \"$(wc -c < nullglob.txt 2>/dev/null | tr -d ' ')\" = \"1\" || { echo \"nullglob.txt should hold only an empty line\"; exit 1; }\ntest -z \"$(cat nullglob.txt 2>/dev/null)\" || { echo \"nullglob.txt should be empty apart from its newline\"; exit 1; }"
      }
    ]
  },

  "finding-files-with-find": {
    "title": "Find files, directories and large files",
    "summary": "Select C files by name, list directories, and find files above one kilobyte.",
    "steps": [
      {
        "id": "by-name",
        "title": "Find files by name",
        "setup": "cd /workspace\nmkdir -p tree/src/lib tree/docs\n: > tree/src/main.c\n: > tree/src/lib/util.c\n: > tree/docs/readme.md\n",
        "instructions": [
          "Save the sorted list of C files under tree:",
          "```bash\nfind tree -name '*.c' | sort > c-files.txt\n```"
        ],
        "hint": "Quote the pattern so the shell passes it to find unchanged.",
        "check": "cd /workspace\nprintf 'tree/src/lib/util.c\\ntree/src/main.c\\n' | cmp -s - c-files.txt 2>/dev/null || { echo \"c-files.txt should list the two C files, sorted\"; exit 1; }"
      },
      {
        "id": "dirs",
        "title": "Find directories",
        "instructions": [
          "Save the sorted list of directories under tree, including tree itself:",
          "```bash\nfind tree -type d | sort > dirs.txt\n```"
        ],
        "hint": "-type d selects directories.",
        "check": "cd /workspace\nprintf 'tree\\ntree/docs\\ntree/src\\ntree/src/lib\\n' | cmp -s - dirs.txt 2>/dev/null || { echo \"dirs.txt should list the four directories, sorted\"; exit 1; }"
      },
      {
        "id": "large",
        "title": "Find files larger than one kilobyte",
        "instructions": [
          "Create a file of 5000 bytes at tree/big.bin, then save the regular files larger than one kilobyte:",
          "```bash\nhead -c 5000 /dev/zero > tree/big.bin\nfind tree -type f -size +1k > large.txt\n```"
        ],
        "hint": "-size +1k means larger than one kilobyte.",
        "check": "cd /workspace\ntest \"$(cat large.txt 2>/dev/null)\" = \"tree/big.bin\" || { echo \"large.txt should contain only tree/big.bin\"; exit 1; }"
      }
    ]
  },

  "find-exec-and-xargs": {
    "title": "Batch actions with find and xargs",
    "summary": "Concatenate files with -exec, list base names through a NUL pipeline, and dry-run a removal.",
    "steps": [
      {
        "id": "exec-cat",
        "title": "Concatenate with -exec",
        "setup": "cd /workspace\nmkdir -p batch\nprintf 'a\\n' > batch/one.log\nprintf 'b\\n' > batch/two.log\nprintf 'c\\n' > batch/three.txt\ntouch \"batch/with space.txt\"\n",
        "instructions": [
          "Concatenate every .log file under batch into logs-combined.txt, using -exec with a plus sign:",
          "```bash\nfind batch -name '*.log' -exec cat {} + > logs-combined.txt\n```"
        ],
        "hint": "find may visit the files in any order, so the check sorts the lines.",
        "check": "cd /workspace\ntest \"$(sort logs-combined.txt 2>/dev/null)\" = \"$(printf 'a\\nb')\" || { echo \"logs-combined.txt should contain the lines a and b\"; exit 1; }"
      },
      {
        "id": "null-names",
        "title": "List base names through a NUL pipeline",
        "instructions": [
          "Print the base name of every regular file under batch, separated by NUL bytes, and sort the names into names.txt:",
          "```bash\nfind batch -type f -print0 | xargs -0 -n 1 basename | sort > names.txt\n```"
        ],
        "hint": "xargs -0 reads NUL-separated input, so the name with a space stays whole.",
        "check": "cd /workspace\ntest \"$(sort names.txt 2>/dev/null)\" = \"$(printf 'one.log\\nthree.txt\\ntwo.log\\nwith space.txt')\" || { echo \"names.txt should list the four base names, one per line\"; exit 1; }"
      },
      {
        "id": "dry-run",
        "title": "Dry-run a removal",
        "instructions": [
          "Show what removing the .log files would do, without removing anything. Save the output:",
          "```bash\nfind batch -name '*.log' -exec echo would remove {} + > preview.txt\n```"
        ],
        "hint": "Replacing rm with echo is the safe way to preview a batch action.",
        "check": "cd /workspace\ngrep -q \"^would remove\" preview.txt 2>/dev/null || { echo \"preview.txt should contain would remove lines\"; exit 1; }\ntest \"$(grep -o 'batch/[a-z]*[.]log' preview.txt 2>/dev/null | sort | tr '\\n' ' ')\" = \"batch/one.log batch/two.log \" || { echo \"preview.txt should name batch/one.log and batch/two.log\"; exit 1; }\ntest -f batch/one.log || { echo \"the files should still exist\"; exit 1; }"
      }
    ]
  },

  "locating-commands-and-files": {
    "title": "Ask the shell what a name is",
    "summary": "Use command -v and type to find out whether printf and cd are builtins, and where echo is.",
    "steps": [
      {
        "id": "command-v",
        "title": "Resolve printf",
        "instructions": [
          "Save what command -v prints for printf:",
          "```bash\ncommand -v printf > where-printf.txt\n```"
        ],
        "hint": "For a builtin, command -v prints the bare name.",
        "check": "cd /workspace\ntest \"$(cat where-printf.txt 2>/dev/null)\" = \"printf\" || { echo \"where-printf.txt should contain printf\"; exit 1; }"
      },
      {
        "id": "type-t",
        "title": "Read the kind of cd",
        "instructions": [
          "Save the kind of the name cd, using a single word:",
          "```bash\ntype -t cd > kind-cd.txt\n```"
        ],
        "hint": "The -t option prints only the kind.",
        "check": "cd /workspace\ntest \"$(cat kind-cd.txt 2>/dev/null)\" = \"builtin\" || { echo \"kind-cd.txt should contain builtin\"; exit 1; }"
      },
      {
        "id": "type-a",
        "title": "List every match for echo",
        "instructions": [
          "Save every interpretation of echo, in lookup order:",
          "```bash\ntype -a echo > echo-kinds.txt\n```"
        ],
        "hint": "The -a option shows the builtin and the program on PATH.",
        "check": "cd /workspace\ngrep -q \"^echo is a shell builtin\" echo-kinds.txt 2>/dev/null || { echo \"echo-kinds.txt should say echo is a shell builtin\"; exit 1; }\ngrep -q \"^echo is /\" echo-kinds.txt 2>/dev/null || { echo \"echo-kinds.txt should also list the echo program by path\"; exit 1; }"
      }
    ]
  },

  "build-duplicate-file-finder": {
    "title": "Build dupes.sh step by step",
    "summary": "Create a tree with two duplicates, then write a script that prints the later copies.",
    "steps": [
      {
        "id": "sample",
        "title": "Create the sample tree",
        "instructions": [
          "Create files/a.txt with the text same, then make two copies of it: files/b.txt and files/sub/d.txt. Also create files/c.txt with different text:",
          "```bash\ncd /workspace\nmkdir -p files/sub\nprintf 'same\\n' > files/a.txt\ncp files/a.txt files/b.txt\ncp files/a.txt files/sub/d.txt\nprintf 'other\\n' > files/c.txt\n```"
        ],
        "hint": "cp makes an identical copy, so b.txt and d.txt match a.txt.",
        "check": "cd /workspace\ncmp -s files/a.txt files/b.txt && cmp -s files/a.txt files/sub/d.txt && test -f files/c.txt || { echo \"the sample tree is incomplete\"; exit 1; }\ncmp -s files/a.txt files/c.txt && { echo \"c.txt should differ from a.txt\"; exit 1; }\nexit 0"
      },
      {
        "id": "script",
        "title": "Write dupes.sh",
        "instructions": [
          "Write /workspace/dupes.sh. It takes one directory, walks its regular files in sorted order with a NUL-separated list, computes a checksum for each, and prints every file whose checksum already appeared. Use an associative array declared with declare -A.",
          "Run it with: bash dupes.sh files. The output must be exactly the two lines files/b.txt and files/sub/d.txt."
        ],
        "hint": "Use [[ -v first[$sum] ]] to test whether a key exists. Feed the loop with process substitution so the array keeps its values.",
        "check": "cd /workspace\ntest -f dupes.sh || { echo \"dupes.sh is missing\"; exit 1; }\n[ \"$(bash dupes.sh files 2>&1)\" = \"$(printf 'files/b.txt\\nfiles/sub/d.txt')\" ] || { echo \"bash dupes.sh files should print files/b.txt and files/sub/d.txt\"; exit 1; }"
      }
    ]
  },

  "users-groups-uids-gids": {
    "title": "Users, Groups, UIDs & GIDs",
    "summary": "Read your own identity from the shell and save each value in a file in /workspace, so every step can be checked.",
    "steps": [
      {
        "id": "identity",
        "title": "Record your numeric UID and name",
        "instructions": [
          "Run `id -u` to print your numeric user ID, and `id -un` to print your user name.",
          "Save both values in `/workspace/identity.txt`. The number goes on line 1 and the name goes on line 2."
        ],
        "hint": "Write the first line with > and append the second line with >>.",
        "check": "cd /workspace\n[ -f identity.txt ] && [ \"$(wc -l < identity.txt)\" -eq 2 ] && [ \"$(sed -n 1p identity.txt)\" = \"$(id -u)\" ] && [ \"$(sed -n 2p identity.txt)\" = \"$(id -un)\" ] || { echo \"identity.txt needs the numeric UID on line 1 and the user name on line 2\"; exit 1; }"
      },
      {
        "id": "groups",
        "title": "List your group IDs",
        "instructions": [
          "Run `id -G` to print every group number that your process carries.",
          "Write each number on its own line in `/workspace/groups.txt`."
        ],
        "hint": "id -G separates the numbers with spaces. Use tr to turn each space into a newline.",
        "check": "cd /workspace\n[ -s groups.txt ] && [ \"$(sed '/^$/d' groups.txt | sort -n)\" = \"$(id -G | tr ' ' '\\n' | sed '/^$/d' | sort -n)\" ] || { echo \"groups.txt needs each numeric group ID from id -G on its own line\"; exit 1; }"
      },
      {
        "id": "owner",
        "title": "Check the owner of a file you create",
        "instructions": [
          "Create an empty file named `/workspace/owned.txt` with touch.",
          "Write its owner name to `/workspace/owner.txt` using `stat -c %U owned.txt`."
        ],
        "hint": "A new file belongs to your effective UID, so the name should match id -un.",
        "check": "cd /workspace\n[ -f owned.txt ] && [ \"$(cat owner.txt 2>/dev/null)\" = \"$(id -un)\" ] || { echo \"create owned.txt, then save its owner name in owner.txt with stat -c %U\"; exit 1; }"
      }
    ]
  },

  "reading-permission-bits": {
    "title": "Reading Permission Bits",
    "summary": "Read the symbolic and octal modes of a file and split the mode of a script into its three triplets.",
    "steps": [
      {
        "id": "answers",
        "title": "Read the modes of a file",
        "setup": "cd /workspace; rm -rf perm; mkdir perm; echo hello > perm/a.txt; chmod 640 perm/a.txt; echo ok > perm/b.sh; chmod 750 perm/b.sh",
        "instructions": [
          "The file `/workspace/perm/a.txt` already exists. Do not change its mode.",
          "Use `stat -c %A` and `stat -c %a` on that file. Save the symbolic mode on line 1 and the octal mode on line 2 of `/workspace/perm/answers.txt`."
        ],
        "hint": "Use > for the first stat and >> for the second, so both values end up in the file.",
        "check": "cd /workspace\n[ \"$(sed -n 1p perm/answers.txt 2>/dev/null)\" = \"-rw-r-----\" ] && [ \"$(sed -n 2p perm/answers.txt 2>/dev/null)\" = \"640\" ] || { echo \"perm/answers.txt needs -rw-r----- on line 1 and 640 on line 2\"; exit 1; }"
      },
      {
        "id": "triplets",
        "title": "Split a mode into triplets",
        "setup": "cd /workspace; rm -rf perm; mkdir perm; echo hello > perm/a.txt; chmod 640 perm/a.txt; echo ok > perm/b.sh; chmod 750 perm/b.sh",
        "instructions": [
          "Read the symbolic mode of `/workspace/perm/b.sh` with stat.",
          "Write its owner, group, and other triplets on one line in `/workspace/perm/triplets.txt`, separated by single spaces."
        ],
        "hint": "The symbolic mode starts with the file type, so the owner triplet is characters 2 to 4.",
        "check": "cd /workspace\n[ \"$(cat perm/triplets.txt 2>/dev/null)\" = \"rwx r-x ---\" ] || { echo \"perm/triplets.txt should read: rwx r-x --- for b.sh\"; exit 1; }"
      }
    ]
  },

  "chmod-symbolic-and-octal": {
    "title": "chmod: Symbolic and Octal Modes",
    "summary": "Change the mode of your own files with a symbolic expression and with an octal value, then check each result with stat.",
    "steps": [
      {
        "id": "symbolic-owner",
        "title": "Add execute for the owner",
        "setup": "cd /workspace; rm -rf chm; mkdir chm; echo one > chm/tool.sh; chmod 600 chm/tool.sh",
        "instructions": [
          "The file `/workspace/chm/tool.sh` starts with mode 600.",
          "Use a symbolic mode to add execute for the owner only. Do not change the group or other bits."
        ],
        "hint": "The owner class is u, and the operation to add a bit is +.",
        "check": "cd /workspace\n[ \"$(stat -c %a chm/tool.sh)\" = 700 ] || { echo \"chm/tool.sh should have mode 700, which adds execute for the owner\"; exit 1; }"
      },
      {
        "id": "octal-640",
        "title": "Set an exact mode with octal",
        "setup": "cd /workspace; rm -rf chm; mkdir chm; echo two > chm/data.txt; chmod 644 chm/data.txt",
        "instructions": [
          "The file `/workspace/chm/data.txt` starts with mode 644.",
          "Use an octal mode to set it to 640, which is rw-r----- in symbolic form."
        ],
        "hint": "The owner digit is 6, the group digit is 4, and the other digit is 0.",
        "check": "cd /workspace\n[ \"$(stat -c %a chm/data.txt)\" = 640 ] && [ \"$(stat -c %A chm/data.txt)\" = \"-rw-r-----\" ] || { echo \"chm/data.txt should have mode 640 (rw-r-----)\"; exit 1; }"
      },
      {
        "id": "remove-write",
        "title": "Remove write from group and other",
        "setup": "cd /workspace; rm -rf chm; mkdir chm; echo three > chm/shared.txt; chmod 666 chm/shared.txt",
        "instructions": [
          "The file `/workspace/chm/shared.txt` starts with mode 666.",
          "Use one symbolic command to remove write from the group and other classes. The owner write bit must stay."
        ],
        "hint": "Use the go class with the minus operator and the w permission.",
        "check": "cd /workspace\n[ \"$(stat -c %a chm/shared.txt)\" = 644 ] || { echo \"chm/shared.txt should have mode 644 after removing group and other write\"; exit 1; }"
      }
    ]
  },

  "chown-and-chgrp": {
    "title": "Ownership: chown & chgrp",
    "summary": "Read the numeric owner of a file you own, and confirm that an ordinary account cannot hand the file to root.",
    "steps": [
      {
        "id": "numeric-owner",
        "title": "Record the numeric owner of a file",
        "setup": "cd /workspace; rm -rf own; mkdir own; touch own/owned.txt",
        "instructions": [
          "The file `/workspace/own/owned.txt` already exists and belongs to you.",
          "Save its numeric owner UID to `/workspace/own/uid.txt` using `stat -c %u`."
        ],
        "hint": "The number in the file should match what id -u prints.",
        "check": "cd /workspace\n[ \"$(cat own/uid.txt 2>/dev/null)\" = \"$(id -u)\" ] || { echo \"own/uid.txt should hold the numeric owner UID of own/owned.txt\"; exit 1; }"
      },
      {
        "id": "give-away-fails",
        "title": "Show that you cannot give a file to root",
        "setup": "cd /workspace; rm -rf own; mkdir own; touch own/owned.txt",
        "instructions": [
          "Try `chown root` on `/workspace/own/owned.txt`. Expect it to fail.",
          "Save the exit status of that command in `/workspace/own/status.txt`. The file must still belong to you."
        ],
        "hint": "Redirect the error message away with 2>/dev/null, then read the exit status with $? on the next line.",
        "check": "cd /workspace\ns=$(cat own/status.txt 2>/dev/null)\n[ -n \"$s\" ] && [ \"$s\" -ne 0 ] && [ \"$(stat -c %u own/owned.txt)\" = \"$(id -u)\" ] || { echo \"own/status.txt should hold the non-zero exit status of chown root, and the owner must not change\"; exit 1; }"
      }
    ]
  },

  "umask-and-default-permissions": {
    "title": "umask & Default Permissions",
    "summary": "Create files and directories under two umask values, then check the modes that the kernel actually produced.",
    "steps": [
      {
        "id": "umask-027",
        "title": "Create files under umask 027",
        "setup": "cd /workspace; rm -rf um; mkdir um",
        "instructions": [
          "Inside a subshell, set the umask to 027, then create the file `/workspace/um/a.txt` and the directory `/workspace/um/d`.",
          "Save the modes of both objects in `/workspace/um/modes.txt`, file mode on line 1 and directory mode on line 2."
        ],
        "hint": "Put the umask change and both commands inside parentheses, so the setting ends with the subshell.",
        "check": "cd /workspace\n[ \"$(cat um/modes.txt 2>/dev/null)\" = \"$(echo 640; echo 750)\" ] && [ \"$(stat -c %a um/a.txt)\" = 640 ] && [ \"$(stat -c %a um/d)\" = 750 ] || { echo \"um/modes.txt should list 640 then 750, matching the file and directory created under umask 027\"; exit 1; }"
      },
      {
        "id": "umask-077",
        "title": "Create a private file under umask 077",
        "setup": "cd /workspace; rm -rf um; mkdir um",
        "instructions": [
          "Inside a subshell, set the umask to 077 and create the file `/workspace/um/private.txt`.",
          "Save its octal mode in `/workspace/um/private-mode.txt`."
        ],
        "hint": "A umask of 077 removes every bit from group and other.",
        "check": "cd /workspace\n[ \"$(cat um/private-mode.txt 2>/dev/null)\" = 600 ] && [ \"$(stat -c %a um/private.txt 2>/dev/null)\" = 600 ] || { echo \"create um/private.txt under umask 077 and save its mode, 600, in um/private-mode.txt\"; exit 1; }"
      }
    ]
  },

  "directory-permissions": {
    "title": "Directory Permissions: What x Means on a Folder",
    "summary": "Remove search permission from a directory, then remove a file from a read-only directory after restoring write.",
    "steps": [
      {
        "id": "search-removed",
        "title": "Block access through a directory",
        "setup": "cd /workspace; chmod -R u+rwx dirp 2>/dev/null; rm -rf dirp; mkdir -p dirp/inner; echo note > dirp/inner/file.txt; chmod 755 dirp",
        "instructions": [
          "The directory `/workspace/dirp` currently has mode 755 and holds `inner/file.txt`.",
          "Remove only the owner execute bit from `/workspace/dirp`, so the file inside can no longer be reached by its path."
        ],
        "hint": "Use a symbolic mode with u and the minus operator. The resulting octal mode is 655.",
        "check": "cd /workspace\n[ \"$(stat -c %a dirp)\" = 655 ] && ! cat dirp/inner/file.txt >/dev/null 2>&1 || { echo \"dirp should be mode 655, with no search bit, so dirp/inner/file.txt cannot be reached\"; exit 1; }"
      },
      {
        "id": "delete-read-only",
        "title": "Delete a read-only file from a directory",
        "setup": "cd /workspace; chmod -R u+rwx box 2>/dev/null; rm -rf box; mkdir box; echo old > box/old.txt; chmod 444 box/old.txt; chmod 555 box",
        "instructions": [
          "The directory `/workspace/box` has mode 555, and it holds `old.txt`, which has mode 444.",
          "Add write for the owner to the directory, then remove `old.txt` with rm -f. The directory must still exist afterward."
        ],
        "hint": "The file mode does not matter here. The directory write bit decides whether the entry can be removed.",
        "check": "cd /workspace\n[ -d box ] && [ ! -e box/old.txt ] || { echo \"box/old.txt should be removed, and the box directory should still exist\"; exit 1; }"
      }
    ]
  },

  "setuid-setgid-sticky-bit": {
    "title": "setuid, setgid & the Sticky Bit",
    "summary": "Set the sticky bit on a directory, then use find to list the setuid and setgid files in a small tree you control.",
    "steps": [
      {
        "id": "sticky",
        "title": "Set the sticky bit on a directory",
        "setup": "cd /workspace; rm -rf drop; mkdir drop; chmod 777 drop",
        "instructions": [
          "The directory `/workspace/drop` currently has mode 777.",
          "Add the sticky bit to it, so the directory ends with mode 1777."
        ],
        "hint": "A symbolic mode with +t adds the sticky bit and leaves the other bits alone.",
        "check": "cd /workspace\n[ \"$(stat -c %a drop)\" = 1777 ] || { echo \"drop should be mode 1777, which is 777 with the sticky bit\"; exit 1; }"
      },
      {
        "id": "find-setuid",
        "title": "Find the setuid file",
        "setup": "cd /workspace; rm -rf bin; mkdir bin; echo a > bin/tool; chmod 755 bin/tool; echo b > bin/helper; chmod 4755 bin/helper; echo c > bin/sgtool; chmod 2755 bin/sgtool",
        "instructions": [
          "The directory `/workspace/bin` holds three files, and only one of them has the setuid bit.",
          "Use find with -perm -4000 and save the result, one path per line, in `/workspace/suid.txt`."
        ],
        "hint": "Redirect the output of find to suid.txt, and keep the path that find prints unchanged.",
        "check": "cd /workspace\n[ \"$(cat suid.txt 2>/dev/null)\" = \"bin/helper\" ] || { echo \"suid.txt should list only bin/helper, the file with the setuid bit\"; exit 1; }"
      },
      {
        "id": "find-setgid",
        "title": "Find the setgid file",
        "setup": "cd /workspace; rm -rf bin; mkdir bin; echo a > bin/tool; chmod 755 bin/tool; echo b > bin/helper; chmod 4755 bin/helper; echo c > bin/sgtool; chmod 2755 bin/sgtool",
        "instructions": [
          "Use the same tree in `/workspace/bin` and find the file with the setgid bit.",
          "Save the path in `/workspace/sgid.txt`."
        ],
        "hint": "The setgid value is 2000, and the test is the same shape as the setuid search.",
        "check": "cd /workspace\n[ \"$(cat sgid.txt 2>/dev/null)\" = \"bin/sgtool\" ] || { echo \"sgid.txt should list only bin/sgtool, the file with the setgid bit\"; exit 1; }"
      }
    ]
  },

  "sudo-su-and-root": {
    "title": "sudo, su & Working as Root Safely",
    "summary": "Check whether your shell runs as root, and whether sudo is installed, and save both answers in files.",
    "steps": [
      {
        "id": "who",
        "title": "Confirm you are not root",
        "instructions": [
          "Test your effective UID with `id -u`. Root has UID 0.",
          "Save the word root or not-root in `/workspace/who.txt`, depending on what the test shows."
        ],
        "hint": "Use an if statement around the id -u comparison, and write the result with > to the file.",
        "check": "cd /workspace\nwant=not-root; [ \"$(id -u)\" -eq 0 ] && want=root\n[ \"$(cat who.txt 2>/dev/null)\" = \"$want\" ] || { echo \"who.txt should contain $want\"; exit 1; }"
      },
      {
        "id": "sudo-present",
        "title": "Check whether sudo is installed",
        "instructions": [
          "Use `command -v sudo` to test whether the sudo program is on your PATH. Discard its output.",
          "Save the word present or absent in `/workspace/sudo.txt`, depending on the result."
        ],
        "hint": "command -v prints nothing and returns a non-zero status when the name is not found.",
        "check": "cd /workspace\nwant=absent; command -v sudo >/dev/null 2>&1 && want=present\n[ \"$(cat sudo.txt 2>/dev/null)\" = \"$want\" ] || { echo \"sudo.txt should contain $want\"; exit 1; }"
      }
    ]
  },

  "build-permission-auditor": {
    "title": "Build: A World-Writable File Auditor",
    "summary": "Write audit.sh to list world-writable files in a directory, then add a --fix mode that prints chmod commands without running them.",
    "steps": [
      {
        "id": "audit-list",
        "title": "List world-writable files",
        "setup": "cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh",
        "instructions": [
          "The directory `/workspace/proj` holds files with several modes. Some are world-writable.",
          "Create `/workspace/audit.sh`. Given a directory argument, it prints the world-writable regular files under that directory, one per line, sorted."
        ],
        "hint": "Use find with -type f and -perm -002, and pipe the result through sort.",
        "check": "cd /workspace\n[ -f audit.sh ] && [ \"$(bash audit.sh proj 2>/dev/null)\" = \"$(echo proj/src/open.sh; echo proj/tmp/scratch.txt)\" ] && [ \"$(bash audit.sh proj/src 2>/dev/null)\" = \"proj/src/open.sh\" ] || { echo \"audit.sh DIR should print the world-writable files under DIR, one per line, sorted\"; exit 1; }"
      },
      {
        "id": "audit-fix",
        "title": "Add a fix mode that prints chmod lines",
        "setup": "cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh",
        "instructions": [
          "Rewrite `/workspace/audit.sh` so that `bash audit.sh --fix DIR` prints one `chmod o-w PATH` line for each world-writable file, and prints nothing else.",
          "The plain form without --fix must still print the paths. The modes of the files must not change."
        ],
        "hint": "Read the optional flag first, shift it away, then choose between printing the path and printing the chmod line.",
        "check": "cd /workspace\nwant=\"$(echo chmod o-w proj/src/open.sh; echo chmod o-w proj/tmp/scratch.txt)\"\n[ \"$(bash audit.sh --fix proj 2>/dev/null)\" = \"$want\" ] && [ \"$(bash audit.sh proj 2>/dev/null)\" = \"$(echo proj/src/open.sh; echo proj/tmp/scratch.txt)\" ] && [ \"$(stat -c %a proj/src/open.sh)\" = 777 ] || { echo \"audit.sh --fix DIR should print one chmod o-w line per file, and leave the modes alone\"; exit 1; }"
      }
    ]
  },

  "regular-expressions-bre-ere": {
    "title": "Match with BRE and ERE",
    "summary": "Run one pattern in each dialect and save the results to files in /workspace.",
    "steps": [
      {
        "id": "bre",
        "title": "Match with a BRE star",
        "instructions": [
          "The file words.txt already exists. In BRE, the star means zero or more of the previous character. Save the lines that match ca*t:",
          "```bash\ngrep 'ca*t' words.txt > bre.txt\n```",
          "Then bre.txt should contain cat, caat, and caaat."
        ],
        "hint": "Use the pattern exactly as written, in single quotes, and redirect the output with >.",
        "setup": "printf 'cat\\ncaat\\ncaaat\\ndog\\n' > words.txt",
        "check": "printf 'cat\\ncaat\\ncaaat\\n' | cmp -s - bre.txt || { echo \"bre.txt should hold cat, caat and caaat\"; exit 1; }"
      },
      {
        "id": "ere",
        "title": "Use ERE for an optional letter",
        "instructions": [
          "The file colors.txt contains color, colour, and colr. Pass -E so that the question mark is an operator, and save the matches:",
          "```bash\ngrep -E 'colou?r' colors.txt > ere.txt\n```",
          "Without -E the question mark is a literal and nothing matches."
        ],
        "hint": "The -E flag switches grep to extended regular expressions.",
        "setup": "printf 'color\\ncolour\\ncolr\\n' > colors.txt",
        "check": "printf 'color\\ncolour\\n' | cmp -s - ere.txt || { echo \"ere.txt should hold color and colour\"; exit 1; }"
      }
    ]
  },

  "searching-with-grep": {
    "title": "Search a log",
    "summary": "Count, show context, and find files with grep.",
    "steps": [
      {
        "id": "count",
        "title": "Count case-insensitive matches",
        "instructions": [
          "The file app.log has lines containing ERROR and error. Count the lines that match error, ignoring case, and save the count:",
          "```bash\ngrep -ic error app.log > count.txt\n```"
        ],
        "hint": "-i ignores case and -c prints the number of matching lines.",
        "setup": "printf 'INFO start\\nERROR disk full\\nINFO retry\\nerror timeout\\nWARN slow\\n' > app.log",
        "check": "test \"$(cat count.txt 2>/dev/null)\" = \"2\" || { echo \"count.txt should contain 2\"; exit 1; }"
      },
      {
        "id": "context",
        "title": "Show line numbers and context",
        "instructions": [
          "Save the ERROR line with its line number and the line after it:",
          "```bash\ngrep -n -A1 ERROR app.log > context.txt\n```"
        ],
        "hint": "-n adds line numbers and -A1 adds one line of trailing context.",
        "check": "grep -qx '2:ERROR disk full' context.txt 2>/dev/null && grep -qx '3-INFO retry' context.txt 2>/dev/null || { echo \"context.txt should show line 2 and the context line 3\"; exit 1; }"
      },
      {
        "id": "files",
        "title": "List files that contain a word",
        "instructions": [
          "The directory notes holds two files, and only one mentions TODO. List the names of the files that contain TODO, searching the directory recursively:",
          "```bash\ngrep -rl TODO notes > todo.txt\n```"
        ],
        "hint": "-r searches a directory tree and -l prints only the file names.",
        "setup": "mkdir -p notes && printf 'TODO fix\\n' > notes/a.txt && printf 'done\\n' > notes/b.txt",
        "check": "test \"$(cat todo.txt 2>/dev/null)\" = \"notes/a.txt\" || { echo \"todo.txt should contain only notes/a.txt\"; exit 1; }"
      }
    ]
  },

  "columns-cut-paste-column": {
    "title": "Extract and join columns",
    "summary": "Select fields with cut, join files with paste, and align a table with column.",
    "steps": [
      {
        "id": "cut",
        "title": "Select fields with a delimiter",
        "instructions": [
          "users.txt uses colons between fields. Keep the name and the ID only:",
          "```bash\ncut -d: -f1,3 users.txt > ids.txt\n```"
        ],
        "hint": "-d sets the delimiter and -f picks fields by number.",
        "setup": "printf 'alice:x:1001\\nbob:x:1002\\n' > users.txt",
        "check": "printf 'alice:1001\\nbob:1002\\n' | cmp -s - ids.txt || { echo \"ids.txt should hold alice:1001 and bob:1002\"; exit 1; }"
      },
      {
        "id": "paste",
        "title": "Join two files side by side",
        "instructions": [
          "names.txt and codes.txt each have three lines. Join them with a comma:",
          "```bash\npaste -d, names.txt codes.txt > pairs.txt\n```"
        ],
        "hint": "The -d option sets the separator that paste puts between the two files.",
        "setup": "printf 'red\\ngreen\\nblue\\n' > names.txt && printf '1\\n2\\n3\\n' > codes.txt",
        "check": "printf 'red,1\\ngreen,2\\nblue,3\\n' | cmp -s - pairs.txt || { echo \"pairs.txt should hold red,1 then green,2 then blue,3\"; exit 1; }"
      },
      {
        "id": "align",
        "title": "Align a table for reading",
        "instructions": [
          "Take the ID table from the first step and align it with column:",
          "```bash\ncut -d: -f1,3 users.txt | column -s: -t > aligned.txt\n```"
        ],
        "hint": "column -t aligns the output into padded columns, and -s: tells it the input is split on colons.",
        "setup": "printf 'alice:x:1001\\nbob:x:1002\\n' > users.txt",
        "check": "grep -Eq '^alice +1001$' aligned.txt 2>/dev/null && grep -Eq '^bob +1002$' aligned.txt 2>/dev/null || { echo \"aligned.txt should show alice and bob in two aligned columns\"; exit 1; }"
      }
    ]
  },

  "sort-and-uniq": {
    "title": "Count and rank",
    "summary": "Count adjacent duplicates after sorting, then rank scores.",
    "steps": [
      {
        "id": "uniq",
        "title": "Count after sorting",
        "instructions": [
          "letters.txt has b, a, b, a, b in that order. Sort it first, then count each distinct line:",
          "```bash\nsort letters.txt | uniq -c > counts.txt\n```"
        ],
        "hint": "uniq needs sorted input, so put sort in front of it.",
        "setup": "printf 'b\\na\\nb\\na\\nb\\n' > letters.txt",
        "check": "test \"$(sed 's/^ *//' counts.txt 2>/dev/null)\" = \"$(printf '2 a\\n3 b')\" || { echo \"counts.txt should show 2 a and 3 b\"; exit 1; }"
      },
      {
        "id": "rank",
        "title": "Rank by a numeric field",
        "instructions": [
          "scores.txt has name:score lines. Sort by the score, highest first, using a colon as the separator:",
          "```bash\nsort -t: -k2,2nr scores.txt > ranked.txt\n```"
        ],
        "hint": "Name the key with -k2,2, add n for numbers and r for reverse order.",
        "setup": "printf 'bob:3\\nann:12\\ncy:7\\n' > scores.txt",
        "check": "printf 'ann:12\\ncy:7\\nbob:3\\n' | cmp -s - ranked.txt || { echo \"ranked.txt should list ann, cy, then bob\"; exit 1; }"
      }
    ]
  },

  "tr-and-character-classes": {
    "title": "Translate, delete, and squeeze",
    "summary": "Use tr with a range, a class, and squeeze.",
    "steps": [
      {
        "id": "upper",
        "title": "Translate to uppercase",
        "instructions": [
          "greet.txt holds a line of text. Convert its lowercase letters to uppercase:",
          "```bash\ntr 'a-z' 'A-Z' < greet.txt > upper.txt\n```"
        ],
        "hint": "tr reads standard input, so use < to feed it the file.",
        "setup": "printf 'Hello, World\\n' > greet.txt",
        "check": "printf 'HELLO, WORLD\\n' | cmp -s - upper.txt || { echo \"upper.txt should hold HELLO, WORLD\"; exit 1; }"
      },
      {
        "id": "digits",
        "title": "Keep only the digits",
        "instructions": [
          "order.txt holds mixed text. Delete everything that is not a digit, using the complement flag with a character class:",
          "```bash\ntr -cd '[:digit:]' < order.txt > digits.txt\n```"
        ],
        "hint": "-c complements the set and -d deletes it.",
        "setup": "printf 'Order 66, ship 12!\\n' > order.txt",
        "check": "test \"$(cat digits.txt 2>/dev/null)\" = \"6612\" || { echo \"digits.txt should contain 6612\"; exit 1; }"
      },
      {
        "id": "squeeze",
        "title": "Squeeze repeated spaces",
        "instructions": [
          "messy.txt has runs of spaces between words. Reduce each run to one space:",
          "```bash\ntr -s ' ' < messy.txt > tidy.txt\n```"
        ],
        "hint": "-s squeezes repeats of the characters in the set.",
        "setup": "printf 'a    b   c\\n' > messy.txt",
        "check": "printf 'a b c\\n' | cmp -s - tidy.txt || { echo \"tidy.txt should hold a b c\"; exit 1; }"
      }
    ]
  },

  "stream-editing-with-sed": {
    "title": "Edit a stream with sed",
    "summary": "Print a range, delete lines, and swap fields with sed.",
    "steps": [
      {
        "id": "print",
        "title": "Print a range of lines",
        "instructions": [
          "list.txt has four lines. Print only lines two and three, suppressing the automatic output:",
          "```bash\nsed -n '2,3p' list.txt > middle.txt\n```"
        ],
        "hint": "-n turns off automatic printing, and the address 2,3 selects the range.",
        "setup": "printf 'alpha\\nbeta\\ngamma\\ndelta\\n' > list.txt",
        "check": "printf 'beta\\ngamma\\n' | cmp -s - middle.txt || { echo \"middle.txt should hold beta and gamma\"; exit 1; }"
      },
      {
        "id": "delete",
        "title": "Delete comments and blank lines",
        "instructions": [
          "conf.txt has a comment, a blank line, and two settings. Delete the comment and the blank line:",
          "```bash\nsed '/^#/d; /^$/d' conf.txt > clean.txt\n```"
        ],
        "hint": "Put two address-and-command pairs in one script, separated by a semicolon.",
        "setup": "printf '# note\\nkey=1\\n\\nkey=2\\n' > conf.txt",
        "check": "printf 'key=1\\nkey=2\\n' | cmp -s - clean.txt || { echo \"clean.txt should hold key=1 and key=2\"; exit 1; }"
      },
      {
        "id": "swap",
        "title": "Swap two words with groups",
        "instructions": [
          "name.txt holds a first and last name. Write the last name first, followed by a comma, using ERE groups:",
          "```bash\nsed -E 's/([A-Za-z]+) ([A-Za-z]+)/\\2, \\1/' name.txt > swapped.txt\n```"
        ],
        "hint": "The replacement refers to the first group as \\1 and the second as \\2.",
        "setup": "printf 'Ada Lovelace\\n' > name.txt",
        "check": "printf 'Lovelace, Ada\\n' | cmp -s - swapped.txt || { echo \"swapped.txt should hold Lovelace, Ada\"; exit 1; }"
      }
    ]
  },

  "awk-fields-patterns-actions": {
    "title": "Fields and patterns in awk",
    "summary": "Print fields, filter by a pattern, and format a table.",
    "steps": [
      {
        "id": "fields",
        "title": "Print the first field",
        "instructions": [
          "people.txt has a name, an age, and a city on each line. Print only the names:",
          "```bash\nawk '{ print $1 }' people.txt > names.txt\n```"
        ],
        "hint": "$1 is the first field of the current line.",
        "setup": "printf 'alice 30 paris\\nbob 25 rome\\ncara 41 oslo\\n' > people.txt",
        "check": "printf 'alice\\nbob\\ncara\\n' | cmp -s - names.txt || { echo \"names.txt should hold alice, bob and cara\"; exit 1; }"
      },
      {
        "id": "filter",
        "title": "Filter with a pattern",
        "instructions": [
          "Print the names of people whose age is greater than 26:",
          "```bash\nawk '$2 > 26 { print $1 }' people.txt > older.txt\n```"
        ],
        "hint": "Put the comparison before the action block, as the pattern.",
        "setup": "printf 'alice 30 paris\\nbob 25 rome\\ncara 41 oslo\\n' > people.txt",
        "check": "printf 'alice\\ncara\\n' | cmp -s - older.txt || { echo \"older.txt should hold alice and cara\"; exit 1; }"
      },
      {
        "id": "format",
        "title": "Format columns with printf",
        "instructions": [
          "Print each name left-justified in eight characters, followed by the age right-justified in four:",
          "```bash\nawk '{ printf \"%-8s%4d\\n\", $1, $2 }' people.txt > table.txt\n```"
        ],
        "hint": "printf uses %-8s for a left-justified string and %4d for a right-justified number.",
        "setup": "printf 'alice 30 paris\\nbob 25 rome\\ncara 41 oslo\\n' > people.txt",
        "check": "[ \"$(wc -l < table.txt 2>/dev/null)\" -eq 3 ] && grep -Eq '^alice +30$' table.txt && grep -Eq '^cara +41$' table.txt || { echo \"table.txt should have three aligned rows, for example alice then 30\"; exit 1; }"
      }
    ]
  },

  "awk-aggregation-and-reports": {
    "title": "Totals and averages in awk",
    "summary": "Count requests per user and compute averages per key.",
    "steps": [
      {
        "id": "count",
        "title": "Count lines per user",
        "instructions": [
          "requests.txt holds a user and a method on each line. Count the lines per user and sort the output:",
          "```bash\nawk '{ n[$1]++ } END { for (u in n) print u, n[u] }' requests.txt | sort > counts.txt\n```"
        ],
        "hint": "Use an array indexed by the first field, and print it in the END block.",
        "setup": "printf 'ann GET\\nbob POST\\nann GET\\nann POST\\n' > requests.txt",
        "check": "printf 'ann 3\\nbob 1\\n' | cmp -s - counts.txt || { echo \"counts.txt should hold ann 3 and bob 1\"; exit 1; }"
      },
      {
        "id": "avg",
        "title": "Average per key",
        "instructions": [
          "latency.txt holds a service name and a time on each line. Compute the average per service with one decimal place, sorted by name:",
          "```bash\nawk '{ s[$1] += $2; c[$1]++ } END { for (k in s) printf \"%s avg=%.1f\\n\", k, s[k] / c[k] }' latency.txt | sort > avg.txt\n```"
        ],
        "hint": "Keep a sum and a count per key, and divide in the END block.",
        "setup": "printf 'web 120\\nweb 80\\ndb 300\\n' > latency.txt",
        "check": "printf 'db avg=300.0\\nweb avg=100.0\\n' | cmp -s - avg.txt || { echo \"avg.txt should hold db avg=300.0 and web avg=100.0\"; exit 1; }"
      }
    ]
  },

  "build-log-analysis-pipeline": {
    "title": "Build the access-log report",
    "summary": "Produce the client and status tables, then write report.sh with its checks.",
    "steps": [
      {
        "id": "clients",
        "title": "Rank the top clients",
        "instructions": [
          "access.log is a common-format web log with a time zone in the timestamp, so the client address is field 1, the status is field 9, and the path is field 7. Save the top clients with their counts, skipping short or blank lines:",
          "```bash\nawk 'NF >= 9 { print $1 }' access.log | sort | uniq -c | sort -rn | head -5 > clients.txt\n```"
        ],
        "hint": "Filter with NF >= 9 first, then sort, count, and rank by count.",
        "setup": "printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log",
        "check": "test \"$(sed 's/^ *//' clients.txt 2>/dev/null)\" = \"$(printf '4 203.0.113.5\\n2 198.51.100.7\\n1 192.0.2.9')\" || { echo \"clients.txt should list 4 203.0.113.5, 2 198.51.100.7, 1 192.0.2.9\"; exit 1; }"
      },
      {
        "id": "status",
        "title": "Count status codes in numeric order",
        "instructions": [
          "Count each status code, and sort the result by the code itself, not by the count:",
          "```bash\nawk 'NF >= 9 { print $9 }' access.log | sort | uniq -c | sort -k2,2n > status.txt\n```"
        ],
        "hint": "The code is the second column after uniq -c, so the sort key is -k2,2n.",
        "setup": "printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log",
        "check": "test \"$(sed 's/^ *//' status.txt 2>/dev/null)\" = \"$(printf '5 200\\n1 302\\n1 404')\" || { echo \"status.txt should list 5 200, 1 302, 1 404 in that order\"; exit 1; }"
      },
      {
        "id": "script",
        "title": "Write report.sh with usage checks",
        "instructions": [
          "Write report.sh in /workspace. It takes one log path, prints the headings Top clients, Status codes, and Top paths with their tables, and exits with status 2 when the argument is missing or unreadable. Use the pipelines from the previous steps as the core of each section. Run it on access.log to test it:",
          "```bash\nbash report.sh access.log\n```"
        ],
        "hint": "Check $# and -r before doing any work, and send errors to standard error with >&2.",
        "setup": "printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log",
        "check": "bash report.sh access.log > out.txt 2>/dev/null; [ -s out.txt ] || { echo \"report.sh access.log should print a report\"; exit 1; }; grep -qx 'Top clients' out.txt && grep -qx 'Status codes' out.txt && grep -qx 'Top paths' out.txt || { echo \"the report needs the three headings Top clients, Status codes, Top paths\"; exit 1; }; grep -q '203.0.113.5' out.txt || { echo \"the report should list 203.0.113.5\"; exit 1; }; bash report.sh > /dev/null 2>&1; [ $? -eq 2 ] || { echo \"report.sh with no argument should exit with status 2\"; exit 1; }"
      }
    ]
  },

  "stdin-stdout-stderr": {
    "title": "Split the streams",
    "summary": "Look at the descriptors and send standard output and standard error to different files.",
    "steps": [
      {
        "id": "fds",
        "title": "Read your descriptors",
        "instructions": [
          "Save the list of open descriptors of your shell to a file:",
          "```bash\nls -l /proc/$$/fd > fds.txt\n```"
        ],
        "hint": "$$ is the shell process ID, and /proc/PID/fd holds one entry per open descriptor.",
        "check": "grep -Eq ' 2 -> ' fds.txt 2>/dev/null || { echo \"fds.txt should list descriptor 2\"; exit 1; }"
      },
      {
        "id": "split",
        "title": "Send errors and results to different files",
        "instructions": [
          "Run ls on the workspace and on a path that does not exist. Send the listing to listing.txt and the error to errors.txt:",
          "```bash\nls /workspace /no/such > listing.txt 2> errors.txt\n```"
        ],
        "hint": "> changes descriptor 1 and 2> changes descriptor 2, so each stream can have its own destination.",
        "check": "grep -q 'cannot access' errors.txt 2>/dev/null && ! grep -q 'cannot access' listing.txt 2>/dev/null || { echo \"errors.txt should hold the error and listing.txt should hold only the listing\"; exit 1; }"
      },
      {
        "id": "script",
        "title": "Write diagnostics to standard error",
        "instructions": [
          "Create diag.sh, which prints ok to standard output and warn to standard error, then run it so that each stream goes to its own file:",
          "```bash\nprintf 'echo ok\\necho warn >&2\\n' > diag.sh\nbash diag.sh > out.txt 2> err.txt\n```"
        ],
        "hint": "Use >&2 inside the script to write to standard error.",
        "check": "[ \"$(cat out.txt 2>/dev/null)\" = \"ok\" ] && [ \"$(cat err.txt 2>/dev/null)\" = \"warn\" ] || { echo \"out.txt should be ok and err.txt should be warn\"; exit 1; }"
      }
    ]
  },

  "output-redirection": {
    "title": "Append, then protect",
    "summary": "Use >> to append and noclobber to block accidental overwrites.",
    "steps": [
      {
        "id": "append",
        "title": "Append a second line",
        "instructions": [
          "Write one line with >, then add a second line with >>:",
          "```bash\necho one > log.txt\necho two >> log.txt\n```"
        ],
        "hint": "Only the first write should use a single >.",
        "check": "printf 'one\\ntwo\\n' | cmp -s - log.txt 2>/dev/null || { echo \"log.txt should hold one and two on separate lines\"; exit 1; }"
      },
      {
        "id": "noclobber",
        "title": "Refuse to overwrite",
        "instructions": [
          "Turn on noclobber, write guard.txt, then try to overwrite it. Capture the error from the refused write in refused.txt:",
          "```bash\nset -o noclobber\necho one > guard.txt\n{ echo two > guard.txt; } 2> refused.txt\n```",
          "The file guard.txt must still contain only one."
        ],
        "hint": "Wrap the second write in braces so that the 2> applies to the refused redirection.",
        "check": "[ \"$(cat guard.txt 2>/dev/null)\" = \"one\" ] && grep -q 'cannot overwrite' refused.txt 2>/dev/null || { echo \"guard.txt should still say one and refused.txt should show the refused overwrite\"; exit 1; }"
      }
    ]
  },

  "input-redirection-and-here-docs": {
    "title": "Feed a command from a block",
    "summary": "Write a config with a here-document, read a here-string, and count with input redirection.",
    "steps": [
      {
        "id": "heredoc",
        "title": "Write a template with a quoted delimiter",
        "instructions": [
          "Create config.txt with two lines. Quote the delimiter so that the placeholder stays literal:",
          "```bash\ncat > config.txt <<'END'\nhost=${HOST}\nport=8080\nEND\n```"
        ],
        "hint": "The quotes around END stop the shell from expanding the dollar sign.",
        "check": "grep -qxF 'host=${HOST}' config.txt 2>/dev/null && grep -qx 'port=8080' config.txt 2>/dev/null || { echo \"config.txt should hold the literal host placeholder and port=8080\"; exit 1; }"
      },
      {
        "id": "herestring",
        "title": "Split a value with a here-string",
        "instructions": [
          "Read the words of a string into two variables with a here-string, then save the first word:",
          "```bash\nread -r first rest <<< \"alpha beta gamma\"\necho \"$first\" > first.txt\n```"
        ],
        "hint": "read with two names stores the first word in the first name and the rest in the second.",
        "check": "test \"$(cat first.txt 2>/dev/null)\" = \"alpha\" || { echo \"first.txt should contain alpha\"; exit 1; }"
      },
      {
        "id": "count",
        "title": "Count lines without the file name",
        "instructions": [
          "letters.txt has three lines. Count them with input redirection and save only the number:",
          "```bash\nwc -l < letters.txt > count.txt\n```"
        ],
        "hint": "With < the file name never reaches wc, so the output is just the number.",
        "setup": "printf 'a\\nb\\nc\\n' > letters.txt",
        "check": "test \"$(cat count.txt 2>/dev/null)\" = \"3\" || { echo \"count.txt should contain just 3\"; exit 1; }"
      }
    ]
  },

  "redirecting-stderr": {
    "title": "Order and merge streams",
    "summary": "Merge streams, see why order matters, and collect errors from a group.",
    "steps": [
      {
        "id": "merge",
        "title": "Merge both streams into one file",
        "instructions": [
          "Send the listing and the error into all.txt, using the file redirection first:",
          "```bash\nls /workspace /no/such > all.txt 2>&1\n```"
        ],
        "hint": "Put > all.txt before 2>&1 so that descriptor 2 copies the file destination.",
        "check": "grep -q 'cannot access' all.txt 2>/dev/null || { echo \"all.txt should contain the error message\"; exit 1; }"
      },
      {
        "id": "order",
        "title": "See why the order matters",
        "instructions": [
          "Reverse the order. Now the pipe receives the error, while standard output goes to wrong.txt. Send what the pipe receives into seen.txt:",
          "```bash\nls /no/such 2>&1 > wrong.txt | cat > seen.txt\n```"
        ],
        "hint": "2>&1 runs first, so descriptor 2 copies the pipe, and only then does > move descriptor 1 to the file.",
        "check": "grep -q 'cannot access' seen.txt 2>/dev/null && [ -e wrong.txt ] && [ ! -s wrong.txt ] || { echo \"seen.txt should hold the error and wrong.txt should be empty\"; exit 1; }"
      },
      {
        "id": "group",
        "title": "Collect errors from a group",
        "instructions": [
          "Put two failing listings in a braces group and redirect its standard error to errs.txt:",
          "```bash\n{ ls /no/such1; ls /no/such2; } 2> errs.txt\n```"
        ],
        "hint": "A redirection after the braces applies to every command inside them.",
        "check": "[ \"$(wc -l < errs.txt 2>/dev/null)\" -eq 2 ] 2>/dev/null || { echo \"errs.txt should have two error lines\"; exit 1; }"
      }
    ]
  },

  "pipes-and-pipelines": {
    "title": "Build and inspect pipelines",
    "summary": "Build a counting pipeline, read PIPESTATUS, and stop a writer with head.",
    "steps": [
      {
        "id": "count",
        "title": "Count distinct lines",
        "instructions": [
          "Sort the three lines of the input, count the distinct ones, and save the result:",
          "```bash\nprintf 'b\\na\\nb\\n' | sort | uniq -c > counts.txt\n```"
        ],
        "hint": "Pipe the output of sort into uniq -c.",
        "check": "test \"$(sed 's/^ *//' counts.txt 2>/dev/null)\" = \"$(printf '1 a\\n2 b')\" || { echo \"counts.txt should show 1 a and 2 b\"; exit 1; }"
      },
      {
        "id": "status",
        "title": "Read the status of the first stage",
        "instructions": [
          "The ls fails, but wc succeeds and becomes the pipeline status. Save the status of the first stage:",
          "```bash\nls /no/such 2>/dev/null | wc -l\necho \"${PIPESTATUS[0]}\" > status.txt\n```"
        ],
        "hint": "PIPESTATUS is an array, and its first element is the status of the first command in the last pipeline.",
        "check": "test \"$(cat status.txt 2>/dev/null)\" = \"2\" || { echo \"status.txt should contain 2\"; exit 1; }"
      },
      {
        "id": "head",
        "title": "Stop a writer with head",
        "instructions": [
          "yes writes forever. Send its output through head so that only three lines are kept:",
          "```bash\nyes | head -n 3 > three.txt\n```"
        ],
        "hint": "When head exits, yes receives SIGPIPE and stops.",
        "check": "printf 'y\\ny\\ny\\n' | cmp -s - three.txt 2>/dev/null || { echo \"three.txt should hold three lines of y\"; exit 1; }"
      }
    ]
  },

  "tee-and-splitting-output": {
    "title": "Save a checkpoint",
    "summary": "Use tee to save a stage and to append to a log.",
    "steps": [
      {
        "id": "checkpoint",
        "title": "Save a stage in the middle",
        "instructions": [
          "Copy the two lines to copy.txt on the way to wc, and save the count:",
          "```bash\nprintf 'a\\nb\\n' | tee copy.txt | wc -l > count.txt\n```"
        ],
        "hint": "tee writes to the file and passes the same bytes on to wc.",
        "check": "test \"$(cat count.txt 2>/dev/null)\" = \"2\" && printf 'a\\nb\\n' | cmp -s - copy.txt 2>/dev/null || { echo \"count.txt should hold 2 and copy.txt should hold a and b\"; exit 1; }"
      },
      {
        "id": "append",
        "title": "Append runs to one log",
        "instructions": [
          "Add two runs to run.log, keeping the first run when the second is written:",
          "```bash\necho run1 | tee -a run.log > /dev/null\necho run2 | tee -a run.log > /dev/null\n```"
        ],
        "hint": "Without -a the second tee would truncate the file.",
        "check": "printf 'run1\\nrun2\\n' | cmp -s - run.log 2>/dev/null || { echo \"run.log should hold run1 and run2\"; exit 1; }"
      }
    ]
  },

  "process-substitution": {
    "title": "Feed commands as files",
    "summary": "Compare two streams, count inside a loop, and join generated lists.",
    "steps": [
      {
        "id": "diff",
        "title": "Diff two generated streams",
        "instructions": [
          "Compare two small lists without creating any temporary files. Save the diff output:",
          "```bash\ndiff <(printf 'a\\nb\\n') <(printf 'a\\nc\\n') > diff.txt\n```"
        ],
        "hint": "Each <( ) becomes a path that diff can open like a file.",
        "check": "grep -qx '< b' diff.txt 2>/dev/null && grep -qx '> c' diff.txt 2>/dev/null || { echo \"diff.txt should show the change from b to c\"; exit 1; }"
      },
      {
        "id": "loop",
        "title": "Count in a loop that keeps its variable",
        "instructions": [
          "Read three lines with a loop that takes its input from a process substitution, so the count survives the loop:",
          "```bash\ncount=0\nwhile read -r x; do count=$((count+1)); done < <(printf 'a\\nb\\nc\\n')\necho \"$count\" > count.txt\n```"
        ],
        "hint": "Redirect the loop from <( ) rather than piping into it.",
        "check": "test \"$(cat count.txt 2>/dev/null)\" = \"3\" || { echo \"count.txt should contain 3\"; exit 1; }"
      },
      {
        "id": "join",
        "title": "Join two generated streams",
        "instructions": [
          "Concatenate two generated lists into joined.txt:",
          "```bash\ncat <(printf 'a\\nb\\n') <(printf 'c\\n') > joined.txt\n```"
        ],
        "hint": "cat accepts several file names, and each process substitution is one of them.",
        "check": "printf 'a\\nb\\nc\\n' | cmp -s - joined.txt 2>/dev/null || { echo \"joined.txt should hold a, b and c\"; exit 1; }"
      }
    ]
  },

  "named-pipes-fifos": {
    "title": "Make and use a FIFO",
    "summary": "Create a named pipe, pass data through it, and remove it.",
    "steps": [
      {
        "id": "make",
        "title": "Create a named pipe",
        "instructions": [
          "Create a FIFO named chan:",
          "```bash\nmkfifo chan\n```"
        ],
        "hint": "mkfifo takes the path of the new pipe.",
        "check": "test -p chan || { echo \"chan should be a named pipe\"; exit 1; }"
      },
      {
        "id": "pass",
        "title": "Pass data through the pipe",
        "instructions": [
          "Start the writer in the background, then read the pipe into msg.txt in the foreground:",
          "```bash\nprintf 'hello\\n' > chan &\ncat chan > msg.txt\nwait\n```"
        ],
        "hint": "Both ends must be open before either side can proceed, so one side has to run in the background.",
        "check": "test \"$(cat msg.txt 2>/dev/null)\" = \"hello\" || { echo \"msg.txt should contain hello\"; exit 1; }"
      },
      {
        "id": "clean",
        "title": "Remove the pipe",
        "instructions": [
          "Remove chan now that you are finished with it:",
          "```bash\nrm chan\n```"
        ],
        "hint": "A FIFO stays in the directory until you remove it.",
        "setup": "rm -f chan && mkfifo chan",
        "check": "[ ! -e chan ] || { echo \"chan should be removed\"; exit 1; }"
      }
    ]
  },

  "build-timestamping-logger": {
    "title": "Build the logger",
    "summary": "Write stamp.sh, then check how it handles a missing file.",
    "steps": [
      {
        "id": "stamp",
        "title": "Write stamp.sh",
        "instructions": [
          "Write stamp.sh so that it prefixes each line of standard input with the current time in HH:MM:SS. It also accepts an optional file name to read instead of standard input, and exits with status 1 with a message on standard error if that file cannot be read. Keep each line exact, then run it on three lines, one of which is indented:",
          "```bash\nprintf 'first\\n  indented\\nlast\\n' | bash stamp.sh > stamped.txt\n```",
          "The output must have three lines, and the indented line must keep its two leading spaces after the time."
        ],
        "hint": "Use while IFS= read -r line to keep each line exact, and printf with a format to print the time and the line.",
        "check": "[ -f stamp.sh ] && [ \"$(wc -l < stamped.txt 2>/dev/null)\" -eq 3 ] && grep -Eq '^[0-9]{2}:[0-9]{2}:[0-9]{2} first$' stamped.txt && grep -Eq '^[0-9]{2}:[0-9]{2}:[0-9]{2}   indented$' stamped.txt || { echo \"stamp.sh should print three timestamped lines and keep the indent\"; exit 1; }"
      },
      {
        "id": "missing",
        "title": "Check the missing-file path",
        "instructions": [
          "Run the logger on a file that does not exist. Save its standard output, its standard error, and its status:",
          "```bash\nbash stamp.sh nope.txt > m.out 2> m.err\necho $? > m.status\n```",
          "The status should be 1, the standard output should be empty, and the error should be on standard error."
        ],
        "hint": "Check that the file is readable before the loop starts.",
        "check": "[ \"$(cat m.status 2>/dev/null)\" = \"1\" ] && [ ! -s m.out ] && [ -s m.err ] || { echo \"m.status should be 1, m.out empty, m.err non-empty\"; exit 1; }"
      }
    ]
  },

  "order-of-shell-expansions": {
    "title": "Watch the expansion passes",
    "summary": "Predict and record what brace, parameter, word splitting, and filename expansion do to the same words.",
    "steps": [
      {
        "id": "brace-before-parameter",
        "title": "Brace expansion runs before parameter expansion",
        "instructions": [
          "Brace expansion is textual, and it happens before $x is replaced. At that point {1..$x} is not a numeric range, so the braces stay. Run this line in /workspace. It sets the variable, then writes the result of the echo into a file.",
          "```bash\nx=5; echo {1..$x} > brace-first.txt\n```",
          "Run cat brace-first.txt. You should see the literal text with braces, not a list of numbers."
        ],
        "hint": "Put x=5 and the echo on one line separated by a semicolon, and redirect the output to brace-first.txt.",
        "setup": "cd /workspace\ntouch a-one.txt a-two.txt b-three.txt\n",
        "check": "cd /workspace\n[ \"$(cat brace-first.txt)\" = '{1..5}' ]\n"
      },
      {
        "id": "glob-after-parameter",
        "title": "Filename matching follows parameter expansion",
        "instructions": [
          "A variable that holds a pattern is expanded first, then the unquoted result is matched against file names. Three files have been created in /workspace for this step. The pattern a-*.txt should match two of them.",
          "```bash\npattern='a-*.txt'\necho $pattern > globs.txt\n```",
          "Run cat globs.txt. It should list the two matching names on one line."
        ],
        "hint": "Store the pattern in a variable, then echo the variable without quotes. Redirect the output to globs.txt.",
        "setup": "cd /workspace\ntouch a-one.txt a-two.txt b-three.txt\n",
        "check": "cd /workspace\n[ \"$(cat globs.txt)\" = 'a-one.txt a-two.txt' ]\n"
      },
      {
        "id": "quoting-stops-globbing",
        "title": "Quoting keeps the pattern literal",
        "instructions": [
          "Quoting the same variable stops filename expansion. The characters a-*.txt are written exactly as they are. Run this in /workspace.",
          "```bash\npattern='a-*.txt'\necho \"$pattern\" > quoted.txt\n```",
          "Run cat quoted.txt to confirm that the file contains the pattern, not the file names."
        ],
        "hint": "Put double quotes around the variable in the echo, and redirect to quoted.txt.",
        "setup": "cd /workspace\ntouch a-one.txt a-two.txt b-three.txt\n",
        "check": "cd /workspace\n[ \"$(cat quoted.txt)\" = 'a-*.txt' ]\n"
      }
    ]
  },

  "variable-and-parameter-expansion": {
    "title": "Shape values with parameter expansion",
    "summary": "Use defaults, trim a path, and change the case of a value without calling another program.",
    "steps": [
      {
        "id": "default-value",
        "title": "Use a default when a variable is empty",
        "instructions": [
          "The form ${name:-guest} substitutes guest when name is unset or empty. Set name to an empty string first so the default takes effect. Run this in /workspace.",
          "```bash\nname=''\necho \"${name:-guest}\" > greet.txt\n```",
          "Run cat greet.txt. It should print guest."
        ],
        "hint": "Use the colon form with a dash, and write the result to greet.txt.",
        "check": "cd /workspace\n[ \"$(cat greet.txt)\" = 'guest' ]\n"
      },
      {
        "id": "trim-a-path",
        "title": "Trim a path into its base name and stem",
        "instructions": [
          "Use the long prefix form for the base name, and the short suffix form for the stem. The two files are base.txt and stem.txt.",
          "```bash\nfile=/var/log/report.final.txt\necho \"${file##*/}\" > base.txt\necho \"${file%.*}\" > stem.txt\n```",
          "The base name should be report.final.txt, and the stem should be /var/log/report.final."
        ],
        "hint": "Use ${file##*/} for the base name and ${file%.*} for the stem. Write each result on its own line in a file.",
        "check": "cd /workspace\n[ \"$(cat base.txt)\" = 'report.final.txt' ] && [ \"$(cat stem.txt)\" = '/var/log/report.final' ]\n"
      },
      {
        "id": "length-and-case",
        "title": "Measure a word and change its case",
        "instructions": [
          "The operator ${#word} returns the number of characters, and ${word^^} returns the uppercase form. Both are expansions, so they run inside the same echo.",
          "```bash\nword=bash\necho \"${word^^} ${#word}\" > shout.txt\n```",
          "The file should contain BASH and then 4."
        ],
        "hint": "Put the length and the uppercase form inside one double-quoted echo, separated by a space. Write to shout.txt.",
        "check": "cd /workspace\n[ \"$(cat shout.txt)\" = 'BASH 4' ]\n"
      }
    ]
  },

  "command-substitution": {
    "title": "Capture and use command output",
    "summary": "Strip trailing newlines, count lines into a value, and read a file with the bash shortcut form.",
    "steps": [
      {
        "id": "strip-trailing-newlines",
        "title": "See trailing newlines disappear",
        "instructions": [
          "Bash keeps the text of the output but removes the trailing newlines when it captures the value. Run this in /workspace.",
          "```bash\nname=$(printf 'Ada\\n\\n'); printf '[%s]\\n' \"$name\" > trimmed.txt\n```",
          "Run cat trimmed.txt. The brackets should surround Ada with no blank lines between them."
        ],
        "hint": "Capture printf output with two newlines into a variable, then print the variable inside brackets. Redirect the result to trimmed.txt.",
        "check": "cd /workspace\n[ \"$(cat trimmed.txt)\" = '[Ada]' ]\n"
      },
      {
        "id": "count-lines",
        "title": "Capture a count from a command",
        "instructions": [
          "The file notes.txt has three lines. When wc reads from standard input, it prints only the number, which makes it safe to capture.",
          "```bash\nlines=$(wc -l < notes.txt)\necho \"$lines\" > count.txt\n```",
          "The file count.txt should contain 3."
        ],
        "hint": "Use wc -l with input redirected from notes.txt, so the output has no file name. Store it in lines and write it to count.txt.",
        "setup": "cd /workspace\nprintf 'one\\ntwo\\nthree\\n' > notes.txt\n",
        "check": "cd /workspace\n[ \"$(cat count.txt)\" = '3' ]\n"
      },
      {
        "id": "read-with-shortcut",
        "title": "Read a file with the $(&lt; file) shortcut",
        "instructions": [
          "The shortcut $(&lt; message.txt) reads the file into the substitution. The file contains the phrase hello with two spaces between the words, so the quotes are needed to keep them.",
          "```bash\nmsg=$(< message.txt)\nprintf '%s\\n' \"$msg\" > copy.txt\n```",
          "The file copy.txt should contain hello, two spaces, and world."
        ],
        "hint": "Keep the two spaces by quoting the variable in the printf. Write the result to copy.txt.",
        "setup": "cd /workspace\nprintf 'hello  world\\n' > message.txt\n",
        "check": "cd /workspace\n[ \"$(cat copy.txt)\" = 'hello  world' ]\n"
      }
    ]
  },

  "arithmetic-expansion": {
    "title": "Calculate with integers",
    "summary": "Write the results of arithmetic expressions, including division, remainder, and number bases, to files.",
    "steps": [
      {
        "id": "sum-and-product",
        "title": "Evaluate a grouped expression",
        "instructions": [
          "Parentheses inside the arithmetic expansion control the order, just as they do in C. This expression multiplies a sum by three. Run it in /workspace.",
          "```bash\necho $(( (7 + 5) * 3 )) > sum.txt\n```",
          "The file should contain 36."
        ],
        "hint": "Use the $(( )) form with parentheses to set the grouping. Redirect the output to sum.txt.",
        "check": "cd /workspace\n[ \"$(cat sum.txt)\" = '36' ]\n"
      },
      {
        "id": "divide-and-remainder",
        "title": "Division truncates and remainder pairs",
        "instructions": [
          "The quotient of 17 divided by 5 is 3, and the remainder is 2. Write both values on one line.",
          "```bash\necho $(( 17 / 5 )) $(( 17 % 5 )) > divmod.txt\n```",
          "The file should contain 3 2."
        ],
        "hint": "Put both expressions in one echo, separated by a space. Redirect to divmod.txt.",
        "check": "cd /workspace\n[ \"$(cat divmod.txt)\" = '3 2' ]\n"
      },
      {
        "id": "bases-and-zeros",
        "title": "Read hexadecimal and leading zeros",
        "instructions": [
          "Write the value of the hexadecimal literal and the octal literal in one echo. The leading zero in 010 is the reason the result is 8 and not 10.",
          "```bash\necho $(( 16#ff )) $(( 010 )) > bases.txt\n```",
          "The file should contain 255 8."
        ],
        "hint": "Use base#digits for 16#ff, and remember that 010 is octal. Redirect to bases.txt.",
        "check": "cd /workspace\n[ \"$(cat bases.txt)\" = '255 8' ]\n"
      }
    ]
  },

  "word-splitting-and-ifs": {
    "title": "Count fields and split on separators",
    "summary": "Compare quoted and unquoted expansions, split on a non-whitespace separator, and use read with a custom IFS.",
    "steps": [
      {
        "id": "count-unquoted-and-quoted",
        "title": "Compare unquoted and quoted counts",
        "instructions": [
          "Store a value with extra spaces. The unquoted expansion splits it into three words, and the quoted expansion stays one word. Run these lines in /workspace.",
          "```bash\ns=' alpha   beta gamma '\nset -- $s; echo $# > unquoted.txt\nset -- \"$s\"; echo $# > quoted.txt\n```",
          "The first file should contain 3 and the second should contain 1."
        ],
        "hint": "Set s with spaces around the words, then count with set -- once unquoted and once quoted. Redirect each count to a file.",
        "check": "cd /workspace\n[ \"$(cat unquoted.txt)\" = '3' ] && [ \"$(cat quoted.txt)\" = '1' ]\n"
      },
      {
        "id": "colon-empty-field",
        "title": "Keep the empty field between colons",
        "instructions": [
          "Set IFS inside parentheses so the change ends with the subshell. Then set the positional parameters from the value and print the count and the second field.",
          "```bash\np='a::c'\n( IFS=:; set -- $p; echo \"$# [$2]\" > colon.txt )\n```",
          "The file should contain 3 followed by an empty pair of brackets."
        ],
        "hint": "Run the split in a subshell with IFS set to a colon, so the change does not leak. Write the output to colon.txt.",
        "check": "cd /workspace\n[ \"$(cat colon.txt)\" = '3 []' ]\n"
      },
      {
        "id": "read-with-custom-ifs",
        "title": "Split a passwd-style line with read",
        "instructions": [
          "The read builtin splits the here-string at each colon. The last name, rest, takes the remaining text. Write the first two names to a file.",
          "```bash\nIFS=: read -r user shell rest <<< 'root:x:0:0:root:/root:/bin/bash'\necho \"$user $shell\" > passwd.txt\n```",
          "The file should contain root x."
        ],
        "hint": "Prefix the read command with IFS=: and give it three names. Write the first two fields to passwd.txt.",
        "check": "cd /workspace\n[ \"$(cat passwd.txt)\" = 'root x' ]\n"
      }
    ]
  },

  "single-double-and-ansi-c-quotes": {
    "title": "Choose the right quote form",
    "summary": "Write one literal, one escape-based, and one escaped-quote string to files in /workspace.",
    "steps": [
      {
        "id": "single-quotes-literal",
        "title": "Keep a dollar sign literal",
        "instructions": [
          "Single quotes stop every expansion, including the one for the dollar sign. Run this in /workspace.",
          "```bash\necho '$HOME is literal' > single.txt\n```",
          "The file should contain the text with the dollar sign and the word HOME."
        ],
        "hint": "Put the whole text in single quotes and redirect to single.txt.",
        "check": "cd /workspace\n[ \"$(cat single.txt)\" = '$HOME is literal' ]\n"
      },
      {
        "id": "ansi-c-tab",
        "title": "Write a real tab with ANSI-C quotes",
        "instructions": [
          "The escape \\t inside $'...' becomes a real tab character. Regular double quotes would keep the two letters backslash and t.",
          "```bash\necho $'col1\\tcol2' > tab.txt\n```",
          "The file should contain col1, a tab, and col2."
        ],
        "hint": "Use the $'...' form with \\t between the two words, and redirect to tab.txt.",
        "check": "cd /workspace\n[ \"$(cat tab.txt)\" = \"$(printf 'col1\\tcol2')\" ]\n"
      },
      {
        "id": "mixed-quotes",
        "title": "Include double quotes and an apostrophe",
        "instructions": [
          "Inside double quotes, an apostrophe is an ordinary character, and a backslash in front of a double quote keeps it literal. This prints the text it's \"quoted\".",
          "```bash\necho \"it's \\\"quoted\\\"\" > mixed.txt\n```",
          "The file should contain it's followed by \"quoted\" in double quotes."
        ],
        "hint": "Use double quotes, and escape each inner double quote with a backslash. Redirect to mixed.txt.",
        "check": "cd /workspace\n[ \"$(cat mixed.txt)\" = \"it's \\\"quoted\\\"\" ]\n"
      }
    ]
  },

  "filenames-with-spaces-and-dashes": {
    "title": "Handle awkward file names",
    "summary": "Create names that look like options, count files with a NUL-safe loop, and see how quoting changes the arguments.",
    "steps": [
      {
        "id": "create-option-like-names",
        "title": "Create a file whose name begins with a dash",
        "instructions": [
          "Without the end-of-options marker, touch would read -draft.txt as options and fail. Put the marker before the names. The second name has a space, so quote it.",
          "```bash\ntouch -- -draft.txt 'my notes.txt'\n```",
          "Run ls -l in /workspace. You should see both names, and the dash name should appear as a regular file."
        ],
        "hint": "Put -- before the names so touch reads them as file names. Create both -draft.txt and my notes.txt in /workspace.",
        "check": "cd /workspace\n[ -f ./-draft.txt ] && [ -f 'my notes.txt' ]\n"
      },
      {
        "id": "count-with-nul-loop",
        "title": "Count regular files with a NUL-safe loop",
        "instructions": [
          "The directory names holds three regular files. One has a space and one has a newline in its name. The loop below reads NUL-separated records, so each name stays whole, and it counts them.",
          "```bash\ncd /workspace/names\nn=0\nwhile IFS= read -r -d '' f; do\n  n=$((n + 1))\ndone < <(find . -maxdepth 1 -type f -print0)\necho \"$n\" > /workspace/count-names.txt\n```",
          "The file should contain 3."
        ],
        "hint": "Use find with -print0 and read with -r -d '' inside a while loop. Increment a counter and write it to /workspace/count-names.txt.",
        "setup": "cd /workspace\nrm -rf names\nmkdir names\ncd names\nprintf 'a' > 'a b.txt'\nprintf 'b' > c.txt\nprintf 'c' > $'new\\nline.txt'\n",
        "check": "[ \"$(cat /workspace/count-names.txt)\" = '3' ]\n"
      }
    ]
  },

  "escaping-and-backslashes": {
    "title": "Escape the right characters",
    "summary": "Protect a dollar sign, write an apostrophe inside a single-quoted string, and join two lines with a line continuation.",
    "steps": [
      {
        "id": "escape-dollar",
        "title": "Escape a dollar sign with a backslash",
        "instructions": [
          "A backslash before the dollar sign stops parameter expansion. Run this in /workspace.",
          "```bash\necho \\$HOME > esc1.txt\n```",
          "The file should contain the characters $HOME."
        ],
        "hint": "Put a backslash directly in front of the dollar sign. Redirect the output to esc1.txt.",
        "check": "cd /workspace\n[ \"$(cat esc1.txt)\" = '$HOME' ]\n"
      },
      {
        "id": "apostrophe-trick",
        "title": "Put an apostrophe inside single quotes",
        "instructions": [
          "The pieces join into one word, so printf receives it's as one argument.",
          "```bash\nprintf '%s\\n' 'it'\\''s' > esc2.txt\n```",
          "The file should contain it's on one line."
        ],
        "hint": "Use the sequence that closes the string, adds an escaped quote, and reopens it. Use printf with %s and a newline, and redirect to esc2.txt.",
        "check": "cd /workspace\n[ \"$(cat esc2.txt)\" = \"it's\" ]\n"
      },
      {
        "id": "line-continuation",
        "title": "Join two lines with a continuation",
        "instructions": [
          "The backslash at the end of the first line removes the newline, so the two words join. Be careful that nothing follows the backslash on its line.",
          "```bash\necho alpha\\\nbeta > joined.txt\n```",
          "The file should contain alphabeta."
        ],
        "hint": "End the first line with a backslash and no trailing space. Redirect the echo to joined.txt.",
        "check": "cd /workspace\n[ \"$(cat joined.txt)\" = 'alphabeta' ]\n"
      }
    ]
  },

  "build-safe-batch-renamer": {
    "title": "Build the renamer in stages",
    "summary": "List planned renames NUL-safely, perform one rename with the end-of-options marker, and skip a collision without overwriting.",
    "steps": [
      {
        "id": "list-matches-nul-safe",
        "title": "List matching names with a NUL-safe loop",
        "instructions": [
          "The directory photos holds three entries, including one with a space. The loop reads each name whole, and the case statement keeps the names that contain the word draft. Run this in /workspace.",
          "```bash\ncd /workspace/photos\nwhile IFS= read -r -d '' f; do\n  case ${f##*/} in\n    *draft*) printf '%s\\n' \"${f##*/}\" ;;\n  esac\ndone < <(find . -mindepth 1 -maxdepth 1 -print0) > /workspace/plan.txt\n```",
          "Run cat /workspace/plan.txt. It should list two names, one with a space and one with a dash."
        ],
        "hint": "Loop over find -print0 records with read -r -d '', and print the name only when it contains draft. Write the names to /workspace/plan.txt.",
        "setup": "cd /workspace\nrm -rf photos plan.txt\nmkdir photos\ncd photos\ntouch 'draft one.txt' draft-two.txt final.txt\n",
        "check": "cd /workspace\ngrep -qx 'draft one.txt' plan.txt && grep -qx 'draft-two.txt' plan.txt && [ \"$(wc -l < plan.txt)\" -eq 2 ]\n"
      },
      {
        "id": "rename-with-end-of-options",
        "title": "Rename matches with mv and quoted names",
        "instructions": [
          "A glob is safe for this job because each matching name arrives as one word. The end-of-options marker protects names that begin with a dash, and the quotes protect the space. Run this in /workspace.",
          "```bash\ncd /workspace/photos\nfor f in *draft*; do mv -- \"$f\" \"${f//draft/done}\"; done\n```",
          "Run ls in the photos directory. You should see done one.txt and done-two.txt, and final.txt unchanged."
        ],
        "hint": "Loop over the glob *draft* and use mv -- with quoted names. The replacement draft to done is a parameter operator.",
        "setup": "cd /workspace\nrm -rf photos plan.txt\nmkdir photos\ncd photos\ntouch 'draft one.txt' draft-two.txt final.txt\n",
        "check": "cd /workspace/photos\n[ -f 'done one.txt' ] && [ -f done-two.txt ] && [ -f final.txt ] && [ ! -e 'draft one.txt' ] && [ ! -e draft-two.txt ]\n"
      },
      {
        "id": "skip-a-collision",
        "title": "Skip a rename when the target exists",
        "instructions": [
          "The directory photos holds draft-x.txt and done-x.txt. Renaming the first to the second would overwrite the existing file, so the script must test first. This branch records the skip instead of moving the file.",
          "```bash\ncd /workspace/photos\nif [ -e done-x.txt ]; then\n  echo 'skip: done-x.txt exists' > /workspace/conflict.txt\nelse\n  mv -- draft-x.txt done-x.txt\nfi\n```",
          "Run cat /workspace/conflict.txt. The draft file should still be there."
        ],
        "hint": "Test for the target with -e before calling mv. Write the skip message to /workspace/conflict.txt when the target exists.",
        "setup": "cd /workspace\nrm -rf photos conflict.txt\nmkdir photos\ncd photos\nprintf 'old' > done-x.txt\nprintf 'new' > draft-x.txt\n",
        "check": "cd /workspace/photos\n[ \"$(cat /workspace/conflict.txt)\" = 'skip: done-x.txt exists' ] && [ -f draft-x.txt ] && [ \"$(cat done-x.txt)\" = 'old' ]\n"
      }
    ]
  },

  "shell-vs-environment-variables": {
    "title": "Shell variables and the environment",
    "summary": "Show that a plain shell variable stays in bash, that an exported one reaches a child, and that printenv lists only exported names.",
    "steps": [
      {
        "id": "plain-vs-exported",
        "title": "A plain variable does not reach a child",
        "instructions": [
          "Create `vars-demo.sh` in `/workspace`. It sets one plain variable and one exported variable, then starts a child bash that prints both:",
          "```bash\n#!/bin/bash\nPLAIN=one\nexport SHARED=two\nbash -c 'echo \"PLAIN=${PLAIN:-unset}\"; echo \"SHARED=${SHARED:-unset}\"'\n```",
          "Run `bash vars-demo.sh`. You should see `PLAIN=unset` and `SHARED=two`."
        ],
        "hint": "Only the exported variable is copied into the environment that the child bash receives.",
        "check": "[ -f /workspace/vars-demo.sh ] || { echo \"vars-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/vars-demo.sh 2>&1) || { echo \"vars-demo.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"PLAIN=unset\" || { echo \"expected the line PLAIN=unset\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"SHARED=two\" || { echo \"expected the line SHARED=two\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "printenv-lists-exports",
        "title": "Use printenv to test a variable",
        "instructions": [
          "Create `printenv-demo.sh` in `/workspace`. It checks whether a plain variable is in the environment, then prints an exported one:",
          "```bash\n#!/bin/bash\nX=local\nexport Y=exported\nif printenv X >/dev/null; then echo \"X is in the environment\"; else echo \"X is not in the environment\"; fi\nprintenv Y\n```",
          "Run `bash printenv-demo.sh`. The first line says X is not in the environment, and the second line is exported."
        ],
        "hint": "printenv prints a variable only when it is in the environment, so it is the right test for export.",
        "check": "[ -f /workspace/printenv-demo.sh ] || { echo \"printenv-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/printenv-demo.sh 2>&1) || { echo \"printenv-demo.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"X is not in the environment\" || { echo \"expected X is not in the environment\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"exported\" || { echo \"expected the value exported on its own line\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "export-and-inheritance": {
    "title": "export and what children inherit",
    "summary": "Prove that a child process changes only its own copy, and that a prefix assignment reaches one command only.",
    "steps": [
      {
        "id": "child-copy-not-link",
        "title": "A child cannot change its parent",
        "instructions": [
          "Create `child-changes.sh` in `/workspace`. The parent exports `STATE`, a child changes its copy of `STATE` and moves to `/tmp`, and then the parent prints what it still has:",
          "```bash\n#!/bin/bash\nexport STATE=start\nbash -c 'export STATE=changed; cd /tmp; echo \"child dir=$(pwd)\"'\necho \"parent STATE=$STATE\"\necho \"parent dir=$(pwd)\"\n```",
          "Run `bash child-changes.sh`. The parent still shows `STATE=start` and stays in `/workspace`."
        ],
        "hint": "The child receives a copy of the environment and its own working directory. Its changes stop when it exits.",
        "check": "[ -f /workspace/child-changes.sh ] || { echo \"child-changes.sh does not exist\"; exit 1; }\ncd /workspace\nout=$(bash /workspace/child-changes.sh 2>&1) || { echo \"child-changes.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"child dir=/tmp\" || { echo \"expected the child to report child dir=/tmp\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"parent STATE=start\" || { echo \"the parent should still have STATE=start\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"parent dir=/workspace\" || { echo \"the parent should still be in /workspace\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "prefix-for-one-command",
        "title": "Give one command a value",
        "instructions": [
          "Create `prefix-demo.sh` in `/workspace`. It runs one child with `MODE=fast` as a prefix assignment, then prints the parent's value:",
          "```bash\n#!/bin/bash\nMODE=fast bash -c 'echo \"child MODE=$MODE\"'\necho \"parent MODE=${MODE:-unset}\"\n```",
          "Run `bash prefix-demo.sh`. The child prints `child MODE=fast` and the parent prints `parent MODE=unset`."
        ],
        "hint": "A prefix assignment is visible only to the command that follows it.",
        "check": "[ -f /workspace/prefix-demo.sh ] || { echo \"prefix-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/prefix-demo.sh 2>&1) || { echo \"prefix-demo.sh failed\"; exit 1; }\n[ \"$out\" = \"$(printf 'child MODE=fast\\nparent MODE=unset')\" ] || { echo \"expected child MODE=fast then parent MODE=unset\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "how-path-lookup-works": {
    "title": "How PATH lookup works",
    "summary": "Show that the first PATH directory wins, classify names with type -t, and read the exit statuses for not found and not executable.",
    "steps": [
      {
        "id": "first-directory-wins",
        "title": "The first PATH directory wins",
        "instructions": [
          "Create `path-order.sh` in `/workspace`. It makes two directories, each with a `greet` program, then puts `second` first in PATH and runs `greet`, saving the output:",
          "```bash\n#!/bin/bash\nmkdir -p /workspace/tools/first /workspace/tools/second\nprintf '#!/bin/bash\\necho first\\n' > /workspace/tools/first/greet\nprintf '#!/bin/bash\\necho second\\n' > /workspace/tools/second/greet\nchmod +x /workspace/tools/first/greet /workspace/tools/second/greet\nPATH=/workspace/tools/second:/workspace/tools/first:$PATH\ngreet > /workspace/which-greet.txt\n```",
          "Run `bash path-order.sh`, then read `which-greet.txt`. It should say `second`."
        ],
        "hint": "The search goes left to right and stops at the first executable match.",
        "check": "[ -f /workspace/path-order.sh ] || { echo \"path-order.sh does not exist\"; exit 1; }\nbash /workspace/path-order.sh >/dev/null 2>&1 || { echo \"path-order.sh failed\"; exit 1; }\n[ \"$(cat /workspace/which-greet.txt)\" = \"second\" ] || { echo \"which-greet.txt should contain second\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "type-kinds",
        "title": "Classify names with type -t",
        "instructions": [
          "Create `kinds.sh` in `/workspace`. It writes the kind of three names to `kinds.txt`, one per line, in this order: `printf`, `time`, and `ls`:",
          "```bash\n#!/bin/bash\n{ type -t printf; type -t time; type -t ls; } > /workspace/kinds.txt\n```",
          "Run `bash kinds.sh`. The file should contain `builtin`, `keyword`, and `file`, one per line."
        ],
        "hint": "type -t prints one word: builtin, keyword, file, alias, or function.",
        "check": "[ -f /workspace/kinds.sh ] || { echo \"kinds.sh does not exist\"; exit 1; }\nbash /workspace/kinds.sh >/dev/null 2>&1 || { echo \"kinds.sh failed\"; exit 1; }\nprintf 'builtin\\nkeyword\\nfile\\n' | cmp -s - /workspace/kinds.txt || { echo \"kinds.txt should hold builtin, keyword, file on separate lines\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "exit-statuses",
        "title": "Read the not-found and not-executable statuses",
        "instructions": [
          "Create `status.sh` in `/workspace`. It runs a name that does not exist, then runs a text file that has no execute bit. Each status goes into `status.txt`:",
          "```bash\n#!/bin/bash\ncd /workspace\nnosuch-tool-xyz 2>/dev/null\necho \"missing=$?\" > /workspace/status.txt\nprintf 'hello\\n' > /workspace/notexec\n./notexec 2>/dev/null\necho \"noexec=$?\" >> /workspace/status.txt\n```",
          "Run `bash status.sh` and read `status.txt`. You should see `missing=127` and `noexec=126`."
        ],
        "hint": "127 means bash could not find the name. 126 means bash found the file but could not run it.",
        "check": "[ -f /workspace/status.sh ] || { echo \"status.sh does not exist\"; exit 1; }\nbash /workspace/status.sh >/dev/null 2>&1 || true\ngrep -qx \"missing=127\" /workspace/status.txt 2>/dev/null || { echo \"status.txt should contain missing=127\"; exit 1; }\ngrep -qx \"noexec=126\" /workspace/status.txt 2>/dev/null || { echo \"status.txt should contain noexec=126\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "login-and-interactive-shells": {
    "title": "Login and interactive shells",
    "summary": "Tell interactive from batch shells with $-, and login from non-login shells with shopt login_shell.",
    "steps": [
      {
        "id": "interactive-flag",
        "title": "Read the interactive flag",
        "instructions": [
          "Create `flags.sh` in `/workspace`. It runs the same test once as a batch command and once as an interactive shell with `-i`, and reads the letter `i` from `$-` each time:",
          "```bash\n#!/bin/bash\nbash -c 'case $- in *i*) echo interactive;; *) echo batch;; esac'\nbash -i -c 'case $- in *i*) echo interactive;; *) echo batch;; esac' 2>/dev/null </dev/null\n```",
          "Run `bash flags.sh`. The first line is `batch` and the second is `interactive`."
        ],
        "hint": "The letter i appears in $- only for an interactive shell.",
        "check": "[ -f /workspace/flags.sh ] || { echo \"flags.sh does not exist\"; exit 1; }\nout=$(bash /workspace/flags.sh 2>/dev/null </dev/null) || { echo \"flags.sh failed\"; exit 1; }\n[ \"$out\" = \"$(printf 'batch\\ninteractive')\" ] || { echo \"expected batch on one line and interactive on the next\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "login-flag",
        "title": "Read the login flag",
        "instructions": [
          "Create `login-check.sh` in `/workspace`. It asks bash whether the shell is a login shell, first without `-l` and then with `-l`:",
          "```bash\n#!/bin/bash\nbash -c 'shopt -q login_shell && echo login || echo not-login'\nbash -l -c 'shopt -q login_shell && echo login || echo not-login' 2>/dev/null </dev/null\n```",
          "Run `bash login-check.sh`. You should see `not-login`, and then `login`. Startup messages from the profile may appear too."
        ],
        "hint": "The -l option makes bash act as a login shell, which reads the profile files.",
        "check": "[ -f /workspace/login-check.sh ] || { echo \"login-check.sh does not exist\"; exit 1; }\nout=$(bash /workspace/login-check.sh 2>/dev/null </dev/null) || { echo \"login-check.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"not-login\" || { echo \"expected a not-login line\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"login\" || { echo \"expected a login line\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "startup-files-bashrc-profile": {
    "title": "Startup files and --rcfile",
    "summary": "Test a startup file with --rcfile, then build a login-profile chain in a throwaway home directory.",
    "steps": [
      {
        "id": "rcfile-test",
        "title": "Test a startup file with --rcfile",
        "instructions": [
          "Create `rc-test.sh` in `/workspace`. It writes a small rc file named `demo.bashrc`, then starts an interactive shell that reads only that file and prints one variable:",
          "```bash\n#!/bin/bash\ncat > /workspace/demo.bashrc <<'RC'\nDEMO_GREETING=from-rc\nRC\nbash --rcfile /workspace/demo.bashrc -i -c 'echo \"$DEMO_GREETING\"' 2>/dev/null </dev/null\n```",
          "Run `bash rc-test.sh`. The output is `from-rc`."
        ],
        "hint": "--rcfile replaces ~/.bashrc for that interactive shell only, so your real startup files stay untouched.",
        "check": "[ -f /workspace/rc-test.sh ] || { echo \"rc-test.sh does not exist\"; exit 1; }\nout=$(bash /workspace/rc-test.sh 2>/dev/null </dev/null) || { echo \"rc-test.sh failed\"; exit 1; }\n[ \"$out\" = \"from-rc\" ] || { echo \"expected the output from-rc, got: $out\"; exit 1; }\ngrep -q \"DEMO_GREETING=from-rc\" /workspace/demo.bashrc 2>/dev/null || { echo \"demo.bashrc should define DEMO_GREETING\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "profile-chain",
        "title": "Chain the login profile to bashrc",
        "instructions": [
          "Create `profile-chain.sh` in `/workspace`. It builds a fake home directory in `/workspace/fakehome` with a `.bash_profile` that loads a `.bashrc`, then starts a login shell with a clean environment that uses that home:",
          "```bash\n#!/bin/bash\nmkdir -p /workspace/fakehome\nprintf 'FROM_RC=rc\\n' > /workspace/fakehome/.bashrc\nprintf 'FROM_PROFILE=profile\\n. \"$HOME/.bashrc\"\\n' > /workspace/fakehome/.bash_profile\nenv -i HOME=/workspace/fakehome PATH=/usr/bin:/bin:/usr/local/bin bash -l -c 'echo \"$FROM_PROFILE $FROM_RC\"' 2>/dev/null </dev/null\n```",
          "Run `bash profile-chain.sh`. The output line is `profile rc`, which means the login profile ran and loaded the bashrc."
        ],
        "hint": "A login shell reads .bash_profile, and the dot command runs .bashrc in that same shell.",
        "check": "[ -f /workspace/profile-chain.sh ] || { echo \"profile-chain.sh does not exist\"; exit 1; }\nout=$(bash /workspace/profile-chain.sh 2>/dev/null </dev/null) || { echo \"profile-chain.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"profile rc\" || { echo \"expected the output line: profile rc\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "aliases-vs-functions": {
    "title": "Aliases and functions in practice",
    "summary": "Call a function with an argument, and see why an alias in a script needs shopt -s expand_aliases.",
    "steps": [
      {
        "id": "function-in-script",
        "title": "Call a function with an argument",
        "instructions": [
          "Create `fn-demo.sh` in `/workspace`. It defines `shout`, calls it with `hello`, and then prints what kind of name `shout` is:",
          "```bash\n#!/bin/bash\nshout() { echo \"$1!\"; }\nshout hello\ntype -t shout\n```",
          "Run `bash fn-demo.sh`. The output is `hello!` and then `function`."
        ],
        "hint": "Inside the function, $1 is the first argument of this call.",
        "check": "[ -f /workspace/fn-demo.sh ] || { echo \"fn-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/fn-demo.sh 2>&1) || { echo \"fn-demo.sh failed\"; exit 1; }\n[ \"$out\" = \"$(printf 'hello!\\nfunction')\" ] || { echo \"expected hello! and then function\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "alias-needs-expand-aliases",
        "title": "Make an alias work in a script",
        "instructions": [
          "Create `alias-demo.sh` in `/workspace`. It defines an alias, calls it once before turning on alias expansion, and calls it again after:",
          "```bash\n#!/bin/bash\nalias greet=\"echo from-alias\"\ngreet\nshopt -s expand_aliases\ngreet\n```",
          "Run `bash alias-demo.sh`. The first call prints an error on standard error and nothing on standard output. The second call prints `from-alias`."
        ],
        "hint": "Alias expansion is off in scripts by default. shopt -s expand_aliases turns it on for the lines after it.",
        "check": "[ -f /workspace/alias-demo.sh ] || { echo \"alias-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/alias-demo.sh 2>/dev/null) || { echo \"alias-demo.sh failed\"; exit 1; }\n[ \"$out\" = \"from-alias\" ] || { echo \"stdout should be exactly from-alias, got: $out\"; exit 1; }\ngrep -q \"expand_aliases\" /workspace/alias-demo.sh || { echo \"alias-demo.sh should turn on expand_aliases\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "customising-the-prompt-ps1": {
    "title": "Customising the prompt",
    "summary": "Set PS1 in a test rc file, print its expanded form, and see PS4 change the trace prefix.",
    "steps": [
      {
        "id": "expanded-prompt",
        "title": "Print the expanded prompt",
        "instructions": [
          "Create `prompt-demo.sh` in `/workspace`. It writes a PS1 with the user name, the working directory, and the prompt marker into `prompt.rc`, then prints the expanded prompt from an interactive shell:",
          "```bash\n#!/bin/bash\ncat > /workspace/prompt.rc <<'RC'\nPS1='\\u in \\w \\$ '\nRC\nbash --rcfile /workspace/prompt.rc -i -c 'printf \"[%s]\\n\" \"${PS1@P}\"' 2>/dev/null </dev/null\n```",
          "Run `bash prompt-demo.sh`. The output is in square brackets: your user name, then `in`, then the working directory (`/workspace`, or `~` if your home is that directory), then `$`."
        ],
        "hint": "Assigning PS1 stores the template. The @P expansion shows what bash would draw.",
        "check": "[ -f /workspace/prompt-demo.sh ] || { echo \"prompt-demo.sh does not exist\"; exit 1; }\ncd /workspace\nout=$(bash /workspace/prompt-demo.sh 2>/dev/null </dev/null) || { echo \"prompt-demo.sh failed\"; exit 1; }\n[ \"$out\" = \"[$(id -un) in /workspace \\$ ]\" ] || [ \"$out\" = \"[$(id -un) in ~ \\$ ]\" ] || { echo \"expected your user name, in, the working directory, then dollar sign\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "ps4-trace",
        "title": "Change the trace prefix with PS4",
        "instructions": [
          "Create `trace-demo.sh` in `/workspace`. It sets PS4 to `+trace: ` and turns on tracing around one echo:",
          "```bash\n#!/bin/bash\nPS4='+trace: '\nset -x\necho hi\nset +x\n```",
          "Run `bash trace-demo.sh 2>&1`. The trace lines on standard error start with `+trace: `, and the echo output is `hi`."
        ],
        "hint": "set -x writes each command to standard error, prefixed with the value of PS4.",
        "check": "[ -f /workspace/trace-demo.sh ] || { echo \"trace-demo.sh does not exist\"; exit 1; }\nout=$(bash /workspace/trace-demo.sh 2>&1) || { echo \"trace-demo.sh failed\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"+trace: echo hi\" || { echo \"expected the trace line: +trace: echo hi\"; exit 1; }\nprintf '%s\\n' \"$out\" | grep -qx \"hi\" || { echo \"expected the output line hi\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "locale-lang-and-lc-all": {
    "title": "Locale, LANG and LC_ALL",
    "summary": "Force byte-order sorting with LC_ALL=C, then build a clean environment that sets the locale variables explicitly.",
    "steps": [
      {
        "id": "byte-order-sort",
        "title": "Sort in byte order",
        "instructions": [
          "Create `sort-demo.sh` in `/workspace`. It writes four words with mixed case to `words.txt`, then sorts them with `LC_ALL=C` into `sorted-c.txt`:",
          "```bash\n#!/bin/bash\nprintf 'b\\nA\\na\\nB\\n' > /workspace/words.txt\nLC_ALL=C sort /workspace/words.txt > /workspace/sorted-c.txt\n```",
          "Run `bash sort-demo.sh` and read `sorted-c.txt`. The order is `A`, `B`, `a`, `b`."
        ],
        "hint": "The C locale sorts by byte value, so every uppercase letter comes before every lowercase letter.",
        "check": "[ -f /workspace/sort-demo.sh ] || { echo \"sort-demo.sh does not exist\"; exit 1; }\nbash /workspace/sort-demo.sh >/dev/null 2>&1 || { echo \"sort-demo.sh failed\"; exit 1; }\nprintf 'A\\nB\\na\\nb\\n' | cmp -s - /workspace/sorted-c.txt || { echo \"sorted-c.txt should hold A, B, a, b on separate lines\"; exit 1; }\nexit 0\n"
      },
      {
        "id": "clean-locale-environment",
        "title": "Set locale variables in a clean environment",
        "instructions": [
          "Create `locale-env.sh` in `/workspace`. It starts a bash with a cleared environment, sets `LANG` and `LC_ALL` for that bash only, and saves the two values to `locale-env.txt`:",
          "```bash\n#!/bin/bash\nenv -i LANG=C.UTF-8 LC_ALL=C bash -c 'printf \"%s\\n\" \"LC_ALL=$LC_ALL\" \"LANG=$LANG\"' > /workspace/locale-env.txt\n```",
          "Run `bash locale-env.sh` and read `locale-env.txt`. It should contain `LC_ALL=C` and then `LANG=C.UTF-8`."
        ],
        "hint": "env -i gives the child an empty environment, so only the variables you name are present.",
        "check": "[ -f /workspace/locale-env.sh ] || { echo \"locale-env.sh does not exist\"; exit 1; }\nbash /workspace/locale-env.sh >/dev/null 2>&1 || { echo \"locale-env.sh failed\"; exit 1; }\nprintf 'LC_ALL=C\\nLANG=C.UTF-8\\n' | cmp -s - /workspace/locale-env.txt || { echo \"locale-env.txt should hold LC_ALL=C and LANG=C.UTF-8 on separate lines\"; exit 1; }\nexit 0\n"
      }
    ]
  },

  "build-dotfiles-installer": {
    "title": "Dotfiles installer with backups",
    "summary": "Build install.sh in three steps: link dotfiles, move conflicting files into a backup, and refuse a missing source.",
    "steps": [
      {
        "id": "link-dotfiles",
        "title": "Link every dotfile",
        "instructions": [
          "Create `install.sh` in `/workspace`. It takes a source directory and a destination directory, and it links every dotfile from the source into the destination:",
          "```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  name=$(basename \"$f\")\n  ln -sfn \"$(readlink -f \"$f\")\" \"$dest/$name\"\n  echo \"linked $name\"\ndone\nEOF\n```",
          "Run `bash install.sh /workspace/src /workspace/home`. Then `/workspace/home/.bashrc` and `/workspace/home/.vimrc` should be symbolic links."
        ],
        "hint": "Use readlink -f on the source so that the link points at the real file.",
        "check": "[ -f /workspace/install.sh ] || { echo \"install.sh does not exist\"; exit 1; }\nbash /workspace/install.sh /workspace/src /workspace/home >/dev/null 2>&1 || { echo \"install.sh failed on the source and destination\"; exit 1; }\n[ -L /workspace/home/.bashrc ] || { echo \".bashrc in home should be a symbolic link\"; exit 1; }\n[ \"$(readlink -f /workspace/home/.bashrc)\" = /workspace/src/.bashrc ] || { echo \".bashrc should point at the source file\"; exit 1; }\n[ \"$(readlink -f /workspace/home/.vimrc)\" = /workspace/src/.vimrc ] || { echo \".vimrc should point at the source file\"; exit 1; }\nexit 0\n",
        "setup": "rm -rf /workspace/src /workspace/home /workspace/home-x\nmkdir -p /workspace/src /workspace/home\nprintf 'export NEW=1\\n' > /workspace/src/.bashrc\nprintf 'set -o vi\\n' > /workspace/src/.vimrc\n"
      },
      {
        "id": "back-up-existing",
        "title": "Move conflicting files into a backup",
        "instructions": [
          "Replace `install.sh` with a version that moves any existing entry that does not already link to the source into `.dotfiles-backup`, and then creates the link. Rerunning must leave correct links alone:",
          "```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n```",
          "The setup creates a real `/workspace/home/.bashrc` that holds `export OLD=1`. After you run the script, the backup should hold that original file, and `.bashrc` should be a link to the source."
        ],
        "hint": "A correct link is skipped by the readlink comparison, so a second run never moves a link into the backup.",
        "check": "[ -f /workspace/install.sh ] || { echo \"install.sh does not exist\"; exit 1; }\nbash /workspace/install.sh /workspace/src /workspace/home >/dev/null 2>&1 || { echo \"install.sh failed\"; exit 1; }\ngrep -qx \"export OLD=1\" /workspace/home/.dotfiles-backup/.bashrc 2>/dev/null || { echo \"the backup should hold the original .bashrc with export OLD=1\"; exit 1; }\n[ \"$(readlink -f /workspace/home/.bashrc)\" = /workspace/src/.bashrc ] || { echo \".bashrc should now link to the source\"; exit 1; }\nbash /workspace/install.sh /workspace/src /workspace/home >/dev/null 2>&1 || { echo \"the second run failed\"; exit 1; }\n[ ! -L /workspace/home/.dotfiles-backup/.bashrc ] || { echo \"the second run must not move the link into the backup\"; exit 1; }\ngrep -qx \"export OLD=1\" /workspace/home/.dotfiles-backup/.bashrc || { echo \"the second run must leave the backup unchanged\"; exit 1; }\nexit 0\n",
        "setup": "rm -rf /workspace/src /workspace/home /workspace/home-x\nmkdir -p /workspace/src /workspace/home\nprintf 'export NEW=1\\n' > /workspace/src/.bashrc\nprintf 'set -o vi\\n' > /workspace/src/.vimrc\nprintf 'export OLD=1\\n' > /workspace/home/.bashrc\n"
      },
      {
        "id": "refuse-missing-source",
        "title": "Refuse a missing source directory",
        "instructions": [
          "Replace `install.sh` with the final version. It stops with a message and a non-zero status when the source directory does not exist, and it creates nothing in that case:",
          "```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d \"$src\" ] || { echo \"no such source directory: $src\" >&2; exit 1; }\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n```",
          "Run `bash install.sh /workspace/nope /workspace/home-x`. It should fail and leave no `/workspace/home-x` directory."
        ],
        "hint": "Check the source before the first mkdir, so a bad argument creates nothing.",
        "check": "[ -f /workspace/install.sh ] || { echo \"install.sh does not exist\"; exit 1; }\nrm -rf /workspace/home-x\nif bash /workspace/install.sh /workspace/nope /workspace/home-x >/dev/null 2>&1; then echo \"install.sh should fail for a missing source\"; exit 1; fi\n[ ! -e /workspace/home-x ] || { echo \"nothing should be created for a missing source\"; exit 1; }\nbash /workspace/install.sh /workspace/src /workspace/home >/dev/null 2>&1 || { echo \"a valid source should still work\"; exit 1; }\n[ \"$(readlink -f /workspace/home/.bashrc)\" = /workspace/src/.bashrc ] || { echo \"a valid run should link .bashrc\"; exit 1; }\nexit 0\n",
        "setup": "rm -rf /workspace/src /workspace/home /workspace/home-x\nmkdir -p /workspace/src /workspace/home\nprintf 'export NEW=1\\n' > /workspace/src/.bashrc\nprintf 'set -o vi\\n' > /workspace/src/.vimrc\nprintf 'export OLD=1\\n' > /workspace/home/.bashrc\n"
      }
    ]
  },

  "what-is-a-process": {
    "title": "Find a process and its parent",
    "summary": "Start a background subshell, save its PID, and read its parent and state from ps.",
    "steps": [
      {
        "id": "start-subshell",
        "title": "Start a background subshell",
        "instructions": [
          "A subshell is a bash process that has not replaced itself with another program. Parentheses create one. The trailing true keeps bash from replacing itself with sleep, so the subshell stays a bash process.",
          "```bash\n( sleep 300; true ) &\necho $! > sub.pid\n```",
          "After you run these two lines, the file sub.pid holds the PID of the subshell. The ampersand starts it in the background, and $! is the PID of the most recent background job."
        ],
        "hint": "Put an ampersand after the closing parenthesis, then send $! into sub.pid. Run both lines in /workspace.",
        "check": "f=/workspace/sub.pid\n[ -s \"$f\" ] || exit 1\npid=$(tr -d '[:space:]' < \"$f\")\ncase \"$pid\" in ''|*[!0-9]*) exit 1;; esac\nc=$(ps -o comm= -p \"$pid\" | tr -d '[:space:]')\n[ \"$c\" = bash ]\n"
      },
      {
        "id": "read-parent-state",
        "title": "Read the parent and state of the subshell",
        "instructions": [
          "Ask ps for the PPID and the STAT of the subshell, with the header turned off, and save the line in sub-info.txt. The PPID is the process that started the subshell. The state should start with S, because the subshell is asleep while sleep runs.",
          "```bash\nps -o ppid=,stat= -p \"$(cat sub.pid)\" > sub-info.txt\n```",
          "Open the file with cat sub-info.txt to see the two values."
        ],
        "hint": "Use -o ppid=,stat= so ps prints only the two columns with no header. Redirect the output to sub-info.txt.",
        "check": "f=/workspace/sub-info.txt\n[ -s \"$f\" ] || exit 1\nread -r p s _ < \"$f\"\ncase \"$p\" in ''|*[!0-9]*) exit 1;; esac\ncase \"$s\" in S*) exit 0;; *) exit 1;; esac\n"
      }
    ]
  },

  "listing-processes-ps-top-proc": {
    "title": "Snapshot and filter the process list",
    "summary": "Take a ps snapshot, filter by command name, and draw the tree from your shell.",
    "steps": [
      {
        "id": "ps-snapshot",
        "title": "Take a snapshot with the columns you want",
        "instructions": [
          "Use ps with -e to select every process and -o to choose the PID and command columns. Save the output in ps.txt.",
          "```bash\nps -eo pid,comm > ps.txt\n```",
          "The first line of ps.txt is the header, and the rest are one line per process."
        ],
        "hint": "Use -e to select all processes and -o pid,comm for the columns.",
        "check": "f=/workspace/ps.txt\n[ -s \"$f\" ] || exit 1\n[ \"$(head -n 1 \"$f\" | xargs)\" = \"PID COMMAND\" ] || exit 1\n[ \"$(wc -l < \"$f\")\" -ge 2 ]\n"
      },
      {
        "id": "filter-by-name",
        "title": "Select only the bash PIDs",
        "instructions": [
          "pgrep prints the PIDs of processes whose name matches. The -x option requires an exact match, so it does not pick up longer names.",
          "```bash\npgrep -x bash > bash-pids.txt\n```",
          "The file should contain only numbers, one per line."
        ],
        "hint": "Use pgrep -x bash and redirect the output to bash-pids.txt.",
        "check": "f=/workspace/bash-pids.txt\n[ -s \"$f\" ] || exit 1\n[ -z \"$(grep -v -E '^[0-9]+$' \"$f\")\" ]\n"
      },
      {
        "id": "draw-tree",
        "title": "Draw the tree from your shell",
        "instructions": [
          "pstree with -p draws the parent and child processes with their PIDs. Give it the PID of your shell, which is in the special variable $$.",
          "```bash\npstree -p $$ > tree.txt\n```",
          "The first line of tree.txt starts with the name of your shell followed by its PID in parentheses."
        ],
        "hint": "Use pstree -p and pass $$ as the process to draw from.",
        "check": "grep -q 'bash(' /workspace/tree.txt\n"
      }
    ]
  },

  "fork-exec-and-wait": {
    "title": "Wait for a child and see exec replace a shell",
    "summary": "Record the exit status of a background child, then show that exec replaces the shell.",
    "steps": [
      {
        "id": "wait-status",
        "title": "Wait for a background job and record its status",
        "instructions": [
          "Start sleep in the background, keep its PID in a variable, then wait for that PID. The status of wait is the status of the child. Save the value in wait.txt in the form status=N.",
          "```bash\nsleep 1 & pid=$!\nwait \"$pid\"; echo \"status=$?\" > wait.txt\n```",
          "The sleep succeeds, so the file holds status=0."
        ],
        "hint": "Store $! in a variable, then call wait with that variable. The line echo \"status=$?\" must run right after wait.",
        "check": "[ \"$(cat /workspace/wait.txt 2>/dev/null)\" = \"status=0\" ]\n"
      },
      {
        "id": "exec-replaces-shell",
        "title": "Show that exec replaces the program",
        "instructions": [
          "Run a shell that replaces itself with sleep. The text after exec never runs, so the output file gets nothing from the inner shell. The outer shell then records the status.",
          "```bash\nsh -c 'exec sleep 1; echo never' > exec.txt 2>&1\necho \"status=$?\" >> exec.txt\n```",
          "exec.txt should contain one line: status=0. The word never must not appear."
        ],
        "hint": "Put exec in front of sleep inside the sh command. Redirect both output streams to exec.txt, then append the status line.",
        "check": "[ \"$(cat /workspace/exec.txt 2>/dev/null)\" = \"status=0\" ]\n"
      }
    ]
  },

  "signals-and-kill": {
    "title": "Name signals and terminate a job",
    "summary": "Convert signal numbers to names, then send SIGTERM and read the status it leaves behind.",
    "steps": [
      {
        "id": "list-names",
        "title": "Convert signal numbers to names",
        "instructions": [
          "The kill builtin with -l turns a signal number into its name. Save the name for number 15 and then the name for number 9 in sig.txt.",
          "```bash\nkill -l 15 > sig.txt\nkill -l 9 >> sig.txt\n```",
          "The file should contain two lines: TERM and KILL."
        ],
        "hint": "Use kill -l with the number, and use > for the first line and >> for the second.",
        "check": "[ \"$(cat /workspace/sig.txt 2>/dev/null)\" = \"$(printf 'TERM\\nKILL')\" ]\n"
      },
      {
        "id": "terminate-job",
        "title": "Send SIGTERM and read the status",
        "instructions": [
          "Start a background sleep and record its PID in job.pid. Send it SIGTERM with kill, wait for it, and save the status in killed.txt in the form status=N.",
          "```bash\nsleep 300 & echo $! > job.pid\nkill -TERM \"$(cat job.pid)\"\nwait \"$(cat job.pid)\"; echo \"status=$?\" > killed.txt\n```",
          "A process ended by SIGTERM reports 128 plus 15, which is 143."
        ],
        "hint": "The status must be read by wait right after the kill. A plain kill with no signal name also sends SIGTERM.",
        "check": "[ \"$(cat /workspace/killed.txt 2>/dev/null)\" = \"status=143\" ]\n"
      }
    ]
  },

  "foreground-and-background-jobs": {
    "title": "Start background jobs and join them",
    "summary": "Start a background job and record its PID, then wait for two jobs at once.",
    "steps": [
      {
        "id": "start-background",
        "title": "Start a sleep in the background",
        "instructions": [
          "Add an ampersand to start sleep 300 in the background, then save its PID in job.pid. The process keeps running while you type other commands.",
          "```bash\nsleep 300 & echo $! > job.pid\n```",
          "You can confirm it with ps -o args= -p \"$(cat job.pid)\", which prints the sleep command."
        ],
        "hint": "Use an ampersand after sleep 300, then echo $! into job.pid.",
        "check": "f=/workspace/job.pid\n[ -s \"$f\" ] || exit 1\npid=$(tr -d '[:space:]' < \"$f\")\ncase \"$pid\" in ''|*[!0-9]*) exit 1;; esac\nps -o args= -p \"$pid\" | grep -q 'sleep 300'\n"
      },
      {
        "id": "wait-for-two",
        "title": "Wait for two background jobs",
        "instructions": [
          "Start two one-second sleeps, keep each PID in its own variable, and call wait with both PIDs. When wait returns, write joined followed by the status of wait into joined.txt.",
          "```bash\nsleep 1 & p1=$!\nsleep 1 & p2=$!\nwait $p1 $p2\necho \"joined $?\" > joined.txt\n```",
          "The file should contain: joined 0"
        ],
        "hint": "Store each PID with $! right after starting its job. Pass both variables to a single wait.",
        "check": "[ \"$(cat /workspace/joined.txt 2>/dev/null)\" = \"joined 0\" ]\n"
      }
    ]
  },

  "nohup-disown-and-sighup": {
    "title": "Keep a job alive with nohup and a trap",
    "summary": "Start a job with nohup, then start one whose shell ignores SIGHUP, and check the ignore bit.",
    "steps": [
      {
        "id": "nohup-job",
        "title": "Start a sleep with nohup",
        "instructions": [
          "Run sleep 300 under nohup. Send its output to job.log so nohup does not create nohup.out, and save the PID of the background job in job.pid.",
          "```bash\nnohup sleep 300 > job.log 2>&1 &\necho $! > job.pid\n```",
          "The SIGHUP bit in the SigIgn line of /proc/PID/status is set for this process."
        ],
        "hint": "Redirect both stdout and stderr to job.log, add an ampersand, then echo $! into job.pid.",
        "check": "f=/workspace/job.pid\n[ -s \"$f\" ] || exit 1\npid=$(tr -d '[:space:]' < \"$f\")\ncase \"$pid\" in ''|*[!0-9]*) exit 1;; esac\nps -o args= -p \"$pid\" | grep -q 'sleep 300' || exit 1\nign=$(sed -n 's/^SigIgn:[[:space:]]*//p' /proc/$pid/status)\nlast=$(printf '%s' \"$ign\" | tail -c 1)\ncase \"$last\" in 1|3|5|7|9|b|d|f) exit 0;; *) exit 1;; esac\n"
      },
      {
        "id": "ignore-in-trap",
        "title": "Ignore SIGHUP with a trap in a child shell",
        "instructions": [
          "Start a bash child shell that sets an empty trap on HUP. The background sleep it starts inherits the ignored signal. Save that sleep PID in trap.pid.",
          "```bash\nbash -c 'trap \"\" HUP; sleep 300 & echo $! > trap.pid'\n```",
          "An empty trap command means ignore, and the ignore setting passes to the child."
        ],
        "hint": "Use trap with empty double quotes and HUP, then start sleep with an ampersand and save $! into trap.pid.",
        "check": "f=/workspace/trap.pid\n[ -s \"$f\" ] || exit 1\npid=$(tr -d '[:space:]' < \"$f\")\ncase \"$pid\" in ''|*[!0-9]*) exit 1;; esac\nps -o args= -p \"$pid\" | grep -q 'sleep 300' || exit 1\nign=$(sed -n 's/^SigIgn:[[:space:]]*//p' /proc/$pid/status)\nlast=$(printf '%s' \"$ign\" | tail -c 1)\ncase \"$last\" in 1|3|5|7|9|b|d|f) exit 0;; *) exit 1;; esac\n"
      }
    ]
  },

  "zombies-and-orphans": {
    "title": "Read process state and watch an orphan",
    "summary": "Read the State line of a process, then start an orphan and read its new parent.",
    "steps": [
      {
        "id": "state-line",
        "title": "Read the State line from /proc",
        "instructions": [
          "The State line in /proc/PID/status names the state of that process. Save the line for your current shell in state.txt.",
          "```bash\ngrep \"^State:\" /proc/$$/status > state.txt\n```",
          "The line looks like State: S (sleeping). A zombie would show Z."
        ],
        "hint": "Use grep with the anchored pattern ^State: and read /proc/$$/status.",
        "check": "grep -Eq '^State:[[:space:]]+[A-Za-z]' /workspace/state.txt\n"
      },
      {
        "id": "orphan-pid",
        "title": "Read the parent of an orphan",
        "instructions": [
          "Start a short shell that runs sleep in the background and then exits. The sleep becomes an orphan. Save its PID in orphan.txt.",
          "```bash\nsh -c 'sleep 300 & echo $!' > orphan.txt\nps -o ppid= -p \"$(cat orphan.txt)\" > orphan-ppid.txt\n```",
          "The file orphan-ppid.txt holds the PPID of the orphan, which is no longer the shell that started it."
        ],
        "hint": "Redirect the output of sh -c into orphan.txt. Then run ps -o ppid= on the PID inside that file.",
        "check": "pid=$(tr -d '[:space:]' < /workspace/orphan.txt 2>/dev/null)\ncase \"$pid\" in ''|*[!0-9]*) exit 1;; esac\nps -o comm= -p \"$pid\" | grep -q sleep || exit 1\np=$(tr -d '[:space:]' < /workspace/orphan-ppid.txt 2>/dev/null)\ncase \"$p\" in ''|*[!0-9]*) exit 1;; esac\n"
      }
    ]
  },

  "resource-limits-and-ulimit": {
    "title": "Read and test ulimit values",
    "summary": "Test a soft limit in a subshell, read the hard limit, and save the full table.",
    "steps": [
      {
        "id": "subshell-soft-limit",
        "title": "Lower the soft limit in a subshell",
        "instructions": [
          "A subshell can lower the soft open-file limit without changing your shell. Set it to 100 inside parentheses, print it, and save the value in nofile.txt.",
          "```bash\n(ulimit -Sn 100; ulimit -Sn) > nofile.txt\n```",
          "The file should contain only the number 100."
        ],
        "hint": "Put both ulimit commands in parentheses separated by a semicolon, and redirect the output of the group.",
        "check": "[ \"$(cat /workspace/nofile.txt 2>/dev/null)\" = \"100\" ]\n"
      },
      {
        "id": "hard-limit",
        "title": "Record the hard limit",
        "instructions": [
          "Print the hard limit on open files with the -H flag and save it in hard.txt. The value is a number or the word unlimited.",
          "```bash\nulimit -Hn > hard.txt\n```",
          "Compare hard.txt with nofile.txt. The soft limit you lowered in the subshell is not the hard limit."
        ],
        "hint": "Use the -Hn form of ulimit, which prints the hard value for open files.",
        "check": "grep -Eq '^([0-9]+|unlimited)$' /workspace/hard.txt 2>/dev/null\n"
      },
      {
        "id": "all-limits",
        "title": "Save the full limit table",
        "instructions": [
          "Print every resource limit with ulimit -a and save the table in limits.txt. The line for open files says open files.",
          "```bash\nulimit -a > limits.txt\n```",
          "Search the file with grep \"open files\" limits.txt to find the row."
        ],
        "hint": "Use ulimit with -a and redirect the output.",
        "check": "grep -q 'open files' /workspace/limits.txt 2>/dev/null\n"
      }
    ]
  },

  "build-process-supervisor": {
    "title": "Build a supervisor that restarts a failing command",
    "summary": "Write supervise.sh to the spec, then run it with a failing command and check its log.",
    "steps": [
      {
        "id": "write-supervisor",
        "title": "Write supervise.sh to the spec",
        "instructions": [
          "Create supervise.sh in /workspace. Its first argument is the maximum number of restarts and the rest is the command. Print each restart as a line on standard error. Exit with the status of the command.",
          "The reference solution from the unit is the model. Write it with a heredoc, then run it once with a command that succeeds.",
          "```bash\ncat > supervise.sh <<'EOF'\n#!/bin/bash\nmax=$1; shift\nrestarts=0\nwhile true; do\n  \"$@\"\n  status=$?\n  if [ \"$status\" -eq 0 ]; then exit 0; fi\n  if [ \"$restarts\" -ge \"$max\" ]; then exit \"$status\"; fi\n  restarts=$((restarts + 1))\n  echo \"restart $restarts after status $status\" >&2\n  sleep 0.1\ndone\nEOF\n```"
        ],
        "hint": "Shift the max value off the arguments, then loop. Save $? right after the command runs. Print restart messages with >&2.",
        "check": "[ -f /workspace/supervise.sh ] && bash /workspace/supervise.sh 1 true\n"
      },
      {
        "id": "restart-limit",
        "title": "Run a failing command and read the log",
        "instructions": [
          "Run supervise.sh with a maximum of two restarts and the command false. Send its standard error to supervise.log, and write the final status in run.txt in the form status N.",
          "```bash\nbash supervise.sh 2 false 2> supervise.log; echo \"status $?\" > run.txt\n```",
          "The log should show two restart lines and one giving-up line. The status is 1."
        ],
        "hint": "Redirect only standard error with 2> to supervise.log. Then echo the status of the command right after it.",
        "check": "cd /workspace\n[ \"$(cat run.txt 2>/dev/null)\" = \"status 1\" ] || exit 1\n[ \"$(grep -c '^restart' supervise.log 2>/dev/null)\" = \"2\" ] || exit 1\ngrep -q 'giving up' supervise.log\n"
      }
    ]
  },

  "package-managers-apk-and-apt": {
    "title": "Read the installed package database",
    "summary": "Count the installed packages and read one package block, using only the local database.",
    "steps": [
      {
        "id": "count-packages",
        "title": "Count the installed packages",
        "instructions": [
          "Each installed package has one P: line in the Alpine database. grep -c counts those lines, and the result goes into count.txt.",
          "```bash\ngrep -c \"^P:\" /lib/apk/db/installed > count.txt\n```",
          "The file holds a single number, which is the count of installed packages."
        ],
        "hint": "Use grep -c with the anchored pattern ^P: and redirect the count to count.txt.",
        "check": "f=/workspace/count.txt\n[ -s \"$f\" ] || exit 1\ngrep -Eq '^[1-9][0-9]*$' \"$f\"\n"
      },
      {
        "id": "bash-block",
        "title": "Read the block for bash",
        "instructions": [
          "Save the name line for bash and the line after it, which holds the version, in bash-pkg.txt.",
          "```bash\ngrep -A1 \"^P:bash$\" /lib/apk/db/installed > bash-pkg.txt\n```",
          "The file should show P:bash and then a V: line."
        ],
        "hint": "Use grep -A1 with the exact pattern ^P:bash$ so that only the bash block matches.",
        "check": "f=/workspace/bash-pkg.txt\n[ -s \"$f\" ] || exit 1\ngrep -q '^P:bash$' \"$f\" && grep -q '^V:' \"$f\"\n"
      }
    ]
  },

  "installing-from-source": {
    "title": "Write a build plan and check for make",
    "summary": "Record the three build commands in order, then check whether make exists on this machine.",
    "steps": [
      {
        "id": "build-plan",
        "title": "Write the three build steps in order",
        "instructions": [
          "Write the configure, make, and install commands into plan.txt, one per line, in the order they must run. Keep the prefix in your home directory.",
          "```bash\nprintf \"%s\\n\" \"./configure --prefix=$HOME/.local\" make \"make install\" > plan.txt\n```",
          "Read the file with cat plan.txt. The first line must start with ./configure."
        ],
        "hint": "Use printf with one argument per line. The second line is make and the third is make install.",
        "check": "f=/workspace/plan.txt\n[ -s \"$f\" ] || exit 1\ncase \"$(sed -n 1p \"$f\")\" in ./configure*) ;; *) exit 1;; esac\n[ \"$(sed -n 2p \"$f\")\" = \"make\" ] || exit 1\n[ \"$(sed -n 3p \"$f\")\" = \"make install\" ]\n"
      },
      {
        "id": "check-make",
        "title": "Check whether make is installed",
        "instructions": [
          "The command -v builtin prints a path when a program exists and nothing when it does not. Turn that into a yes or no answer and save it in make.txt.",
          "```bash\nif command -v make >/dev/null 2>&1; then echo yes; else echo no; fi > make.txt\n```",
          "The file holds yes or no. On this lab machine the answer is no."
        ],
        "hint": "Use if with command -v make, and send the echo output to make.txt.",
        "check": "grep -Eq '^(yes|no)$' /workspace/make.txt\n"
      }
    ]
  },

  "shared-libraries-and-ldd": {
    "title": "List the shared libraries of two programs",
    "summary": "Save the ldd output for ls and bash, and confirm each lists the dynamic loader.",
    "steps": [
      {
        "id": "ldd-ls",
        "title": "Save the library list for ls",
        "instructions": [
          "Run ldd on /bin/ls and save its output in ldd-ls.txt. The output includes the dynamic loader, which is the line that has no arrow.",
          "```bash\nldd /bin/ls > ldd-ls.txt\n```",
          "Open the file with cat. The loader line names a file with ld- in its name."
        ],
        "hint": "Redirect the output of ldd /bin/ls to ldd-ls.txt.",
        "check": "f=/workspace/ldd-ls.txt\n[ -s \"$f\" ] || exit 1\ngrep -q 'ld-' \"$f\"\n"
      },
      {
        "id": "ldd-bash",
        "title": "Compare with bash",
        "instructions": [
          "Run ldd on /bin/bash and save its output in ldd-bash.txt. Bash is larger and usually lists at least two entries.",
          "```bash\nldd /bin/bash > ldd-bash.txt\nwc -l ldd-bash.txt\n```",
          "The wc command counts the lines, so you can compare the two files."
        ],
        "hint": "Redirect ldd /bin/bash to ldd-bash.txt. Then count the lines with wc -l.",
        "check": "f=/workspace/ldd-bash.txt\n[ -s \"$f\" ] || exit 1\n[ \"$(wc -l < \"$f\")\" -ge 2 ] || exit 1\ngrep -q 'ld-' \"$f\"\n"
      }
    ]
  },

  "init-systems-and-services": {
    "title": "Read the boot table",
    "summary": "Find the sysinit entries in inittab and count its respawn entries.",
    "steps": [
      {
        "id": "sysinit-lines",
        "title": "Find the sysinit entries",
        "instructions": [
          "The sysinit action runs a command once at boot. grep -n finds those lines in /etc/inittab and prints their line numbers. Save the output in sysinit.txt.",
          "```bash\ngrep -n \"sysinit\" /etc/inittab > sysinit.txt\n```",
          "Each line in the file should contain the word sysinit."
        ],
        "hint": "Use grep -n with the word sysinit, and redirect to sysinit.txt.",
        "check": "f=/workspace/sysinit.txt\n[ -s \"$f\" ] || exit 1\n[ -z \"$(grep -v sysinit \"$f\")\" ]\n"
      },
      {
        "id": "count-respawn",
        "title": "Count the respawn entries",
        "instructions": [
          "The respawn action restarts a command when it exits. Count the matching lines in inittab and save the number in respawn.txt.",
          "```bash\ngrep -c \"respawn\" /etc/inittab > respawn.txt\n```",
          "The file holds one number, and it should be at least 1 on this machine."
        ],
        "hint": "Use grep -c with the word respawn.",
        "check": "f=/workspace/respawn.txt\n[ -s \"$f\" ] || exit 1\ngrep -Eq '^[1-9][0-9]*$' \"$f\"\n"
      }
    ]
  },

  "system-logs-and-dmesg": {
    "title": "Read the kernel log and the log directory",
    "summary": "Save the first line of the kernel ring buffer, then list the log directory.",
    "steps": [
      {
        "id": "dmesg-first",
        "title": "Save the first kernel message",
        "instructions": [
          "The first line of dmesg usually names the kernel version. Save it in dmesg-first.txt.",
          "```bash\ndmesg | head -n 1 > dmesg-first.txt\n```",
          "The line starts with a time stamp in brackets and includes the words Linux version."
        ],
        "hint": "Pipe dmesg to head -n 1 and redirect the result.",
        "check": "grep -q 'Linux version' /workspace/dmesg-first.txt 2>/dev/null\n"
      },
      {
        "id": "log-directory",
        "title": "List the log directory",
        "instructions": [
          "List /var/log and save the names in logs.txt. The apk log is there on this machine.",
          "```bash\nls /var/log > logs.txt\n```",
          "Open logs.txt to see the names."
        ],
        "hint": "Use ls on /var/log and redirect the output.",
        "check": "grep -q 'apk.log' /workspace/logs.txt 2>/dev/null\n"
      }
    ]
  },

  "scheduling-with-cron": {
    "title": "Write schedule lines to files",
    "summary": "Write a every-five-minutes line and a weekday line, and check their time fields.",
    "steps": [
      {
        "id": "every-five",
        "title": "Write a every five minutes line",
        "instructions": [
          "Write one crontab line that runs /workspace/backup.sh every five minutes into mycron. The first field is the step */5.",
          "```bash\necho \"*/5 * * * * /workspace/backup.sh\" > mycron\n```",
          "Read the file back with cat mycron."
        ],
        "hint": "Use five fields, with */5 in the minute field and asterisks in the other four.",
        "check": "grep -Eq '^\\*/5 \\* \\* \\* \\* /[^ ]+$' /workspace/mycron 2>/dev/null\n"
      },
      {
        "id": "weekday-job",
        "title": "Write a weekday line at nine",
        "instructions": [
          "Write a line that runs /workspace/report.sh at 09:00 from Monday through Friday, into weekday.cron. Use a range in the weekday field.",
          "```bash\necho \"0 9 * * 1-5 /workspace/report.sh\" > weekday.cron\n```",
          "The minute is 0, the hour is 9, and the weekday field is 1-5."
        ],
        "hint": "The fields are minute, hour, day of month, month, and day of week. Put 1-5 last.",
        "check": "grep -Eq '^0 9 \\* \\* 1-5 /[^ ]+$' /workspace/weekday.cron 2>/dev/null\n"
      }
    ]
  },

  "crontab-syntax-and-pitfalls": {
    "title": "Escape percent signs and write a weekday range",
    "summary": "Write a dated log line with escaped percent signs, then write a weekday line.",
    "steps": [
      {
        "id": "escaped-percent",
        "title": "Escape the percent signs",
        "instructions": [
          "Write a crontab line that logs the date with the format %Y-%m-%d. Every percent sign must be escaped with a backslash, so cron passes it through.",
          "```bash\necho \"0 0 * * * date +\\%Y-\\%m-\\%d >> dates.log\" > dated.cron\n```",
          "Read the file back. The backslashes must be in front of each percent sign."
        ],
        "hint": "Put a backslash before every percent sign in the date format.",
        "check": "grep -Fq '\\%Y-\\%m-\\%d' /workspace/dated.cron 2>/dev/null\n"
      },
      {
        "id": "weekday-range",
        "title": "Write a weekday range",
        "instructions": [
          "Write a line that runs /workspace/report.sh at 09:00 on weekdays, into weekday.cron, using the range 1-5 in the weekday field.",
          "```bash\necho \"0 9 * * 1-5 /workspace/report.sh\" > weekday.cron\n```",
          "The file should hold one line."
        ],
        "hint": "Put the range 1-5 in the fifth field, after two asterisks.",
        "check": "grep -Eq '^0 9 \\* \\* 1-5 /[^ ]+$' /workspace/weekday.cron 2>/dev/null\n"
      }
    ]
  },

  "one-off-and-delayed-jobs": {
    "title": "Limit a job and run a delayed command",
    "summary": "Use timeout to stop a sleep and record status 124, then run a delayed write and wait for it.",
    "steps": [
      {
        "id": "timeout-status",
        "title": "Stop a sleep with timeout",
        "instructions": [
          "Run sleep for five seconds under a one-second limit. Save the exit status in timeout.txt in the form status=N.",
          "```bash\ntimeout 1 sleep 5; echo \"status=$?\" > timeout.txt\n```",
          "The status should be 124, which means timeout stopped the command."
        ],
        "hint": "Put timeout 1 in front of sleep 5. Then echo the status right after.",
        "check": "[ \"$(cat /workspace/timeout.txt 2>/dev/null)\" = \"status=124\" ]\n"
      },
      {
        "id": "delayed-write",
        "title": "Run a delayed write and wait for it",
        "instructions": [
          "Put a group in parentheses, sleep one second, then write the word delayed into delayed.txt. Send the group to the background and wait for it.",
          "```bash\n(sleep 1; echo delayed > delayed.txt) &\nwait\n```",
          "After wait returns, delayed.txt holds the word delayed."
        ],
        "hint": "The ampersand goes after the closing parenthesis. The wait builtin must come after it.",
        "check": "[ \"$(cat /workspace/delayed.txt 2>/dev/null)\" = \"delayed\" ]\n"
      }
    ]
  },

  "build-backup-rotator": {
    "title": "Build and run a backup rotator",
    "summary": "Write rotate.sh to the spec, then run it three times and check that only the newest two archives remain.",
    "steps": [
      {
        "id": "write-rotator",
        "title": "Write rotate.sh to the spec",
        "instructions": [
          "Create rotate.sh in /workspace. It takes a source directory, a destination directory, and a keep count. It creates a time-stamped gzip tar archive, and it deletes archives beyond the keep count only after tar succeeds.",
          "Write it with a heredoc, using the reference logic from the unit.",
          "```bash\ncat > rotate.sh <<'EOF'\n#!/bin/bash\nif [ \"$#\" -ne 3 ]; then echo \"usage: rotate.sh SOURCE DEST KEEP\" >&2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p \"$dest\" || exit 1\nname=\"backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz\"\ntar -czf \"$dest/$name\" -C \"$src\" . || exit 1\ni=0\nfor f in $(ls -1 \"$dest\"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ \"$i\" -gt \"$keep\" ]; then rm -f -- \"$f\"; fi\ndone\nEOF\n```"
        ],
        "hint": "The name must include %N. The deletion loop must run after the tar line, so a failed tar leaves the old archives alone.",
        "check": "cd /workspace\n[ -f rotate.sh ] || exit 1\nd=$(mktemp -d) || exit 1\nmkdir \"$d/src\" && echo x > \"$d/src/a.txt\" || exit 1\nbash /workspace/rotate.sh \"$d/src\" \"$d/dest\" 1 || exit 1\n[ \"$(ls \"$d/dest\" | wc -l)\" -eq 1 ] || exit 1\nbash /workspace/rotate.sh >/dev/null 2>&1\n[ $? -eq 2 ]\n"
      },
      {
        "id": "rotate-three",
        "title": "Run three backups and keep two",
        "instructions": [
          "Create a source directory named src with one file in it. Run rotate.sh three times with keep set to 2, with a one-second pause between runs, so that the archives get different names. Then count the archives in backups.",
          "```bash\nmkdir -p src && echo data > src/a.txt\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2\nls backups | wc -l\n```",
          "The count printed at the end should be 2."
        ],
        "hint": "Use the same keep value for all three runs. The pause makes the time stamps differ.",
        "setup": "cd /workspace\nmkdir -p src && echo data > src/a.txt\n",
        "check": "[ \"$(ls /workspace/backups 2>/dev/null | wc -l)\" -eq 2 ]\n"
      }
    ]
  },

  "block-devices-and-partitions": {
    "title": "Inventory a block device",
    "summary": "Read the kernel view of the lab disk and save facts about it in /workspace.",
    "steps": [
      {
        "id": "list-disks",
        "title": "Save the whole-disk list",
        "instructions": [
          "The kernel lists every whole disk as a directory under /sys/block. Save the names in a file called disks.txt in /workspace, one name per line. Plain ls prints one name per line when its output goes to a file.",
          "```bash\nls /sys/block > disks.txt\n```"
        ],
        "hint": "Use a redirect with ls. Do not type the names by hand.",
        "check": "[ \"$(cat disks.txt 2>/dev/null)\" = \"$(ls /sys/block)\" ] || { echo \"disks.txt must list the names in /sys/block, one per line\"; exit 1; }"
      },
      {
        "id": "size-bytes",
        "title": "Convert the sector count to bytes",
        "instructions": [
          "The file /sys/block/wda/size holds a count of 512-byte sectors. Multiply it by 512 with shell arithmetic and save the result in wda-bytes.txt.",
          "```bash\necho $(( $(cat /sys/block/wda/size) * 512 )) > wda-bytes.txt\n```"
        ],
        "hint": "The attribute is in sectors, not bytes. Multiply by 512, and use $(( )) for the arithmetic.",
        "check": "want=$(( $(cat /sys/block/wda/size) * 512 )); got=$(tr -d ' \\t\\n' < wda-bytes.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"wda-bytes.txt should hold $want\"; exit 1; }"
      },
      {
        "id": "read-only",
        "title": "Record the read-only flag",
        "instructions": [
          "lsblk can print the NAME and RO columns for every whole disk. Filter for the row named wda with awk, print only its RO value, and save the result in wda-ro.txt.",
          "```bash\nlsblk -d -n -o NAME,RO | awk '$1 == \"wda\" { print $2 }' > wda-ro.txt\n```"
        ],
        "hint": "Print field 2 when field 1 is wda. Use -d so that only whole disks appear.",
        "check": "want=$(cat /sys/block/wda/ro); [ -n \"$want\" ] || { echo \"the kernel ro attribute is not readable\"; exit 1; }; got=$(tr -d ' \\t\\n' < wda-ro.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"wda-ro.txt should hold the RO value, $want\"; exit 1; }"
      }
    ]
  },

  "filesystems-and-mount": {
    "title": "Read the mount table",
    "summary": "Find the filesystem types of the root and /tmp, then write a small mount report.",
    "steps": [
      {
        "id": "root-type",
        "title": "Find the type of the root mount",
        "instructions": [
          "The mount table is /proc/mounts. Each line has the source, the mount point, the type, and the options. Print the type of the line whose mount point is /, and save it in root-fs.txt.",
          "```bash\nawk '$2 == \"/\" { print $3 }' /proc/mounts > root-fs.txt\n```"
        ],
        "hint": "The mount point is field 2 and the type is field 3. Match field 2 against /.",
        "check": "want=$(awk '$2 == \"/\" { print $3 }' /proc/mounts); [ -n \"$want\" ] || { echo \"no root mount found\"; exit 1; }; got=$(tr -d ' \\t\\n' < root-fs.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"root-fs.txt should hold the root type, $want\"; exit 1; }"
      },
      {
        "id": "tmp-type",
        "title": "Find the type of /tmp",
        "instructions": [
          "Do the same for /tmp. Use findmnt this time, which reads the same kernel data through a different tool. Save the type in tmp-fs.txt.",
          "```bash\nfindmnt -n -o FSTYPE /tmp > tmp-fs.txt\n```"
        ],
        "hint": "findmnt -n -o FSTYPE prints only the filesystem type column.",
        "check": "want=$(findmnt -n -o FSTYPE /tmp); [ -n \"$want\" ] || { echo \"findmnt could not read /tmp\"; exit 1; }; got=$(tr -d ' \\t\\n' < tmp-fs.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"tmp-fs.txt should hold the type of /tmp, $want\"; exit 1; }"
      },
      {
        "id": "mount-report",
        "title": "Write a mount report script",
        "instructions": [
          "Write a script named mounts.sh that prints the mount point and type of every mount whose type is tmpfs or overlay, one per line, with a space between the two fields. Make it run with bash.",
          "```bash\ncat > mounts.sh <<'EOF'\n#!/bin/bash\nawk '$3 == \"tmpfs\" || $3 == \"overlay\" { print $2, $3 }' /proc/mounts\nEOF\n```"
        ],
        "hint": "Filter on field 3 and print fields 2 and 3. The script must print only those two kinds of type.",
        "check": "out=$(bash mounts.sh 2>/dev/null) || { echo \"mounts.sh must run with bash\"; exit 1; }; printf '%s\\n' \"$out\" | grep -qx '/ overlay' || { echo \"mounts.sh must print the line: / overlay\"; exit 1; }; printf '%s\\n' \"$out\" | grep -qx '/tmp tmpfs' || { echo \"mounts.sh must print the line: /tmp tmpfs\"; exit 1; }; printf '%s\\n' \"$out\" | awk 'NF != 2 || ($2 != \"tmpfs\" && $2 != \"overlay\") { bad = 1 } END { exit bad }' || { echo \"mounts.sh must print only tmpfs and overlay mounts\"; exit 1; }"
      }
    ]
  },

  "disk-usage-df-du": {
    "title": "Measure space two ways",
    "summary": "Create a tree of known size, then measure it with df and du.",
    "steps": [
      {
        "id": "df-source",
        "title": "Find the filesystem behind /workspace",
        "instructions": [
          "df -P prints one line per filesystem in a fixed format. The first line is a header, and the second line describes the filesystem. Save the first column of that second line in df-source.txt.",
          "```bash\ndf -P /workspace | awk 'NR == 2 { print $1 }' > df-source.txt\n```"
        ],
        "hint": "Use NR == 2 in awk to skip the header, and print field 1, the source.",
        "check": "want=$(df -P /workspace | awk 'NR == 2 { print $1 }'); [ -n \"$want\" ] || { echo \"df -P could not describe /workspace\"; exit 1; }; got=$(tr -d ' \\t\\n' < df-source.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"df-source.txt should hold the source, $want\"; exit 1; }"
      },
      {
        "id": "make-data",
        "title": "Create a tree of known size",
        "instructions": [
          "Create a directory named data with two files of exact sizes. The first is one mebibyte of zero bytes, and the second is 2048 bytes. Use head reading from /dev/zero.",
          "```bash\nmkdir -p data\nhead -c 1048576 /dev/zero > data/one.bin\nhead -c 2048 /dev/zero > data/two.bin\n```"
        ],
        "hint": "head -c N /dev/zero writes exactly N zero bytes. 1 MiB is 1048576 bytes.",
        "check": "[ \"$(stat -c %s data/one.bin 2>/dev/null)\" = 1048576 ] || { echo \"data/one.bin must be 1048576 bytes\"; exit 1; }; [ \"$(stat -c %s data/two.bin 2>/dev/null)\" = 2048 ] || { echo \"data/two.bin must be 2048 bytes\"; exit 1; }"
      },
      {
        "id": "measure",
        "title": "Measure the apparent size",
        "instructions": [
          "Ask du for the apparent size of data in bytes, with one total and no per-directory lines. Save the number in data-bytes.txt. The total must be at least the sum of the two files.",
          "```bash\ndu -sb --apparent-size data | cut -f1 > data-bytes.txt\n```"
        ],
        "hint": "-s gives one total, -b gives bytes, and --apparent-size reports file data. cut -f1 keeps only the number.",
        "check": "got=$(tr -d ' \\t\\n' < data-bytes.txt 2>/dev/null); case \"$got\" in ''|*[!0-9]*) echo \"data-bytes.txt must hold a number of bytes\"; exit 1;; esac; [ \"$got\" -ge 1050624 ] || { echo \"data-bytes.txt is smaller than the two files together\"; exit 1; }"
      }
    ]
  },

  "tmpfs-and-overlayfs": {
    "title": "Classify the root and /tmp",
    "summary": "Find which mount is the overlay root and which is the memory-backed tmpfs.",
    "steps": [
      {
        "id": "tmp-is-tmpfs",
        "title": "Record the type of /tmp",
        "instructions": [
          "Use findmnt to print the type of the filesystem that holds /tmp, and save it in tmp-type.txt.",
          "```bash\nfindmnt -n -o FSTYPE /tmp > tmp-type.txt\n```"
        ],
        "hint": "findmnt -n -o FSTYPE /tmp prints only the type. Redirect it into tmp-type.txt.",
        "check": "got=$(tr -d ' \\t\\n' < tmp-type.txt 2>/dev/null); [ \"$got\" = tmpfs ] || { echo \"tmp-type.txt should contain tmpfs\"; exit 1; }"
      },
      {
        "id": "root-is-overlay",
        "title": "Record the type of the root",
        "instructions": [
          "Do the same for the root directory. The answer is the layered filesystem described in this lesson. Save it in root-type.txt.",
          "```bash\nfindmnt -n -o FSTYPE / > root-type.txt\n```"
        ],
        "hint": "Ask about / rather than /tmp. The lesson names the type of the merged root.",
        "check": "got=$(tr -d ' \\t\\n' < root-type.txt 2>/dev/null); [ \"$got\" = overlay ] || { echo \"root-type.txt should contain overlay\"; exit 1; }"
      }
    ]
  },

  "archiving-with-tar": {
    "title": "Create, subset, and restore an archive",
    "summary": "Build a small tree, archive it, extract it into a new directory, and archive one member.",
    "steps": [
      {
        "id": "create",
        "title": "Create the project archive",
        "instructions": [
          "Make a directory named project with two files, a.txt containing alpha and b.txt containing beta. Then archive the whole directory into project.tar with tar -cf.",
          "```bash\nmkdir -p project\necho alpha > project/a.txt\necho beta > project/b.txt\ntar -cf project.tar project\n```"
        ],
        "hint": "The -f option names the archive, and the archive must contain project/ and both files.",
        "check": "list=$(tar -tf project.tar 2>/dev/null | sort) || { echo \"project.tar is missing or unreadable\"; exit 1; }; want=$(printf '%s\\n' project/ project/a.txt project/b.txt); [ \"$list\" = \"$want\" ] || { echo \"project.tar must contain project/, project/a.txt, and project/b.txt\"; exit 1; }"
      },
      {
        "id": "restore",
        "title": "Restore into a new directory",
        "instructions": [
          "Extract project.tar into a new directory named restore with -C. Then compare the restored tree with the original using diff -r. No output from diff means the trees match.",
          "```bash\nmkdir -p restore\ntar -xf project.tar -C restore\ndiff -r project restore/project && echo same\n```"
        ],
        "hint": "-C chooses the extraction directory. diff -r compares names and contents.",
        "check": "diff -r project restore/project >/dev/null 2>&1 || { echo \"restore/project must match project\"; exit 1; }; [ \"$(cat restore/project/b.txt 2>/dev/null)\" = beta ] || { echo \"restore/project/b.txt must contain beta\"; exit 1; }"
      },
      {
        "id": "subset",
        "title": "Archive one member",
        "instructions": [
          "Create only-a.tar that contains a.txt alone. Use -C project so the stored name has no directory prefix, then list the archive to confirm.",
          "```bash\ntar -cf only-a.tar -C project a.txt\ntar -tf only-a.tar\n```"
        ],
        "hint": "Put -C project before the file name a.txt. The listing should print only a.txt.",
        "check": "[ \"$(tar -tf only-a.tar 2>/dev/null)\" = a.txt ] || { echo \"only-a.tar must contain only a.txt, stored without a directory prefix\"; exit 1; }"
      }
    ]
  },

  "compression-gzip-and-xz": {
    "title": "Compress and verify with gzip and xz",
    "summary": "Create a numbered file, compress it two ways, verify each result, and pick the smaller one.",
    "steps": [
      {
        "id": "gzip-round-trip",
        "title": "Compress with gzip",
        "instructions": [
          "Create numbers.txt with 1000 lines from seq. Compress it with gzip -k so the original stays. Then decompress to standard output and compare it with the original using cmp.",
          "```bash\nseq 1 1000 > numbers.txt\ngzip -k -f numbers.txt\ngzip -dc numbers.txt.gz | cmp - numbers.txt && echo identical\n```"
        ],
        "hint": "-k keeps the original. cmp prints nothing when the two inputs are identical.",
        "check": "[ \"$(wc -l < numbers.txt 2>/dev/null)\" = 1000 ] || { echo \"numbers.txt must have 1000 lines\"; exit 1; }; gzip -t numbers.txt.gz 2>/dev/null || { echo \"numbers.txt.gz must be a valid gzip file\"; exit 1; }; gzip -dc numbers.txt.gz | cmp -s - numbers.txt || { echo \"numbers.txt.gz must decompress to numbers.txt\"; exit 1; }"
      },
      {
        "id": "xz-round-trip",
        "title": "Compress with xz",
        "instructions": [
          "Compress the same numbers.txt with xz at its default level, 6, keeping the original. Level 9 needs more memory than this guest has, so do not use it here. Verify the result with xz -t and compare the decompressed output with the original.",
          "```bash\nxz -k -6 -f numbers.txt\nxz -t numbers.txt.xz && xz -dc numbers.txt.xz | cmp - numbers.txt && echo identical\n```"
        ],
        "hint": "xz uses the same -k flag as gzip. xz -dc decompresses to standard output.",
        "check": "xz -t numbers.txt.xz 2>/dev/null || { echo \"numbers.txt.xz must be a valid xz file\"; exit 1; }; xz -dc numbers.txt.xz | cmp -s - numbers.txt || { echo \"numbers.txt.xz must decompress to numbers.txt\"; exit 1; }"
      },
      {
        "id": "smaller",
        "title": "Record the smaller result",
        "instructions": [
          "Compare the byte sizes of numbers.txt.gz and numbers.txt.xz with stat. Write the name of the smaller file into smaller.txt. Use the actual sizes, not a guess.",
          "```bash\nif [ \"$(stat -c %s numbers.txt.gz)\" -lt \"$(stat -c %s numbers.txt.xz)\" ]; then\n  echo numbers.txt.gz\nelse\n  echo numbers.txt.xz\nfi > smaller.txt\n```"
        ],
        "hint": "stat -c %s prints a size in bytes. Compare the two numbers with -lt inside [ ].",
        "check": "g=$(stat -c %s numbers.txt.gz 2>/dev/null); x=$(stat -c %s numbers.txt.xz 2>/dev/null); [ -n \"$g\" ] && [ -n \"$x\" ] || { echo \"both compressed files must exist\"; exit 1; }; if [ \"$g\" -lt \"$x\" ]; then want=numbers.txt.gz; else want=numbers.txt.xz; fi; got=$(tr -d ' \\t\\n' < smaller.txt 2>/dev/null); [ \"$got\" = \"$want\" ] || { echo \"smaller.txt should name $want\"; exit 1; }"
      }
    ]
  },

  "copying-trees-cp-a": {
    "title": "Copy a tree and keep its links",
    "summary": "Build a tree with a link and a restricted file, copy it with cp -a, and check the copy.",
    "steps": [
      {
        "id": "copy-tree",
        "title": "Copy the tree with cp -a",
        "instructions": [
          "Create src with a file a that contains one, give it mode 640, and add a symbolic link named link that points to a. Copy the directory to copy with cp -a.",
          "```bash\nmkdir -p src\necho one > src/a\nchmod 640 src/a\nln -s a src/link\ncp -a src copy\n```"
        ],
        "hint": "Use ln -s TARGET LINK. cp -a copies the mode and keeps link as a link.",
        "check": "[ \"$(stat -c %a copy/a 2>/dev/null)\" = 640 ] || { echo \"copy/a must keep mode 640\"; exit 1; }; [ -L copy/link ] || { echo \"copy/link must still be a symbolic link\"; exit 1; }; [ \"$(readlink copy/link 2>/dev/null)\" = a ] || { echo \"copy/link must point to a\"; exit 1; }; diff -r src copy >/dev/null 2>&1 || { echo \"copy must match src\"; exit 1; }"
      },
      {
        "id": "mirror-contents",
        "title": "Mirror the contents into a directory",
        "instructions": [
          "Create an empty directory named mirror. Copy the contents of src into it with the src/. form, so no src directory appears inside mirror. Check the result with diff and readlink.",
          "```bash\nmkdir -p mirror\ncp -a src/. mirror/\ndiff -r src mirror && readlink mirror/link\n```"
        ],
        "hint": "The trailing /. after src copies its contents. Without it you get mirror/src.",
        "check": "[ -d mirror ] || { echo \"mirror must be a directory\"; exit 1; }; [ ! -e mirror/src ] || { echo \"mirror must not contain a src directory\"; exit 1; }; [ -L mirror/link ] || { echo \"mirror/link must be a symbolic link\"; exit 1; }; diff -r src mirror >/dev/null 2>&1 || { echo \"mirror must match src\"; exit 1; }"
      }
    ]
  },

  "checksums-and-integrity": {
    "title": "Fingerprint, detect, and verify",
    "summary": "Record a digest, show that a change fails the check, and verify a manifest for several files.",
    "steps": [
      {
        "id": "digest",
        "title": "Record a digest",
        "instructions": [
          "Create msg.txt that contains the word hello and one newline. Save its SHA-256 digest and name in msg.sha256 with sha256sum, then verify the manifest.",
          "```bash\necho hello > msg.txt\nsha256sum msg.txt > msg.sha256\nsha256sum -c msg.sha256\n```"
        ],
        "hint": "Redirect sha256sum output into msg.sha256. The check should print msg.txt: OK.",
        "check": "[ \"$(cut -d' ' -f1 msg.sha256 2>/dev/null)\" = \"$(printf 'hello\\n' | sha256sum | cut -d' ' -f1)\" ] || { echo \"msg.sha256 must hold the digest of hello plus newline\"; exit 1; }; sha256sum -c msg.sha256 >/dev/null 2>&1 || { echo \"msg.sha256 must verify msg.txt\"; exit 1; }"
      },
      {
        "id": "detect",
        "title": "Detect a change",
        "instructions": [
          "Append the word tampered to msg.txt. Run the check again and save its output in verify.txt. The || true keeps the save from ending the command early.",
          "```bash\necho tampered >> msg.txt\nsha256sum -c msg.sha256 > verify.txt 2>&1 || true\ncat verify.txt\n```"
        ],
        "hint": "After the change, sha256sum -c reports FAILED for msg.txt.",
        "check": "grep -q tampered msg.txt 2>/dev/null || { echo \"msg.txt must contain the word tampered\"; exit 1; }; grep -q FAILED verify.txt 2>/dev/null || { echo \"verify.txt must show FAILED\"; exit 1; }"
      },
      {
        "id": "bundle",
        "title": "Fingerprint several files",
        "instructions": [
          "Create a directory named bundle with three files, x, y, and z, holding the letters x, y, and z. Write a manifest of all three to bundle.sha256 and verify it.",
          "```bash\nmkdir -p bundle\nprintf 'x\\n' > bundle/x\nprintf 'y\\n' > bundle/y\nprintf 'z\\n' > bundle/z\nsha256sum bundle/* > bundle.sha256\nsha256sum -c bundle.sha256\n```"
        ],
        "hint": "A glob such as bundle/* gives sha256sum every file in the directory. Verify with -c.",
        "check": "[ \"$(wc -l < bundle.sha256 2>/dev/null)\" = 3 ] || { echo \"bundle.sha256 must have three lines\"; exit 1; }; sha256sum -c bundle.sha256 >/dev/null 2>&1 || { echo \"bundle.sha256 must verify\"; exit 1; }; grep -q 'bundle/y$' bundle.sha256 || { echo \"bundle.sha256 must include bundle/y\"; exit 1; }"
      }
    ]
  },

  "build-incremental-backup": {
    "title": "Build an incremental backup",
    "summary": "Make a full archive, an incremental archive that holds only changes, and restore the chain.",
    "steps": [
      {
        "id": "full",
        "title": "Make the full backup",
        "instructions": [
          "Create a directory named notes with two files, a.txt and b.txt. Make a full archive named full.tar with a new snapshot file named snap.snar. The snapshot file is what makes the next run incremental.",
          "```bash\nmkdir -p notes\necho first > notes/a.txt\necho second > notes/b.txt\ntar --listed-incremental=snap.snar -cf full.tar notes\n```"
        ],
        "hint": "--listed-incremental=snap.snar records the state. Use the same file name for every run in the chain.",
        "check": "[ -f snap.snar ] || { echo \"snap.snar must exist\"; exit 1; }; [ \"$(tar -tf full.tar 2>/dev/null | sort | tr '\\n' ' ')\" = \"notes/ notes/a.txt notes/b.txt \" ] || { echo \"full.tar must contain notes/, notes/a.txt, and notes/b.txt\"; exit 1; }"
      },
      {
        "id": "incremental",
        "title": "Make an incremental backup",
        "instructions": [
          "Wait one second, then change a.txt and create c.txt. Run tar with the same snapshot file to make incr.tar. The archive should hold a.txt and c.txt, but not b.txt, which did not change.",
          "```bash\nsleep 1\necho more >> notes/a.txt\necho third > notes/c.txt\ntar --listed-incremental=snap.snar -cf incr.tar notes\ntar -tf incr.tar\n```"
        ],
        "hint": "Reuse snap.snar exactly. A new snapshot file would make this a full backup again.",
        "check": "list=$(tar -tf incr.tar 2>/dev/null) || { echo \"incr.tar is missing\"; exit 1; }; printf '%s\\n' \"$list\" | grep -qx 'notes/a.txt' || { echo \"incr.tar must hold the changed notes/a.txt\"; exit 1; }; printf '%s\\n' \"$list\" | grep -qx 'notes/c.txt' || { echo \"incr.tar must hold the new notes/c.txt\"; exit 1; }; printf '%s\\n' \"$list\" | grep -qx 'notes/b.txt' && { echo \"incr.tar must not hold the unchanged notes/b.txt\"; exit 1; }; exit 0"
      },
      {
        "id": "restore-chain",
        "title": "Restore the chain in order",
        "instructions": [
          "Extract full.tar and then incr.tar into an empty directory named restore. Compare the restored notes with the current notes using diff -r.",
          "```bash\nmkdir -p restore\ntar -xf full.tar -C restore\ntar -xf incr.tar -C restore\ndiff -r notes restore/notes && echo restored\n```"
        ],
        "hint": "Restore the full archive first. The incremental archive is applied on top of it in the same directory.",
        "check": "diff -r notes restore/notes >/dev/null 2>&1 || { echo \"restore/notes must match notes\"; exit 1; }; [ -f restore/notes/c.txt ] || { echo \"restore/notes must include c.txt\"; exit 1; }"
      }
    ]
  },

  "first-script-and-shebang": {
    "title": "Write and run a script",
    "summary": "Create a script with a shebang line, then make it executable so it runs by its path.",
    "steps": [
      {
        "id": "hello-script",
        "title": "Write a script with a shebang",
        "instructions": [
          "Create hello.sh in /workspace. The first line is the shebang, which names bash. The second line prints one sentence:",
          "```bash\ncat > hello.sh <<'EOF'\n#!/bin/bash\necho \"hello from a script\"\nEOF\n```",
          "Run it with bash hello.sh and confirm that the sentence appears."
        ],
        "hint": "The first two characters of the first line must be #! followed by the path to bash. The printed sentence must match exactly, including the capital letters.",
        "check": "f=/workspace/hello.sh\n[ -f \"$f\" ] || { echo \"hello.sh does not exist in /workspace\"; exit 1; }\ncase \"$(head -n 1 \"$f\")\" in\n  '#!'*bash) ;;\n  *) echo \"the first line of hello.sh must be a shebang that names bash\"; exit 1 ;;\nesac\nout=$(bash \"$f\" 2>&1) || { echo \"bash hello.sh failed\"; exit 1; }\n[ \"$out\" = \"hello from a script\" ] || { echo \"hello.sh printed: $out\"; exit 1; }\n"
      },
      {
        "id": "make-executable",
        "title": "Make the script executable",
        "instructions": [
          "Running a file by its path needs the execute permission bit. Add it to hello.sh with chmod, then run the file directly:",
          "```bash\nchmod +x hello.sh\n./hello.sh\n```",
          "The output is the same sentence. Without chmod, the same command fails with Permission denied and exit status 126."
        ],
        "hint": "chmod +x adds the execute bit for everyone. The ./ prefix runs the file in the current directory, which is not in PATH.",
        "check": "f=/workspace/hello.sh\n[ -f \"$f\" ] || { echo \"hello.sh does not exist\"; exit 1; }\n[ -x \"$f\" ] || { echo \"hello.sh is not executable; use chmod +x\"; exit 1; }\nout=$(\"$f\" 2>&1) || { echo \"running hello.sh by its path failed\"; exit 1; }\n[ \"$out\" = \"hello from a script\" ] || { echo \"hello.sh printed: $out\"; exit 1; }\n"
      }
    ]
  },

  "positional-parameters": {
    "title": "Read arguments in a script",
    "summary": "Print the argument count and each argument, then use shift and defaults on the list.",
    "steps": [
      {
        "id": "count-args",
        "title": "Print the count and each argument",
        "instructions": [
          "Create args.sh in /workspace. It prints the number of arguments as count=N. Then it prints each argument on its own line inside square brackets. Each argument must stay whole, even when it contains a space.",
          "Test it with a quoted argument that contains a space, and then with no arguments at all."
        ],
        "hint": "Use a for loop over the form that keeps each argument as its own word, and quote it. Without the quotes, the two-word argument would split into two arguments.",
        "check": "f=/workspace/args.sh\n[ -f \"$f\" ] || { echo \"args.sh does not exist\"; exit 1; }\nout=$(bash \"$f\" \"one two\" three 2>&1) || { echo \"args.sh failed with two arguments\"; exit 1; }\n[ \"$out\" = \"$(printf 'count=2\\n[one two]\\n[three]')\" ] || { echo \"args.sh printed: $out\"; exit 1; }\nout=$(bash \"$f\" 2>&1) || { echo \"args.sh failed with no arguments\"; exit 1; }\n[ \"$out\" = \"count=0\" ] || { echo \"with no arguments args.sh should print count=0, got: $out\"; exit 1; }\n"
      },
      {
        "id": "shift-greet",
        "title": "Shift past the first argument",
        "instructions": [
          "Create greet.sh in /workspace. Its first argument is a name, and the name defaults to world when no argument is given. The script removes that first argument with shift, but only when there is one to remove. It prints hello followed by the name, then prints rest=N, where N is the number of arguments left after the shift.",
          "With no arguments it should print hello world and rest=0. With the three names Ana, Ben, and Cy it should print hello Ana and rest=2."
        ],
        "hint": "Read the name into a variable first, with a default. Guard the shift with an if test on $#, and print the remaining count last.",
        "check": "f=/workspace/greet.sh\n[ -f \"$f\" ] || { echo \"greet.sh does not exist\"; exit 1; }\nout=$(bash \"$f\" 2>&1) || { echo \"greet.sh failed with no arguments\"; exit 1; }\n[ \"$out\" = \"$(printf 'hello world\\nrest=0')\" ] || { echo \"with no arguments greet.sh printed: $out\"; exit 1; }\nout=$(bash \"$f\" Ana Ben Cy 2>&1) || { echo \"greet.sh failed with three names\"; exit 1; }\n[ \"$out\" = \"$(printf 'hello Ana\\nrest=2')\" ] || { echo \"with three names greet.sh printed: $out\"; exit 1; }\n"
      }
    ]
  },

  "test-brackets-and-double-brackets": {
    "title": "Test files, strings and patterns",
    "summary": "Classify paths with file tests, then match names with a double-bracket pattern.",
    "steps": [
      {
        "id": "kind-of-path",
        "title": "Classify a path",
        "instructions": [
          "Create kind.sh in /workspace. It takes one path and prints one word. It prints missing when nothing exists at the path, directory when the path is a directory, file when it is a regular file, and other for anything else. Use test operators such as -e, -d, and -f, and quote the argument so that a path with a space works.",
          "Put the missing check first. The other file tests are false for a path that does not exist, so order matters less than you might expect, but the missing case still reads best first."
        ],
        "hint": "Use an if with elif branches, and quote every use of $1 inside the test.",
        "check": "f=/workspace/kind.sh\n[ -f \"$f\" ] || { echo \"kind.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nmkdir \"$d/my dir\"\ntouch \"$d/plain.txt\"\ncheck() {\n  out=$(bash \"$f\" \"$1\" 2>&1) || { echo \"kind.sh failed on one of the test paths\"; exit 1; }\n  [ \"$out\" = \"$2\" ] || { echo \"kind.sh printed $out, expected $2\"; exit 1; }\n}\ncheck \"$d/my dir\" directory\ncheck \"$d/plain.txt\" file\ncheck \"$d/none\" missing\n"
      },
      {
        "id": "pattern-with-brackets",
        "title": "Match a name with a pattern",
        "instructions": [
          "Create match.sh in /workspace. It prints log when its first argument ends in .log, and other when it does not. Use the double-bracket form with an unquoted pattern on the right of ==, so the argument is matched as a glob. The script must work for a name that contains a space and for an empty argument.",
          "Test it with my app.log, with notes.txt, and with an empty string."
        ],
        "hint": "Inside double brackets an unquoted word on the right of == is a glob pattern. The word $1 can stay unquoted there, because double brackets do not split it.",
        "check": "f=/workspace/match.sh\n[ -f \"$f\" ] || { echo \"match.sh does not exist\"; exit 1; }\ngrep -qF '[[' \"$f\" || { echo \"match.sh should use the double-bracket form\"; exit 1; }\n[ \"$(bash \"$f\" \"my app.log\" 2>&1)\" = log ] || { echo \"my app.log should print log\"; exit 1; }\n[ \"$(bash \"$f\" notes.txt 2>&1)\" = other ] || { echo \"notes.txt should print other\"; exit 1; }\n[ \"$(bash \"$f\" \"\" 2>&1)\" = other ] || { echo \"an empty argument should print other\"; exit 1; }\n"
      }
    ]
  },

  "if-elif-and-case": {
    "title": "Branch with if and case",
    "summary": "Use a case statement for patterns, then an if chain with a regular expression check.",
    "steps": [
      {
        "id": "classify-ext",
        "title": "Classify files with case",
        "instructions": [
          "Create classify.sh in /workspace. It takes one file name and prints one word, chosen with a case statement. It prints text for names that end in .txt or .md, script for .sh, archive for .tar, .tar.gz, or .tgz, and unknown for everything else.",
          "Each result goes on its own line, with nothing else printed."
        ],
        "hint": "Separate alternative patterns with a vertical bar. Each branch ends with two semicolons, and the catch-all pattern goes last.",
        "check": "f=/workspace/classify.sh\n[ -f \"$f\" ] || { echo \"classify.sh does not exist\"; exit 1; }\nwant() {\n  out=$(bash \"$f\" \"$1\" 2>&1) || { echo \"classify.sh failed on $1\"; exit 1; }\n  [ \"$out\" = \"$2\" ] || { echo \"classify.sh printed $out for $1, expected $2\"; exit 1; }\n}\nwant notes.txt text\nwant README.md text\nwant deploy.sh script\nwant backup.tar.gz archive\nwant site.tgz archive\nwant photo.png unknown\n"
      },
      {
        "id": "grade-score",
        "title": "Grade a score with if and elif",
        "instructions": [
          "Create grade.sh in /workspace. It takes one score. If there is not exactly one argument, or the argument is not a whole number, it prints usage: grade.sh SCORE to standard error and exits with status 2. Otherwise it prints A for 90 or more, B for 80 to 89, and C for anything lower.",
          "Use if, elif, and else for the grades. Check the number with a regular expression test in double brackets, using the =~ operator."
        ],
        "hint": "The expression must be ^[0-9]+$ with both anchors. Write the usage line with redirection to standard error, and exit with 2.",
        "check": "f=/workspace/grade.sh\n[ -f \"$f\" ] || { echo \"grade.sh does not exist\"; exit 1; }\nwant() {\n  out=$(bash \"$f\" \"$1\" 2>/dev/null) || { echo \"grade.sh failed for score $1\"; exit 1; }\n  [ \"$out\" = \"$2\" ] || { echo \"grade.sh printed $out for score $1, expected $2\"; exit 1; }\n}\nwant 95 A\nwant 90 A\nwant 85 B\nwant 80 B\nwant 79 C\nwant 12 C\nst=0; bash \"$f\" abc >/dev/null 2>/tmp/grade.err || st=$?\n[ \"$st\" -eq 2 ] || { echo \"a non-number should exit with status 2, got $st\"; exit 1; }\ngrep -q usage /tmp/grade.err || { echo \"a non-number should print a usage message on standard error\"; exit 1; }\nst=0; bash \"$f\" >/dev/null 2>&1 || st=$?\n[ \"$st\" -eq 2 ] || { echo \"no argument should exit with status 2, got $st\"; exit 1; }\n"
      }
    ]
  },

  "loops-for-while-until": {
    "title": "Repeat work with loops",
    "summary": "Sum a range with a while loop, then walk a directory with a for loop over a glob.",
    "steps": [
      {
        "id": "sum-loop",
        "title": "Sum a range with while",
        "instructions": [
          "Create sum.sh in /workspace. It takes one whole number N and prints the sum of the whole numbers from 1 to N, and nothing else. Use a while loop with a counter variable and a total variable.",
          "Test it with 4, 100, 0, and 1."
        ],
        "hint": "Start the total at 0 and the counter at 1. Loop while the counter is less than or equal to N. Inside the loop, add the counter to the total, and then increase the counter. Arithmetic in bash uses double parentheses.",
        "check": "f=/workspace/sum.sh\n[ -f \"$f\" ] || { echo \"sum.sh does not exist\"; exit 1; }\nwant() {\n  out=$(bash \"$f\" \"$1\" 2>&1) || { echo \"sum.sh failed for $1\"; exit 1; }\n  [ \"$out\" = \"$2\" ] || { echo \"sum.sh printed $out for $1, expected $2\"; exit 1; }\n}\nwant 4 10\nwant 100 5050\nwant 0 0\nwant 1 1\n"
      },
      {
        "id": "list-txt",
        "title": "List text files with for",
        "instructions": [
          "Create list.sh in /workspace. It takes a directory and prints the base name of each file in that directory whose name ends in .txt, one name per line. Use a for loop over a glob, and print the names in the order the glob gives them. If the directory has no .txt files, print nothing and exit with status 0.",
          "Print only the base names, without the directory part."
        ],
        "hint": "Expand the glob as \"$1\"/*.txt. When nothing matches, the pattern stays literal, so skip any name for which [ -e ] is false. The form ${f##*/} removes the directory part of a name.",
        "check": "f=/workspace/list.sh\n[ -f \"$f\" ] || { echo \"list.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\ntouch \"$d/b.txt\" \"$d/a.txt\" \"$d/c.log\"\nout=$(bash \"$f\" \"$d\" 2>&1) || { echo \"list.sh failed on a directory with files\"; exit 1; }\n[ \"$out\" = \"$(printf 'a.txt\\nb.txt')\" ] || { echo \"list.sh printed: $out\"; exit 1; }\nmkdir \"$d/empty\"\nout=$(bash \"$f\" \"$d/empty\" 2>&1) || { echo \"list.sh failed on an empty directory\"; exit 1; }\n[ -z \"$out\" ] || { echo \"an empty directory should print nothing\"; exit 1; }\n"
      }
    ]
  },

  "reading-input-with-read": {
    "title": "Read lines and input safely",
    "summary": "Read one answer from standard input, then loop over lines and keep their spaces and backslashes.",
    "steps": [
      {
        "id": "greet-stdin",
        "title": "Read a name from standard input",
        "instructions": [
          "Create name.sh in /workspace. It reads one line from standard input with read and prints hello followed by the name. If standard input is empty, it prints no name to standard output and exits with status 1.",
          "Test it with a piped name and with an empty standard input."
        ],
        "hint": "read returns a nonzero status when it reaches the end of input without reading anything. Put read in the condition of an if statement.",
        "check": "f=/workspace/name.sh\n[ -f \"$f\" ] || { echo \"name.sh does not exist\"; exit 1; }\nout=$(printf 'Ana\\n' | bash \"$f\" 2>&1) || { echo \"name.sh failed when given a name\"; exit 1; }\n[ \"$out\" = \"hello Ana\" ] || { echo \"name.sh printed: $out\"; exit 1; }\nst=0; out=$(bash \"$f\" </dev/null 2>/dev/null) || st=$?\n[ \"$st\" -eq 1 ] || { echo \"empty input should exit with status 1, got $st\"; exit 1; }\n[ \"$out\" = \"no name\" ] || { echo \"empty input should print: no name\"; exit 1; }\n"
      },
      {
        "id": "raw-lines",
        "title": "Print lines without changing them",
        "instructions": [
          "Create lines.sh in /workspace. It reads standard input one line at a time and prints each line inside square brackets. It must keep spaces and backslashes exactly as they are, including leading spaces. It must also print a last line that has no trailing newline.",
          "Test it with a line that has two spaces inside it, a line with a backslash, and a final line with no newline."
        ],
        "hint": "Set IFS to an empty value for read and use the -r option. Add the test [ -n ] after read, so a final partial line still runs the loop body.",
        "check": "f=/workspace/lines.sh\n[ -f \"$f\" ] || { echo \"lines.sh does not exist\"; exit 1; }\nout=$(printf 'a  b\\nx\\\\y' | bash \"$f\" 2>&1) || { echo \"lines.sh failed on spaces and backslashes\"; exit 1; }\n[ \"$out\" = \"$(printf '[a  b]\\n[x\\\\y]')\" ] || { echo \"lines.sh printed: $out\"; exit 1; }\nout=$(printf '  lead\\n' | bash \"$f\" 2>&1) || { echo \"lines.sh failed on leading spaces\"; exit 1; }\n[ \"$out\" = \"[  lead]\" ] || { echo \"lines.sh should keep leading spaces, printed: $out\"; exit 1; }\n"
      }
    ]
  },

  "exit-codes-and-logical-operators": {
    "title": "Report status with exit codes",
    "summary": "Set a script exit status explicitly, then build a guard with && and || that reports failures.",
    "steps": [
      {
        "id": "need-dir",
        "title": "Exit with a chosen status",
        "instructions": [
          "Create need.sh in /workspace. It takes one directory argument. When that directory exists, it prints ok followed by the path and exits with status 0. When it does not exist, it prints missing followed by the path to standard error and exits with status 3. Print nothing to standard output in the failure case.",
          "Test it with a directory that exists and with a path that does not exist."
        ],
        "hint": "Use an if with a directory test. Call exit with the number the step asks for in each branch.",
        "check": "f=/workspace/need.sh\n[ -f \"$f\" ] || { echo \"need.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nout=$(bash \"$f\" \"$d\" 2>/dev/null) || { echo \"an existing directory should exit with status 0\"; exit 1; }\n[ \"$out\" = \"ok $d\" ] || { echo \"an existing directory should print ok and the path\"; exit 1; }\nst=0; out=$(bash \"$f\" \"$d/none\" 2>/dev/null) || st=$?\n[ \"$st\" -eq 3 ] || { echo \"a missing directory should exit with status 3, got $st\"; exit 1; }\n[ -z \"$out\" ] || { echo \"a missing directory should print nothing on standard output\"; exit 1; }\nbash \"$f\" \"$d/none\" 2>&1 >/dev/null | grep -q missing || { echo \"a missing directory should print missing on standard error\"; exit 1; }\n"
      },
      {
        "id": "touchlog",
        "title": "Chain steps and report failure",
        "instructions": [
          "Create touchlog.sh in /workspace. It takes one file path, creates the parent directory if it is missing, and creates the file. On success it prints made followed by the path and exits with status 0. If either step fails, it prints failed followed by the path to standard error and exits with status 1.",
          "Chain the two steps with the && operator inside an if statement, so that a failure in either step takes the failure branch. Do not end the script with a bare || that hides the failure."
        ],
        "hint": "Put the && chain in the condition of an if. The else branch runs when any command in the chain fails.",
        "check": "f=/workspace/touchlog.sh\n[ -f \"$f\" ] || { echo \"touchlog.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nout=$(bash \"$f\" \"$d/sub/new.txt\" 2>/dev/null) || { echo \"touchlog.sh should succeed when the directory can be created\"; exit 1; }\n[ \"$out\" = \"made $d/sub/new.txt\" ] || { echo \"touchlog.sh should print made and the path\"; exit 1; }\n[ -f \"$d/sub/new.txt\" ] || { echo \"touchlog.sh should create the file\"; exit 1; }\ntouch \"$d/plain\"\nst=0; bash \"$f\" \"$d/plain/x\" >/dev/null 2>/tmp/touchlog.err || st=$?\n[ \"$st\" -eq 1 ] || { echo \"a failed create should exit with status 1, got $st\"; exit 1; }\ngrep -q failed /tmp/touchlog.err || { echo \"a failed create should print failed on standard error\"; exit 1; }\n"
      }
    ]
  },

  "option-parsing-with-getopts": {
    "title": "Parse flags with getopts",
    "summary": "Parse a flag and a value option with getopts, then reject unknown options with usage and status 2.",
    "steps": [
      {
        "id": "flags",
        "title": "Parse flags and a value",
        "instructions": [
          "Create opts.sh in /workspace. It accepts -v as a flag that turns verbose on, and -n followed by a value that sets a name. Use getopts with the option string vn:. The defaults are verbose=0 and name=anon. After the options, remove them with shift and print one line: verbose=V name=N files=C, where C is the number of arguments left.",
          "Test it with -v -n ana a b, with no arguments, and with -n bo x."
        ],
        "hint": "Use while getopts with a case on the option letter. After the loop, shift $((OPTIND - 1)) before you count the remaining arguments.",
        "check": "f=/workspace/opts.sh\n[ -f \"$f\" ] || { echo \"opts.sh does not exist\"; exit 1; }\nout=$(bash \"$f\" -v -n ana a b 2>&1) || { echo \"opts.sh failed with -v -n ana a b\"; exit 1; }\n[ \"$out\" = \"verbose=1 name=ana files=2\" ] || { echo \"opts.sh printed: $out\"; exit 1; }\nout=$(bash \"$f\" 2>&1) || { echo \"opts.sh failed with no arguments\"; exit 1; }\n[ \"$out\" = \"verbose=0 name=anon files=0\" ] || { echo \"opts.sh printed: $out\"; exit 1; }\nout=$(bash \"$f\" -n bo x 2>&1) || { echo \"opts.sh failed with -n bo x\"; exit 1; }\n[ \"$out\" = \"verbose=0 name=bo files=1\" ] || { echo \"opts.sh printed: $out\"; exit 1; }\n"
      },
      {
        "id": "usage-errors",
        "title": "Reject unknown options with usage",
        "instructions": [
          "Update opts.sh so that an unknown option, or an option that is missing its value, is an error. In either case print usage: opts.sh [-v] [-n NAME] [FILE...] to standard error and exit with status 2. Valid options keep working as before.",
          "Test an unknown option such as -x and a missing value such as a bare -n."
        ],
        "hint": "getopts sets the variable to a question mark for an unknown letter, and to a colon when a value is missing. A catch-all branch in the case covers both.",
        "check": "f=/workspace/opts.sh\n[ -f \"$f\" ] || { echo \"opts.sh does not exist\"; exit 1; }\nout=$(bash \"$f\" -v -n ana a b 2>&1) || { echo \"valid options should still work\"; exit 1; }\n[ \"$out\" = \"verbose=1 name=ana files=2\" ] || { echo \"valid options printed: $out\"; exit 1; }\nst=0; bash \"$f\" -x >/dev/null 2>/tmp/opts.err || st=$?\n[ \"$st\" -eq 2 ] || { echo \"an unknown option should exit with status 2, got $st\"; exit 1; }\ngrep -q usage /tmp/opts.err || { echo \"an unknown option should print a usage message\"; exit 1; }\nst=0; bash \"$f\" -n >/dev/null 2>/tmp/opts.err || st=$?\n[ \"$st\" -eq 2 ] || { echo \"a missing value should exit with status 2, got $st\"; exit 1; }\n"
      }
    ]
  },

  "build-cli-todo-app": {
    "title": "Build a todo script",
    "summary": "Build todo.sh in three steps: add and list, then done, then usage and error statuses.",
    "steps": [
      {
        "id": "add-and-list",
        "title": "Add tasks and list them",
        "instructions": [
          "Build a todo tool in one script, todo.sh, in /workspace. This step covers add and list. The file that stores tasks comes from the TODO_FILE environment variable, and it defaults to todo.txt. add TEXT... appends the words joined by single spaces as one line. list prints each task as N. TEXT, numbered from 1. When the file does not exist, list prints nothing and exits with status 0.",
          "Test it with a temporary TODO_FILE, adding buy milk and call mom, and then listing the tasks."
        ],
        "hint": "Use case on the first argument, and shift it off before you handle the rest. Joining the remaining arguments with $* gives the single-space form.",
        "check": "f=/workspace/todo.sh\n[ -f \"$f\" ] || { echo \"todo.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nexport TODO_FILE=\"$d/t.txt\"\nbash \"$f\" add buy milk || { echo \"add buy milk failed\"; exit 1; }\nbash \"$f\" add call mom || { echo \"add call mom failed\"; exit 1; }\nout=$(bash \"$f\" list 2>&1) || { echo \"list failed\"; exit 1; }\n[ \"$out\" = \"$(printf '1. buy milk\\n2. call mom')\" ] || { echo \"list printed: $out\"; exit 1; }\nout=$(TODO_FILE=\"$d/none.txt\" bash \"$f\" list 2>&1) || { echo \"list with no file should exit 0\"; exit 1; }\n[ -z \"$out\" ] || { echo \"list with no file should print nothing\"; exit 1; }\n"
      },
      {
        "id": "done-command",
        "title": "Remove a task with done",
        "instructions": [
          "Add the done command to todo.sh. done N removes task number N from the file and prints removed: followed by the task text. Tasks are numbered as list shows them, so after task 1 is removed, the task that was number 2 becomes number 1.",
          "Test it by adding two tasks, running done 1, and then listing the file."
        ],
        "hint": "Read the text of line N with sed -n and the N followed by p form, print it, and then delete line N with sed -i and the N followed by d form.",
        "check": "f=/workspace/todo.sh\n[ -f \"$f\" ] || { echo \"todo.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nexport TODO_FILE=\"$d/t.txt\"\nbash \"$f\" add buy milk || { echo \"add buy milk failed\"; exit 1; }\nbash \"$f\" add call mom || { echo \"add call mom failed\"; exit 1; }\nout=$(bash \"$f\" done 1 2>&1) || { echo \"done 1 failed\"; exit 1; }\n[ \"$out\" = \"removed: buy milk\" ] || { echo \"done 1 printed: $out\"; exit 1; }\nout=$(bash \"$f\" list 2>&1) || { echo \"list failed after done\"; exit 1; }\n[ \"$out\" = \"1. call mom\" ] || { echo \"list after done printed: $out\"; exit 1; }\n"
      },
      {
        "id": "usage-and-errors",
        "title": "Report usage and bad task numbers",
        "instructions": [
          "Finish todo.sh with its error behavior. A missing or unknown command prints usage: todo.sh add TEXT... | list | done N to standard error and exits with status 2. done with a value that is not a positive whole number is a usage error with status 2. done with a number that has no task prints no task N to standard error and exits with status 1.",
          "Test each case: no arguments, the unknown command frob, done 9 when only two tasks exist, and done x. Also confirm that done 1 still works."
        ],
        "hint": "Check the command with case first, and use a regular expression test on the task number. An empty result from sed means that no such task exists.",
        "check": "f=/workspace/todo.sh\n[ -f \"$f\" ] || { echo \"todo.sh does not exist\"; exit 1; }\nd=$(mktemp -d) || exit 1\ntrap 'rm -rf \"$d\"' EXIT\nexport TODO_FILE=\"$d/t.txt\"\nbash \"$f\" add buy milk || { echo \"add buy milk failed\"; exit 1; }\nbash \"$f\" add call mom || { echo \"add call mom failed\"; exit 1; }\nout=$(bash \"$f\" list 2>&1) || { echo \"list failed\"; exit 1; }\n[ \"$out\" = \"$(printf '1. buy milk\\n2. call mom')\" ] || { echo \"list printed: $out\"; exit 1; }\nst=0; bash \"$f\" >/dev/null 2>&1 || st=$?\n[ \"$st\" -eq 2 ] || { echo \"no command should exit with status 2, got $st\"; exit 1; }\nst=0; bash \"$f\" frob >/dev/null 2>&1 || st=$?\n[ \"$st\" -eq 2 ] || { echo \"an unknown command should exit with status 2, got $st\"; exit 1; }\nst=0; bash \"$f\" done 9 >/dev/null 2>/tmp/todo.err || st=$?\n[ \"$st\" -eq 1 ] || { echo \"done 9 should exit with status 1, got $st\"; exit 1; }\n[ -s /tmp/todo.err ] || { echo \"done 9 should write an error to standard error\"; exit 1; }\nst=0; bash \"$f\" done x >/dev/null 2>&1 || st=$?\n[ \"$st\" -eq 2 ] || { echo \"done x should exit with status 2, got $st\"; exit 1; }\nout=$(bash \"$f\" done 1 2>&1) || { echo \"done 1 should still work\"; exit 1; }\n[ \"$out\" = \"removed: buy milk\" ] || { echo \"done 1 printed: $out\"; exit 1; }\n"
      }
    ]
  },

  "defining-functions-and-return-values": {
    "title": "Write and test a function file",
    "summary": "Put functions in a file, source it in a fresh shell, and check their output and return status.",
    "steps": [
      {
        "id": "greet",
        "title": "Define greet",
        "instructions": [
          "Functions are most useful when they live in a file that other scripts can source. Create funcs.sh in your home directory, which is /workspace, and define a function named greet that prints hello followed by its first argument. You can paste this block:",
          "```bash\ncat > funcs.sh <<'EOF'\ngreet() {\n  echo \"hello $1\"\n}\nEOF\n```",
          "Then test it in a fresh shell with bash -c '. ./funcs.sh; greet World'."
        ],
        "hint": "The function must print the text. Sourcing the file must not print anything, and the name must be exactly greet.",
        "check": "out=$(bash -c '. /workspace/funcs.sh; greet World' 2>/dev/null) || { echo \"funcs.sh must define greet\"; exit 1; }\n[ \"$out\" = \"hello World\" ] || { echo \"greet World should print: hello World\"; exit 1; }"
      },
      {
        "id": "returns",
        "title": "Add an is_even function",
        "instructions": [
          "Append a second function, is_even, to the same file. It must return status 0 when its argument is even and status 1 when it is odd. Use >> so greet stays in the file:",
          "```bash\ncat >> funcs.sh <<'EOF'\nis_even() {\n  if (( $1 % 2 == 0 )); then return 0; fi\n  return 1\n}\nEOF\n```"
        ],
        "hint": "Use return with a number, or make the arithmetic test (( $1 % 2 == 0 )) the last command of the function.",
        "check": "bash -c '. /workspace/funcs.sh; is_even 4 && ! is_even 3' >/dev/null 2>&1 || { echo \"is_even 4 must succeed and is_even 3 must fail\"; exit 1; }\nbash -c '. /workspace/funcs.sh; greet ok' 2>/dev/null | grep -qx \"hello ok\" || { echo \"greet must still print hello ok\"; exit 1; }"
      }
    ]
  },

  "local-variables-and-scope": {
    "title": "Prove the scope of local",
    "summary": "Write a script that shows a local variable shadowing a global one, then capture a real error from local at top level.",
    "steps": [
      {
        "id": "scope-script",
        "title": "Write the scope script",
        "instructions": [
          "Create scope.sh in /workspace. It sets a global x, defines show to print x, and defines set_local to declare a local x and call show. The last line prints the global value again:",
          "```bash\ncat > scope.sh <<'EOF'\nx=global\nshow() { echo \"show: x=$x\"; }\nset_local() { local x=local; show; }\nset_local\necho \"after: x=$x\"\nEOF\n```",
          "Run bash scope.sh and confirm the two lines match what you expect."
        ],
        "hint": "The line inside set_local must use the word local, so the function's own x hides the global one while show runs.",
        "check": "out=$(bash /workspace/scope.sh 2>&1) || { echo \"scope.sh must run without errors\"; exit 1; }\n[ \"$out\" = \"$(printf 'show: x=local\\nafter: x=global')\" ] || { echo \"scope.sh printed the wrong lines: $out\"; exit 1; }"
      },
      {
        "id": "local-error",
        "title": "Capture the error from local",
        "instructions": [
          "Run local at the top level of a bash -c command and save its error message to err.txt in /workspace. The message comes from bash, so keep the stderr redirection:",
          "```bash\nbash -c 'local y=1' 2> err.txt\n```",
          "Open err.txt and find the words can only be used in a function."
        ],
        "hint": "Redirect standard error with 2> err.txt. Standard output is empty here, so you only need the error stream.",
        "check": "grep -q \"can only be used in a function\" /workspace/err.txt 2>/dev/null || { echo \"err.txt should contain the local error message\"; exit 1; }"
      }
    ]
  },

  "indexed-arrays": {
    "title": "Build and index an array",
    "summary": "Write an array script with quoted expansion, then a sparse array script with a gap in its indices.",
    "steps": [
      {
        "id": "array-script",
        "title": "Quote the array expansion",
        "instructions": [
          "Create arr.sh in /workspace. It declares an array with three elements, one of which contains a space. It prints the count and then each element in its own bracketed line:",
          "```bash\ncat > arr.sh <<'EOF'\nfruits=(apple \"red delicious\" cherry)\necho \"count=${#fruits[@]}\"\nprintf \"[%s]\\n\" \"${fruits[@]}\"\nEOF\n```",
          "Run bash arr.sh and check that red delicious stays on one line."
        ],
        "hint": "Use the quoted at-sign form inside the printf call so each element stays one argument.",
        "check": "out=$(bash /workspace/arr.sh 2>&1) || { echo \"arr.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'count=3\\n[apple]\\n[red delicious]\\n[cherry]')\" ] || { echo \"arr.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "sparse",
        "title": "Make the array sparse",
        "instructions": [
          "Create sparse.sh in /workspace. It builds the same three fruits, then sets index 10 to kiwi, and prints the element count followed by the list of set indices:",
          "```bash\ncat > sparse.sh <<'EOF'\nfruits=(apple \"red delicious\" cherry)\nfruits[10]=kiwi\necho \"${#fruits[@]}\"\necho \"${!fruits[@]}\"\nEOF\n```"
        ],
        "hint": "The index list comes from the expansion with an exclamation mark before the name. It prints the set indices, not the values.",
        "check": "out=$(bash /workspace/sparse.sh 2>&1) || { echo \"sparse.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf '4\\n0 1 2 10')\" ] || { echo \"sparse.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "associative-arrays": {
    "title": "Map keys to values",
    "summary": "Build a sorted map from keys to values, then handle a key that contains a space.",
    "steps": [
      {
        "id": "map",
        "title": "Print a sorted map",
        "instructions": [
          "Create map.sh in /workspace. It declares an associative array, sets apple to red and lime to green, and prints each key with its value in sorted key order:",
          "```bash\ncat > map.sh <<'EOF'\ndeclare -A color\ncolor[apple]=red\ncolor[lime]=green\nfor k in $(printf \"%s\\n\" \"${!color[@]}\" | sort); do\n  echo \"$k=${color[$k]}\"\ndone\nEOF\n```"
        ],
        "hint": "The declare -A line must come first. Without it, bash does not store the string keys.",
        "check": "out=$(bash /workspace/map.sh 2>&1) || { echo \"map.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'apple=red\\nlime=green')\" ] || { echo \"map.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "spaces",
        "title": "Quote a key with a space",
        "instructions": [
          "Create map2.sh in /workspace. It stores apple as red and the key light green as pale. It prints the number of entries, then the value of the light green key through a quoted variable:",
          "```bash\ncat > map2.sh <<'EOF'\ndeclare -A color\ncolor[apple]=red\ncolor[\"light green\"]=pale\necho \"count=${#color[@]}\"\nv=\"${color[\"light green\"]}\"\necho \"light green=$v\"\nEOF\n```"
        ],
        "hint": "Put the key in double quotes inside the subscript so the space does not split it.",
        "check": "out=$(bash /workspace/map2.sh 2>&1) || { echo \"map2.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'count=2\\nlight green=pale')\" ] || { echo \"map2.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "defaults-and-alternates": {
    "title": "Defaults, alternates and required values",
    "summary": "Use the default and alternate forms, then make a script refuse to run without a required variable.",
    "steps": [
      {
        "id": "defaults",
        "title": "Write the default and alternate lines",
        "instructions": [
          "Create defaults.sh in /workspace. Unset name, then print hello with a default of world. Set name to the empty string and print an empty fallback. Set name to Ana and print yes through the alternate form:",
          "```bash\ncat > defaults.sh <<'EOF'\nunset name\necho \"hello ${name:-world}\"\nname=\"\"\necho \"empty: ${name:-fallback}\"\nname=Ana\necho \"set: ${name:+yes}\"\nEOF\n```"
        ],
        "hint": "The colon forms treat the empty string the same as unset. Use :- for the default and :+ for the alternate.",
        "check": "out=$(bash /workspace/defaults.sh 2>&1) || { echo \"defaults.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'hello world\\nempty: fallback\\nset: yes')\" ] || { echo \"defaults.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "required",
        "title": "Require DEPLOY_ENV",
        "instructions": [
          "Create required.sh in /workspace. It must stop with the message DEPLOY_ENV must be set when the variable is missing, and otherwise print deploying to followed by the value:",
          "```bash\ncat > required.sh <<'EOF'\n: \"${DEPLOY_ENV:?DEPLOY_ENV must be set}\"\necho \"deploying to $DEPLOY_ENV\"\nEOF\n```",
          "Test it once with env -u DEPLOY_ENV bash required.sh and once with env DEPLOY_ENV=prod bash required.sh."
        ],
        "hint": "The error form does the work. The colon command at the start consumes the expansion without printing it.",
        "check": "if env -u DEPLOY_ENV bash /workspace/required.sh >/tmp/req.out 2>/tmp/req.err; then echo \"required.sh must fail when DEPLOY_ENV is unset\"; exit 1; fi\ngrep -q \"DEPLOY_ENV must be set\" /tmp/req.err || { echo \"the error must say DEPLOY_ENV must be set\"; exit 1; }\nout=$(env DEPLOY_ENV=prod bash /workspace/required.sh 2>&1) || { echo \"required.sh must succeed when DEPLOY_ENV=prod\"; exit 1; }\n[ \"$out\" = \"deploying to prod\" ] || { echo \"unexpected output: $out\"; exit 1; }"
      }
    ]
  },

  "trimming-and-substitution": {
    "title": "Trim paths and replace words",
    "summary": "Split a path with trimming forms, then replace text with the slash forms.",
    "steps": [
      {
        "id": "paths",
        "title": "Split a path",
        "instructions": [
          "Create paths.sh in /workspace. Set p to /home/user/projects/app.tar.gz, then print four results: the value after the first slash with a single number sign, the file name with a double number sign, the part before the first dot with a double percent sign, and the value without the last extension with a single percent sign:",
          "```bash\ncat > paths.sh <<'EOF'\np=/home/user/projects/app.tar.gz\necho \"${p#*/}\"\necho \"${p##*/}\"\necho \"${p%%.*}\"\necho \"${p%.*}\"\nEOF\n```"
        ],
        "hint": "The number of signs decides the match length. One sign is the shortest match and two signs are the longest.",
        "check": "out=$(bash /workspace/paths.sh 2>&1) || { echo \"paths.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'home/user/projects/app.tar.gz\\napp.tar.gz\\n/home/user/projects/app\\n/home/user/projects/app.tar')\" ] || { echo \"paths.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "replace",
        "title": "Replace words in a string",
        "instructions": [
          "Create replace.sh in /workspace. Set s to one two two. Print four results: replace the first two with 2, replace every two with 2, replace one at the start with 1, and replace two at the end with end:",
          "```bash\ncat > replace.sh <<'EOF'\ns=\"one two two\"\necho \"${s/two/2}\"\necho \"${s//two/2}\"\necho \"${s/#one/1}\"\necho \"${s/%two/end}\"\nEOF\n```"
        ],
        "hint": "A single slash replaces the first match, a double slash replaces all, and a number sign or percent sign after the first slash anchors the match.",
        "check": "out=$(bash /workspace/replace.sh 2>&1) || { echo \"replace.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'one 2 two\\none 2 2\\n1 two two\\none two end')\" ] || { echo \"replace.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "length-substrings-and-case": {
    "title": "Measure, cut and change case",
    "summary": "Use length, substring and case conversion forms on short strings.",
    "steps": [
      {
        "id": "measure",
        "title": "Measure and cut a string",
        "instructions": [
          "Create text.sh in /workspace. Set s to Hello, World. Print its length, the substring of five characters starting at position seven, the last five characters, the whole string in upper case, and in lower case:",
          "```bash\ncat > text.sh <<'EOF'\ns=\"Hello, World\"\necho \"${#s}\"\necho \"${s:7:5}\"\necho \"${s: -5}\"\necho \"${s^^}\"\necho \"${s,,}\"\nEOF\n```",
          "Use the space before the minus sign for the last-five form."
        ],
        "hint": "The offset is zero-based. The negative offset needs a space before the minus sign, or bash reads it as a default value.",
        "check": "out=$(bash /workspace/text.sh 2>&1) || { echo \"text.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf '12\\nWorld\\nWorld\\nHELLO, WORLD\\nhello, world')\" ] || { echo \"text.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "case",
        "title": "Change the case of one word",
        "instructions": [
          "Create case.sh in /workspace. Set w to hELLO. Print the value with only its first letter upper-cased, then print it with every letter toggled:",
          "```bash\ncat > case.sh <<'EOF'\nw=hELLO\necho \"${w^}\"\necho \"${w~~}\"\nEOF\n```"
        ],
        "hint": "One caret changes the first letter only. Two tildes swap the case of every letter.",
        "check": "out=$(bash /workspace/case.sh 2>&1) || { echo \"case.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'HELLO\\nHello')\" ] || { echo \"case.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "formatted-output-with-printf": {
    "title": "Print aligned columns with printf",
    "summary": "Build an aligned table, then reuse a format and store a formatted value.",
    "steps": [
      {
        "id": "table",
        "title": "Print an aligned table",
        "instructions": [
          "Create table.sh in /workspace. Print a header row with name left-aligned in eight columns and qty right-aligned in five, separated by a bar. Then print two rows, apple with 3 and pear with 12, using the same widths:",
          "```bash\ncat > table.sh <<'EOF'\nprintf \"%-8s|%5s\\n\" name qty\nprintf \"%-8s|%5d\\n\" apple 3 pear 12\nEOF\n```"
        ],
        "hint": "Use %-8s for left-aligned text and %5d for a right-aligned number. The format is reused for each row.",
        "check": "out=$(bash /workspace/table.sh 2>&1) || { echo \"table.sh must run\"; exit 1; }\n[ \"$out\" = \"$(printf 'name    |  qty\\napple   |    3\\npear    |   12')\" ] || { echo \"table.sh printed: $out\"; exit 1; }"
      },
      {
        "id": "reuse",
        "title": "Reuse a format and quote a value",
        "instructions": [
          "Create fmt.sh in /workspace. Print the pairs a-b and c-d with one format. Store 3.14159 in a variable named line, formatted as five characters wide with one decimal and zero padding, and print it. Finally print the value two words with %q:",
          "```bash\ncat > fmt.sh <<'EOF'\nprintf \"%s-%s\\n\" a b c d\nprintf -v line \"%05.1f\" 3.14159\necho \"$line\"\nprintf \"%q\\n\" \"a b\"\nEOF\n```"
        ],
        "hint": "printf -v stores the result in a variable. %q prints a space as a backslash followed by a space.",
        "check": "cat > /tmp/fmt.exp <<'EOF'\na-b\nc-d\n003.1\na\\ b\nEOF\nbash /workspace/fmt.sh > /tmp/fmt.out 2>&1 || { echo \"fmt.sh must run\"; exit 1; }\ndiff /tmp/fmt.exp /tmp/fmt.out >/dev/null || { echo \"fmt.sh output differs from the expected four lines\"; exit 1; }"
      }
    ]
  },

  "build-ini-config-parser": {
    "title": "Build an INI parser",
    "summary": "Write the parser, then test it on a file with comments, spaces, equals signs and no final newline.",
    "steps": [
      {
        "id": "parse-basic",
        "title": "Parse a simple INI file",
        "instructions": [
          "The file app.ini is already in /workspace. Write ini.sh, a script that takes a file name and prints one section.key=value line for each setting. Use the reference solution in the build unit as your guide and write the script with a heredoc. Then run bash ini.sh app.ini and compare the output to the spec.",
          "The three lines should be server.host=127.0.0.1, server.port=8080 and db.name=app data."
        ],
        "hint": "Read the file with while IFS= read -r line || [[ -n $line ]]. Skip blank lines and lines that start with a hash or semicolon after trimming, and print the section and key as one line.",
        "setup": "cat > /workspace/app.ini <<'EOF'\n# sample\n[server]\nhost = 127.0.0.1\nport=8080\n; comment\n[db]\nname = app data\nEOF",
        "check": "bash /workspace/ini.sh /workspace/app.ini > /tmp/ini1.out 2>&1 || { echo \"ini.sh must run on app.ini\"; exit 1; }\n[ \"$(cat /tmp/ini1.out)\" = \"$(printf 'server.host=127.0.0.1\\nserver.port=8080\\ndb.name=app data')\" ] || { echo \"ini.sh printed the wrong lines\"; exit 1; }"
      },
      {
        "id": "messy",
        "title": "Handle messy input",
        "instructions": [
          "Run your ini.sh on messy.ini, which is in /workspace. It has an indented comment, spaces around keys and values, a value that contains an equals sign, a line without an equals sign, and a final line with no newline after it.",
          "The output must be web.name=site, web.path=/a=b and empty.last=final, in that order. Lines without an equals sign must be skipped, not printed."
        ],
        "hint": "Trim each line first, so an indented comment is recognized. Split only on the first equals sign with ${line%%=*} and ${line#*=}, and keep the last line by testing read with || [[ -n $line ]].",
        "setup": "printf '  ; indented comment\\n[web]\\n  name   =   site   \\npath=/a=b\\n[empty]\\nnoequals line\\nlast = final' > /workspace/messy.ini",
        "check": "bash /workspace/ini.sh /workspace/messy.ini > /tmp/ini2.out 2>&1 || { echo \"ini.sh must run on messy.ini\"; exit 1; }\n[ \"$(cat /tmp/ini2.out)\" = \"$(printf 'web.name=site\\nweb.path=/a=b\\nempty.last=final')\" ] || { echo \"ini.sh printed: $(cat /tmp/ini2.out)\"; exit 1; }"
      }
    ]
  },

  "errexit-nounset-pipefail": {
    "title": "Make scripts stop on errors",
    "summary": "Write two scripts, one that stops on a failed pipeline and one that stops on an unset variable.",
    "steps": [
      {
        "id": "pipefail",
        "title": "Stop on a failed pipeline",
        "instructions": [
          "Create strict.sh in /workspace. Turn on errexit and pipefail with set -eo pipefail, run a pipeline whose first stage fails, and print reached end after it:",
          "```bash\ncat > strict.sh <<'EOF'\n#!/bin/bash\nset -eo pipefail\nfalse | cat\necho \"reached end\"\nEOF\n```",
          "Then run bash strict.sh and check that the script stops before the last line."
        ],
        "hint": "Without set -e the pipeline failure is reported but the script keeps going. Both options are needed to stop before reached end.",
        "check": "[ -f /workspace/strict.sh ] || { echo \"strict.sh does not exist\"; exit 1; }\ngrep -q \"pipefail\" /workspace/strict.sh || { echo \"strict.sh must set pipefail\"; exit 1; }\nbash /workspace/strict.sh > /tmp/strict.out 2>&1; st=$?\n[ \"$st\" -ne 0 ] || { echo \"strict.sh should exit with a non-zero status\"; exit 1; }\ngrep -q \"reached end\" /tmp/strict.out && { echo \"strict.sh must stop before reached end\"; exit 1; }\nexit 0"
      },
      {
        "id": "nounset",
        "title": "Stop on an unset variable",
        "instructions": [
          "Create unset.sh in /workspace. Turn on nounset with set -u, echo the value of an unset variable named NOPE, and then echo after:",
          "```bash\ncat > unset.sh <<'EOF'\n#!/bin/bash\nset -u\necho \"$NOPE\"\necho after\nEOF\n```",
          "Run it and read the error message that bash prints."
        ],
        "hint": "The error names the variable and ends with unbound variable. The line with after must not run.",
        "check": "[ -f /workspace/unset.sh ] || { echo \"unset.sh does not exist\"; exit 1; }\ngrep -q \"set -u\" /workspace/unset.sh || { echo \"unset.sh must turn on set -u\"; exit 1; }\nbash /workspace/unset.sh > /tmp/unset.out 2>&1; st=$?\n[ \"$st\" -ne 0 ] || { echo \"unset.sh should exit with a non-zero status\"; exit 1; }\ngrep -q \"unbound variable\" /tmp/unset.out || { echo \"the error should say unbound variable\"; exit 1; }\ngrep -q \"^after$\" /tmp/unset.out && { echo \"unset.sh must stop before after\"; exit 1; }\nexit 0"
      }
    ]
  },

  "when-set-e-does-not-exit": {
    "title": "Predict where set -e stops",
    "summary": "Write one script that exits on an arithmetic failure and one that survives it with a guard.",
    "steps": [
      {
        "id": "arith",
        "title": "Watch arithmetic stop a script",
        "instructions": [
          "Create arith.sh in /workspace. It turns on set -e, sets count to 0, runs the post-increment (( count++ )), and then echoes survived:",
          "```bash\ncat > arith.sh <<'EOF'\n#!/bin/bash\nset -e\ncount=0\n(( count++ ))\necho survived\nEOF\n```",
          "Run it and confirm that survived is not printed."
        ],
        "hint": "The expression count++ has the value 0 before the increment, so the arithmetic command returns status 1.",
        "check": "[ -f /workspace/arith.sh ] || { echo \"arith.sh does not exist\"; exit 1; }\ngrep -q \"set -e\" /workspace/arith.sh || { echo \"arith.sh must turn on set -e\"; exit 1; }\nout=$(bash /workspace/arith.sh 2>/dev/null); st=$?\n[ \"$st\" -ne 0 ] || { echo \"arith.sh should exit with a non-zero status\"; exit 1; }\ncase \"$out\" in *survived*) echo \"arith.sh must not print survived\"; exit 1;; esac\nexit 0"
      },
      {
        "id": "guard",
        "title": "Keep the script alive with a guard",
        "instructions": [
          "Create guard.sh in /workspace. Keep set -e and the same counter, but add || true after the post-increment. Then echo survived count followed by the value of count:",
          "```bash\ncat > guard.sh <<'EOF'\n#!/bin/bash\nset -e\ncount=0\n(( count++ )) || true\necho \"survived count=$count\"\nEOF\n```"
        ],
        "hint": "The OR with true makes the arithmetic failure expected. The counter is 1 after the increment, so the output shows count=1.",
        "check": "[ -f /workspace/guard.sh ] || { echo \"guard.sh does not exist\"; exit 1; }\ngrep -q \"|| true\" /workspace/guard.sh || { echo \"guard.sh must guard the arithmetic with || true\"; exit 1; }\nout=$(bash /workspace/guard.sh 2>&1) || { echo \"guard.sh should exit with status 0\"; exit 1; }\n[ \"$out\" = \"survived count=1\" ] || { echo \"guard.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "trap-and-cleanup": {
    "title": "Clean up on every exit",
    "summary": "Register a cleanup trap for a working directory, then keep the exit status of a script that exits with 3.",
    "steps": [
      {
        "id": "cleanup",
        "title": "Remove a directory on exit",
        "instructions": [
          "Create cleanup.sh in /workspace. It creates the directory /workspace/work.d with a file in it, registers an EXIT trap that removes the directory and prints cleaned, and then prints working:",
          "```bash\ncat > cleanup.sh <<'EOF'\n#!/bin/bash\nwork=/workspace/work.d\nmkdir -p \"$work\"\ntouch \"$work/note.txt\"\ntrap 'rm -rf \"$work\"; echo cleaned' EXIT\necho working\nEOF\n```",
          "Run it, then check that work.d no longer exists."
        ],
        "hint": "The trap must be set after the directory is created, and the removal must use the quoted variable.",
        "check": "[ -f /workspace/cleanup.sh ] || { echo \"cleanup.sh does not exist\"; exit 1; }\ngrep -q \"trap\" /workspace/cleanup.sh || { echo \"cleanup.sh must register a trap\"; exit 1; }\nout=$(bash /workspace/cleanup.sh 2>&1) || { echo \"cleanup.sh should exit with status 0\"; exit 1; }\n[ \"$out\" = \"$(printf 'working\\ncleaned')\" ] || { echo \"cleanup.sh printed: $out\"; exit 1; }\n[ ! -e /workspace/work.d ] || { echo \"work.d should be removed on exit\"; exit 1; }"
      },
      {
        "id": "status",
        "title": "Keep the exit status",
        "instructions": [
          "Create exit.sh in /workspace. Register a trap that prints bye on EXIT, then exit with status 3:",
          "```bash\ncat > exit.sh <<'EOF'\n#!/bin/bash\ntrap 'echo bye' EXIT\nexit 3\nEOF\n```",
          "Run it and check that the status is still 3 after the trap ran."
        ],
        "hint": "The trap prints bye and does not change the status. The exit command at the end sets the status.",
        "check": "[ -f /workspace/exit.sh ] || { echo \"exit.sh does not exist\"; exit 1; }\nout=$(bash /workspace/exit.sh 2>&1); st=$?\n[ \"$st\" -eq 3 ] || { echo \"exit.sh should exit with status 3, got $st\"; exit 1; }\n[ \"$out\" = \"bye\" ] || { echo \"exit.sh should print bye, printed: $out\"; exit 1; }"
      }
    ]
  },

  "temporary-files-with-mktemp": {
    "title": "Make temporary files safely",
    "summary": "Create a temporary file with mktemp and a temporary directory that a trap removes.",
    "steps": [
      {
        "id": "make-file",
        "title": "Create a temporary file",
        "instructions": [
          "Create mk.sh in /workspace. It creates a temporary file whose template is /workspace/scratch.XXXXXX, and it writes the file name into /workspace/made.txt:",
          "```bash\ncat > mk.sh <<'EOF'\n#!/bin/bash\nf=$(mktemp /workspace/scratch.XXXXXX)\necho \"$f\" > /workspace/made.txt\nEOF\n```",
          "Run it and look at the name in made.txt. The name is different on every run."
        ],
        "hint": "The X characters in the template are replaced for you. Do not write a fixed name yourself.",
        "check": "[ -f /workspace/mk.sh ] || { echo \"mk.sh does not exist\"; exit 1; }\nbash /workspace/mk.sh || { echo \"mk.sh must run\"; exit 1; }\np=$(cat /workspace/made.txt 2>/dev/null)\ncase \"$p\" in /workspace/scratch.??????) ;; *) echo \"made.txt should hold a path like /workspace/scratch.a1B2c3, got: $p\"; exit 1;; esac\n[ -f \"$p\" ] || { echo \"the named file should exist\"; exit 1; }\n[ \"$(stat -c %a \"$p\")\" = 600 ] || { echo \"the file should have mode 600\"; exit 1; }"
      },
      {
        "id": "dir",
        "title": "Use a temporary directory with a trap",
        "instructions": [
          "Create dir.sh in /workspace. It creates a temporary directory with the template /workspace/work.XXXXXX, registers a trap that removes it on exit, writes hello into a file inside it, and prints the directory name:",
          "```bash\ncat > dir.sh <<'EOF'\n#!/bin/bash\nd=$(mktemp -d /workspace/work.XXXXXX)\ntrap 'rm -rf \"$d\"' EXIT\necho hello > \"$d/note.txt\"\necho \"$d\"\nEOF\n```",
          "Run it. The directory name is printed, and the directory must be gone afterward."
        ],
        "hint": "Use mktemp -d for the directory. The trap must refer to the quoted variable so the whole path is removed.",
        "check": "[ -f /workspace/dir.sh ] || { echo \"dir.sh does not exist\"; exit 1; }\nd=$(bash /workspace/dir.sh 2>/dev/null) || { echo \"dir.sh must run\"; exit 1; }\ncase \"$d\" in /workspace/work.??????) ;; *) echo \"dir.sh should print a path like /workspace/work.a1B2c3, got: $d\"; exit 1;; esac\n[ ! -e \"$d\" ] || { echo \"the directory should be removed on exit\"; exit 1; }"
      }
    ]
  },

  "debugging-with-xtrace": {
    "title": "Trace a script with PS4 line numbers",
    "summary": "Write a script that traces itself with line numbers, then record a one-line trace in a file.",
    "steps": [
      {
        "id": "trace-file",
        "title": "Trace with line numbers",
        "instructions": [
          "Create trace.sh in /workspace. Set PS4 to a prefix that includes LINENO, turn on tracing, run an assignment and an echo, and turn tracing off:",
          "```bash\ncat > trace.sh <<'EOF'\nPS4='+ line ${LINENO}: '\nset -x\nx=1\necho \"x=$x\"\nset +x\nEOF\n```",
          "Run it with its trace sent to a file: bash trace.sh 2> trace.log."
        ],
        "hint": "The trace is written to standard error, so redirect standard error to trace.log. The prefix must come from PS4.",
        "check": "[ -f /workspace/trace.sh ] || { echo \"trace.sh does not exist\"; exit 1; }\nbash /workspace/trace.sh > /dev/null 2> /workspace/trace.log || { echo \"trace.sh must run\"; exit 1; }\ngrep -Eq '^\\+ line [0-9]+: x=1' /workspace/trace.log || { echo \"trace.log should show the assignment with a line number prefix\"; exit 1; }"
      },
      {
        "id": "trace-one",
        "title": "Trace a single command",
        "instructions": [
          "Run one command with tracing and send its trace to xtrace.log in /workspace. The command runs a shell that assigns a and echoes it:",
          "```bash\nbash -x -c 'a=5; echo $a' 2> xtrace.log\n```",
          "Open xtrace.log and find the line that shows the assignment."
        ],
        "hint": "The -x option belongs to the bash command, and the trace goes to standard error.",
        "check": "grep -Fq '+ a=5' /workspace/xtrace.log 2>/dev/null || { echo \"xtrace.log should contain the trace line + a=5\"; exit 1; }"
      }
    ]
  },

  "linting-with-shellcheck": {
    "title": "Read a syntax error and fix quoting",
    "summary": "Create a broken script, save bash -n's complaint, then write a quoted version that handles a name with a space.",
    "steps": [
      {
        "id": "broken",
        "title": "Record a syntax error",
        "instructions": [
          "Create broken.sh in /workspace with two lines: if [ 1 -eq 1 ]; then and echo yes. The if is never closed. Run bash -n on the file and save its error output to syntax.txt:",
          "```bash\nprintf '%s\\n' 'if [ 1 -eq 1 ]; then' '  echo yes' > broken.sh\nbash -n broken.sh 2> syntax.txt\n```",
          "Open syntax.txt and read the message."
        ],
        "hint": "Redirect standard error with 2> syntax.txt. The message should name the line and say syntax error.",
        "check": "grep -Fq 'if [ 1 -eq 1 ]; then' /workspace/broken.sh 2>/dev/null || { echo \"broken.sh should contain the if line\"; exit 1; }\ngrep -q \"syntax error\" /workspace/syntax.txt 2>/dev/null || { echo \"syntax.txt should contain the syntax error message\"; exit 1; }"
      },
      {
        "id": "quoted",
        "title": "Write a quoted script",
        "instructions": [
          "Create fixed.sh in /workspace. It takes its first argument into a variable named name and prints it with printf, quoting the variable:",
          "```bash\ncat > fixed.sh <<'EOF'\n#!/bin/bash\nname=$1\nprintf '%s\\n' \"$name\"\nEOF\n```",
          "Run it with the argument \"my notes.txt\". It must print one line with the whole name."
        ],
        "hint": "Quote the variable in the printf call. Without quotes, the name is split at the space and printf prints two lines.",
        "check": "[ -f /workspace/fixed.sh ] || { echo \"fixed.sh does not exist\"; exit 1; }\nbash -n /workspace/fixed.sh || { echo \"fixed.sh has a syntax error\"; exit 1; }\nout=$(bash /workspace/fixed.sh \"my notes.txt\" 2>&1) || { echo \"fixed.sh must run\"; exit 1; }\n[ \"$out\" = \"my notes.txt\" ] || { echo \"fixed.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "locking-with-flock": {
    "title": "Hold a lock and run a command under it",
    "summary": "Write a script that refuses to run while another process holds its lock, then wrap a command with flock -c.",
    "steps": [
      {
        "id": "lock-script",
        "title": "Refuse to run while locked",
        "instructions": [
          "Create lock.sh in /workspace. It opens /workspace/job.lock on file descriptor 9, takes a non-blocking lock, prints busy and exits 1 if the lock is taken, and otherwise prints locked:",
          "```bash\ncat > lock.sh <<'EOF'\n#!/bin/bash\nexec 9>/workspace/job.lock\nflock -n 9 || { echo busy; exit 1; }\necho locked\nEOF\n```",
          "Run it once, then hold the lock from another shell and run it again."
        ],
        "hint": "The exec line opens the lock file for writing on a descriptor. The flock -n call fails at once when another open file holds the lock.",
        "check": "[ -f /workspace/lock.sh ] || { echo \"lock.sh does not exist\"; exit 1; }\nout=$(bash /workspace/lock.sh 2>&1) || { echo \"lock.sh should run when the lock is free\"; exit 1; }\n[ \"$out\" = \"locked\" ] || { echo \"lock.sh should print locked, printed: $out\"; exit 1; }\nexec 8>/workspace/job.lock\nflock -x 8 || { echo \"the check could not hold the lock\"; exit 1; }\nout=$(bash /workspace/lock.sh 2>/dev/null); st=$?\n[ \"$st\" -eq 1 ] || { echo \"lock.sh should exit 1 while the lock is held, got $st\"; exit 1; }\n[ \"$out\" = \"busy\" ] || { echo \"lock.sh should print busy, printed: $out\"; exit 1; }"
      },
      {
        "id": "wrap",
        "title": "Run a command under flock -c",
        "instructions": [
          "Create wrap.sh in /workspace. Use flock with the -c option so that it runs a single echo while holding /workspace/job.lock:",
          "```bash\ncat > wrap.sh <<'EOF'\n#!/bin/bash\nflock /workspace/job.lock -c 'echo \"critical section ran\"'\nEOF\n```",
          "Run it. The lock is released when the command finishes."
        ],
        "hint": "The lock file is the first argument and -c takes the command as one quoted string.",
        "check": "[ -f /workspace/wrap.sh ] || { echo \"wrap.sh does not exist\"; exit 1; }\nout=$(bash /workspace/wrap.sh 2>&1) || { echo \"wrap.sh must run\"; exit 1; }\n[ \"$out\" = \"critical section ran\" ] || { echo \"wrap.sh printed: $out\"; exit 1; }"
      }
    ]
  },

  "portable-sh-vs-bash": {
    "title": "Write a POSIX sh script",
    "summary": "Write two scripts that use only POSIX features and run them with sh.",
    "steps": [
      {
        "id": "posix-case",
        "title": "Use case in a POSIX script",
        "instructions": [
          "Create posix.sh in /workspace. Start it with #!/bin/sh. Use a case statement that prints affirmative for yes or y, and negative for anything else:",
          "```bash\ncat > posix.sh <<'EOF'\n#!/bin/sh\ncase \"$1\" in\n  yes|y) echo affirmative ;;\n  *) echo negative ;;\nesac\nEOF\n```",
          "Run it with sh posix.sh yes and sh posix.sh no."
        ],
        "hint": "The case patterns are separated with a vertical bar. Quote the argument in the case word.",
        "check": "[ -f /workspace/posix.sh ] || { echo \"posix.sh does not exist\"; exit 1; }\n[ \"$(sh /workspace/posix.sh yes 2>&1)\" = affirmative ] || { echo \"yes should print affirmative\"; exit 1; }\n[ \"$(sh /workspace/posix.sh no 2>&1)\" = negative ] || { echo \"no should print negative\"; exit 1; }"
      },
      {
        "id": "portable-test",
        "title": "Use single brackets and $#",
        "instructions": [
          "Create count.sh in /workspace. Start it with #!/bin/sh. Count its arguments with $#, and print none when there are none, otherwise count=N. Use the single bracket test with -eq:",
          "```bash\ncat > count.sh <<'EOF'\n#!/bin/sh\nn=$#\nif [ \"$n\" -eq 0 ]; then echo none; else echo \"count=$n\"; fi\nEOF\n```",
          "Run it with no arguments and with two arguments."
        ],
        "hint": "Use [ ] instead of [[ ]], and -eq for numbers. $# is the argument count.",
        "check": "[ -f /workspace/count.sh ] || { echo \"count.sh does not exist\"; exit 1; }\n[ \"$(sh /workspace/count.sh 2>&1)\" = none ] || { echo \"no arguments should print none\"; exit 1; }\n[ \"$(sh /workspace/count.sh a b 2>&1)\" = \"count=2\" ] || { echo \"two arguments should print count=2\"; exit 1; }"
      }
    ]
  },

  "build-safe-deploy-script": {
    "title": "Build: a deploy script with rollback",
    "summary": "Write the deploy script in two stages, first switching and checking a release, then restoring the previous release when the check fails.",
    "steps": [
      {
        "id": "deploy-release",
        "title": "Switch to a healthy release",
        "instructions": [
          "Create deploy.sh in /workspace. It takes one argument, the release directory. It uses strict mode, creates /workspace/site, points /workspace/site/current at the release with ln -sfn, and checks that the release has an ok file. It prints deployed followed by the release when the file exists, and otherwise prints a health check failure to standard error and exits 1:",
          "```bash\ncat > deploy.sh <<'EOF'\n#!/usr/bin/env bash\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then echo \"deployed $release\"; exit 0; fi\necho \"health check failed for $release\" >&2\nexit 1\nEOF\n```"
        ],
        "hint": "The check uses the test form with -f on the ok file inside the release. ln -sfn replaces the link without deleting the release directory.",
        "setup": "mkdir -p /workspace/releases/r1 /workspace/releases/r2\ntouch /workspace/releases/r1/ok",
        "check": "[ -f /workspace/deploy.sh ] || { echo \"deploy.sh does not exist\"; exit 1; }\nbash /workspace/deploy.sh /workspace/releases/r1 >/dev/null 2>&1 || { echo \"a healthy release must deploy with status 0\"; exit 1; }\n[ \"$(readlink /workspace/site/current)\" = /workspace/releases/r1 ] || { echo \"current should point at r1\"; exit 1; }"
      },
      {
        "id": "rollback",
        "title": "Restore the previous release on failure",
        "instructions": [
          "Change deploy.sh so that it records the previous target of current before it switches, and restores that target when the health check fails. Print rolled back to followed by the previous target to standard error. If there was no previous target, remove the link instead. Keep the exit status 1 for a failed check.",
          "Then deploy r1 successfully and deploy r2, which has no ok file. The link must still point at r1 afterward."
        ],
        "hint": "Read the old target with readlink into a variable before ln -sfn runs. A missing link on the first deploy is expected, so add || true to that read.",
        "check": "[ -f /workspace/deploy.sh ] || { echo \"deploy.sh does not exist\"; exit 1; }\nbash /workspace/deploy.sh /workspace/releases/r1 >/dev/null 2>&1 || { echo \"a healthy release must deploy\"; exit 1; }\nif bash /workspace/deploy.sh /workspace/releases/r2 >/dev/null 2>/tmp/d2.err; then echo \"a release without ok must fail\"; exit 1; fi\ngrep -q \"rolled back\" /tmp/d2.err || { echo \"the script must report the rollback on standard error\"; exit 1; }\n[ \"$(readlink /workspace/site/current)\" = /workspace/releases/r1 ] || { echo \"current should point at r1 after the rollback\"; exit 1; }"
      }
    ]
  },

  "ip-addresses-and-interfaces": {
    "title": "Read the loopback interface",
    "summary": "Save the brief listing of lo and extract its prefix from the address field.",
    "steps": [
      {
        "id": "brief",
        "title": "Save the loopback listing",
        "instructions": [
          "Create ipbrief.txt in /workspace with the brief address listing for the loopback interface only. Use the -br flag with the interface name lo:",
          "```bash\nip -br addr show lo > ipbrief.txt\n```",
          "Open the file and find the address 127.0.0.1 with its prefix."
        ],
        "hint": "The interface name comes after the subcommand. The file should contain one line that starts with lo.",
        "check": "[ -f /workspace/ipbrief.txt ] || { echo \"ipbrief.txt does not exist\"; exit 1; }\ngrep -q '^lo' /workspace/ipbrief.txt || { echo \"ipbrief.txt should have a line starting with lo\"; exit 1; }\ngrep -q '127.0.0.1/8' /workspace/ipbrief.txt || { echo \"ipbrief.txt should contain 127.0.0.1/8\"; exit 1; }"
      },
      {
        "id": "prefix",
        "title": "Extract the IPv4 prefix",
        "instructions": [
          "Write prefix.txt in /workspace containing only the IPv4 address of lo with its prefix length. Print the IPv4 address in one-line form with -o and -4, and keep the fourth field with awk:",
          "```bash\nip -o -4 addr show lo | awk '{print $4}' > prefix.txt\n```"
        ],
        "hint": "The -o flag puts each address on one line. In that line, the fourth field is the address with its prefix.",
        "check": "[ -f /workspace/prefix.txt ] || { echo \"prefix.txt does not exist\"; exit 1; }\n[ \"$(cat /workspace/prefix.txt)\" = \"127.0.0.1/8\" ] || { echo \"prefix.txt should contain 127.0.0.1/8, got: $(cat /workspace/prefix.txt)\"; exit 1; }"
      }
    ]
  },

  "routes-and-dns-resolution": {
    "title": "Save a name lookup and the route header",
    "summary": "Record the local name lookup and the column names of the kernel route table.",
    "steps": [
      {
        "id": "lookup",
        "title": "Save the localhost lookup",
        "instructions": [
          "Create lookup.txt in /workspace with the result of looking up localhost through the system resolver, using getent hosts:",
          "```bash\ngetent hosts localhost > lookup.txt\n```",
          "Open the file. It shows the loopback address or addresses for localhost."
        ],
        "hint": "getent uses the same name service order that programs use, so it is the honest test. The file must contain the word localhost.",
        "check": "[ -f /workspace/lookup.txt ] || { echo \"lookup.txt does not exist\"; exit 1; }\ngrep -q 'localhost' /workspace/lookup.txt || { echo \"lookup.txt should contain localhost\"; exit 1; }"
      },
      {
        "id": "routefile",
        "title": "Save the route column names",
        "instructions": [
          "Create route-header.txt in /workspace with the first line of the kernel route table, which is the header that names the columns:",
          "```bash\nhead -1 /proc/net/route > route-header.txt\n```"
        ],
        "hint": "The first line of /proc/net/route is the column header. It is the only line you need.",
        "check": "[ -f /workspace/route-header.txt ] || { echo \"route-header.txt does not exist\"; exit 1; }\ngrep -q 'Destination' /workspace/route-header.txt || { echo \"route-header.txt should contain the Destination column name\"; exit 1; }"
      }
    ]
  },

  "sockets-and-ports-with-ss": {
    "title": "Save a socket table and test a port",
    "summary": "Record the TCP socket listing with ss and save the status of a connection to a closed port.",
    "steps": [
      {
        "id": "ss-header",
        "title": "Save the TCP socket listing",
        "instructions": [
          "Create sockets.txt in /workspace with all TCP sockets, printed with numeric addresses. Use ss with the -t, -a, and -n flags:",
          "```bash\nss -tan > sockets.txt\n```",
          "The first line of the file is the header with the column names."
        ],
        "hint": "The flags are -t for TCP, -a for all states, and -n for numbers. The header begins with State.",
        "check": "[ -f /workspace/sockets.txt ] || { echo \"sockets.txt does not exist\"; exit 1; }\nhead -1 /workspace/sockets.txt | grep -q '^State' || { echo \"the first line of sockets.txt should be the State header\"; exit 1; }"
      },
      {
        "id": "refused",
        "title": "Record a refused connection",
        "instructions": [
          "Create refused.txt in /workspace with the exit status of a bash connection to 127.0.0.1 port 9999. Nothing listens on that port, so the status is not zero:",
          "```bash\nbash -c 'exec 3<>/dev/tcp/127.0.0.1/9999' 2>/dev/null; echo $? > refused.txt\n```"
        ],
        "hint": "The $? after the bash command is the status of the connection attempt. Write it to refused.txt.",
        "check": "[ -f /workspace/refused.txt ] || { echo \"refused.txt does not exist\"; exit 1; }\n[ \"$(cat /workspace/refused.txt)\" = 1 ] || { echo \"refused.txt should contain 1, got: $(cat /workspace/refused.txt)\"; exit 1; }"
      }
    ]
  },

  "http-from-the-shell-with-curl": {
    "title": "Read a status code and write a request",
    "summary": "Pull the status code out of a saved response and write a raw HTTP request with CRLF line endings.",
    "steps": [
      {
        "id": "status-code",
        "title": "Extract the status code",
        "instructions": [
          "The file response.txt in /workspace holds a saved HTTP response. Write its status code to status.txt, using head to take the first line and awk to print the second field:",
          "```bash\nhead -1 response.txt | awk '{print $2}' > status.txt\n```"
        ],
        "hint": "The first line is the status line. The second whitespace-separated field is the code.",
        "setup": "printf 'HTTP/1.1 404 Not Found\\r\\nContent-Type: text/plain\\r\\n\\r\\nnot here\\r\\n' > /workspace/response.txt",
        "check": "[ -f /workspace/status.txt ] || { echo \"status.txt does not exist\"; exit 1; }\n[ \"$(cat /workspace/status.txt)\" = 404 ] || { echo \"status.txt should contain 404, got: $(cat /workspace/status.txt)\"; exit 1; }"
      },
      {
        "id": "request-file",
        "title": "Write a raw HTTP request",
        "instructions": [
          "Create request.txt in /workspace containing this HTTP/1.1 request. Every line ends with CRLF, and a blank line ends the headers. Use printf with \\r\\n escapes:",
          "```bash\nprintf 'GET / HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n' > request.txt\n```",
          "Count the carriage returns to check your work. There should be four."
        ],
        "hint": "Each escape \\r is one carriage return. The request has a request line, two headers, and a blank line, so four lines end with CRLF.",
        "check": "[ -f /workspace/request.txt ] || { echo \"request.txt does not exist\"; exit 1; }\ngrep -q '^GET / HTTP/1.1' /workspace/request.txt || { echo \"request.txt should start with GET / HTTP/1.1\"; exit 1; }\ngrep -q 'Host: localhost' /workspace/request.txt || { echo \"request.txt should have a Host header\"; exit 1; }\n[ \"$(tr -cd '\\r' < /workspace/request.txt | wc -c)\" -eq 4 ] || { echo \"request.txt should have four carriage returns\"; exit 1; }"
      }
    ]
  },

  "raw-tcp-with-netcat": {
    "title": "Send bytes through a local listener",
    "summary": "Start a short listener, send a line through it, and then send a file's contents.",
    "steps": [
      {
        "id": "exchange",
        "title": "Send hello through a listener",
        "instructions": [
          "Start a BusyBox netcat listener on port 9124 under timeout, writing what it receives to received.txt. Then send the word hello to that port from a second command. Use this sequence:",
          "```bash\ntimeout 5 busybox nc -l -p 9124 > received.txt &\nsleep 1\nprintf 'hello\\n' | busybox nc 127.0.0.1 9124\nsleep 1\n```",
          "Then read received.txt."
        ],
        "hint": "Start the listener before the client. The sleep gives the listener time to open the port.",
        "check": "[ -f /workspace/received.txt ] || { echo \"received.txt does not exist\"; exit 1; }\n[ \"$(cat /workspace/received.txt)\" = hello ] || { echo \"received.txt should contain hello, got: $(cat /workspace/received.txt)\"; exit 1; }"
      },
      {
        "id": "send-file",
        "title": "Send a file through netcat",
        "instructions": [
          "The file note.txt is in /workspace. Start a listener on port 9125 under timeout that writes to recv2.txt, then send the contents of note.txt to that port by giving the file as standard input to netcat:",
          "```bash\ntimeout 5 busybox nc -l -p 9125 > recv2.txt &\nsleep 1\nbusybox nc 127.0.0.1 9125 < note.txt\nsleep 1\n```"
        ],
        "hint": "The redirection with < feeds the file to netcat as standard input, and netcat sends it as the bytes of the connection.",
        "setup": "printf 'from a file\\n' > /workspace/note.txt",
        "check": "[ -f /workspace/recv2.txt ] || { echo \"recv2.txt does not exist\"; exit 1; }\n[ \"$(cat /workspace/recv2.txt)\" = \"from a file\" ] || { echo \"recv2.txt should contain the note, got: $(cat /workspace/recv2.txt)\"; exit 1; }"
      }
    ]
  },

  "ssh-keys-and-config": {
    "title": "Write an ssh config file",
    "summary": "Create the .ssh directory and a config file with a host alias, then list the aliases.",
    "steps": [
      {
        "id": "config",
        "title": "Write a host alias",
        "instructions": [
          "Create the directory .ssh in /workspace with owner-only permissions, then write the file .ssh/config with a host block named devbox. Set the file mode to 600:",
          "```bash\nmkdir -p .ssh\nchmod 700 .ssh\ncat > .ssh/config <<'EOF'\nHost devbox\n  HostName 203.0.113.10\n  User deploy\n  IdentityFile ~/.ssh/id_ed25519\n  IdentitiesOnly yes\nEOF\nchmod 600 .ssh/config\n```"
        ],
        "hint": "The Host line starts the block, and the indented lines below it are its options. The file mode must be 600.",
        "check": "[ -f /workspace/.ssh/config ] || { echo \".ssh/config does not exist\"; exit 1; }\ngrep -qx 'Host devbox' /workspace/.ssh/config || { echo \"the config should have a Host devbox line\"; exit 1; }\ngrep -q 'HostName 203.0.113.10' /workspace/.ssh/config || { echo \"the config should have the HostName line\"; exit 1; }\n[ \"$(stat -c %a /workspace/.ssh/config)\" = 600 ] || { echo \"the config should have mode 600\"; exit 1; }"
      },
      {
        "id": "aliases",
        "title": "List the host aliases",
        "instructions": [
          "Add a second host block named staging to .ssh/config, with HostName 203.0.113.11. Then write the host aliases, one per line, to hosts.txt in /workspace. Use grep and awk to read the Host lines:",
          "```bash\ngrep '^Host ' .ssh/config | awk '{print $2}' > hosts.txt\n```"
        ],
        "hint": "Keep the Host lines at the start of each line, with no indentation, so grep can find them.",
        "check": "grep -qx 'Host staging' /workspace/.ssh/config || { echo \"the config should have a Host staging line\"; exit 1; }\n[ \"$(cat /workspace/hosts.txt 2>/dev/null)\" = \"$(printf 'devbox\\nstaging')\" ] || { echo \"hosts.txt should list devbox and staging\"; exit 1; }"
      }
    ]
  },

  "copying-over-ssh": {
    "title": "Copy a tree with a tar pipe",
    "summary": "Copy a directory tree through a pipe, then compare the two trees with diff -r.",
    "steps": [
      {
        "id": "pipe-copy",
        "title": "Copy a tree through a pipe",
        "instructions": [
          "Create the directory dst in /workspace and copy the tree src into it with a pipe between two tar commands. The first tar reads src and writes an archive to standard output, and the second tar extracts it into dst:",
          "```bash\nmkdir dst\ntar -C src -cf - . | tar -C dst -xf -\n```"
        ],
        "hint": "The dash after -f means standard output on the first tar and standard input on the second. The -C option changes into the directory first.",
        "setup": "mkdir -p /workspace/src/sub\nprintf 'alpha\\n' > /workspace/src/a.txt\nprintf 'beta\\n' > /workspace/src/sub/b.txt",
        "check": "cmp -s /workspace/src/a.txt /workspace/dst/a.txt || { echo \"dst/a.txt should match src/a.txt\"; exit 1; }\ncmp -s /workspace/src/sub/b.txt /workspace/dst/sub/b.txt || { echo \"dst/sub/b.txt should match src/sub/b.txt\"; exit 1; }"
      },
      {
        "id": "verify",
        "title": "Compare the two trees",
        "instructions": [
          "Compare src and dst with diff -r. If the comparison succeeds, write identical to verify.txt in /workspace. Use the && operator so the file is written only on success:",
          "```bash\ncd /workspace && diff -r src dst && echo identical > verify.txt\n```"
        ],
        "hint": "diff -r exits with status 0 when the trees match, so the echo runs only then.",
        "check": "[ \"$(cat /workspace/verify.txt 2>/dev/null)\" = identical ] || { echo \"verify.txt should contain identical\"; exit 1; }"
      }
    ]
  },

  "packet-filtering-basics": {
    "title": "Model an allowlist in a script",
    "summary": "Write a script that accepts two ports and drops the rest, then record the decision for four ports.",
    "steps": [
      {
        "id": "allow",
        "title": "Write the allowlist script",
        "instructions": [
          "Create allow.sh in /workspace. It takes one port as its argument and prints ACCEPT for ports 22 and 443, and DROP for every other port. Use a case statement with the first matching pattern deciding the answer:",
          "```bash\ncat > allow.sh <<'EOF'\n#!/bin/bash\ncase \"$1\" in\n  22|443) echo ACCEPT ;;\n  *) echo DROP ;;\nesac\nEOF\n```",
          "Run bash allow.sh 22 and bash allow.sh 80 to test it."
        ],
        "hint": "The alternatives in a case pattern are separated with a vertical bar. The default pattern is a star.",
        "check": "[ -f /workspace/allow.sh ] || { echo \"allow.sh does not exist\"; exit 1; }\n[ \"$(bash /workspace/allow.sh 22)\" = ACCEPT ] || { echo \"port 22 should be ACCEPT\"; exit 1; }\n[ \"$(bash /workspace/allow.sh 443)\" = ACCEPT ] || { echo \"port 443 should be ACCEPT\"; exit 1; }\n[ \"$(bash /workspace/allow.sh 80)\" = DROP ] || { echo \"port 80 should be DROP\"; exit 1; }"
      },
      {
        "id": "table",
        "title": "Record decisions for four ports",
        "instructions": [
          "Run allow.sh for ports 22, 80, 443, and 8080, and write one line per port to table.txt in /workspace. Each line holds the port, a space, and the decision:",
          "```bash\nfor p in 22 80 443 8080; do echo \"$p $(bash allow.sh $p)\"; done > table.txt\n```"
        ],
        "hint": "Run the loop from /workspace, so that allow.sh is found in the current directory.",
        "check": "[ \"$(cat /workspace/table.txt 2>/dev/null)\" = \"$(printf '22 ACCEPT\\n80 DROP\\n443 ACCEPT\\n8080 DROP')\" ] || { echo \"table.txt should list the four decisions in order\"; exit 1; }"
      }
    ]
  },

  "build-port-health-checker": {
    "title": "Build: a port health checker",
    "summary": "Write a checker for one port first, then extend it to many ports with a usage message and the right exit statuses.",
    "steps": [
      {
        "id": "one-port",
        "title": "Check one port",
        "instructions": [
          "Create portcheck.sh in /workspace. It takes one port number as its argument. It tries to connect to 127.0.0.1 on that port within one second, prints the port and open when the connection works and the port and closed when it does not, and exits 0 for open and 1 for closed:",
          "```bash\ncat > portcheck.sh <<'EOF'\n#!/usr/bin/env bash\nport=$1\nif timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n  echo \"$port open\"\n  exit 0\nfi\necho \"$port closed\"\nexit 1\nEOF\n```"
        ],
        "hint": "The timeout command wraps a child bash that opens the /dev/tcp connection. The if statement reads the result.",
        "check": "[ -f /workspace/portcheck.sh ] || { echo \"portcheck.sh does not exist\"; exit 1; }\n(timeout 15 busybox nc -l -p 9125 </dev/null >/dev/null 2>&1 &)\nsleep 1\nout=$(bash /workspace/portcheck.sh 9125 2>&1); st=$?\n[ \"$out\" = \"9125 open\" ] && [ \"$st\" -eq 0 ] || { echo \"open port should print 9125 open with status 0, got [$out] $st\"; exit 1; }\nout=$(bash /workspace/portcheck.sh 9126 2>&1); st=$?\n[ \"$out\" = \"9126 closed\" ] && [ \"$st\" -eq 1 ] || { echo \"closed port should print 9126 closed with status 1, got [$out] $st\"; exit 1; }"
      },
      {
        "id": "many-ports",
        "title": "Check many ports with usage",
        "instructions": [
          "Replace portcheck.sh with a version that accepts any number of ports. For each port, print a line with the port and open or closed, and keep going after a closed port. Exit 1 if any port is closed, and exit 2 with a usage message on standard error when no arguments are given. Use a loop over the arguments and a status variable:",
          "```bash\n#!/usr/bin/env bash\n# Usage: portcheck.sh PORT...\nset -u\nif [ \"$#\" -eq 0 ]; then\n  echo \"usage: portcheck.sh PORT...\" >&2\n  exit 2\nfi\nstatus=0\nfor port in \"$@\"; do\n  if timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n    echo \"$port open\"\n  else\n    echo \"$port closed\"\n    status=1\n  fi\ndone\nexit \"$status\"\n```"
        ],
        "hint": "Set the status to 1 inside the loop when a port is closed, and exit with that variable at the end, so every port is still reported.",
        "check": "(timeout 15 busybox nc -l -p 9127 </dev/null >/dev/null 2>&1 &)\nsleep 1\nout=$(bash /workspace/portcheck.sh 9127 9128 2>&1); st=$?\n[ \"$out\" = \"$(printf '9127 open\\n9128 closed')\" ] || { echo \"two ports should print two lines, got [$out]\"; exit 1; }\n[ \"$st\" -eq 1 ] || { echo \"a closed port should exit 1, got $st\"; exit 1; }\nbash /workspace/portcheck.sh >/dev/null 2>&1; st=$?\n[ \"$st\" -eq 2 ] || { echo \"no arguments should exit 2, got $st\"; exit 1; }"
      }
    ]
  },

  "tracing-syscalls-with-strace": {
    "title": "Watch system calls with strace",
    "summary": "Use strace to record execve calls, count system calls, and catch a failed open.",
    "steps": [
      {
        "id": "execve-trace",
        "title": "Record the execve call",
        "instructions": [
          "Run ls under strace and keep only the execve system call. Write strace output to a file with -o so the listing and the trace do not mix on the terminal:",
          "```bash\nstrace -o execve.txt -e trace=execve ls /workspace > /dev/null\n```",
          "Open execve.txt and find the line that starts with execve(. The last line should say the process exited with 0."
        ],
        "hint": "strace writes its report to the file named after -o. The filter -e trace=execve keeps the report short.",
        "check": "[ -f execve.txt ] || { echo \"execve.txt does not exist\"; exit 1; }\ngrep -q 'execve(\"' execve.txt || { echo \"execve.txt has no execve line\"; exit 1; }\ngrep -q 'exited with 0' execve.txt || { echo \"the trace should show the process exited with 0\"; exit 1; }\nexit 0"
      },
      {
        "id": "count-calls",
        "title": "Count the system calls",
        "instructions": [
          "The -c option replaces the per-call trace with a summary table, one row for each system call and a total row at the bottom:",
          "```bash\nstrace -c -o summary.txt ls /workspace > /dev/null\n```",
          "Open summary.txt. Find the row for openat and the row labelled total."
        ],
        "hint": "Use -c, not -e. The header of the table names the columns, and the last row is labelled total.",
        "check": "[ -f summary.txt ] || { echo \"summary.txt does not exist\"; exit 1; }\ngrep -q 'syscall' summary.txt || { echo \"summary.txt should have a syscall column header\"; exit 1; }\ngrep -q 'total' summary.txt || { echo \"summary.txt should have a total row\"; exit 1; }\nexit 0"
      },
      {
        "id": "failed-call",
        "title": "Catch a failed path lookup",
        "instructions": [
          "Trace file-related calls for a path that does not exist. Send the trace to errors.txt and discard the error text that ls prints to the terminal:",
          "```bash\nstrace -o errors.txt -e trace=file ls /nope > /dev/null 2>&1\n```",
          "Search errors.txt for ENOENT. That is the error number the kernel returns when a path does not exist."
        ],
        "hint": "Each failed call ends with = -1 followed by an error name. Search for the name ENOENT.",
        "check": "[ -f errors.txt ] || { echo \"errors.txt does not exist\"; exit 1; }\ngrep -q 'ENOENT' errors.txt || { echo \"errors.txt should contain ENOENT\"; exit 1; }\nexit 0"
      }
    ]
  },

  "the-proc-filesystem": {
    "title": "Read the process view in /proc",
    "summary": "Read the status, working directory, and command line of the process that is reading them.",
    "steps": [
      {
        "id": "self-status",
        "title": "Read the status file",
        "instructions": [
          "/proc/self is a link to the directory of the process that opens it. Filter its status file for the name and user lines and save them:",
          "```bash\ngrep -E \"^(Name|Uid):\" /proc/self/status > proc-status.txt\n```",
          "Open proc-status.txt. The Name line is the program that read the file, which is grep."
        ],
        "hint": "The fields in /proc/PID/status are written as Key: value. Use a regular expression that matches both key names at the start of a line.",
        "check": "[ -f proc-status.txt ] || { echo \"proc-status.txt does not exist\"; exit 1; }\ngrep -q '^Name:' proc-status.txt || { echo \"proc-status.txt needs a Name line\"; exit 1; }\ngrep -q '^Uid:' proc-status.txt || { echo \"proc-status.txt needs a Uid line\"; exit 1; }\nexit 0"
      },
      {
        "id": "self-cwd",
        "title": "Read the working directory link",
        "instructions": [
          "The cwd entry in /proc/PID is a link to the directory the process is working in. Read it with readlink:",
          "```bash\nreadlink /proc/self/cwd > cwd.txt\n```",
          "Open cwd.txt. It should contain the directory you started in."
        ],
        "hint": "readlink prints the target of a symbolic link. The process that runs readlink is the one whose cwd it reads.",
        "check": "[ -f cwd.txt ] || { echo \"cwd.txt does not exist\"; exit 1; }\n[ \"$(cat cwd.txt)\" = \"/workspace\" ] || { echo \"cwd.txt should contain /workspace\"; exit 1; }\nexit 0"
      },
      {
        "id": "self-cmdline",
        "title": "Read the command line",
        "instructions": [
          "The cmdline file stores the arguments of a process separated by NUL bytes. Translate the NUL bytes to spaces so the file is readable:",
          "```bash\ncat /proc/self/cmdline | tr \"\\0\" \" \" > cmdline.txt\n```",
          "Open cmdline.txt. It shows the cat command that wrote it."
        ],
        "hint": "The NUL bytes are the separators. tr can map them to spaces. The file is read by cat, so its command line starts with cat.",
        "check": "[ -f cmdline.txt ] || { echo \"cmdline.txt does not exist\"; exit 1; }\ngrep -q '^cat /proc/self/cmdline' cmdline.txt || { echo \"cmdline.txt should show the cat command that read it\"; exit 1; }\nexit 0"
      }
    ]
  },

  "open-files-and-the-fd-table": {
    "title": "Inspect open file descriptors",
    "summary": "List the descriptor table, open an extra descriptor, and see how redirection order changes where errors go.",
    "steps": [
      {
        "id": "list-fds",
        "title": "List the descriptors of a process",
        "instructions": [
          "Each entry in /proc/PID/fd is a descriptor, and the name of the link is its number. Save the list of your own descriptors:",
          "```bash\nls -l /proc/self/fd > fds.txt\n```",
          "Open fds.txt. Descriptors 0, 1, and 2 are standard input, output, and error, and each one points at a file or device."
        ],
        "hint": "The number before the arrow is the descriptor. Look for the lines that end with 1 -> and 2 -> followed by a path.",
        "check": "[ -f fds.txt ] || { echo \"fds.txt does not exist\"; exit 1; }\ngrep -Eq ' 1 -> ' fds.txt || { echo \"fds.txt should list descriptor 1\"; exit 1; }\ngrep -Eq ' 2 -> ' fds.txt || { echo \"fds.txt should list descriptor 2\"; exit 1; }\nexit 0"
      },
      {
        "id": "extra-fd",
        "title": "Open descriptor 3 by hand",
        "instructions": [
          "Open a file on descriptor 3 with exec, list the descriptors while it is open, then close it:",
          "```bash\nexec 3> three.txt\nls -l /proc/self/fd > fds-with-3.txt\nexec 3>&-\n```",
          "Open fds-with-3.txt and find the line for descriptor 3. It should point at three.txt."
        ],
        "hint": "exec with only a redirection changes the descriptors of the current shell. exec 3>&- closes descriptor 3.",
        "check": "[ -f three.txt ] || { echo \"three.txt does not exist\"; exit 1; }\ngrep -q 'three.txt' fds-with-3.txt 2>/dev/null || { echo \"fds-with-3.txt should show descriptor 3 pointing at three.txt\"; exit 1; }\nexit 0"
      },
      {
        "id": "redirect-order",
        "title": "Send stdout and stderr to separate files",
        "instructions": [
          "Run ls on a missing path, sending standard output to stdout.txt and standard error to stderr.txt:",
          "```bash\nls /nope > stdout.txt 2> stderr.txt\n```",
          "The error message goes to stderr.txt and stdout.txt stays empty. Check both files."
        ],
        "hint": "Each redirection is applied to a descriptor number: > is 1 and 2> is 2. Both files are created even when ls fails.",
        "check": "[ -f stdout.txt ] && [ -f stderr.txt ] || { echo \"stdout.txt and stderr.txt must both exist\"; exit 1; }\n[ ! -s stdout.txt ] || { echo \"stdout.txt should be empty\"; exit 1; }\ngrep -q 'No such file or directory' stderr.txt || { echo \"stderr.txt should hold the error message\"; exit 1; }\nexit 0"
      }
    ]
  },

  "memory-maps-and-vmas": {
    "title": "Read the memory map of a process",
    "summary": "Save /proc/self/maps, find the shared libraries it lists, and count the executable regions.",
    "steps": [
      {
        "id": "dump-maps",
        "title": "Save the memory map",
        "instructions": [
          "Each line of /proc/PID/maps is one virtual memory area. The fields are the address range, the permissions, the offset, the device, the inode, and the path. Save the map of cat:",
          "```bash\ncat /proc/self/maps > maps.txt\n```",
          "Open maps.txt and find a line with r-xp, which is readable and executable code, and a line for [stack]."
        ],
        "hint": "The permission field has four characters: read, write, execute, and private or shared. The label [stack] marks the stack.",
        "check": "[ -f maps.txt ] || { echo \"maps.txt does not exist\"; exit 1; }\ngrep -q 'r-xp' maps.txt || { echo \"maps.txt should have a readable and executable region\"; exit 1; }\ngrep -q 'stack' maps.txt || { echo \"maps.txt should have a stack region\"; exit 1; }\nexit 0"
      },
      {
        "id": "shared-libs",
        "title": "Find the shared libraries",
        "instructions": [
          "The sixth field of each line is the path of the file that is mapped. Keep the unique paths that contain a slash and then keep the ones that name a shared object:",
          "```bash\ncat /proc/self/maps > maps.txt\nawk '{print $6}' maps.txt | grep / | sort -u > files.txt\ngrep '[.]so' files.txt\n```",
          "The lines that the last grep prints are shared libraries. Write the list to files.txt and confirm it is not empty."
        ],
        "hint": "awk prints the sixth field. Shared libraries end in .so, possibly followed by a version number.",
        "check": "[ -f files.txt ] || { echo \"files.txt does not exist\"; exit 1; }\ngrep -q '[.]so' files.txt || { echo \"files.txt should list at least one shared library\"; exit 1; }\nexit 0"
      },
      {
        "id": "exec-regions",
        "title": "Count the executable regions",
        "instructions": [
          "Count the lines in maps.txt whose permission field contains x. Save the count to exec-regions.txt:",
          "```bash\ncat /proc/self/maps > maps.txt\nawk '$2 ~ /x/' maps.txt | wc -l > exec-regions.txt\n```",
          "Open exec-regions.txt. The number should be at least 1."
        ],
        "hint": "The second field is the permission string. The pattern /x/ matches any line where that field contains the letter x.",
        "check": "[ -f exec-regions.txt ] || { echo \"exec-regions.txt does not exist\"; exit 1; }\nn=$(tr -d '[:space:]' < exec-regions.txt)\ncase \"$n\" in ''|*[!0-9]*) { echo \"exec-regions.txt should hold a number\"; exit 1; } ;; esac\n[ \"$n\" -ge 1 ] || { echo \"the count should be at least 1\"; exit 1; }\nexit 0"
      }
    ]
  },

  "namespaces-overview": {
    "title": "Look at namespaces through /proc/PID/ns",
    "summary": "List the namespace links of your shell and compare their identifiers.",
    "steps": [
      {
        "id": "list-namespaces",
        "title": "List the namespace links",
        "instructions": [
          "Each entry in /proc/PID/ns is a link. The target has the form type:[inode], where the inode number identifies one namespace instance. Save the list for your process:",
          "```bash\nls -l /proc/self/ns > namespaces.txt\n```",
          "Open namespaces.txt. You should see entries for mnt, uts, net, and pid."
        ],
        "hint": "The inode number is what matters for comparing namespaces. Two processes in the same namespace show the same number.",
        "check": "[ -f namespaces.txt ] || { echo \"namespaces.txt does not exist\"; exit 1; }\ngrep -Eq 'mnt -> mnt:[[][0-9]+[]]' namespaces.txt || { echo \"namespaces.txt should list the mnt namespace\"; exit 1; }\ngrep -Eq 'uts -> uts:[[][0-9]+[]]' namespaces.txt || { echo \"namespaces.txt should list the uts namespace\"; exit 1; }\ngrep -Eq 'pid -> pid:[[][0-9]+[]]' namespaces.txt || { echo \"namespaces.txt should list the pid namespace\"; exit 1; }\nexit 0"
      },
      {
        "id": "uts-link",
        "title": "Read one namespace link",
        "instructions": [
          "readlink prints the target of a single link. Save the UTS namespace identifier of your shell:",
          "```bash\nreadlink /proc/self/ns/uts > uts.txt\n```",
          "Open uts.txt. It should look like uts:[ followed by digits and ]."
        ],
        "hint": "Use the path /proc/self/ns/uts. The output has no spaces.",
        "check": "[ -f uts.txt ] || { echo \"uts.txt does not exist\"; exit 1; }\ngrep -Eq '^uts:[[][0-9]+[]]$' uts.txt || { echo \"uts.txt should hold one uts:[number] value\"; exit 1; }\nexit 0"
      },
      {
        "id": "all-namespaces",
        "title": "Build a table of all namespaces",
        "instructions": [
          "Loop over every entry in /proc/self/ns and write one line per namespace with its name and its identifier:",
          "```bash\nfor ns in /proc/self/ns/*; do\n  printf \"%s %s\\n\" \"$(basename \"$ns\")\" \"$(readlink \"$ns\")\"\ndone > all.txt\n```",
          "Open all.txt. It should have at least four lines."
        ],
        "hint": "basename strips the directory part from each path. The printf format puts the name, a space, and the target on each line.",
        "check": "[ -f all.txt ] || { echo \"all.txt does not exist\"; exit 1; }\nn=$(grep -cE '^[a-z]+ [a-z]+:[[][0-9]+[]]$' all.txt)\n[ \"$n\" -ge 4 ] || { echo \"all.txt should have at least four namespace lines\"; exit 1; }\nexit 0"
      }
    ]
  },

  "unshare-and-nsenter": {
    "title": "Read the help for unshare and nsenter",
    "summary": "Find the namespace flags that unshare and nsenter accept and record what happens when an unprivileged user tries one.",
    "steps": [
      {
        "id": "unshare-help",
        "title": "Read the unshare options",
        "instructions": [
          "unshare runs a program in new namespaces. Save its help text so you can read the flags it accepts:",
          "```bash\nunshare --help > unshare-help.txt 2>&1\n```",
          "Open unshare-help.txt and find the lines for --pid, --mount, and --net."
        ],
        "hint": "The --help output lists one flag per namespace type. The flags are written with two dashes.",
        "check": "[ -f unshare-help.txt ] || { echo \"unshare-help.txt does not exist\"; exit 1; }\ngrep -q -- '--pid' unshare-help.txt || { echo \"unshare-help.txt should mention --pid\"; exit 1; }\ngrep -q -- '--mount' unshare-help.txt || { echo \"unshare-help.txt should mention --mount\"; exit 1; }\ngrep -q -- '--net' unshare-help.txt || { echo \"unshare-help.txt should mention --net\"; exit 1; }\nexit 0"
      },
      {
        "id": "try-unshare",
        "title": "Record what an unprivileged try returns",
        "instructions": [
          "Try to start true in a new user namespace. Your account is unprivileged, so the kernel may refuse. Record the exit status either way:",
          "```bash\nunshare -U true 2> unshare-err.txt\necho \"status=$?\" > unshare-try.txt\n```",
          "Open unshare-try.txt. The number after status= is the result. Zero means the kernel allowed it; any other value means it refused."
        ],
        "hint": "The status line is written whether unshare works or not. The step checks that you recorded a status, not that the namespace was created.",
        "check": "[ -f unshare-try.txt ] || { echo \"unshare-try.txt does not exist\"; exit 1; }\ngrep -Eq '^status=[0-9]+$' unshare-try.txt || { echo \"unshare-try.txt should hold one status=number line\"; exit 1; }\nexit 0"
      },
      {
        "id": "nsenter-help",
        "title": "Read the nsenter options",
        "instructions": [
          "nsenter enters the namespaces of an existing process. Save its help text:",
          "```bash\nnsenter --help > nsenter-help.txt 2>&1\n```",
          "Open nsenter-help.txt and find the --target option, which takes the PID of the process to enter."
        ],
        "hint": "The -t or --target option names the process whose namespaces you want to join.",
        "check": "[ -f nsenter-help.txt ] || { echo \"nsenter-help.txt does not exist\"; exit 1; }\ngrep -q -- '--target' nsenter-help.txt || { echo \"nsenter-help.txt should mention --target\"; exit 1; }\ngrep -q -- '--net' nsenter-help.txt || { echo \"nsenter-help.txt should mention --net\"; exit 1; }\nexit 0"
      }
    ]
  },

  "cgroups-v2-basics": {
    "title": "Read cgroup membership",
    "summary": "Find the cgroup your process belongs to and read the control files of the root cgroup.",
    "steps": [
      {
        "id": "read-membership",
        "title": "Read your cgroup membership",
        "instructions": [
          "The cgroup file lists the control groups your process belongs to. With cgroups v2 there is one line that starts with 0::. Save it:",
          "```bash\ncat /proc/self/cgroup > cgroup.txt\n```",
          "Open cgroup.txt and read the path after the second colon."
        ],
        "hint": "Each line has three fields separated by colons: a hierarchy ID, the controllers, and the path.",
        "check": "[ -f cgroup.txt ] || { echo \"cgroup.txt does not exist\"; exit 1; }\ngrep -Eq '^[0-9]+:' cgroup.txt || { echo \"cgroup.txt should have at least one membership line\"; exit 1; }\nexit 0"
      },
      {
        "id": "root-controls",
        "title": "List the cgroup control files",
        "instructions": [
          "The cgroup filesystem is mounted under /sys/fs/cgroup. List its top level and save the names:",
          "```bash\nls /sys/fs/cgroup > cgroup-root.txt 2>&1\n```",
          "Open cgroup-root.txt. A v2 hierarchy has control files such as cgroup.controllers and cgroup.procs."
        ],
        "hint": "The root of a v2 hierarchy has files that begin with cgroup. The step only checks that the listing was saved.",
        "check": "[ -f cgroup-root.txt ] || { echo \"cgroup-root.txt does not exist\"; exit 1; }\n[ -s cgroup-root.txt ] || { echo \"cgroup-root.txt should not be empty\"; exit 1; }\nexit 0"
      },
      {
        "id": "write-note",
        "title": "Write a note about the path",
        "instructions": [
          "Combine the two results in one note. Take the path field from cgroup.txt and write it to note.txt with a label:",
          "```bash\npath=$(cut -d: -f3 cgroup.txt | head -n 1)\necho \"cgroup path: $path\" > note.txt\n```",
          "Open note.txt. It should begin with cgroup path:."
        ],
        "hint": "cut -d: -f3 takes the third field when the delimiter is a colon.",
        "check": "[ -f note.txt ] || { echo \"note.txt does not exist\"; exit 1; }\ngrep -q '^cgroup path: ' note.txt || { echo \"note.txt should start with cgroup path:\"; exit 1; }\nexit 0"
      }
    ]
  },

  "chroot-and-pivot-root": {
    "title": "Check the root filesystem view",
    "summary": "Try chroot as an unprivileged user, check your uid, and read the mount table.",
    "steps": [
      {
        "id": "try-chroot",
        "title": "Record a refused chroot",
        "instructions": [
          "chroot changes the root directory of a process. Only root may run it, so an unprivileged shell usually gets an error. Record the result:",
          "```bash\nchroot /workspace true 2> chroot-err.txt\necho \"status=$?\" > chroot-try.txt\n```",
          "Open chroot-try.txt. Any status line is a valid result for this step."
        ],
        "hint": "The status line is what the check reads. The error text goes to chroot-err.txt.",
        "check": "[ -f chroot-try.txt ] || { echo \"chroot-try.txt does not exist\"; exit 1; }\ngrep -Eq '^status=[0-9]+$' chroot-try.txt || { echo \"chroot-try.txt should hold one status=number line\"; exit 1; }\nexit 0"
      },
      {
        "id": "uid-check",
        "title": "Confirm you are not root",
        "instructions": [
          "The chroot step fails for a regular user. Save your numeric user ID to prove it:",
          "```bash\nid -u > uid.txt\n```",
          "Open uid.txt. It should hold a number other than 0."
        ],
        "hint": "id -u prints only the numeric user ID. Root always has ID 0.",
        "check": "[ -f uid.txt ] || { echo \"uid.txt does not exist\"; exit 1; }\nu=$(tr -d '[:space:]' < uid.txt)\ncase \"$u\" in ''|*[!0-9]*) { echo \"uid.txt should hold a number\"; exit 1; } ;; esac\n[ \"$u\" -ne 0 ] || { echo \"the lab expects an unprivileged user, not root\"; exit 1; }\nexit 0"
      },
      {
        "id": "mount-points",
        "title": "List the mount points",
        "instructions": [
          "Each line of /proc/self/mountinfo describes one mount. The fifth field is the mount point, relative to the root of your view. Save the unique mount points:",
          "```bash\nawk '{print $5}' /proc/self/mountinfo | sort -u > mount-points.txt\n```",
          "Open mount-points.txt. It should contain a line with a single slash, which is the root of your view."
        ],
        "hint": "awk counts fields from 1. The fifth field holds the mount point, and the root directory appears as a single slash.",
        "check": "[ -f mount-points.txt ] || { echo \"mount-points.txt does not exist\"; exit 1; }\ngrep -qx '/' mount-points.txt || { echo \"mount-points.txt should contain the root mount point /\"; exit 1; }\nexit 0"
      }
    ]
  },

  "build-mini-container": {
    "title": "Lay out a mini container",
    "summary": "Create a root filesystem skeleton, write a launcher script with unshare and chroot, and check its syntax.",
    "steps": [
      {
        "id": "rootfs",
        "title": "Create the root filesystem skeleton",
        "instructions": [
          "A container root needs a few directories. Create them under rootfs and give the box a hostname file:",
          "```bash\nmkdir -p rootfs/bin rootfs/proc rootfs/etc\necho mini > rootfs/etc/hostname\n```",
          "Run ls -R rootfs to confirm the directories exist."
        ],
        "hint": "mkdir -p creates the directories and their parents without complaint if they already exist.",
        "check": "[ -d rootfs/bin ] && [ -d rootfs/proc ] && [ -d rootfs/etc ] || { echo \"rootfs needs bin, proc, and etc directories\"; exit 1; }\ngrep -q 'mini' rootfs/etc/hostname || { echo \"rootfs/etc/hostname should contain mini\"; exit 1; }\nexit 0"
      },
      {
        "id": "launcher",
        "title": "Write the launcher script",
        "instructions": [
          "Write run-box.sh. It asks for new namespaces with unshare and then runs a shell inside rootfs with chroot. Running it is optional here, because an unprivileged user usually gets a permission error:",
          "```bash\ncat > run-box.sh <<'EOF'\n#!/bin/bash\nset -eu\nunshare --uts --mount --fork chroot /workspace/rootfs /bin/sh\nEOF\n```",
          "The file must mention both unshare and chroot. Keep the script readable, one command per line."
        ],
        "hint": "The file must contain the words unshare and chroot. The heredoc delimiter is quoted so nothing inside expands.",
        "check": "[ -f run-box.sh ] || { echo \"run-box.sh does not exist\"; exit 1; }\ngrep -q 'unshare' run-box.sh || { echo \"run-box.sh should call unshare\"; exit 1; }\ngrep -q 'chroot' run-box.sh || { echo \"run-box.sh should call chroot\"; exit 1; }\nbash -n run-box.sh || { echo \"run-box.sh has a syntax error\"; exit 1; }\nexit 0"
      },
      {
        "id": "syntax-check",
        "title": "Check the script without running it",
        "instructions": [
          "bash -n reads a script and reports syntax errors without running any command. Run it and save a note when it passes:",
          "```bash\nbash -n run-box.sh && echo \"syntax ok\" > syntax.txt\n```",
          "Open syntax.txt. It should say syntax ok."
        ],
        "hint": "The && runs echo only when bash -n succeeds, so the file is written only for a clean script.",
        "check": "[ -f syntax.txt ] || { echo \"syntax.txt does not exist\"; exit 1; }\ngrep -q 'syntax ok' syntax.txt || { echo \"syntax.txt should say syntax ok\"; exit 1; }\nbash -n run-box.sh || { echo \"run-box.sh has a syntax error\"; exit 1; }\nexit 0"
      }
    ]
  },

  "measuring-with-time": {
    "title": "Time commands with the time keyword",
    "summary": "Use the time keyword, change its output format with TIMEFORMAT, and switch to the POSIX format with -p.",
    "steps": [
      {
        "id": "time-keyword",
        "title": "Time a command with the keyword",
        "instructions": [
          "time is a shell keyword, not a separate program. It reports real, user, and system time on standard error. Group a short sleep and send the report to a file:",
          "```bash\n{ time sleep 1; } 2> timing.txt\n```",
          "Open timing.txt. It has three lines that start with real, user, and sys."
        ],
        "hint": "The braces group the command so that the report of time is redirected with the group. Redirection after time would also work.",
        "check": "[ -f timing.txt ] || { echo \"timing.txt does not exist\"; exit 1; }\ngrep -q '^real' timing.txt || { echo \"timing.txt should have a real line\"; exit 1; }\ngrep -q '^user' timing.txt || { echo \"timing.txt should have a user line\"; exit 1; }\ngrep -q '^sys' timing.txt || { echo \"timing.txt should have a sys line\"; exit 1; }\nexit 0"
      },
      {
        "id": "timeformat",
        "title": "Print only the elapsed seconds",
        "instructions": [
          "TIMEFORMAT is a variable that sets the layout of the time report. %R is the real (elapsed) time in seconds. Set it and time a short sleep:",
          "```bash\nTIMEFORMAT=%R\n{ time sleep 0.2; } 2> elapsed.txt\n```",
          "Open elapsed.txt. It should hold one number with a decimal point, such as 0.201."
        ],
        "hint": "Set TIMEFORMAT before the timed command. Assigning it after has no effect on that command.",
        "check": "[ -f elapsed.txt ] || { echo \"elapsed.txt does not exist\"; exit 1; }\ngrep -Eq '^[0-9]+[.][0-9]+$' elapsed.txt || { echo \"elapsed.txt should hold a single number with a decimal point\"; exit 1; }\nexit 0"
      },
      {
        "id": "posix-format",
        "title": "Use the POSIX output format",
        "instructions": [
          "The -p option of time switches to the portable format defined by POSIX, with one value per line and no minutes:",
          "```bash\n{ time -p sleep 0; } 2> posix.txt\n```",
          "Open posix.txt. The lines start with real, user, and sys followed by a space and a number."
        ],
        "hint": "The POSIX format puts one space between the label and the value, so the labels are easy to parse in scripts.",
        "check": "[ -f posix.txt ] || { echo \"posix.txt does not exist\"; exit 1; }\ngrep -Eq '^real [0-9]' posix.txt || { echo \"posix.txt should have a real line in POSIX format\"; exit 1; }\ngrep -Eq '^user [0-9]' posix.txt || { echo \"posix.txt should have a user line in POSIX format\"; exit 1; }\ngrep -Eq '^sys [0-9]' posix.txt || { echo \"posix.txt should have a sys line in POSIX format\"; exit 1; }\nexit 0"
      }
    ]
  },

  "cpu-and-memory-pressure": {
    "title": "Sample memory and CPU pressure",
    "summary": "Save snapshots from free, vmstat, and top, then read the columns that show memory and CPU pressure.",
    "steps": [
      {
        "id": "free-memory",
        "title": "Save a memory summary",
        "instructions": [
          "free reports total, used, and free memory. The -m option shows megabytes. Save the output:",
          "```bash\nfree -m > memory.txt\n```",
          "Open memory.txt. The Mem: row shows the total and available memory. The available column is the one to watch."
        ],
        "hint": "The row labelled Mem: is the physical memory. Its columns are total, used, free, shared, buff/cache, and available.",
        "check": "[ -f memory.txt ] || { echo \"memory.txt does not exist\"; exit 1; }\ngrep -q '^Mem:' memory.txt || { echo \"memory.txt should contain a Mem: row\"; exit 1; }\nexit 0"
      },
      {
        "id": "vmstat-sample",
        "title": "Take two vmstat samples",
        "instructions": [
          "vmstat prints one line per interval. The first line is an average since boot, so a second line shows recent activity. Take two samples one second apart:",
          "```bash\nvmstat 1 2 > vmstat.txt\n```",
          "Open vmstat.txt. The column headers include r, b, swpd, and free, and the cpu columns us, sy, id, and wa."
        ],
        "hint": "The first sample is an average since boot. The second line describes the last second, which is closer to what is happening now.",
        "check": "[ -f vmstat.txt ] || { echo \"vmstat.txt does not exist\"; exit 1; }\ngrep -q 'swpd' vmstat.txt || { echo \"vmstat.txt should have a swpd column header\"; exit 1; }\ngrep -q 'procs' vmstat.txt || { echo \"vmstat.txt should have a procs group header\"; exit 1; }\nexit 0"
      },
      {
        "id": "top-snapshot",
        "title": "Take one top snapshot",
        "instructions": [
          "top normally refreshes the screen, which is awkward in a file. The -b option makes it batch mode and -n 1 asks for one frame. Save the frame:",
          "```bash\ntop -b -n 1 > top.txt\n```",
          "Open top.txt. The header lines show the load and the memory totals, followed by a table whose first column is PID."
        ],
        "hint": "Batch mode writes plain text, so the frame can go to a file. The table header starts with PID.",
        "check": "[ -f top.txt ] || { echo \"top.txt does not exist\"; exit 1; }\ngrep -q 'PID' top.txt || { echo \"top.txt should contain the process table header\"; exit 1; }\ngrep -q 'Mem' top.txt || { echo \"top.txt should contain memory totals\"; exit 1; }\nexit 0"
      }
    ]
  },

  "tmux-sessions-windows-panes": {
    "title": "Configure tmux and start a session",
    "summary": "Write a tmux config, start a detached session on a private socket, and list its windows.",
    "steps": [
      {
        "id": "config-file",
        "title": "Write a tmux configuration",
        "instructions": [
          "tmux reads its settings from a file. Write tmux.conf that moves the prefix from Ctrl-b to Ctrl-a, starts window numbers at 1, and unbinds the old prefix:",
          "```bash\ncat > tmux.conf <<'EOF'\nset -g prefix C-a\nunbind C-b\nbind C-a send-prefix\nset -g base-index 1\nEOF\n```",
          "The file has four lines. Read it back with cat tmux.conf."
        ],
        "hint": "The prefix is the key that comes before a tmux command. set -g changes a global option.",
        "check": "[ -f tmux.conf ] || { echo \"tmux.conf does not exist\"; exit 1; }\ngrep -q 'set -g prefix C-a' tmux.conf || { echo \"tmux.conf should set the prefix to C-a\"; exit 1; }\ngrep -q 'unbind C-b' tmux.conf || { echo \"tmux.conf should unbind C-b\"; exit 1; }\ngrep -q 'set -g base-index 1' tmux.conf || { echo \"tmux.conf should set base-index to 1\"; exit 1; }\nexit 0"
      },
      {
        "id": "detached-session",
        "title": "Start a detached session and read the prefix",
        "instructions": [
          "Start a tmux server on its own socket with -L so it does not clash with other sessions. -d starts the session without attaching to it. Then read the prefix option the session uses:",
          "```bash\ntmux -L lab -f tmux.conf new-session -d -s build\ntmux -L lab show-options -g prefix > prefix.txt\ntmux -L lab kill-server\n```",
          "Open prefix.txt. It should say prefix C-a. The kill-server line stops the server again."
        ],
        "hint": "show-options -g prints the global value of an option. Without -f the default prefix would be C-b.",
        "setup": "cd /workspace; tmux -L lab kill-server 2>/dev/null; true",
        "check": "[ -f prefix.txt ] || { echo \"prefix.txt does not exist\"; exit 1; }\ngrep -q 'C-a' prefix.txt || { echo \"prefix.txt should show the prefix C-a from tmux.conf\"; exit 1; }\nexit 0"
      },
      {
        "id": "windows-panes",
        "title": "Add a window and list the windows",
        "instructions": [
          "A session holds windows, and each window holds panes. Start a session, add a second window named logs without switching to it, list the windows, and stop the server:",
          "```bash\ntmux -L lab -f tmux.conf new-session -d -s build -n shell\ntmux -L lab new-window -d -t build -n logs\ntmux -L lab list-windows -t build > windows.txt\ntmux -L lab kill-server\n```",
          "Open windows.txt. It should list a window named logs next to the one named shell."
        ],
        "hint": "-d on new-window keeps the current window selected. -n sets the window name.",
        "check": "[ -f windows.txt ] || { echo \"windows.txt does not exist\"; exit 1; }\ngrep -q 'logs' windows.txt || { echo \"windows.txt should list a window named logs\"; exit 1; }\ngrep -q 'shell' windows.txt || { echo \"windows.txt should list a window named shell\"; exit 1; }\nexit 0"
      }
    ]
  },

  "vim-motions-operators-text-objects": {
    "title": "Edit files with vim in batch mode",
    "summary": "Use vim motions, operators, and text objects to change files, run non-interactively with -Nes.",
    "steps": [
      {
        "id": "motion-operator",
        "title": "Combine a motion with an operator",
        "instructions": [
          "In vim, an operator such as d waits for a motion. dw deletes from the cursor to the start of the next word. Run it in batch mode on a file with three words, moving to the second word first:",
          "```bash\nprintf \"alpha beta gamma\\n\" > words.txt\nvim -Nes -u NONE -c \"normal! wdw\" -c \"wq\" words.txt\n```",
          "Open words.txt. It should contain alpha gamma."
        ],
        "hint": "w moves to the start of the next word. Operator plus motion is the pattern: d, c, y followed by w, e, $ and so on.",
        "check": "[ -f words.txt ] || { echo \"words.txt does not exist\"; exit 1; }\nprintf 'alpha gamma\\n' | cmp -s - words.txt || { echo \"words.txt should contain alpha gamma\"; exit 1; }\nexit 0"
      },
      {
        "id": "text-object",
        "title": "Change inside quotes with a text object",
        "instructions": [
          "A text object names a region, such as the inside of a quoted string. ci\" means change inside the double quotes. Move onto the first quote and change its contents to new:",
          "```bash\nprintf \"say \\\"old\\\" now\\n\" > quote.txt\nvim -Nes -u NONE -c \"normal! f\\\"ci\\\"new\" -c \"wq\" quote.txt\n```",
          "Open quote.txt. It should read say \"new\" now."
        ],
        "hint": "f\" moves the cursor to the next double quote. In batch mode :normal ends insert mode for you, so the text after ci\" is typed before the end.",
        "check": "[ -f quote.txt ] || { echo \"quote.txt does not exist\"; exit 1; }\nprintf 'say \"new\" now\\n' | cmp -s - quote.txt || { echo \"quote.txt should read say \"new\" now\"; exit 1; }\nexit 0"
      },
      {
        "id": "line-move",
        "title": "Move a line with dd and p",
        "instructions": [
          "dd deletes the current line into the default register and p puts it back below the cursor. Together they move a line. Start with three lines and move the first one below the second. gg jumps to the first line of the file:",
          "```bash\nprintf \"three\\ntwo\\none\\n\" > lines.txt\nvim -Nes -u NONE -c \"normal! ggddp\" -c \"wq\" lines.txt\n```",
          "Open lines.txt. The order should be two, three, one."
        ],
        "hint": "In batch mode the cursor starts on the last line, so gg moves it to the first line. After dd the cursor is on the line that was second, and p puts the deleted line after it.",
        "check": "[ -f lines.txt ] || { echo \"lines.txt does not exist\"; exit 1; }\nprintf 'two\\nthree\\none\\n' | cmp -s - lines.txt || { echo \"lines.txt should read two, three, one\"; exit 1; }\nexit 0"
      }
    ]
  },

  "git-from-the-command-line": {
    "title": "Create a repository and commit to it",
    "summary": "Initialize a repo in /workspace, make two commits on a branch, and read the history back.",
    "steps": [
      {
        "id": "init-commit",
        "title": "Initialize a repo and make a commit",
        "instructions": [
          "git init creates a repository in a new directory. Commits need an author, so set user.name and user.email in the repo. Then add a file and commit it:",
          "```bash\ngit init -q repo\ngit -C repo config user.name \"Lab User\"\ngit -C repo config user.email \"lab@example.com\"\necho hello > repo/hello.txt\ngit -C repo add hello.txt\ngit -C repo commit -q -m \"first commit\"\n```",
          "Run git -C repo log --oneline. It should show one commit named first commit."
        ],
        "hint": "git -C DIR runs git as if started in DIR. Paths given to add are relative to that directory.",
        "check": "[ -d repo/.git ] || { echo \"repo/.git does not exist\"; exit 1; }\ngit -C repo log --format=%s | grep -qx 'first commit' || { echo \"the repo should have a commit named first commit\"; exit 1; }\nexit 0"
      },
      {
        "id": "second-commit",
        "title": "Change a file and commit again",
        "instructions": [
          "Append a line to hello.txt, then commit with -a so tracked changes are staged in the same step:",
          "```bash\necho second >> repo/hello.txt\ngit -C repo commit -q -a -m \"second commit\"\n```",
          "Run git -C repo log --oneline. Two commits should appear, the newest first."
        ],
        "hint": "git commit -a stages changes to files git already tracks. New files still need git add.",
        "check": "[ -d repo/.git ] || { echo \"repo/.git does not exist\"; exit 1; }\ngit -C repo log --format=%s | grep -qx 'second commit' || { echo \"the repo should have a commit named second commit\"; exit 1; }\n[ \"$(git -C repo rev-list --count HEAD)\" -eq 2 ] || { echo \"the repo should have exactly two commits\"; exit 1; }\nexit 0"
      },
      {
        "id": "branch-list",
        "title": "Create a branch and list branches",
        "instructions": [
          "switch -c creates a branch and moves to it. branch --list shows every branch, with an asterisk on the current one. Save the list:",
          "```bash\ngit -C repo switch -q -c feature\ngit -C repo branch --list > branches.txt\n```",
          "Open branches.txt. The line for the current branch starts with an asterisk and the name feature."
        ],
        "hint": "The asterisk marks the checked-out branch. branches.txt is written to /workspace, not into repo.",
        "check": "[ -f branches.txt ] || { echo \"branches.txt does not exist\"; exit 1; }\ngrep -q '^[*] feature' branches.txt || { echo \"branches.txt should show * feature as the current branch\"; exit 1; }\nexit 0"
      }
    ]
  },

  "processing-json-with-jq": {
    "title": "Query a JSON file with jq",
    "summary": "Extract fields, filter objects, and compute a value from a JSON file.",
    "steps": [
      {
        "id": "extract-names",
        "title": "Extract a field from each object",
        "instructions": [
          "Create data.json with three users and then print the name of each user with -r, which removes the JSON quotes:",
          "```bash\ncat > data.json <<'EOF'\n{\"users\":[{\"name\":\"ada\",\"age\":36,\"active\":true},{\"name\":\"linus\",\"age\":54,\"active\":false},{\"name\":\"grace\",\"age\":85,\"active\":true}]}\nEOF\njq -r '.users[].name' data.json > names.txt\n```",
          "Open names.txt. It should list ada, linus, and grace on separate lines."
        ],
        "hint": ".users[] iterates over the array. .name then reads one field from each object. Without -r the output keeps the quotes.",
        "check": "[ -f data.json ] || { echo \"data.json does not exist\"; exit 1; }\n[ -f names.txt ] || { echo \"names.txt does not exist\"; exit 1; }\nprintf 'ada\\nlinus\\ngrace\\n' | cmp -s - names.txt || { echo \"names.txt should hold the three names, one per line\"; exit 1; }\nexit 0"
      },
      {
        "id": "filter-active",
        "title": "Filter objects with select",
        "instructions": [
          "select keeps the values for which a condition is true. Keep only the active users and print their names:",
          "```bash\njq -r '.users[] | select(.active) | .name' data.json > active.txt\n```",
          "Open active.txt. It should list ada and grace."
        ],
        "hint": "The pipe inside the filter passes each user object to select. select(.active) keeps objects whose active field is true.",
        "check": "[ -f active.txt ] || { echo \"active.txt does not exist\"; exit 1; }\nprintf 'ada\\ngrace\\n' | cmp -s - active.txt || { echo \"active.txt should hold ada and grace\"; exit 1; }\nexit 0"
      },
      {
        "id": "compute-average",
        "title": "Compute an average with add and length",
        "instructions": [
          "Collect every age into an array, add the numbers with add, and divide by length. Save the result:",
          "```bash\njq '[.users[].age] | add / length' data.json > average.txt\n```",
          "Open average.txt. The value is 58.33 with more digits after the point."
        ],
        "hint": "The brackets build an array of ages. add sums an array and length counts its items.",
        "check": "[ -f average.txt ] || { echo \"average.txt does not exist\"; exit 1; }\ngrep -q '^58[.]33' average.txt || { echo \"average.txt should start with 58.33\"; exit 1; }\nexit 0"
      }
    ]
  },

  "history-and-readline": {
    "title": "Inspect readline bindings",
    "summary": "List readline function names and bindings, and write an inputrc file that adds a new key binding.",
    "steps": [
      {
        "id": "list-functions",
        "title": "List the readline function names",
        "instructions": [
          "bind -l prints the names of every readline function, such as beginning-of-line and history-search-backward. Save the list:",
          "```bash\nbind -l > functions.txt\n```",
          "Open functions.txt and search for history-search-backward."
        ],
        "hint": "Readline functions are what keys are bound to. The names are the same in every shell that uses readline.",
        "check": "[ -f functions.txt ] || { echo \"functions.txt does not exist\"; exit 1; }\ngrep -q 'history-search-backward' functions.txt || { echo \"functions.txt should list history-search-backward\"; exit 1; }\ngrep -q 'beginning-of-line' functions.txt || { echo \"functions.txt should list beginning-of-line\"; exit 1; }\nexit 0"
      },
      {
        "id": "key-bindings",
        "title": "Save the default key bindings",
        "instructions": [
          "bind -p prints the bindings in a form you can save into an inputrc file. Save them and look for the line that binds a key to beginning-of-line:",
          "```bash\nbind -p > bindings.txt\n```",
          "Open bindings.txt. It should contain a line that names beginning-of-line."
        ],
        "hint": "bind -p prints each binding as a function name, and bind -P shows the keys for each function. Either works for this step.",
        "check": "[ -f bindings.txt ] || { echo \"bindings.txt does not exist\"; exit 1; }\ngrep -q 'beginning-of-line' bindings.txt || { echo \"bindings.txt should name beginning-of-line\"; exit 1; }\nexit 0"
      },
      {
        "id": "custom-binding",
        "title": "Write and load a custom binding",
        "instructions": [
          "An inputrc file holds readline settings. Write one line that binds Ctrl-x then p to run pwd and press Enter. Then load it with bind -f:",
          "```bash\ncat > my-inputrc <<'EOF'\n\"\\C-xp\": \"pwd\\n\"\nEOF\nbind -f my-inputrc\n```",
          "bind -f exits 0 when the file loads. You do not have to press the key in this lab."
        ],
        "hint": "The quoted left side is the key sequence, and the right side is what it inserts. \\C-x means Ctrl-x and \\n means Enter.",
        "check": "[ -f my-inputrc ] || { echo \"my-inputrc does not exist\"; exit 1; }\ngrep -qF '\"\\C-xp\"' my-inputrc || { echo \"my-inputrc should bind \\\\C-xp\"; exit 1; }\nbind -f /workspace/my-inputrc > /dev/null 2>&1 || { echo \"bind -f could not load my-inputrc\"; exit 1; }\nexit 0"
      }
    ]
  },

  "building-your-own-toolkit": {
    "title": "Build a small command-line tool",
    "summary": "Write a script that counts lines, add usage and an exit status, and make it executable.",
    "steps": [
      {
        "id": "first-tool",
        "title": "Write the first version",
        "instructions": [
          "A tool is a script that takes arguments and prints a result. Write wc-lines.sh. For each file named on the command line it prints the line count and the name:",
          "```bash\ncat > wc-lines.sh <<'EOF'\n#!/bin/bash\nfor f in \"$@\"; do\n  printf \"%s %s\\n\" \"$(wc -l < \"$f\")\" \"$f\"\ndone\nEOF\n```",
          "Run it on any file, for example bash wc-lines.sh /etc/hostname, and check the output."
        ],
        "hint": "wc -l < file prints only the count, without the file name. printf adds the name after it.",
        "check": "[ -f wc-lines.sh ] || { echo \"wc-lines.sh does not exist\"; exit 1; }\nt=$(mktemp)\nprintf 'a\\nb\\nc\\n' > \"$t\"\nout=$(bash wc-lines.sh \"$t\" 2>&1)\nrm -f \"$t\"\nprintf '%s' \"$out\" | grep -Eq '^3 ' || { echo \"wc-lines.sh should print 3 for a three-line file\"; exit 1; }\nexit 0"
      },
      {
        "id": "usage-status",
        "title": "Add usage text and an exit status",
        "instructions": [
          "A tool should explain itself when it is misused. If no file is given, print a usage line to standard error and exit with status 2. Add this check at the top, after the shebang line:",
          "```bash\nif [ \"$#\" -eq 0 ]; then\n  echo \"usage: wc-lines.sh FILE...\" >&2\n  exit 2\nfi\n```",
          "Run bash wc-lines.sh with no arguments, then run echo $? to see the status."
        ],
        "hint": "Insert the block after line 1 with sed -i, or rewrite the whole file. Exit status 2 is the usual choice for a usage error.",
        "check": "bash wc-lines.sh > /dev/null 2>&1; st=$?\n[ \"$st\" -eq 2 ] || { echo \"wc-lines.sh with no arguments should exit with status 2\"; exit 1; }\nt=$(mktemp)\nprintf 'x\\n' > \"$t\"\nout=$(bash wc-lines.sh \"$t\" 2>&1)\nrm -f \"$t\"\nprintf '%s' \"$out\" | grep -Eq '^1 ' || { echo \"wc-lines.sh should still count when given a file\"; exit 1; }\nexit 0"
      },
      {
        "id": "executable",
        "title": "Make the tool executable and run it",
        "instructions": [
          "chmod +x sets the execute bit, so the script can run as ./wc-lines.sh. Create notes.txt with two lines, make the tool executable, and run it on the file:",
          "```bash\nprintf \"one\\ntwo\\n\" > notes.txt\nchmod +x wc-lines.sh\n./wc-lines.sh notes.txt > tool-output.txt\n```",
          "Open tool-output.txt. It should read 2 notes.txt."
        ],
        "hint": "The first line of the script says which interpreter runs it, so the execute bit is enough. ./ runs the file in the current directory.",
        "check": "[ -x wc-lines.sh ] || { echo \"wc-lines.sh should be executable\"; exit 1; }\n[ -f tool-output.txt ] || { echo \"tool-output.txt does not exist\"; exit 1; }\ngrep -qx '2 notes.txt' tool-output.txt || { echo \"tool-output.txt should read 2 notes.txt\"; exit 1; }\nexit 0"
      }
    ]
  },

  "build-system-health-report": {
    "title": "Build a system health report script",
    "summary": "Write a health report script with sections, strict mode, and an output file option.",
    "steps": [
      {
        "id": "report-sections",
        "title": "Write the report with three sections",
        "instructions": [
          "Write health.sh. It prints a heading and the output of one command for memory, disk, and load:",
          "```bash\ncat > health.sh <<'EOF'\n#!/bin/bash\necho \"== Memory ==\"\nfree -m\necho \"== Disk ==\"\ndf -h /workspace\necho \"== Load ==\"\ncat /proc/loadavg\nEOF\nbash health.sh > report.txt\n```",
          "Open report.txt. It should have the headings Memory, Disk, and Load."
        ],
        "hint": "Each heading is an echo before a command. Redirect the whole script to report.txt when you run it.",
        "check": "[ -f health.sh ] || { echo \"health.sh does not exist\"; exit 1; }\nt=$(mktemp)\nbash health.sh > \"$t\" 2>&1 || { rm -f \"$t\"; { echo \"health.sh should run without error\"; exit 1; }; }\ngrep -q '== Memory ==' \"$t\" || { rm -f \"$t\"; { echo \"the report should have a Memory heading\"; exit 1; }; }\ngrep -q '== Disk ==' \"$t\" || { rm -f \"$t\"; { echo \"the report should have a Disk heading\"; exit 1; }; }\nrm -f \"$t\"\nexit 0"
      },
      {
        "id": "strict-mode",
        "title": "Turn on strict mode",
        "instructions": [
          "Strict mode stops a script early when something fails. Add set -euo pipefail on the line after the shebang:",
          "```bash\nsed -i '1a set -euo pipefail' health.sh\nbash health.sh > report.txt\necho \"exit status: $?\"\n```",
          "The report should still show all three headings, and the script should finish with status 0."
        ],
        "hint": "sed 1a inserts text after line 1. -e stops on errors, -u rejects unset variables, and pipefail reports a failed command in a pipeline.",
        "check": "grep -q 'set -euo pipefail' health.sh || { echo \"health.sh should contain set -euo pipefail\"; exit 1; }\nbash health.sh > /dev/null 2>&1 || { echo \"health.sh should exit with status 0\"; exit 1; }\nexit 0"
      },
      {
        "id": "output-option",
        "title": "Write to a file with -o",
        "instructions": [
          "Let the user choose the output file. Rewrite health.sh so that -o FILE sends the report to FILE, and with no option it prints to standard output:",
          "```bash\n#!/bin/bash\nset -euo pipefail\nout=/dev/stdout\nif [ \"${1:-}\" = \"-o\" ]; then out=\"$2\"; fi\n{\n  echo \"== Memory ==\"\n  free -m\n  echo \"== Disk ==\"\n  df -h /workspace\n  echo \"== Load ==\"\n  cat /proc/loadavg\n} > \"$out\"\n```",
          "Run bash health.sh -o summary.txt and open summary.txt."
        ],
        "hint": "The braces group the three sections so that one redirection covers them all. The default value in ${1:-} avoids an error when no argument is given.",
        "check": "bash health.sh -o summary.txt > /dev/null 2>&1 || { echo \"health.sh -o summary.txt should succeed\"; exit 1; }\n[ -f summary.txt ] || { echo \"summary.txt should be created by -o\"; exit 1; }\ngrep -q '== Disk ==' summary.txt || { echo \"summary.txt should contain the Disk heading\"; exit 1; }\nexit 0"
      }
    ]
  }
};
