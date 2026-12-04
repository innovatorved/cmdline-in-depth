window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["what-happens-when-you-type-a-command"] = [
  { id: "what-happens-when-you-type-a-command-q1", type: "mcq", difficulty: "recall", title: "Holder of the pty master",
    prompt: "Which component holds the master end of the pseudo-terminal while you type a command in a terminal window?",
    question: "Which component holds the master end of the pseudo-terminal while you type a command in a terminal window?",
    options: ["bash", "The program being run, such as ls", "The terminal emulator", "The line discipline"],
    answer: 2,
    explanation: "The terminal emulator opens /dev/ptmx and keeps the master side, while bash and its programs use the slave side. The line discipline is kernel code that sits between the two ends, not a process that holds either one."
  },
  { id: "what-happens-when-you-type-a-command-q2", type: "mcq", difficulty: "apply", title: "Exit status after Ctrl-C",
    prompt: "You run sleep 100 and press Ctrl-C. Then you run echo $?. What does it print?",
    question: "You run sleep 100 and press Ctrl-C. Then you run echo $?. What does it print?",
    options: ["0", "2", "1", "130"],
    answer: 3,
    explanation: "SIGINT is signal 2, and bash reports a process killed by signal N as 128 plus N, which is 130. The value 2 is the signal number itself, and the value 1 would mean an ordinary failure, so neither is the status bash stores."
  },
  { id: "what-happens-when-you-type-a-command-q3", type: "mcq", difficulty: "apply", title: "PPID of ps",
    prompt: "You run echo $$ and then ps -o pid,ppid,tty,comm in the same shell. What is the PPID of the ps line?",
    question: "You run echo $$ and then ps -o pid,ppid,tty,comm in the same shell. What is the PPID of the ps line?",
    options: ["1", "The PID of ls, if you ran it earlier", "The PID that echo $$ printed", "0"],
    answer: 2,
    explanation: "The ps program is a child of the shell that started it, so its parent process ID equals the shell PID that echo $$ printed. PID 1 is the init process, not the shell that launched ps."
  },
  { id: "what-happens-when-you-type-a-command-q4", type: "mcq", difficulty: "analyze", title: "Why bash forks before execve",
    prompt: "Why does bash call fork() before calling execve() when it runs an external program?",
    question: "Why does bash call fork() before calling execve() when it runs an external program?",
    options: ["execve() cannot be called by a process that has a terminal", "So the shell keeps running and can wait for the command, while the child is replaced by the program", "So the program gets a new PID that is unrelated to bash", "So the kernel can check the program for syntax errors first"],
    answer: 1,
    explanation: "execve() replaces the memory image of the calling process, so calling it in bash would end the shell. Forking first gives bash a child to replace, and bash then waits for it and reads its exit status. The tempting answer about a new PID is wrong because execve() keeps the PID."
  }
];

window.QUESTION_BANK["terminals-ttys-and-ptys"] = [
  { id: "terminals-ttys-and-ptys-q1", type: "mcq", difficulty: "recall", title: "Ctrl-D on an empty line",
    prompt: "In canonical mode, what does Ctrl-D do when it is typed at the start of an empty line?",
    question: "In canonical mode, what does Ctrl-D do when it is typed at the start of an empty line?",
    options: ["It sends SIGINT to the foreground process group", "It suspends the foreground job", "It makes the next read return zero bytes, which signals end of file", "It sends SIGQUIT and writes a core file"],
    answer: 2,
    explanation: "Ctrl-D is the end-of-file character, and a read that gets zero bytes reports end of file, which is why cat exits. Ctrl-C is the one that sends SIGINT, so the first option describes the wrong key."
  },
  { id: "terminals-ttys-and-ptys-q2", type: "mcq", difficulty: "apply", title: "Ctrl-C inside vim",
    prompt: "Pressing Ctrl-C does not exit vim, but it does exit a plain cat. What explains the difference?",
    question: "Pressing Ctrl-C does not exit vim, but it does exit a plain cat. What explains the difference?",
    options: ["vim runs in a separate kernel, so signals do not reach it", "vim changes the terminal to raw mode, where ^C arrives as a byte instead of generating SIGINT", "cat ignores the terminal and vim does not", "vim has a built-in handler that writes the ^C to the screen only when the buffer is empty"],
    answer: 1,
    explanation: "Full-screen programs such as vim switch the tty to raw mode, which turns off signal generation. The 0x03 byte then reaches vim as an ordinary key, and vim decides what it means. The tempting answer about a separate kernel is wrong, since vim runs under the same kernel as cat."
  },
  { id: "terminals-ttys-and-ptys-q3", type: "mcq", difficulty: "apply", title: "What kill = ^U does",
    prompt: "The output of stty -a includes kill = ^U. What does that character do when you type it at a shell prompt?",
    question: "The output of stty -a includes kill = ^U. What does that character do when you type it at a shell prompt?",
    options: ["It deletes one word to the left of the cursor", "It sends SIGKILL to the shell", "It sends the current line to the program and clears the screen", "It discards the whole line you are typing before Enter is pressed"],
    answer: 3,
    explanation: "The kill character tells the line discipline to discard the entire pending line in canonical mode. It does not delete a word, and it does not send any signal, so SIGKILL is wrong as well."
  },
  { id: "terminals-ttys-and-ptys-q4", type: "mcq", difficulty: "analyze", title: "Why the kernel holds the line",
    prompt: "Why does the kernel provide a line discipline between the pty master and the slave, rather than leaving editing to each program?",
    question: "Why does the kernel provide a line discipline between the pty master and the slave, rather than leaving editing to each program?",
    options: ["So that every program can read its input faster", "So that the emulator does not need to be installed", "So that one implementation of editing, echo, and signal keys works for every program on the tty, and programs can switch the behavior with termios", "So that the slave device can be shared between two different shells at once"],
    answer: 2,
    explanation: "The line discipline gives all programs the same editing, echo, and control-key behavior, and each program can change it through termios. Speed and installation are not the reason, and a single slave is not shared between shells."
  }
];

