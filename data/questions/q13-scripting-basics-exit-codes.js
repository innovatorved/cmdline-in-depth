window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["first-script-and-shebang"] = [
  { id: "first-script-and-shebang-q1", type: "mcq", difficulty: "recall", title: "Characters that start a shebang",
    prompt: "Which two characters must be the first two bytes of a script for the kernel to treat the first line as an interpreter line?",
    question: "Which two characters must be the first two bytes of a script for the kernel to treat the first line as an interpreter line?",
    options: ["#!", "#$", "!#", "//"],
    answer: 0,
    explanation: "The kernel looks for the two characters hash and bang at the very start of the file. The other pairs are not recognized, so a file that starts with them is not handled by the script loader."
  },
  { id: "first-script-and-shebang-q2", type: "mcq", difficulty: "apply", title: "Run by path without execute bit",
    prompt: "A script has a correct shebang but no execute permission. What does ./hello.sh print, and what is its exit status?",
    question: "A script has a correct shebang but no execute permission. What does ./hello.sh print, and what is its exit status?",
    options: ["It runs normally and exits with 0", "bash: ./hello.sh: Permission denied, with status 126", "command not found, with status 127", "a syntax error, with status 2"],
    answer: 1,
    explanation: "Running by path needs the execute bit, so the kernel refuses and the shell reports Permission denied with status 126. Status 127 is for a name that cannot be found, which is the wrong explanation here."
  },
  { id: "first-script-and-shebang-q3", type: "mcq", difficulty: "apply", title: "Shebang ignored by bash file",
    prompt: "A file starts with the line #!/usr/bin/python3, but its body is bash commands. You run bash file. What runs the body?",
    question: "A file starts with the line #!/usr/bin/python3, but its body is bash commands. You run bash file. What runs the body?",
    options: ["Python, because the shebang names it", "The kernel, which runs the file itself", "Bash, because the first line is a comment to bash", "Nothing, because the shebang blocks the run"],
    answer: 2,
    explanation: "When you pass the file to bash, the shebang is ignored, and bash treats the line as a comment because it starts with a hash sign. The Python interpreter is used only when the file is run by its path."
  },
  { id: "first-script-and-shebang-q4", type: "mcq", difficulty: "analyze", title: "Why a bare name fails",
    prompt: "An executable script is in the current directory, and the directory is not in PATH. Why does typing hello.sh with no ./ fail?",
    question: "An executable script is in the current directory, and the directory is not in PATH. Why does typing hello.sh with no ./ fail?",
    options: ["Scripts must have a .sh extension to be run", "Scripts cannot be run from /workspace", "The shebang must be a relative path", "A name without a slash is searched only in PATH, and the current directory is usually not in PATH"],
    answer: 3,
    explanation: "Bash searches PATH for a name that has no slash, so a script in the current directory is not found unless that directory is in PATH. The ./ prefix turns the name into a path, which avoids the search."
  }
];

window.QUESTION_BANK["positional-parameters"] = [
  { id: "positional-parameters-q1", type: "mcq", difficulty: "recall", title: "Count after two arguments",
    prompt: "You run ./show.sh with the arguments one two and three. The first argument contains a space. What is the value of $# inside the script?",
    question: "You run ./show.sh with the arguments one two and three. The first argument contains a space. What is the value of $# inside the script?",
    options: ["1", "3", "2", "4"],
    answer: 2,
    explanation: "The quoted argument one two is one argument, so the script receives two arguments in total. The tempting answer 3 counts the words typed, but quoting keeps the first pair together."
  },
  { id: "positional-parameters-q2", type: "mcq", difficulty: "apply", title: "Looping over the quoted list",
    prompt: "With the same two arguments, the script runs for arg in \"$@\"; do echo \"[$arg]\"; done. What is printed?",
    question: "With the same two arguments, the script runs for arg in \"$@\"; do echo \"[$arg]\"; done. What is printed?",
    options: ["Two lines: [one two] then [three]", "Three lines: [one], [two], [three]", "One line: [one two three]", "Two lines: [one] then [two three]"],
    answer: 0,
    explanation: "The quoted form gives one word per argument, so the first argument stays whole and prints as one bracketed line. The option that splits one two is wrong, because the quotes prevent that split."
  },
  { id: "positional-parameters-q3", type: "mcq", difficulty: "apply", title: "Value of $1 after one shift",
    prompt: "A script starts with the arguments a, b, and c, and it calls shift once. What is the value of $1 afterward?",
    question: "A script starts with the arguments a, b, and c, and it calls shift once. What is the value of $1 afterward?",
    options: ["a", "An empty string", "c", "b"],
    answer: 3,
    explanation: "Shift removes the first argument, so the old second argument b moves into $1. The value a is gone, and the empty string appears only when no arguments remain."
  },
  { id: "positional-parameters-q4", type: "mcq", difficulty: "analyze", title: "Arguments inside a function",
    prompt: "A script runs with the arguments x and y. It defines a function f that echoes $1, and then the script calls f z. What does the call print?",
    question: "A script runs with the arguments x and y. It defines a function f that echoes $1, and then the script calls f z. What does the call print?",
    options: ["x", "z", "x and z", "an empty line"],
    answer: 1,
    explanation: "Inside a function, the positional parameters are the arguments of that call, so $1 is z. The script arguments x and y are not visible to the function body unless they are passed in."
  }
];

