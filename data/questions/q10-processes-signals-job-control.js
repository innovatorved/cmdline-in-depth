window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["what-is-a-process"] = [
  { id: "what-is-a-process-q1", type: "mcq", difficulty: "recall", title: "Waiting for disk I/O",
    prompt: "Which STAT letter in ps output marks a process in uninterruptible sleep, usually waiting for disk I/O?",
    question: "Which STAT letter in ps output marks a process in uninterruptible sleep, usually waiting for disk I/O?",
    options: ["S", "D", "T", "Z"],
    answer: 1,
    explanation: "D is uninterruptible sleep, and the process cannot be killed until its I/O completes. S is ordinary interruptible sleep, which is why most idle shells show it."
  },
  { id: "what-is-a-process-q2", type: "mcq", difficulty: "apply", title: "Finding what started the shell",
    prompt: "Inside an interactive bash, which expression gives the PID of the process that started this shell?",
    question: "Inside an interactive bash, which expression gives the PID of the process that started this shell?",
    options: ["echo $$", "echo $PPID", "echo $!", "echo $?"],
    answer: 1,
    explanation: "$PPID is the parent PID of the shell, which is the process that started it. $$ is the shell own PID, $! is the PID of the last background job, and $? is an exit status."
  },
  { id: "what-is-a-process-q3", type: "mcq", difficulty: "apply", title: "Reading the STAT column",
    prompt: "An interactive shell shows Ss in the STAT column of ps. What does the lowercase s mean?",
    question: "An interactive shell shows Ss in the STAT column of ps. What does the lowercase s mean?",
    options: ["The process is stopped", "The process is a session leader", "The process is a zombie", "The process has one thread"],
    answer: 1,
    explanation: "The lowercase s marks a session leader, which an interactive shell usually is. Stopped processes show T and zombies show Z, so the other options describe other letters."
  },
  { id: "what-is-a-process-q4", type: "mcq", difficulty: "analyze", title: "Two sleeps from one program",
    prompt: "Two terminals each run sleep 100. Which statement describes them correctly?",
    question: "Two terminals each run sleep 100. Which statement describes them correctly?",
    options: ["They are one process with two PIDs", "They are separate processes with separate PIDs and memory, although they run the same program file", "Killing one of them also kills the other, because they share a PID", "Only the first one has a PID, and the second one is a thread"],
    answer: 1,
    explanation: "Each run creates its own process with its own PID, memory, and descriptors, even though both come from one file on disk. The option that says they share a PID is wrong, because PIDs are unique among running processes."
  }
];

window.QUESTION_BANK["listing-processes-ps-top-proc"] = [
  { id: "listing-processes-ps-top-proc-q1", type: "mcq", difficulty: "recall", title: "Selecting every process",
    prompt: "Which ps option selects every process on the system?",
    question: "Which ps option selects every process on the system?",
    options: ["-C", "-p", "-o", "-e"],
    answer: 3,
    explanation: "The -e option selects all processes. The -C option selects by command name, -p selects by PID, and -o chooses the output columns, so it does not select processes at all."
  },
  { id: "listing-processes-ps-top-proc-q2", type: "mcq", difficulty: "apply", title: "PIDs only",
    prompt: "Which command prints only the PIDs of processes whose command name is exactly bash?",
    question: "Which command prints only the PIDs of processes whose command name is exactly bash?",
    options: ["ps -C bash", "pstree -p bash", "pgrep -x bash", "top -b -n 1 bash"],
    answer: 2,
    explanation: "pgrep prints matching PIDs and -x requires the whole name to match. ps -C prints a header and full rows, pstree draws a tree, and top does not take a process name in that way."
  },
  { id: "listing-processes-ps-top-proc-q3", type: "mcq", difficulty: "apply", title: "Batch snapshot in a pipe",
    prompt: "What does top -b -n 1 do that a plain interactive top does not do when its output is piped to head?",
    question: "What does top -b -n 1 do that a plain interactive top does not do when its output is piped to head?",
    options: ["It runs forever and refreshes", "It prints one batch snapshot to standard output and exits", "It sorts by PID instead of CPU", "It needs a full terminal to draw"],
    answer: 1,
    explanation: "The -b option prints plain text and -n 1 stops after one refresh, so the output can be piped and the command exits. The interactive form keeps refreshing and expects a terminal."
  },
  { id: "listing-processes-ps-top-proc-q4", type: "mcq", difficulty: "analyze", title: "What /proc really is",
    prompt: "Why does reading /proc/PID/status show current process state, and what does that imply about the files?",
    question: "Why does reading /proc/PID/status show current process state, and what does that imply about the files?",
    options: ["The kernel generates the file contents when you read them, so nothing is stored on disk", "The file is a copy of the program code saved at startup", "The file is updated by ps each time ps runs", "The file persists after reboot and records every past state"],
    answer: 0,
    explanation: "/proc is a virtual file system, and the kernel builds each file when it is read. That is why the values are current, and why nothing from /proc survives a reboot."
  }
];

