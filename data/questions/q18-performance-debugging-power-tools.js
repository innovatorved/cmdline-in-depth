window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["measuring-with-time"] = [
  { id: "measuring-with-time-q1", type: "mcq", difficulty: "recall", title: "Which clock is kernel time",
    prompt: "Which of the three time values is the CPU time the kernel spends on the program's behalf?",
    question: "Which of the three time values is the CPU time the kernel spends on the program's behalf?",
    options: ["Real", "User", "Sys", "%P"],
    answer: 2,
    explanation: "Sys is kernel CPU time, such as reading files, allocating memory, and creating processes. Real is wall-clock time, and user is CPU time spent in the program's own code." },
  { id: "measuring-with-time-q2", type: "mcq", difficulty: "apply", title: "Why the braces matter",
    prompt: "You run { time sleep 1; } 2> timing.txt. Why are the braces there?",
    question: "You run { time sleep 1; } 2> timing.txt. Why are the braces there?",
    options: [
      "The braces run sleep in a subshell so the report is faster",
      "time refuses to run without braces",
      "Without the braces the report still goes to the terminal, because the redirection applies only to the command",
      "The braces send the command output to timing.txt as well"
    ],
    answer: 2,
    explanation: "The report goes to standard error, and the braces make the redirection apply to the whole group, including the report. Without them, the redirection covers only the command and the report stays on the terminal." },
  { id: "measuring-with-time-q3", type: "mcq", difficulty: "apply", title: "Output of TIMEFORMAT=%R",
    prompt: "After TIMEFORMAT=%R; { time sleep 0.2; } 2> elapsed.txt, what does elapsed.txt contain?",
    question: "After TIMEFORMAT=%R; { time sleep 0.2; } 2> elapsed.txt, what does elapsed.txt contain?",
    options: [
      "Real, user, and sys lines with minutes",
      "A single number of elapsed seconds with a decimal fraction",
      "The POSIX label lines with no decimals",
      "Nothing, because TIMEFORMAT must be set in a separate command"
    ],
    answer: 1,
    explanation: "The %R escape prints only the real time in seconds. The assignment comes before the timed command on the same line, so the shell reads it when the command finishes." },
  { id: "measuring-with-time-q4", type: "mcq", difficulty: "analyze", title: "Reading real versus user and sys",
    prompt: "A command reports real 10.0s, user 0.5s, and sys 0.3s. Which conclusion is best supported?",
    question: "A command reports real 10.0s, user 0.5s, and sys 0.3s. Which conclusion is best supported?",
    options: [
      "Mostly waiting on disk, network, or another process, so the CPU is not the bottleneck",
      "CPU bound, so a faster algorithm is the main fix",
      "Many system calls, so the read size is the problem",
      "Parallel threads on several cores"
    ],
    answer: 0,
    explanation: "Real time far larger than user plus sys means the program spent most of its time waiting. A faster algorithm or a different read size would not address that wait." }
];

window.QUESTION_BANK["cpu-and-memory-pressure"] = [
  { id: "cpu-and-memory-pressure-q1", type: "mcq", difficulty: "recall", title: "What available memory means",
    prompt: "What does the available column in free -m estimate?",
    question: "What does the available column in free -m estimate?",
    options: [
      "Memory that is completely unused, including cache",
      "How much a new program could get without swapping",
      "Total swap space still unused",
      "Memory used only by the kernel"
    ],
    answer: 1,
    explanation: "Available is the estimate of memory a new program could get without swapping, and it counts reclaimable cache. The free column alone is misleading because Linux uses spare memory for caching." },
  { id: "cpu-and-memory-pressure-q2", type: "mcq", difficulty: "apply", title: "Spotting CPU pressure",
    prompt: "Which reading most clearly points to CPU pressure?",
    question: "Which reading most clearly points to CPU pressure?",
    options: [
      "free shows only 50 MB free while buff/cache is large",
      "Load stays near 8 on a 4-core machine for several minutes, with plenty of available memory and low wa",
      "swpd is 200 MB but si and so are both zero",
      "A single top frame lists one process at 100 percent CPU"
    ],
    answer: 1,
    explanation: "A load that stays above the core count for minutes, with memory available and little I/O wait, is CPU pressure. Small free memory with large cache and old swap with zero si and so are normal on a healthy machine." },
  { id: "cpu-and-memory-pressure-q3", type: "mcq", difficulty: "apply", title: "Swap activity in vmstat",
    prompt: "In vmstat output during a slow task, persistent nonzero si and so values indicate what?",
    question: "In vmstat output during a slow task, persistent nonzero si and so values indicate what?",
    options: [
      "CPU pressure from runnable processes",
      "A full disk",
      "A network stall",
      "Memory pressure forcing the machine to swap"
    ],
    answer: 3,
    explanation: "si and so are the amounts swapped in and out per second. Nonzero values during a slow task mean the machine is swapping under load, which is memory pressure, not CPU or network pressure." },
  { id: "cpu-and-memory-pressure-q4", type: "mcq", difficulty: "analyze", title: "Judging a growing process",
    prompt: "Two top frames a few seconds apart show one process with a rising %MEM. What is the best conclusion?",
    question: "Two top frames a few seconds apart show one process with a rising %MEM. What is the best conclusion?",
    options: [
      "It is a large but stable program, so it is fine",
      "Swap is harmless, so ignore it",
      "A rising value is the pattern to investigate, such as a leak or runaway cache, rather than a stable large program",
      "The load averages must be wrong"
    ],
    answer: 2,
    explanation: "A flat large value may be fine, but a value that rises between samples is the one to investigate, because a leak or runaway cache looks like that. The trend across samples is what separates the two cases." }
];