window.QUESTION_BANK["test-brackets-and-double-brackets"] = [
  { id: "test-brackets-and-double-brackets-q1", type: "mcq", difficulty: "recall", title: "Test for an empty string",
    prompt: "Which test operator is true when a string is empty?",
    question: "Which test operator is true when a string is empty?",
    options: ["-n", "-z", "-e", "-d"],
    answer: 1,
    explanation: "The option -z is true for a zero-length string, and -n is true for a string that is not empty. The file tests -e and -d check paths, not text."
  },
  { id: "test-brackets-and-double-brackets-q2", type: "mcq", difficulty: "apply", title: "Comparing with less than",
    prompt: "What does the expression 10 less-than 9, written inside double brackets, evaluate to?",
    question: "What does the expression 10 less-than 9, written inside double brackets, evaluate to?",
    options: ["True, because 10 sorts before 9 as text", "False, because the comparison is numeric", "A syntax error", "True, because the comparison is numeric"],
    answer: 0,
    explanation: "Inside double brackets, the less-than operator compares strings, and as text 10 sorts before 9. A numeric comparison would require the -lt option or arithmetic, and that would make the result false."
  },
  { id: "test-brackets-and-double-brackets-q3", type: "mcq", difficulty: "apply", title: "Why an empty variable passes",
    prompt: "Variable x is empty, and a script runs [ -n $x ]. Why is the test true?",
    question: "Variable x is empty, and a script runs [ -n $x ]. Why is the test true?",
    options: ["Syntax error", "Bash expands x to zero", "It is true because -n tests whether x has length, and an empty value has length", "After expansion the command is [ -n ], and a single non-empty word is true"],
    answer: 3,
    explanation: "The empty expansion disappears, so the test sees only -n. A single non-empty word counts as true in the one-argument form, which is why quoting the variable is needed."
  },
  { id: "test-brackets-and-double-brackets-q4", type: "mcq", difficulty: "analyze", title: "Why double brackets keep the value whole",
    prompt: "When a holds the value x y, the test [ $a = $b ] can break because the value is split into two words. Why does [[ $a = $b ]] avoid that problem?",
    question: "When a holds the value x y, the test [ $a = $b ] can break because the value is split into two words. Why does [[ $a = $b ]] avoid that problem?",
    options: ["Double brackets are a builtin, and single brackets are a keyword", "Double brackets run the value as a command", "Double brackets do not split their operands into words, so the value stays whole", "Double brackets accept only numbers"],
    answer: 2,
    explanation: "The double-bracket keyword does not perform word splitting or file name expansion on its operands, so the value stays one word. The tempting answer about builtins and keywords has the two forms reversed."
  }
];