window.QUESTION_BANK["fork-exec-and-wait"] = [
  { id: "fork-exec-and-wait-q1", type: "mcq", difficulty: "recall", title: "Creating a copy of a process",
    prompt: "Which system call creates a new process that is a copy of the caller?",
    question: "Which system call creates a new process that is a copy of the caller?",
    options: ["execve", "fork", "wait4", "_exit"],
    answer: 1,
    explanation: "fork makes a child process that copies the caller with a new PID. execve replaces a process program, wait4 collects a child status, and _exit ends the calling process."
  },
  { id: "fork-exec-and-wait-q2", type: "mcq", difficulty: "apply", title: "exec inside a shell",
    prompt: "A terminal runs: sh -c \"exec true\"; echo \"status $?\". What is printed?",
    question: "A terminal runs: sh -c \"exec true\"; echo \"status $?\". What is printed?",
    options: ["status 0", "status 1", "true", "Nothing is printed"],
    answer: 0,
    explanation: "The exec replaces the inner sh with true, which exits 0. The outer shell is not replaced, so its echo runs and prints status 0."
  },
  { id: "fork-exec-and-wait-q3", type: "mcq", difficulty: "apply", title: "What execve keeps",
    prompt: "When execve succeeds, which property of the process stays the same?",
    question: "When execve succeeds, which property of the process stays the same?",
    options: ["The program image", "The PID", "The memory contents", "The command line arguments"],
    answer: 1,
    explanation: "execve replaces the program image, memory contents, and arguments, but it keeps the PID and the parent relationship. That is why a process manager that watches a PID sees the new program."
  },
  { id: "fork-exec-and-wait-q4", type: "mcq", difficulty: "analyze", title: "Why a redirection does not stick",
    prompt: "A shell runs ls > out.txt. Why is the shell standard output still the terminal afterward?",
    question: "A shell runs ls > out.txt. Why is the shell standard output still the terminal afterward?",
    options: ["The redirection was applied in the forked child, which is separate from the shell", "The kernel restores file descriptor 1 after every write", "ls wrote to file descriptor 9 instead of 1", "The shell never opens out.txt at all"],
    answer: 0,
    explanation: "The child sets up its descriptors between fork and exec, so the shell itself never changes. Descriptor 9 and a kernel restore are not how redirection works."
  }
];