window.QUESTION_BANK["shell-read-parse-execute-loop"] = [
  { id: "shell-read-parse-execute-loop-q1", type: "mcq", difficulty: "recall", title: "First step of the shell operation",
    prompt: "In the bash Shell Operation sequence, which step comes first for a line you type?",
    question: "In the bash Shell Operation sequence, which step comes first for a line you type?",
    options: ["Perform parameter expansion", "Perform redirections", "Read the input", "Execute the command"],
    answer: 2,
    explanation: "Bash first reads the input, then breaks it into words and operators, and only then parses and expands it. Expansion and redirection come after tokenizing, and execution comes last."
  },
  { id: "shell-read-parse-execute-loop-q2", type: "mcq", difficulty: "apply", title: "Unquoted variable with two spaces",
    prompt: "After x=\"a  b\" (two spaces), what does printf '[%s]\\n' $x print?",
    question: "After x=\"a  b\" (two spaces), what does printf '[%s]\\n' $x print?",
    options: ["[a  b]", "[a b]", "The literal text [a]\\n[b] on one line", "Two lines: [a] and then [b]"],
    answer: 3,
    explanation: "The unquoted $x is split on the spaces into the two words a and b, and printf reuses its format for each one, so the output is two bracketed lines. The quoted form would print [a  b] once, and the literal text option is wrong because printf interprets the \\n escape as a newline."
  },
  { id: "shell-read-parse-execute-loop-q3", type: "mcq", difficulty: "apply", title: "Files created by touch",
    prompt: "In an empty directory you run touch 'a b' c. How many files does the command create, and what are their names?",
    question: "In an empty directory you run touch 'a b' c. How many files does the command create, and what are their names?",
    options: ["One file named a b c", "Three files named a, b, and c", "Two files named a b and c", "Two files named a and b"],
    answer: 2,
    explanation: "The quotes keep a b as one word, so touch receives two arguments, a b and c, and creates two files. The option with three files is tempting because it splits the quoted name, but quoting prevents that split."
  },
  { id: "shell-read-parse-execute-loop-q4", type: "mcq", difficulty: "analyze", title: "Glob from a variable value",
    prompt: "In a directory that contains exactly the files a.txt and b.txt, you run x='*.txt' and then echo $x. What is printed?",
    question: "In a directory that contains exactly the files a.txt and b.txt, you run x='*.txt' and then echo $x. What is printed?",
    options: ["*.txt", "a.txt b.txt", "a.txt", "An error, because the pattern is inside a variable"],
    answer: 1,
    explanation: "The unquoted expansion of $x is subject to pathname expansion after parameter expansion, so the pattern matches both files. Quoting, as in echo \"$x\", would print *.txt literally, which is the tempting wrong answer."
  }
];

window.QUESTION_BANK["builtins-programs-aliases-functions"] = [
  { id: "builtins-programs-aliases-functions-q1", type: "mcq", difficulty: "recall", title: "First check for a plain name",
    prompt: "In an interactive bash, which lookup is checked first for a plain word that is not a keyword?",
    question: "In an interactive bash, which lookup is checked first for a plain word that is not a keyword?",
    options: ["Directories in PATH", "Builtins", "Shell functions", "Aliases"],
    answer: 3,
    explanation: "Aliases are expanded when the line is read in an interactive shell, before function or builtin lookup. PATH search is the last step, after functions and builtins have been checked."
  },
  { id: "builtins-programs-aliases-functions-q2", type: "mcq", difficulty: "apply", title: "Bypassing an alias with a backslash",
    prompt: "You run greet() { echo function; } and then alias greet='echo alias'. What does \\greet print?",
    question: "You run greet() { echo function; } and then alias greet='echo alias'. What does \\greet print?",
    options: ["alias", "function", "An error, because the function was defined first", "greet"],
    answer: 1,
    explanation: "A backslash prevents alias expansion for that word, so bash moves on to the function named greet. The plain greet would print alias, because the alias wins over the function."
  },
  { id: "builtins-programs-aliases-functions-q3", type: "mcq", difficulty: "apply", title: "Printing only the kind",
    prompt: "Which command prints exactly the single word builtin for echo, so that a script can test it?",
    question: "Which command prints exactly the single word builtin for echo, so that a script can test it?",
    options: ["which echo", "type -a echo", "command -v echo", "type -t echo"],
    answer: 3,
    explanation: "type -t prints one word describing the kind of name, which is builtin for echo. type -a prints two lines, which are not suitable for a single test, and command -v prints the name echo rather than the word builtin."
  },
  { id: "builtins-programs-aliases-functions-q4", type: "mcq", difficulty: "analyze", title: "command skips functions",
    prompt: "You define echo() { printf 'function: %s\\n' \"$*\"; } and then run command echo hi. What is printed?",
    question: "You define echo() { printf 'function: %s\\n' \"$*\"; } and then run command echo hi. What is printed?",
    options: ["hi", "function: hi", "An error, because command cannot run a function name", "/bin/echo hi"],
    answer: 0,
    explanation: "The command builtin skips aliases and functions and finds the echo builtin, which prints hi. The tempting answer function: hi would be right for a plain echo hi, and /bin/echo hi is not printed because the builtin is found first."
  }
];