window.QUESTION_BANK["if-elif-and-case"] = [
  { id: "if-elif-and-case-q1", type: "mcq", difficulty: "recall", title: "What selects an if branch",
    prompt: "In an if statement, what decides which branch runs?",
    question: "In an if statement, what decides which branch runs?",
    options: ["The output the condition command prints", "The number of words in the condition", "The exit status of the command after if", "The value of PATH"],
    answer: 2,
    explanation: "The if statement uses the exit status of its condition command, where zero selects then. The printed output is not checked, so a command that prints nothing can still choose the then branch."
  },
  { id: "if-elif-and-case-q2", type: "mcq", difficulty: "apply", title: "Alternative patterns in case",
    prompt: "With x set to b, what does the statement case $x in a|b) echo one ;; *) echo two ;; esac print?",
    question: "With x set to b, what does the statement case $x in a|b) echo one ;; *) echo two ;; esac print?",
    options: ["two", "one", "b", "nothing"],
    answer: 1,
    explanation: "The vertical bar joins a and b in one branch, so b matches that branch and prints one. The default branch does not run once an earlier branch has matched."
  },
  { id: "if-elif-and-case-q3", type: "mcq", difficulty: "apply", title: "Matching a file name",
    prompt: "With x set to notes.md, the case statement has branches for *.txt, then *.md or *.rst, then a default. Which branch prints?",
    question: "With x set to notes.md, the case statement has branches for *.txt, then *.md or *.rst, then a default. Which branch prints?",
    options: ["The branch that prints b", "The branch that prints a", "The branch that prints c", "No branch prints"],
    answer: 0,
    explanation: "The name notes.md does not match *.txt, but it matches *.md in the second branch, which prints b. The default would print c only when no earlier pattern matched."
  },
  { id: "if-elif-and-case-q4", type: "mcq", difficulty: "analyze", title: "How case chooses a branch",
    prompt: "Which statement about case patterns is true?",
    question: "Which statement about case patterns is true?",
    options: ["Patterns are regular expressions, so a dot matches any character", "Every matching branch runs in order", "Patterns must list every possible value", "Patterns are shell globs, and only the first matching branch runs, so order matters"],
    answer: 3,
    explanation: "Case patterns are globs, not regular expressions, and the first matching branch runs before the statement ends. Placing a broad pattern first hides the narrower patterns after it."
  }
];

window.QUESTION_BANK["loops-for-while-until"] = [
  { id: "loops-for-while-until-q1", type: "mcq", difficulty: "recall", title: "Iterations of a word list",
    prompt: "How many times does the body of for i in 1 2 3 run?",
    question: "How many times does the body of for i in 1 2 3 run?",
    options: ["1", "2", "3", "0"],
    answer: 2,
    explanation: "A for loop runs its body once for each word in the list, and the list has three words. The count is not related to the values of the words."
  },
  { id: "loops-for-while-until-q2", type: "mcq", difficulty: "apply", title: "Glob with no matches",
    prompt: "A loop for f in *.log runs in a directory with no .log files. What does f hold in the first and only iteration?",
    question: "A loop for f in *.log runs in a directory with no .log files. What does f hold in the first and only iteration?",
    options: ["*.log, the literal pattern, unless nullglob is set", "An empty string", "The first file in the directory", "The loop does not run at all"],
    answer: 0,
    explanation: "When a glob matches nothing, bash keeps the pattern as written, so the loop runs once with that text. Setting nullglob removes the pattern instead, which is the reason a test with -e is a common guard."
  },
  { id: "loops-for-while-until-q3", type: "mcq", difficulty: "apply", title: "Result of a counting loop",
    prompt: "The script sets sum to 0 and i to 1, then runs while i is at most 3, adding i to sum and increasing i. What does echo sum print?",
    question: "The script sets sum to 0 and i to 1, then runs while i is at most 3, adding i to sum and increasing i. What does echo sum print?",
    options: ["3", "4", "10", "6"],
    answer: 3,
    explanation: "The loop adds 1, 2, and 3, which gives 6. The value 10 is the sum for four numbers, so it comes from an off-by-one reading of the loop bound."
  },
  { id: "loops-for-while-until-q4", type: "mcq", difficulty: "analyze", title: "Reading lines that contain spaces",
    prompt: "Which loop keeps lines that contain spaces intact when it reads a file?",
    question: "Which loop keeps lines that contain spaces intact when it reads a file?",
    options: ["for line in $(cat file); do ... done", "while IFS= read -r line; do ... done < file", "for line in $(seq file); do ... done", "for line in $(< file); do ... done"],
    answer: 1,
    explanation: "The while read form returns each line whole, and the IFS assignment keeps leading spaces. The for forms split command output at spaces and tabs, so each line breaks into several words."
  }
];