window.QUESTION_BANK["signals-and-kill"] = [
  { id: "signals-and-kill-q1", type: "mcq", difficulty: "recall", title: "Uncatchable signal",
    prompt: "Which signal cannot be caught, blocked, or ignored by a process?",
    question: "Which signal cannot be caught, blocked, or ignored by a process?",
    options: ["SIGTERM", "SIGINT", "SIGKILL", "SIGHUP"],
    answer: 2,
    explanation: "SIGKILL is enforced by the kernel and cannot be handled. SIGTERM, SIGINT, and SIGHUP all have default actions that a program can change with a handler."
  },
  { id: "signals-and-kill-q2", type: "mcq", difficulty: "apply", title: "Status after SIGTERM",
    prompt: "A background sleep is stopped with kill -TERM and then waited for. What does echo $? print?",
    question: "A background sleep is stopped with kill -TERM and then waited for. What does echo $? print?",
    options: ["15", "143", "-15", "128"],
    answer: 1,
    explanation: "A process killed by a signal reports 128 plus the signal number, and 128 plus 15 is 143. The raw signal number 15 is not the status bash stores."
  },
  { id: "signals-and-kill-q3", type: "mcq", difficulty: "apply", title: "Default signal of kill",
    prompt: "Which signal does kill send when you give a PID and no signal option?",
    question: "Which signal does kill send when you give a PID and no signal option?",
    options: ["SIGKILL", "SIGINT", "SIGTERM", "SIGHUP"],
    answer: 2,
    explanation: "kill sends SIGTERM by default, which a program can catch to clean up. SIGKILL is the forceful option and is used only when SIGTERM does not work."
  },
  { id: "signals-and-kill-q4", type: "mcq", difficulty: "analyze", title: "Reading a status back as a name",
    prompt: "A command exits with status 130. Which command prints the name of the signal that caused it?",
    question: "A command exits with status 130. Which command prints the name of the signal that caused it?",
    options: ["kill -l 130", "kill -9 130", "ps 130", "trap 130"],
    answer: 0,
    explanation: "kill -l with a status above 128 converts it to the signal name, so 130 gives INT. The other commands do not translate exit statuses, and kill -9 would send a signal to a PID."
  }
];

window.QUESTION_BANK["foreground-and-background-jobs"] = [
  { id: "foreground-and-background-jobs-q1", type: "mcq", difficulty: "recall", title: "Listing jobs",
    prompt: "Which builtin lists the jobs of the current shell with their states?",
    question: "Which builtin lists the jobs of the current shell with their states?",
    options: ["fg", "jobs", "bg", "wait"],
    answer: 1,
    explanation: "jobs prints the job table. fg and bg move jobs between foreground and background, and wait blocks until jobs finish without listing them."
  },
  { id: "foreground-and-background-jobs-q2", type: "mcq", difficulty: "apply", title: "Resuming a stopped job",
    prompt: "You press Ctrl-Z while sleep 200 runs in the foreground. Which command resumes it in the background?",
    question: "You press Ctrl-Z while sleep 200 runs in the foreground. Which command resumes it in the background?",
    options: ["fg %1", "kill -STOP %1", "wait %1", "bg %1"],
    answer: 3,
    explanation: "bg resumes a stopped job in the background. fg resumes it in the foreground, and sending STOP or waiting does not resume a stopped job."
  },
  { id: "foreground-and-background-jobs-q3", type: "mcq", difficulty: "apply", title: "Two background sleeps",
    prompt: "A terminal runs sleep 1 & sleep 2 &, then wait, then echo done. When does done print?",
    question: "A terminal runs sleep 1 & sleep 2 &, then wait, then echo done. When does done print?",
    options: ["Immediately", "After about one second", "After about two seconds", "After about three seconds"],
    answer: 2,
    explanation: "The two sleeps run at the same time, and wait returns only after both finish. The total is about the longer of the two, which is two seconds."
  },
  { id: "foreground-and-background-jobs-q4", type: "mcq", difficulty: "analyze", title: "Background job reads the terminal",
    prompt: "A background job tries to read from the terminal. What does the kernel do?",
    question: "A background job tries to read from the terminal. What does the kernel do?",
    options: ["It sends SIGKILL to the job", "It sends SIGTTIN, which stops the job", "It closes the terminal for every job", "It lets the job read normally"],
    answer: 1,
    explanation: "Only the foreground process group may read the terminal, so a background read triggers SIGTTIN, which stops the job. The job can then be brought to the foreground with fg."
  }
];