window.QUESTION_BANK["tmux-sessions-windows-panes"] = [
  { id: "tmux-sessions-windows-panes-q1", type: "mcq", difficulty: "recall", title: "Default prefix key",
    prompt: "What is the default tmux prefix key?",
    question: "What is the default tmux prefix key?",
    options: ["Ctrl-a", "Ctrl-b", "Ctrl-x", "Ctrl-space"],
    answer: 1,
    explanation: "The default prefix is Ctrl-b, and a configuration file can change it. Many people switch to Ctrl-a and unbind the old key." },
  { id: "tmux-sessions-windows-panes-q2", type: "mcq", difficulty: "apply", title: "Reading a new-session command",
    prompt: "What does tmux -L demo new-session -d -s build -n shell do?",
    question: "What does tmux -L demo new-session -d -s build -n shell do?",
    options: [
      "Attaches your terminal to session build at once",
      "Kills the demo server and starts a new one",
      "Creates a window named build in a session named shell",
      "Creates a detached session named build with a window named shell, on a socket named demo, and returns"
    ],
    answer: 3,
    explanation: "The -L option selects the server socket, -d starts the session detached so the command returns, and -s and -n name the session and its first window." },
  { id: "tmux-sessions-windows-panes-q3", type: "mcq", difficulty: "apply", title: "Confirming a config change",
    prompt: "After editing tmux.conf, which command confirms that the prefix option took effect?",
    question: "After editing tmux.conf, which command confirms that the prefix option took effect?",
    options: [
      "tmux kill-server",
      "tmux -L demo show-options -g prefix",
      "tmux unbind C-b",
      "tmux send-keys prefix"
    ],
    answer: 1,
    explanation: "show-options prints the value of an option, and the -g flag reads the global value. kill-server stops everything, and unbind and send-keys change or use bindings rather than reporting the option." },
  { id: "tmux-sessions-windows-panes-q4", type: "mcq", difficulty: "analyze", title: "Why send-prefix is needed",
    prompt: "A config sets the prefix to C-a, unbinds C-b, and adds bind C-a send-prefix. Why is the last line needed?",
    question: "A config sets the prefix to C-a, unbinds C-b, and adds bind C-a send-prefix. Why is the last line needed?",
    options: [
      "Without it, pressing C-a twice does nothing useful, because the prefix key is consumed",
      "It makes tmux restart the server",
      "It removes the prefix entirely",
      "It sets base-index to one"
    ],
    answer: 0,
    explanation: "send-prefix passes a real Ctrl-a through to the program in the pane when the prefix is pressed twice. The other options describe different settings or commands that this line does not perform." }
];