window.QUESTION_BANK["reading-input-with-read"] = [
  { id: "reading-input-with-read-q1", type: "mcq", difficulty: "recall", title: "Purpose of the -r option",
    prompt: "What does the -r option of the read builtin do?",
    question: "What does the -r option of the read builtin do?",
    options: ["Reads from a file named r", "Repeats the read until end of file", "Disables backslash escape processing", "Reads only one character"],
    answer: 2,
    explanation: "The -r option makes read treat backslashes literally, so a backslash does not join lines or escape the next character. The other options describe behavior that read does not have."
  },
  { id: "reading-input-with-read-q2", type: "mcq", difficulty: "apply", title: "Whitespace stripping",
    prompt: "The input line is two spaces, the word padded, and two spaces. After read x with the default IFS, what is the value of x?",
    question: "The input line is two spaces, the word padded, and two spaces. After read x with the default IFS, what is the value of x?",
    options: ["  padded  ", "padded  ", "  padded", "padded"],
    answer: 3,
    explanation: "With the default IFS, read strips leading and trailing whitespace, so x holds only the word. Setting IFS to an empty value is the way to keep the spaces."
  },
  { id: "reading-input-with-read-q3", type: "mcq", difficulty: "apply", title: "Counter after a pipeline",
    prompt: "The script sets n to 0, then runs printf with two lines piped into a while loop that adds 1 to n for each line, and then runs echo on n. What is printed?",
    question: "The script sets n to 0, then runs printf with two lines piped into a while loop that adds 1 to n for each line, and then runs echo on n. What is printed?",
    options: ["0", "2", "1", "An error"],
    answer: 0,
    explanation: "In bash the loop at the end of a pipeline runs in a subshell, so the increments are lost when the pipeline ends. The variable keeps the value 0 that it had before the pipeline."
  },
  { id: "reading-input-with-read-q4", type: "mcq", difficulty: "analyze", title: "Why the last line needs a test",
    prompt: "A file ends with a line that has no trailing newline. Why does read in a while loop return status 1 on that line, even though it stored the text?",
    question: "A file ends with a line that has no trailing newline. Why does read in a while loop return status 1 on that line, even though it stored the text?",
    options: ["The text is discarded when no newline is found", "read reached end of input before a newline, so it reports failure while still storing the partial line", "bash does not allow that kind of input", "read stores nothing at the end of a file"],
    answer: 1,
    explanation: "The read command reports failure when it hits end of input before a newline, but the partial text is already in the variable. A loop that tests for a nonempty variable after the read processes that final line."
  }
];

window.QUESTION_BANK["exit-codes-and-logical-operators"] = [
  { id: "exit-codes-and-logical-operators-q1", type: "mcq", difficulty: "recall", title: "Status of a process killed by SIGTERM",
    prompt: "A command is ended by SIGTERM, which is signal 15. What does $? hold right after it?",
    question: "A command is ended by SIGTERM, which is signal 15. What does $? hold right after it?",
    options: ["15", "128", "143", "-15"],
    answer: 2,
    explanation: "A process killed by signal N reports 128 plus N, so SIGTERM gives 143. The value 15 is the signal number itself, not the status that the shell stores."
  },
  { id: "exit-codes-and-logical-operators-q2", type: "mcq", difficulty: "apply", title: "Status after false or true",
    prompt: "You run false || true, and then echo $?. What does echo print?",
    question: "You run false || true, and then echo $?. What does echo print?",
    options: ["1", "0", "2", "127"],
    answer: 1,
    explanation: "The left side fails, so true runs and succeeds, and the status of the whole list is 0. The status 1 belongs to false, but it is overwritten by the last command that ran."
  },
  { id: "exit-codes-and-logical-operators-q3", type: "mcq", difficulty: "apply", title: "Script without an exit statement",
    prompt: "A script has no exit statement, and its last command fails with status 1. What status does the script return to its caller?",
    question: "A script has no exit statement, and its last command fails with status 1. What status does the script return to its caller?",
    options: ["0", "The script never exits", "2", "1"],
    answer: 3,
    explanation: "Without an explicit exit, the script returns the status of the last command it ran, which is 1 here. The status 0 would require the script to end with a successful command."
  },
  { id: "exit-codes-and-logical-operators-q4", type: "mcq", difficulty: "analyze", title: "When the last branch runs",
    prompt: "In the list cmd1 && cmd2 || cmd3, when does cmd3 run?",
    question: "In the list cmd1 and cmd2 joined by an and operator, followed by an or operator and cmd3, when does cmd3 run?",
    options: ["When cmd1 fails, or when cmd1 succeeds and cmd2 fails", "Only when cmd1 fails", "Only when cmd2 succeeds", "Always, whatever the statuses are"],
    answer: 0,
    explanation: "The or operator runs cmd3 whenever the chain so far has a nonzero status. That includes cmd1 failing and also cmd2 failing after cmd1 succeeded, which is why the chain is not a reliable if-else."
  }
];