window.QUESTION_BANK["nohup-disown-and-sighup"] = [
  { id: "nohup-disown-and-sighup-q1", type: "mcq", difficulty: "recall", title: "Signal sent on terminal close",
    prompt: "Which signal does the kernel send to the session leader when the controlling terminal closes?",
    question: "Which signal does the kernel send to the session leader when the controlling terminal closes?",
    options: ["SIGKILL", "SIGHUP", "SIGPIPE", "SIGUSR1"],
    answer: 1,
    explanation: "A hangup on the controlling terminal sends SIGHUP. The other signals have different triggers: SIGPIPE comes from writing to a closed pipe, and SIGUSR1 is an application signal."
  },
  { id: "nohup-disown-and-sighup-q2", type: "mcq", difficulty: "apply", title: "Where nohup writes output",
    prompt: "You run nohup sleep 300 from a terminal with no redirection. Where does nohup send its output?",
    question: "You run nohup sleep 300 from a terminal with no redirection. Where does nohup send its output?",
    options: ["It discards the output", "It writes the output to nohup.out", "It writes the output to the standard error of the terminal", "It closes standard output"],
    answer: 1,
    explanation: "When standard output is a terminal, nohup redirects it to nohup.out in the current directory. Discarding would happen only if the output were already redirected to null."
  },
  { id: "nohup-disown-and-sighup-q3", type: "mcq", difficulty: "apply", title: "Effect of disown",
    prompt: "After you run disown %1 on a running sleep, which statement is true?",
    question: "After you run disown %1 on a running sleep, which statement is true?",
    options: ["The job no longer has a PID", "The job receives SIGKILL immediately", "The process keeps its PID and keeps running, but the shell no longer tracks it as a job", "fg can still resume the job by number"],
    answer: 2,
    explanation: "disown removes the job from the shell table, and the process itself is unchanged. The shell no longer forwards SIGHUP or lists the job, so fg and jobs cannot reach it."
  },
  { id: "nohup-disown-and-sighup-q4", type: "mcq", difficulty: "analyze", title: "Ignoring SIGHUP in a shell",
    prompt: "Which command makes the current shell ignore SIGHUP for programs it starts afterward?",
    question: "Which command makes the current shell ignore SIGHUP for programs it starts afterward?",
    options: ["trap \"\" HUP", "trap HUP", "kill -HUP $$", "nohup $$"],
    answer: 0,
    explanation: "A trap with an empty command sets the signal to ignored, and that ignored state is inherited. trap HUP with no command resets the action, and kill -HUP $$ would send the signal to the shell now."
  }
];

window.QUESTION_BANK["zombies-and-orphans"] = [
  { id: "zombies-and-orphans-q1", type: "mcq", difficulty: "recall", title: "Zombie state letter",
    prompt: "Which STAT letter in ps output marks a zombie process?",
    question: "Which STAT letter in ps output marks a zombie process?",
    options: ["R", "S", "T", "Z"],
    answer: 3,
    explanation: "Z marks a zombie, a process that has exited whose parent has not yet collected its status. R, S, and T are running, sleeping, and stopped."
  },
  { id: "zombies-and-orphans-q2", type: "mcq", difficulty: "apply", title: "Clearing a zombie",
    prompt: "A zombie with PID 4000 is listed by ps. Which action clears it?",
    question: "A zombie with PID 4000 is listed by ps. Which action clears it?",
    options: ["kill -9 4000", "The parent process calls wait and collects the status", "kill -CONT 4000", "Running ps again"],
    answer: 1,
    explanation: "The zombie is already dead, so signals do nothing. Its parent must call wait, or the parent must exit so that a reaper collects it."
  },
  { id: "zombies-and-orphans-q3", type: "mcq", difficulty: "apply", title: "Orphan parent",
    prompt: "A background sleep keeps running after its parent shell exits, and its PPID changes. What is it now?",
    question: "A background sleep keeps running after its parent shell exits, and its PPID changes. What is it now?",
    options: ["A zombie", "An orphan adopted by a reaper such as PID 1", "A stopped job", "A process that ignores SIGTERM"],
    answer: 1,
    explanation: "A process whose parent exits is an orphan, and the kernel reparents it to PID 1 or a subreaper. It is still running, so it is not a zombie."
  },
  { id: "zombies-and-orphans-q4", type: "mcq", difficulty: "analyze", title: "Why zombies matter",
    prompt: "Zombies use almost no memory or CPU. Why can a program that leaks many of them still cause trouble?",
    question: "Zombies use almost no memory or CPU. Why can a program that leaks many of them still cause trouble?",
    options: ["They use all the CPU time", "They hold PIDs in the process table, which has a fixed size", "They lock every open file", "They block SIGKILL from reaching other processes"],
    answer: 1,
    explanation: "Each zombie keeps its PID until it is reaped, and the process table is finite. Once it is full, new processes cannot start, even though the zombies themselves are cheap."
  }
];