window.QUESTION_BANK["vim-motions-operators-text-objects"] = [
  { id: "vim-motions-operators-text-objects-q1", type: "mcq", difficulty: "recall", title: "Reading the count, operator, motion",
    prompt: "In normal mode, what does the command 3dw do?",
    question: "In normal mode, what does the command 3dw do?",
    options: [
      "Inserts three words at the cursor",
      "Yanks three lines into a register",
      "Deletes three words from the cursor",
      "Moves the cursor three words forward without changing text"
    ],
    answer: 2,
    explanation: "The count 3 repeats the motion w and the operator d deletes the region it covers. Moving without changing text would be 3w with no operator." },
  { id: "vim-motions-operators-text-objects-q2", type: "mcq", difficulty: "apply", title: "Changing text inside quotes",
    prompt: "With the cursor inside a double-quoted string, which keys change the text inside the quotes and leave the quotes in place?",
    question: "With the cursor inside a double-quoted string, which keys change the text inside the quotes and leave the quotes in place?",
    options: [
      "d, a, then the double-quote key, which removes the quotes too",
      "y, i, then the double-quote key, which yanks the quotes",
      "c, w, which changes only the next word",
      "c, i, then the double-quote key, which changes only the text inside the quotes"
    ],
    answer: 3,
    explanation: "c starts a change, and i selects the inside of the text object named by the double-quote key. The delimiters stay in place, which is why ci followed by a quote is useful when you edit a string." },
  { id: "vim-motions-operators-text-objects-q3", type: "mcq", difficulty: "apply", title: "What a batch command does",
    prompt: "What does vim -Nes -u NONE -c 'normal! wdw' -c wq words.txt do?",
    question: "What does vim -Nes -u NONE -c 'normal! wdw' -c wq words.txt do?",
    options: [
      "Opens words.txt for interactive editing with the user's vimrc",
      "Runs vim without a terminal, applies normal-mode keys to the file, then writes and quits",
      "Prints the word count of words.txt and exits without saving",
      "Deletes words.txt after saving a copy"
    ],
    answer: 1,
    explanation: "The -e and -s options run vim in silent Ex mode, -c runs each command in order, and wq writes and quits. The -u NONE option skips the vimrc, so the result does not depend on the user's setup." },
  { id: "vim-motions-operators-text-objects-q4", type: "mcq", difficulty: "analyze", title: "Why normal bang",
    prompt: "Why does the batch command use normal! instead of normal?",
    question: "Why does the batch command use normal! instead of normal?",
    options: [
      "normal! ignores user mappings, so the result does not depend on the setup",
      "normal! keeps the cursor on the first line",
      "normal! is needed to write the file",
      "normal! starts insert mode automatically"
    ],
    answer: 0,
    explanation: "The exclamation mark stops the keys from using any mapping, which matches the purpose of -u NONE in the same command. The cursor position and writing the file are controlled by other parts of the command." }
];

window.QUESTION_BANK["git-from-the-command-line"] = [
  { id: "git-from-the-command-line-q1", type: "mcq", difficulty: "recall", title: "The three areas",
    prompt: "Which three places does git status compare?",
    question: "Which three places does git status compare?",
    options: [
      "Remote and local branches only",
      "Commit author and committer",
      "Working tree, index, and repository",
      "Stash, reflog, and tags"
    ],
    answer: 2,
    explanation: "git status compares the working tree, the index or staging area, and the committed repository. The other options name things that are not the three areas of the lesson." },
  { id: "git-from-the-command-line-q2", type: "mcq", difficulty: "apply", title: "What git add changes",
    prompt: "What does git -C repo add hello.txt do?",
    question: "What does git -C repo add hello.txt do?",
    options: [
      "Creates a commit containing hello.txt",
      "Copies hello.txt from the working tree into the index for the next commit",
      "Pushes hello.txt to a remote",
      "Creates a branch named hello.txt"
    ],
    answer: 1,
    explanation: "git add copies the changes from the working tree into the index, the staging area. The commit happens later with git commit, and -C only tells git which repository to act on." },
  { id: "git-from-the-command-line-q3", type: "mcq", difficulty: "apply", title: "Unstaged changes",
    prompt: "Which command shows changes in the working tree that are not yet staged?",
    question: "Which command shows changes in the working tree that are not yet staged?",
    options: [
      "git diff",
      "git diff --cached",
      "git reflog",
      "git log --all"
    ],
    answer: 0,
    explanation: "A plain git diff compares the working tree with the index. The --cached option compares the index with the last commit, which shows staged changes instead." },
  { id: "git-from-the-command-line-q4", type: "mcq", difficulty: "analyze", title: "Commits on a new branch",
    prompt: "You run git switch -c feature and then commit. Which statement is true?",
    question: "You run git switch -c feature and then commit. Which statement is true?",
    options: [
      "The main branch moves to the new commit",
      "The new commit has no parent, so history starts over",
      "Both branches are deleted and the commit is a copy",
      "The new commit's parent is the commit HEAD pointed to before, and feature moves to it"
    ],
    answer: 3,
    explanation: "A commit records the commit HEAD points to as its parent, then moves the current branch forward. Only feature moves, because it is the branch you checked out." }
];

