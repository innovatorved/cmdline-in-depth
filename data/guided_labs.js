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
  }
};