window.QUESTION_BANK["resource-limits-and-ulimit"] = [
  { id: "resource-limits-and-ulimit-q1", type: "mcq", difficulty: "recall", title: "Hard limit flag",
    prompt: "Which ulimit command prints the hard limit on open files?",
    question: "Which ulimit command prints the hard limit on open files?",
    options: ["ulimit -Sn", "ulimit -Hn", "ulimit -n only", "ulimit -a"],
    answer: 1,
    explanation: "The -H flag selects the hard value, and -n selects open files. The -S flag prints the soft value, and -a prints every limit rather than one."
  },
  { id: "resource-limits-and-ulimit-q2", type: "mcq", difficulty: "apply", title: "Testing a limit safely",
    prompt: "Which command prints 256 and leaves the soft limit of the interactive shell unchanged?",
    question: "Which command prints 256 and leaves the soft limit of the interactive shell unchanged?",
    options: ["ulimit -Sn 256; ulimit -Sn", "(ulimit -Sn 256; ulimit -Sn)", "ulimit -Hn 256", "ulimit -n 256 && exit"],
    answer: 1,
    explanation: "The parentheses run the change in a subshell, so only the child sees the new soft limit. The first option changes the shell itself, and the hard-limit option lowers a ceiling that cannot be raised again."
  },
  { id: "resource-limits-and-ulimit-q3", type: "mcq", difficulty: "apply", title: "Raising the hard limit",
    prompt: "An unprivileged user runs ulimit -Hn 99999 to raise the hard open-file limit above its current value. What happens?",
    question: "An unprivileged user runs ulimit -Hn 99999 to raise the hard open-file limit above its current value. What happens?",
    options: ["The kernel raises it silently", "The soft limit is raised instead", "The command fails, because raising the hard limit needs privilege", "The shell restarts with the new limit"],
    answer: 2,
    explanation: "Only privileged processes may raise a hard limit, so the command fails for an ordinary user. The soft limit can be raised only up to the existing hard limit."
  },
  { id: "resource-limits-and-ulimit-q4", type: "mcq", difficulty: "analyze", title: "Limits of another process",
    prompt: "A service is failing with open-file errors, and you did not start it. Which file shows its limits?",
    question: "A service is failing with open-file errors, and you did not start it. Which file shows its limits?",
    options: ["/proc/PID/limits", "/etc/limits.conf for your shell only", "/proc/PID/cmdline", "/var/log/ulimit.log"],
    answer: 0,
    explanation: "/proc/PID/limits lists the soft and hard limits of that exact process, including the open-file row. The cmdline file shows arguments, and the other paths are not per-process limit records."
  }
];