window.QUESTION_BANK["option-parsing-with-getopts"] = [
  { id: "option-parsing-with-getopts-q1", type: "mcq", difficulty: "recall", title: "Meaning of the colon in an option string",
    prompt: "In the option string vn:, what does the colon after n mean?",
    question: "In the option string vn:, what does the colon after n mean?",
    options: ["n is optional, and the script can run without it", "-n takes a value, which getopts stores in OPTARG", "-n is a long option with two dashes", "n must appear last on the command line"],
    answer: 1,
    explanation: "A letter followed by a colon in the option string takes a value, and getopts stores that value in OPTARG. Options are never optional in this sense, and getopts handles only single-letter options."
  },
  { id: "option-parsing-with-getopts-q2", type: "mcq", difficulty: "apply", title: "Purpose of the shift after getopts",
    prompt: "After the getopts loop, the script runs shift with the value of OPTIND minus 1. What is the purpose of this line?",
    question: "After the getopts loop, the script runs shift with the value of OPTIND minus 1. What is the purpose of this line?",
    options: ["It resets OPTIND to 0", "It counts the options that were given", "It deletes the file arguments", "It removes the parsed options so that the remaining arguments start at $1"],
    answer: 3,
    explanation: "OPTIND points past the options that getopts consumed, so shifting by OPTIND minus 1 leaves only the plain arguments in the positional parameters. The line does not change OPTIND or remove files."
  },
  { id: "option-parsing-with-getopts-q3", type: "mcq", difficulty: "apply", title: "Value of OPTIND after two options",
    prompt: "A script with the option string vn: runs with the arguments -v, -n, ana, and file. When the loop ends with no shift, what is OPTIND?",
    question: "A script with the option string vn: runs with the arguments -v, -n, ana, and file. When the loop ends with no shift, what is OPTIND?",
    options: ["2", "3", "4", "5"],
    answer: 2,
    explanation: "The words -v, -n, and ana are consumed, so the next word to process is file, which is the fourth argument. OPTIND therefore holds 4 after the loop ends."
  },
  { id: "option-parsing-with-getopts-q4", type: "mcq", difficulty: "analyze", title: "Result for an unknown option",
    prompt: "The script runs with the single argument -x, and the option string is vn:. What value does getopts store in the opt variable?",
    question: "The script runs with the single argument -x, and the option string is vn:. What value does getopts store in the opt variable?",
    options: ["?", "x", "-", "an empty string"],
    answer: 0,
    explanation: "An unknown letter makes getopts set opt to a question mark, and the letter x goes into OPTARG. Testing OPTARG instead of opt would give the wrong branch for the error."
  }
];