window.QUESTION_BANK["processing-json-with-jq"] = [
  { id: "processing-json-with-jq-q1", type: "mcq", difficulty: "recall", title: "Raw output flag",
    prompt: "What does the -r option do in jq?",
    question: "What does the -r option do in jq?",
    options: [
      "Prints raw strings without JSON quotes",
      "Prints each value on one line in compact form",
      "Reads each input line as a string",
      "Exits with status 1 when the last output is false or null"
    ],
    answer: 0,
    explanation: "The -r option prints strings without their JSON quotes, which is what a following command usually needs. The compact form is -c, and -e is the option that sets the exit status from the output." },
  { id: "processing-json-with-jq-q2", type: "mcq", difficulty: "apply", title: "Tracing a select filter",
    prompt: "For data {\"users\":[{\"name\":\"ana\",\"active\":true},{\"name\":\"bo\",\"active\":false}]}, what does jq -r \".users[] | select(.active) | .name\" print?",
    question: "For data {\"users\":[{\"name\":\"ana\",\"active\":true},{\"name\":\"bo\",\"active\":false}]}, what does jq -r \".users[] | select(.active) | .name\" print?",
    options: [
      "\"ana\"",
      "[\"ana\"]",
      "ana",
      "bo"
    ],
    answer: 2,
    explanation: "select keeps only the active user, and -r prints the name without quotes. The bo user is dropped because its active field is false." },
  { id: "processing-json-with-jq-q3", type: "mcq", difficulty: "apply", title: "Computing an average",
    prompt: "For users aged 20 and 30, what does the filter [.users[].age] | add / length print?",
    question: "For users aged 20 and 30, what does the filter [.users[].age] | add / length print?",
    options: ["50", "25", "2", "[20,30]"],
    answer: 1,
    explanation: "The brackets collect the ages into an array, add sums them to 50, and length is 2, so the division gives 25. The 2 is the count, not the average." },
  { id: "processing-json-with-jq-q4", type: "mcq", difficulty: "analyze", title: "Missing fields",
    prompt: "A user object has no nickname field and the script runs .users[].nickname with no fallback. What happens for that user?",
    question: "A user object has no nickname field and the script runs .users[].nickname with no fallback. What happens for that user?",
    options: [
      "jq exits with an error at that object",
      "jq silently drops the object",
      "jq prints an empty string for it",
      "jq prints null, and the // alternative operator can supply a fallback value"
    ],
    answer: 3,
    explanation: "A missing field returns null rather than an error, so the output shows null. The // operator returns its right side when the left side is null or missing, which is how a fallback is written." }
];

window.QUESTION_BANK["history-and-readline"] = [
  { id: "history-and-readline-q1", type: "mcq", difficulty: "recall", title: "Reverse search key",
    prompt: "What does Ctrl-r do at the bash prompt?",
    question: "What does Ctrl-r do at the bash prompt?",
    options: [
      "Deletes the word before the cursor",
      "Reloads the inputrc file",
      "Starts a reverse incremental search through history",
      "Redoes the last edit"
    ],
    answer: 2,
    explanation: "Ctrl-r starts a reverse incremental search, which finds the most recent history line containing the text you type. The other keys belong to different readline actions." },
  { id: "history-and-readline-q2", type: "mcq", difficulty: "apply", title: "Repeating the last command",
    prompt: "After you run ls -l /etc, what does typing !! and pressing Enter do?",
    question: "After you run ls -l /etc, what does typing !! and pressing Enter do?",
    options: [
      "Runs ls -l /etc again",
      "Prints the history list",
      "Runs the line from two commands back",
      "Repeats only the last argument"
    ],
    answer: 0,
    explanation: "The double exclamation mark expands to the previous history line, here ls -l /etc. The history list comes from the history builtin, and !$ is the expansion that uses only the last argument." },
  { id: "history-and-readline-q3", type: "mcq", difficulty: "apply", title: "Listing readline names",
    prompt: "Which command lists readline function names that contain the word history?",
    question: "Which command lists readline function names that contain the word history?",
    options: [
      "bind -p | grep history",
      "history -a | grep history",
      "bind -l | grep history",
      "inputrc history"
    ],
    answer: 2,
    explanation: "bind -l lists readline function names, and grep filters them. bind -p prints key bindings instead of names, and history -a writes the session history to the file." },
  { id: "history-and-readline-q4", type: "mcq", difficulty: "analyze", title: "Empty script history",
    prompt: "A script run by bash produces no history entries. Why?",
    question: "A script run by bash produces no history entries. Why?",
    options: [
      "History is an interactive feature, so a script run with bash does not record its commands",
      "Scripts cannot use history expansion, so the list is always empty",
      "Bash deletes the history file when a script starts",
      "history -a only works in vi mode"
    ],
    answer: 0,
    explanation: "History is turned on only for interactive shells, so a non-interactive script records nothing. The other options invent causes that the lesson does not describe." }
];

