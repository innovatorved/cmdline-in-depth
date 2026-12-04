window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["arguments-options-and-conventions"] = [
  { id: "arguments-options-and-conventions-q1", type: "mcq", difficulty: "recall", title: "What argv holds",
    prompt: "When you run ls -la /workspace at the prompt, what does the kernel receive as the program's argument vector?",
    question: "When you run ls -la /workspace at the prompt, what does the kernel receive as the program's argument vector?",
    options: [
      "The single string \"ls -la /workspace\" exactly as you typed it",
      "An array of strings \"ls\", \"-la\", and \"/workspace\", produced by the shell after it splits and expands the line",
      "A parsed structure in which the kernel has already separated the options from the operands",
      "Three separate processes, one for each word"
    ],
    answer: 1,
    explanation: "The shell splits the line into words and passes them to execve as an array, and the kernel does not interpret them. The tempting wrong answer is the single string, which is what the shell reads, not what the program receives."
  },
  { id: "arguments-options-and-conventions-q2", type: "mcq", difficulty: "apply", title: "Removing a file named -weird",
    prompt: "A directory contains a file named -weird. Which command removes that file?",
    question: "A directory contains a file named -weird. Which command removes that file?",
    options: [
      "rm -weird",
      "rm --weird",
      "rm -f -weird",
      "rm -- -weird"
    ],
    answer: 3,
    explanation: "The -- marker ends option parsing, so -weird is treated as a file name. The other forms all make rm read w as an option letter or an unknown long option and fail before removing anything."
  },
  { id: "arguments-options-and-conventions-q3", type: "mcq", difficulty: "apply", title: "Listing a file named -n",
    prompt: "A directory contains a file named -n. Which command lists that file, rather than producing ls's long listing of the current directory?",
    question: "A directory contains a file named -n. Which command lists that file, rather than producing ls's long listing of the current directory?",
    options: [
      "ls -- -n",
      "ls -n",
      "ls -- n",
      "ls --name=-n"
    ],
    answer: 0,
    explanation: "Without --, ls -n reads -n as the option for numeric user and group IDs and lists the current directory. ls -- -n passes -n as an operand. The name without a hyphen, n, is a different file."
  },
  { id: "arguments-options-and-conventions-q4", type: "mcq", difficulty: "analyze", title: "Tracing the show function",
    prompt: "Given show() { printf '[%s]\\n' \"$@\"; } what does show -a \"x y\" -- -b print?",
    question: "Given show() { printf '[%s]\\n' \"$@\"; } what does show -a \"x y\" -- -b print?",
    options: [
      "[-a] [x] [y] [-b]",
      "[a] [x y] [-b]",
      "[-a] [x y] [--] [-b]",
      "[-a] [x y] [-b]"
    ],
    answer: 2,
    explanation: "The function does not parse options, so every argument is passed through unchanged, including the -- marker and the quoted string with a space. The tempting wrong answer omits the -- because it assumes the marker is consumed, which only a program that parses options would do."
  }
];

window.QUESTION_BANK["reading-man-pages-and-help"] = [
  { id: "reading-man-pages-and-help-q1", type: "mcq", difficulty: "recall", title: "Section of library functions",
    prompt: "Which man page section documents library functions such as printf(3), as opposed to the printf shell command in section 1?",
    question: "Which man page section documents library functions such as printf(3), as opposed to the printf shell command in section 1?",
    options: [
      "1",
      "2",
      "5",
      "3"
    ],
    answer: 3,
    explanation: "Section 3 holds library functions, mostly from the C library. Section 2 is system calls, which is the tempting wrong answer, because the two are often confused."
  },
  { id: "reading-man-pages-and-help-q2", type: "mcq", difficulty: "apply", title: "Usage summary in the lab",
    prompt: "In the lab, which command prints the usage summary and option list for ls?",
    question: "In the lab, which command prints the usage summary and option list for ls?",
    options: [
      "man ls",
      "ls --help",
      "info ls",
      "help ls"
    ],
    answer: 1,
    explanation: "The lab has no man or info programs, and help only documents shell builtins, so help ls finds no topic. ls --help is the built-in usage text of the external program."
  },
  { id: "reading-man-pages-and-help-q3", type: "mcq", difficulty: "apply", title: "Reading type -a echo",
    prompt: "The command type -a echo prints echo is a shell builtin and then echo is /bin/echo. What does this tell you?",
    question: "The command type -a echo prints echo is a shell builtin and then echo is /bin/echo. What does this tell you?",
    options: [
      "Bash runs its own echo builtin by default, and /bin/echo is a separate program you can call by its full path",
      "echo is an alias that points to /bin/echo",
      "/bin/echo is missing, and the builtin is only a fallback",
      "The shell calls /bin/echo at the prompt and uses the builtin only in scripts"
    ],
    answer: 0,
    explanation: "type -a lists every match in lookup order, and the first match, the builtin, is the one bash runs by default. The alias answer is wrong because an alias would be reported as an alias."
  },
  { id: "reading-man-pages-and-help-q4", type: "mcq", difficulty: "analyze", title: "One-line summary of a builtin",
    prompt: "Which command prints only the one-line summary of the bash builtin cd, and nothing else?",
    question: "Which command prints only the one-line summary of the bash builtin cd, and nothing else?",
    options: [
      "help cd",
      "help -s cd",
      "man cd",
      "help -d cd"
    ],
    answer: 3,
    explanation: "help -d prints the short description, help -s prints only the synopsis line, and help cd prints the full text. man cd fails on most systems because cd is a builtin, so the lookup belongs to bash, not to man."
  }
];