window.QUESTION_BANK["case-how-the-kernel-runs-a-script"] = [
  { id: "case-how-the-kernel-runs-a-script-q1", type: "mcq", difficulty: "recall", title: "System call that starts a program",
    prompt: "Which system call makes the kernel load the program named by a script file, after the shell has forked a child?",
    question: "Which system call makes the kernel load the program named by a script file, after the shell has forked a child?",
    options: ["fork", "execve", "waitpid", "open"],
    answer: 1,
    explanation: "The child calls execve to replace its image with the program, and the kernel then applies the script loader for a file that starts with the shebang. Fork creates the child, but it does not load a program."
  },
  { id: "case-how-the-kernel-runs-a-script-q2", type: "mcq", difficulty: "apply", title: "Shebang with an option on Linux",
    prompt: "A script starts with #!/usr/bin/env bash -e, and running ./s.sh reports an error from env about bash -e. Why?",
    question: "A script starts with #!/usr/bin/env bash -e, and running ./s.sh reports an error from env about bash -e. Why?",
    options: ["env receives the whole rest of the line as one argument, so it looks for a program named bash -e", "env does not exist on Linux", "The option -e is not allowed in a shebang because it contains a hyphen", "bash -e is valid, but the script needs execute permission for env"],
    answer: 0,
    explanation: "The kernel passes everything after the interpreter path as a single argument, so env sees the one word bash -e. The fix is to remove the option or use an absolute interpreter path."
  },
  { id: "case-how-the-kernel-runs-a-script-q3", type: "mcq", difficulty: "apply", title: "File with no shebang",
    prompt: "A file has the execute bit but no shebang. Running ./f works in bash without any error. What does execve return, and what does bash do next?",
    question: "A file has the execute bit but no shebang. Running ./f works in bash without any error. What does execve return, and what does bash do next?",
    options: ["Success, so the kernel runs the file as a binary", "EACCES, so bash refuses to run the file", "ENOEXEC, so bash runs the file itself as a shell script", "ENOENT, so bash prints command not found"],
    answer: 2,
    explanation: "When the format is not recognized, execve returns ENOEXEC, and bash then runs the file as a shell script in a child process. The EACCES error would instead mean that the permission bits block execution."
  },
  { id: "case-how-the-kernel-runs-a-script-q4", type: "mcq", difficulty: "analyze", title: "PID after execve",
    prompt: "After execve starts the interpreter for a shebang script, what is the PID of the process that runs the script?",
    question: "After execve starts the interpreter for a shebang script, what is the PID of the process that runs the script?",
    options: ["A new PID, because the kernel creates a new process", "Always 1", "Zero", "The same PID, since execve replaces the process image"],
    answer: 3,
    explanation: "Execve replaces the memory image of the calling process but keeps the same process ID. The new PID answer describes what would happen with a second fork, which the script loader does not perform."
  }
];

window.QUESTION_BANK["build-cli-todo-app"] = [
  { id: "build-cli-todo-app-q1", type: "mcq", difficulty: "recall", title: "Exit status for usage errors",
    prompt: "In the reference todo script, which exit status does a usage error use?",
    question: "In the reference todo script, which exit status does a usage error use?",
    options: ["1", "2", "127", "0"],
    answer: 1,
    explanation: "The usage function exits with 2, which follows the convention for misuse of a command. The value 1 is reserved for a done with a number that has no task."
  },
  { id: "build-cli-todo-app-q2", type: "mcq", difficulty: "apply", title: "Numbering after done",
    prompt: "The file holds buy milk and then call mom. What does list print after done 1 runs?",
    question: "The file holds buy milk and then call mom. What does list print after done 1 runs?",
    options: ["1. buy milk", "removed: call mom", "no task 1", "1. call mom"],
    answer: 3,
    explanation: "The removed task was number 1, so call mom moves up and becomes number 1 in the new listing. The tempting answer 1. buy milk shows the task that was just removed."
  },
  { id: "build-cli-todo-app-q3", type: "mcq", difficulty: "apply", title: "Spaces in added words",
    prompt: "A user runs todo.sh add buy, then three spaces, then milk. What does list print for that task?",
    question: "A user runs todo.sh add buy, then three spaces, then milk. What does list print for that task?",
    options: ["1. buy milk", "1. buy   milk", "1. buy", "1. milk"],
    answer: 0,
    explanation: "The add branch joins its arguments with the first character of IFS through the star form, so the words are stored with single spaces. The extra spaces typed on the command line are not kept."
  },
  { id: "build-cli-todo-app-q4", type: "mcq", difficulty: "analyze", title: "Why the file is read with read",
    prompt: "Why does the list branch use while IFS= read -r line instead of for line in $(cat file)?",
    question: "Why does the list branch use while IFS= read -r line instead of for line in $(cat file)?",
    options: ["for is not allowed in bash", "cat cannot be used in scripts", "The read form keeps each line whole, including spaces and backslashes", "read is faster and needs no file"],
    answer: 2,
    explanation: "The read form returns each line unchanged, and the for form splits the command output into words at spaces. Splitting would break a task such as buy milk into two separate lines."
  }
];