window.QUESTION_BANK["building-your-own-toolkit"] = [
  { id: "building-your-own-toolkit-q1", type: "mcq", difficulty: "recall", title: "Usage error status",
    prompt: "Which exit status does this lesson use for a usage error?",
    question: "Which exit status does this lesson use for a usage error?",
    options: ["2", "0", "1", "127"],
    answer: 0,
    explanation: "The convention is 2 for a usage error and 1 for other failures, with 0 only when the job is done. 127 is the status bash uses for a command that is not found." },
  { id: "building-your-own-toolkit-q2", type: "mcq", difficulty: "apply", title: "Why usage goes to stderr",
    prompt: "Why does the usage line use echo with >&2?",
    question: "Why does the usage line use echo with >&2?",
    options: [
      "Standard error is needed to set the exit status",
      "It makes the message print in bold",
      "It keeps the message out of standard output, so a pipeline does not receive it as data",
      "It runs echo in a subshell"
    ],
    answer: 2,
    explanation: "Standard output is the data stream that a pipeline reads, so an error message there would be treated as data. Standard error keeps the message visible without polluting the output." },
  { id: "building-your-own-toolkit-q3", type: "mcq", difficulty: "apply", title: "Running a script in the current directory",
    prompt: "The directory holding wc-lines.sh is not on PATH, and the file is executable there. What does typing wc-lines.sh notes.txt do?",
    question: "The directory holding wc-lines.sh is not on PATH, and the file is executable there. What does typing wc-lines.sh notes.txt do?",
    options: [
      "It runs, because the current directory is always searched",
      "It runs, because bash reads the shebang to find the script",
      "It runs only if the file is moved into a bin directory",
      "It fails with command not found, while ./wc-lines.sh names the file directly"
    ],
    answer: 3,
    explanation: "A bare name is looked up only on PATH, so an absent directory gives a not-found error. The ./ prefix names the file in the current directory and runs it without a PATH lookup." },
  { id: "building-your-own-toolkit-q4", type: "mcq", difficulty: "analyze", title: "Strict mode with a failing pipeline",
    prompt: "A script sets set -euo pipefail and runs grep foo missing.txt | wc -l. grep fails because the file is missing. What happens?",
    question: "A script sets set -euo pipefail and runs grep foo missing.txt | wc -l. grep fails because the file is missing. What happens?",
    options: [
      "The script continues, because pipelines are exempt from set -e",
      "The pipeline status is nonzero and set -e exits the script",
      "The unset-variable option stops the script before grep runs",
      "The script hangs until missing.txt is created"
    ],
    answer: 1,
    explanation: "With pipefail the pipeline status is the rightmost nonzero stage status, so a failing grep makes the pipeline fail, and set -e exits. The -u option concerns unset variables, not missing files." }
];