window.QUESTION_BANK["system-calls-the-kernel-boundary"] = [
  { id: "system-calls-the-kernel-boundary-q1", type: "mcq", difficulty: "recall", title: "What a libc wrapper does",
    prompt: "What does a libc wrapper such as open() do when a C program calls it?",
    question: "What does a libc wrapper such as open() do when a C program calls it?",
    options: [
      "It writes directly to the disk controller registers",
      "It copies the whole file into a buffer in the kernel",
      "It places the call number and arguments in registers and executes the trap instruction that enters the kernel",
      "It asks the shell for permission to open the file"
    ],
    answer: 2,
    explanation: "The wrapper sets up the registers the kernel expects and traps into kernel mode. Direct hardware access is the tempting wrong answer, and user programs are not allowed to do it."
  },
  { id: "system-calls-the-kernel-boundary-q2", type: "mcq", difficulty: "apply", title: "Identifying an error name",
    prompt: "A command prints cat: /nope: No such file or directory. Which errno name does this message describe?",
    question: "A command prints cat: /nope: No such file or directory. Which errno name does this message describe?",
    options: [
      "ENOENT",
      "EACCES",
      "EISDIR",
      "EBADF"
    ],
    answer: 0,
    explanation: "ENOENT means no such file or directory. EACCES is permission denied, which is the usual wrong guess for a path error, and EISDIR is for a directory where a file was expected."
  },
  { id: "system-calls-the-kernel-boundary-q3", type: "mcq", difficulty: "apply", title: "Tracing only openat and read",
    prompt: "Which command shows only the openat and read calls that cat makes when it reads notes.txt?",
    question: "Which command shows only the openat and read calls that cat makes when it reads notes.txt?",
    options: [
      "strace cat notes.txt | grep openat",
      "cat --trace=openat,read notes.txt",
      "ltrace -e openat cat notes.txt",
      "strace -e trace=openat,read cat notes.txt"
    ],
    answer: 3,
    explanation: "strace writes its report to stderr, so piping stdout into grep never sees the trace. The correct form names the calls with -e trace= and runs cat under strace. ltrace reports library calls, not system calls."
  },
  { id: "system-calls-the-kernel-boundary-q4", type: "mcq", difficulty: "analyze", title: "Why strace -f matters",
    prompt: "You run strace on a shell command that starts a child process. Why would you add -f?",
    question: "You run strace on a shell command that starts a child process. Why would you add -f?",
    options: [
      "It sends the trace output into a file instead of the terminal",
      "It follows child processes created by fork or clone, so the child's execve and file calls are shown",
      "It shows the file descriptors of the parent only",
      "It limits the trace to the first five system calls"
    ],
    answer: 1,
    explanation: "Without -f, strace traces only the process it started, so you see the fork happen but not what the child does. The file-output option is a separate flag, -o, and is the tempting wrong answer."
  }
];

window.QUESTION_BANK["exit-status-basics"] = [
  { id: "exit-status-basics-q1", type: "mcq", difficulty: "recall", title: "Status for a missing command",
    prompt: "What exit status does bash report for a command name it cannot find on the PATH?",
    question: "What exit status does bash report for a command name it cannot find on the PATH?",
    options: [
      "0",
      "1",
      "126",
      "127"
    ],
    answer: 3,
    explanation: "127 means command not found. 126 is the tempting wrong answer, and it means the command exists but cannot be executed, such as a directory."
  },
  { id: "exit-status-basics-q2", type: "mcq", difficulty: "apply", title: "Pipeline with pipefail",
    prompt: "After you run set -o pipefail, what does false | true; echo $? print?",
    question: "After you run set -o pipefail, what does false | true; echo $? print?",
    options: [
      "0",
      "1",
      "2",
      "130"
    ],
    answer: 1,
    explanation: "With pipefail, the pipeline status is the rightmost nonzero status, which is the 1 from false. Without the option it would print 0, because true is the last command."
  },
  { id: "exit-status-basics-q3", type: "mcq", difficulty: "apply", title: "Status with one bad operand",
    prompt: "In a directory where /nope does not exist, what does ls /workspace /nope; echo $? print after the listing?",
    question: "In a directory where /nope does not exist, what does ls /workspace /nope; echo $? print after the listing?",
    options: [
      "0, because ls listed /workspace successfully",
      "1, because one operand is missing",
      "2, because ls failed on one of its operands",
      "127, because /nope is not a command"
    ],
    answer: 2,
    explanation: "ls reports serious trouble with 2 even when some operands succeed. The 0 answer is the tempting wrong one, since the listing of /workspace does appear."
  },
  { id: "exit-status-basics-q4", type: "mcq", difficulty: "analyze", title: "Status from exit 300",
    prompt: "A script ends with exit 300. What exit status does its caller see?",
    question: "A script ends with exit 300. What exit status does its caller see?",
    options: [
      "44",
      "300",
      "255",
      "0"
    ],
    answer: 0,
    explanation: "Only the low eight bits of the status survive, and 300 modulo 256 is 44. The value 300 cannot be represented, and 255 is the tempting answer for an out-of-range value, but it is not what the arithmetic gives."
  }
];