window.QUESTION_BANK["case-how-ctrl-c-reaches-a-process"] = [
  { id: "case-how-ctrl-c-reaches-a-process-q1", type: "mcq", difficulty: "recall", title: "Byte for Ctrl-C",
    prompt: "Which byte does the terminal emulator send to the pty master when you press Ctrl-C?",
    question: "Which byte does the terminal emulator send to the pty master when you press Ctrl-C?",
    options: ["0x1a", "0x04", "0x03", "0x1c"],
    answer: 2,
    explanation: "Ctrl-C produces the byte 0x03, which is the ETX control character. The other bytes are Ctrl-Z, Ctrl-D, and Ctrl-backslash, which map to different keys."
  },
  { id: "case-how-ctrl-c-reaches-a-process-q2", type: "mcq", difficulty: "apply", title: "Who turns the byte into a signal",
    prompt: "Which component turns the interrupt byte into SIGINT for the foreground process group?",
    question: "Which component turns the interrupt byte into SIGINT for the foreground process group?",
    options: ["The terminal emulator", "The line discipline in the kernel", "The program that is running", "The printf builtin in bash"],
    answer: 1,
    explanation: "The line discipline compares input bytes with the terminal control characters and generates the signal when signal generation is on. The emulator only sends the byte, and the program receives the signal, not the decision."
  },
  { id: "case-how-ctrl-c-reaches-a-process-q3", type: "mcq", difficulty: "apply", title: "Background job and Ctrl-C",
    prompt: "A job was started in the background with an ampersand. What happens when you press Ctrl-C at the terminal?",
    question: "A job was started in the background with an ampersand. What happens when you press Ctrl-C at the terminal?",
    options: ["It receives SIGINT", "It is unaffected, because Ctrl-C goes to the foreground group", "It is restarted", "It receives SIGHUP"],
    answer: 1,
    explanation: "Ctrl-C sends SIGINT only to the foreground process group, and a background job is in a different group. The job keeps running until it is brought to the foreground or killed."
  },
  { id: "case-how-ctrl-c-reaches-a-process-q4", type: "mcq", difficulty: "analyze", title: "Ctrl-C in vim",
    prompt: "Ctrl-C does not end vim, but it does end a plain cat. Which explanation is correct?",
    question: "Ctrl-C does not end vim, but it does end a plain cat. Which explanation is correct?",
    options: ["vim runs under a different kernel", "The emulator blocks Ctrl-C while vim is open", "vim has set SIGINT to kill the editor", "vim has put the tty in raw mode, so the byte reaches vim as an ordinary key"],
    answer: 3,
    explanation: "Raw mode turns off signal generation, so vim receives the byte and decides what to do. The other explanations are wrong, because vim runs under the same kernel and the emulator does not block keys."
  }
];

window.QUESTION_BANK["build-process-supervisor"] = [
  { id: "build-process-supervisor-q1", type: "mcq", difficulty: "recall", title: "Status of a first-try success",
    prompt: "In the reference supervise.sh, what exit status does it return when the command succeeds on the first attempt?",
    question: "In the reference supervise.sh, what exit status does it return when the command succeeds on the first attempt?",
    options: ["1", "0", "The restart count", "2"],
    answer: 1,
    explanation: "A zero status from the child triggers exit 0 at once, before any restart is counted. The restart count is printed to standard error only when a restart happens."
  },
  { id: "build-process-supervisor-q2", type: "mcq", difficulty: "apply", title: "How many runs",
    prompt: "You run bash supervise.sh 2 false. How many times does false run in total?",
    question: "You run bash supervise.sh 2 false. How many times does false run in total?",
    options: ["2", "1", "4", "3"],
    answer: 3,
    explanation: "The first run is followed by two restarts because the maximum is 2, so false runs three times. The restart count is compared before each new run, and the run that exceeds the limit does not happen."
  },
  { id: "build-process-supervisor-q3", type: "mcq", difficulty: "apply", title: "Why the status is saved",
    prompt: "Why does the reference solution copy the child exit status into status=$? right after running the command?",
    question: "Why does the reference solution copy the child exit status into status=$? right after running the command?",
    options: ["Because echo would otherwise be the last command in the script", "Because $? is overwritten by each later command, such as the test in the if statement", "Because $? cannot be read inside a while loop", "Because false sets $? to 2"],
    answer: 1,
    explanation: "Every command, including the test in the if statement, replaces $?. Saving the status first keeps the child status available for both the zero check and the final exit."
  },
  { id: "build-process-supervisor-q4", type: "mcq", difficulty: "analyze", title: "What the reference guarantees",
    prompt: "Which statement about the reference supervise.sh is correct?",
    question: "Which statement about the reference supervise.sh is correct?",
    options: ["It restarts the command even after a zero status", "It gives up after the maximum restarts and exits with the last child status", "It runs the command through a shell string so that arguments are split", "It never prints the restart count"],
    answer: 1,
    explanation: "After the limit is reached, it exits with the last status of the child. It stops after a zero status, passes the command as words rather than a string, and prints each restart count to standard error."
  }
];