window.QUESTION_BANK["case-profiling-a-slow-pipeline"] = [
  { id: "case-profiling-a-slow-pipeline-q1", type: "mcq", difficulty: "recall", title: "The strace summary option",
    prompt: "Which strace option switches to a summary table of call counts and time?",
    question: "Which strace option switches to a summary table of call counts and time?",
    options: [
      "-o, which names an output file",
      "-e, which selects the calls to trace",
      "-p, which attaches to a running process",
      "-c, which prints a summary of call counts and time"
    ],
    answer: 3,
    explanation: "The -c option prints a summary with the number of calls and the time for each system call. The other options name an output file, select calls, or attach to a process." },
  { id: "case-profiling-a-slow-pipeline-q2", type: "mcq", difficulty: "apply", title: "Real time far above CPU time",
    prompt: "A pipeline's real time is 1200 seconds, but its user plus sys time is only 40 seconds. What does that suggest?",
    question: "A pipeline's real time is 1200 seconds, but its user plus sys time is only 40 seconds. What does that suggest?",
    options: [
      "CPU bound, so the stages need a faster algorithm",
      "Mostly waiting on storage, a network, or another process, so check the wait and the input",
      "Too many threads are running",
      "The time keyword is reporting the wrong clock"
    ],
    answer: 1,
    explanation: "Real time much larger than user plus sys means the pipeline spent most of its time waiting, so the CPU is not the bottleneck. The next step is to look at the wait with vmstat and at each stage's input." },
  { id: "case-profiling-a-slow-pipeline-q3", type: "mcq", difficulty: "apply", title: "Where the timing report goes",
    prompt: "After { time sort -u words.txt | wc -l; } 2> total.txt, what is in total.txt?",
    question: "After { time sort -u words.txt | wc -l; } 2> total.txt, what is in total.txt?",
    options: [
      "The count of unique words",
      "Nothing, since the redirect only applies to wc",
      "The time report with real, user, and sys lines",
      "Both the count and the report"
    ],
    answer: 2,
    explanation: "The braces send the whole group's standard error to the file, and the time report goes to standard error. The word count goes to standard output, which stays on the terminal." },
  { id: "case-profiling-a-slow-pipeline-q4", type: "mcq", difficulty: "analyze", title: "Reading vmstat during the slow stage",
    prompt: "During the slow stage, vmstat shows r near the core count, wa low, and bi near zero. What is the best conclusion?",
    question: "During the slow stage, vmstat shows r near the core count, wa low, and bi near zero. What is the best conclusion?",
    options: [
      "Storage bound, so read the input in larger chunks",
      "CPU bound, so the fix is to reduce the work the stage does, not its reads",
      "Network bound, so check the socket calls",
      "Swap bound, so add memory"
    ],
    answer: 1,
    explanation: "A runnable queue near the core count with little I/O wait means the stage is CPU bound. The bi column is near zero, so the reads are not the bottleneck." }
];

window.QUESTION_BANK["build-system-health-report"] = [
  { id: "build-system-health-report-q1", type: "mcq", difficulty: "recall", title: "Report sources",
    prompt: "Which three sources does the health report combine?",
    question: "Which three sources does the health report combine?",
    options: [
      "top -b, ps aux, and uptime",
      "free -m, df -h /workspace, and /proc/loadavg",
      "vmstat, iostat, and lsblk",
      "strace, ltrace, and perf"
    ],
    answer: 1,
    explanation: "The report uses free -m for memory, df -h /workspace for disk, and /proc/loadavg for load. The other tools are not part of this report's design." },
  { id: "build-system-health-report-q2", type: "mcq", difficulty: "apply", title: "Default parameter expansion",
    prompt: "Why does the script use ${1:-} rather than $1 when it tests for -o?",
    question: "Why does the script use ${1:-} rather than $1 when it tests for -o?",
    options: [
      "It sets $1 to empty so the later tests run",
      "It makes -o optional for the disk section",
      "It avoids an unset-variable error under set -u when no argument is given",
      "It prints a usage line before the test"
    ],
    answer: 2,
    explanation: "Under set -u, referring to an unset $1 is an error. The :- form substitutes an empty string when the argument is missing, so the test runs and the default output is used." },
  { id: "build-system-health-report-q3", type: "mcq", difficulty: "apply", title: "Checking the failure path",
    prompt: "After a deliberately failing run, which check confirms that the failure path works?",
    question: "After a deliberately failing run, which check confirms that the failure path works?",
    options: [
      "Printing $? right after the run to read the exit status",
      "Reading the headings only",
      "Running with -o only, without checking the status",
      "Deleting the output file and rerunning"
    ],
    answer: 0,
    explanation: "Reading the exit status right after the run confirms that the script reports failure as well as success. Reading headings or the output alone does not show the status." },
  { id: "build-system-health-report-q4", type: "mcq", difficulty: "analyze", title: "Missing section design",
    prompt: "df fails because the path does not exist. Which report behavior is best?",
    question: "df fails because the path does not exist. Which report behavior is best?",
    options: [
      "Skip the section silently so the output looks clean",
      "Print a line that names the failed section, then exit with a non-zero status",
      "Print the heading with an empty table and exit 0",
      "Send df stderr to /dev/null and continue"
    ],
    answer: 1,
    explanation: "A report that names the failed section and exits non-zero tells the reader and the scheduler that the picture is incomplete. Silent skipping or exiting 0 makes a partial report look complete." }
];
