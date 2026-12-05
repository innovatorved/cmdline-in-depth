window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["shell-vs-environment-variables"] = [
  { id: "shell-vs-environment-variables-q1", type: "mcq", difficulty: "recall", title: "Listing exported variables",
    prompt: "Which command lists only the variables that a child program will receive?",
    question: "Which command lists only the variables that a child program will receive?",
    options: ["set", "declare -p", "printenv", "compgen -f"],
    answer: 2,
    explanation: "printenv reads the environment, which holds only exported variables. set prints every shell variable and function, which is more than a child receives, and compgen -f lists file names."
  },
  { id: "shell-vs-environment-variables-q2", type: "mcq", difficulty: "apply", title: "Unexported value in a child",
    prompt: "You run greeting=hello without export, and then run bash -c 'echo \"[${greeting:-unset}]\"'. What is printed?",
    question: "You run greeting=hello without export, and then run bash -c 'echo \"[${greeting:-unset}]\"'. What is printed?",
    options: ["[unset]", "[hello]", "[]", "greeting: command not found"],
    answer: 0,
    explanation: "The child bash never receives greeting because it was not exported, so the default after :- is used. The tempting answer [hello] is what you would see in the parent shell, not in the child."
  },
  { id: "shell-vs-environment-variables-q3", type: "mcq", difficulty: "apply", title: "Making a value visible",
    prompt: "Which line makes DEBUG visible to a program started later from the same shell?",
    question: "Which line makes DEBUG visible to a program started later from the same shell?",
    options: ["DEBUG = 1", "export DEBUG=1", "set DEBUG=1", "DEBUG=1 --export"],
    answer: 1,
    explanation: "export marks the variable so it is copied into the environment of later programs. set DEBUG=1 does not assign the variable, and DEBUG=1 alone stores it in the shell only."
  },
  { id: "shell-vs-environment-variables-q4", type: "mcq", difficulty: "analyze", title: "Effect of export -n",
    prompt: "A variable named token has the value abc and is exported. You then run export -n token. Which statement is true?",
    question: "A variable named token has the value abc and is exported. You then run export -n token. Which statement is true?",
    options: ["The variable is removed from the shell and its value is lost", "Children receive the value, but the shell loses it", "The value is copied into the environment as read-only", "The value stays in the shell but children no longer receive it"],
    answer: 3,
    explanation: "export -n removes only the export attribute, so the shell keeps token=abc and later child programs stop receiving it. Removing the variable entirely is unset, not export -n."
  }
];

window.QUESTION_BANK["export-and-inheritance"] = [
  { id: "export-and-inheritance-q1", type: "mcq", difficulty: "recall", title: "What a child receives",
    prompt: "What does a child process get from its parent when it starts?",
    question: "What does a child process get from its parent when it starts?",
    options: ["A live link to the parent's variables", "A copy of the environment, taken when the program is executed", "Only the shell variables, not the exported ones", "A fresh empty environment with no working directory"],
    answer: 1,
    explanation: "The environment is passed as an array during execve, so the child receives a copy at that moment. Later changes on either side are not shared, and the child does inherit the working directory."
  },
  { id: "export-and-inheritance-q2", type: "mcq", difficulty: "apply", title: "Child change does not return",
    prompt: "You run export A=1. A bash -c child then sets A=2. Back in the parent, what does echo $A print?",
    question: "You run export A=1. A bash -c child then sets A=2. Back in the parent, what does echo $A print?",
    options: ["empty", "2", "error", "1"],
    answer: 3,
    explanation: "The child changes only its own copy, so the parent still holds 1. The answer 2 would require the child to write back to the parent, which the process model does not allow."
  },
  { id: "export-and-inheritance-q3", type: "mcq", difficulty: "apply", title: "One command, one value",
    prompt: "Which command runs one program with MODE=fast and leaves the shell's MODE unchanged?",
    question: "Which command runs one program with MODE=fast and leaves the shell's MODE unchanged?",
    options: ["export MODE=fast", "MODE=fast bash -c 'echo $MODE'", "MODE=fast; bash", "set MODE fast"],
    answer: 1,
    explanation: "A prefix assignment gives the value only to the command that follows it. The export form changes every later command, and the two other forms either change the shell or do not set the variable at all."
  },
  { id: "export-and-inheritance-q4", type: "mcq", difficulty: "analyze", title: "Script side effects",
    prompt: "A script run as bash cleanup.sh contains cd /tmp and export NEWVAR=1, then exits. At the prompt afterward, which is true?",
    question: "A script run as bash cleanup.sh contains cd /tmp and export NEWVAR=1, then exits. At the prompt afterward, which is true?",
    options: ["Your directory is /tmp and NEWVAR is set", "Your directory is /tmp but NEWVAR is unset", "Your directory is unchanged and NEWVAR is unset", "Your directory is unchanged but NEWVAR is set"],
    answer: 2,
    explanation: "The script runs in a child bash, so its directory change and its exports both disappear when it exits. Sourcing the script with the dot command would have kept both changes."
  }
];

window.QUESTION_BANK["how-path-lookup-works"] = [
  { id: "how-path-lookup-works-q1", type: "mcq", difficulty: "recall", title: "Lookup order",
    prompt: "In an interactive shell, in what order does bash check a bare word such as ls?",
    question: "In an interactive shell, in what order does bash check a bare word such as ls?",
    options: ["PATH, then builtins, then functions", "Functions and builtins before aliases, with PATH last", "Aliases, functions, builtins, reserved words, then PATH", "PATH first, then aliases"],
    answer: 2,
    explanation: "Bash checks aliases in an interactive shell, then functions, builtins, and reserved words, and it searches PATH only after those fail. The option that puts PATH first is the common misconception."
  },
  { id: "how-path-lookup-works-q2", type: "mcq", difficulty: "apply", title: "First match wins",
    prompt: "PATH is /opt/tools:/usr/bin and both directories contain an executable named greet. Which one runs when you type greet?",
    question: "PATH is /opt/tools:/usr/bin and both directories contain an executable named greet. Which one runs when you type greet?",
    options: ["/opt/tools/greet", "/usr/bin/greet", "Both run", "Neither, bash asks which one to use"],
    answer: 0,
    explanation: "The search goes left to right and stops at the first executable match, so /opt/tools/greet wins. Bash never runs both and does not ask."
  },
  { id: "how-path-lookup-works-q3", type: "mcq", difficulty: "apply", title: "Reading status 126",
    prompt: "A command you typed exits with status 126. Which explanation fits best?",
    question: "A command you typed exits with status 126. Which explanation fits best?",
    options: ["The name is not in PATH at all", "Bash found a file but could not execute it, usually because the execute permission is missing", "The command was stopped by Ctrl-C", "The shell was interactive when the command ran"],
    answer: 1,
    explanation: "Status 126 means the file was found but could not be executed, while status 127 means the name was not found. Ctrl-C produces 130, and the interactive flag does not change the status."
  },
  { id: "how-path-lookup-works-q4", type: "mcq", difficulty: "analyze", title: "Stale lookup result",
    prompt: "You place a new executable tool in a directory that is earlier on PATH than the old copy, but bash still runs the old copy. Which command is the best fix?",
    question: "You place a new executable tool in a directory that is earlier on PATH than the old copy, but bash still runs the old copy. Which command is the best fix?",
    options: ["source ~/.bashrc", "chmod +x on the new file", "hash -r", "unset -f tool"],
    answer: 2,
    explanation: "Bash remembered the old full path in its lookup cache, and hash -r clears that cache so the next lookup searches PATH again. Sourcing the startup file or changing permissions does not touch the cache."
  }
];

window.QUESTION_BANK["login-and-interactive-shells"] = [
  { id: "login-and-interactive-shells-q1", type: "mcq", difficulty: "recall", title: "Finding the interactive flag",
    prompt: "Which special variable contains the letter i when the shell is interactive?",
    question: "Which special variable contains the letter i when the shell is interactive?",
    options: ["$0", "$-", "$$", "$PS1"],
    answer: 1,
    explanation: "The $- variable lists the option flags of the running shell, and i appears there when it is interactive. $PS1 holds the prompt string but does not encode the interactive state."
  },
  { id: "login-and-interactive-shells-q2", type: "mcq", difficulty: "apply", title: "Login test output",
    prompt: "You run bash -c 'shopt -q login_shell && echo login || echo not-login' in a terminal. What is printed?",
    question: "You run bash -c 'shopt -q login_shell && echo login || echo not-login' in a terminal. What is printed?",
    options: ["login", "not-login", "error", "nothing"],
    answer: 1,
    explanation: "bash -c without -l starts a shell that is not a login shell, so the test fails and the fallback echo runs. Adding -l would print login instead."
  },
  { id: "login-and-interactive-shells-q3", type: "mcq", difficulty: "apply", title: "Which file a plain tab reads",
    prompt: "Which startup file does a non-login interactive bash read by default?",
    question: "Which startup file does a non-login interactive bash read by default?",
    options: ["~/.profile", "~/.bash_profile", "/etc/profile", "~/.bashrc"],
    answer: 3,
    explanation: "A non-login interactive shell reads ~/.bashrc. The login files are read only by login shells, which is why a setting placed only in ~/.bash_profile can be missing in a plain tab."
  },
  { id: "login-and-interactive-shells-q4", type: "mcq", difficulty: "analyze", title: "Missing setting in a job",
    prompt: "A scheduled job runs a bash script that needs a variable defined in ~/.bashrc, and the variable is missing. What is the most likely cause?",
    question: "A scheduled job runs a bash script that needs a variable defined in ~/.bashrc, and the variable is missing. What is the most likely cause?",
    options: ["Cron cannot read home directories", "The script is non-interactive, so bash does not read ~/.bashrc", "Bash always resets PATH to empty", "The variable needs sudo to be read"],
    answer: 1,
    explanation: "A non-interactive shell does not read ~/.bashrc by default, so the script must export what it needs or set BASH_ENV deliberately. The other options describe problems that do not match how bash starts."
  }
];

window.QUESTION_BANK["startup-files-bashrc-profile"] = [
  { id: "startup-files-bashrc-profile-q1", type: "mcq", difficulty: "recall", title: "User profile file for login",
    prompt: "For an interactive login shell, which user file does bash read?",
    question: "For an interactive login shell, which user file does bash read?",
    options: ["Only ~/.bashrc", "All three user files in order", "~/.bash_logout at the start", "The first of ~/.bash_profile, ~/.bash_login, or ~/.profile"],
    answer: 3,
    explanation: "Bash reads only the first of the three login profile files that exists. Reading all three in order is a common misconception, and ~/.bash_logout runs when the login shell exits, not when it starts."
  },
  { id: "startup-files-bashrc-profile-q2", type: "mcq", difficulty: "apply", title: "Script startup files",
    prompt: "A script runs as bash deploy.sh with no BASH_ENV set. Which startup file is read by default?",
    question: "A script runs as bash deploy.sh with no BASH_ENV set. Which startup file is read by default?",
    options: ["~/.bashrc", "~/.bash_profile", "/etc/profile", "None"],
    answer: 3,
    explanation: "A non-interactive shell reads no startup file unless BASH_ENV names one. The other options are read only by interactive or login shells."
  },
  { id: "startup-files-bashrc-profile-q3", type: "mcq", difficulty: "apply", title: "Loading bashrc correctly",
    prompt: "Which line in ~/.bash_profile loads ~/.bashrc into the current login shell?",
    question: "Which line in ~/.bash_profile loads ~/.bashrc into the current login shell?",
    options: ["bash ~/.bashrc", "exec ~/.bashrc", "if [ -f \"$HOME/.bashrc\" ]; then . \"$HOME/.bashrc\"; fi", "export ~/.bashrc"],
    answer: 2,
    explanation: "The dot command runs the file in the current shell, so its variables and aliases remain. Running bash ~/.bashrc or exec replaces or discards the shell, and export does not load a file."
  },
  { id: "startup-files-bashrc-profile-q4", type: "mcq", difficulty: "analyze", title: "Alias missing in a new tab",
    prompt: "You put an alias in ~/.bash_profile, and a new terminal tab that is not a login shell does not have it. What explains this?",
    question: "You put an alias in ~/.bash_profile, and a new terminal tab that is not a login shell does not have it. What explains this?",
    options: ["~/.bash_profile is read only by login shells, so the tab never reads it", "Aliases can only be defined in ~/.profile", "Terminal tabs cannot read aliases at all", "The alias must use double quotes"],
    answer: 0,
    explanation: "A non-login interactive shell reads ~/.bashrc, not ~/.bash_profile. The fix is to put interactive settings in ~/.bashrc or have the login file source it."
  }
];

window.QUESTION_BANK["aliases-vs-functions"] = [
  { id: "aliases-vs-functions-q1", type: "mcq", difficulty: "recall", title: "Bypassing an alias",
    prompt: "Which form runs the real ls command when an alias named ls exists?",
    question: "Which form runs the real ls command when an alias named ls exists?",
    options: ["unalias ls", "\\ls", "type ls", "ls --no-alias"],
    answer: 1,
    explanation: "Prefixing a name with a backslash prevents alias expansion for that word. unalias removes the alias for the whole session, and type only reports what the name refers to."
  },
  { id: "aliases-vs-functions-q2", type: "mcq", difficulty: "apply", title: "Alias in a script",
    prompt: "A script defines alias greet='echo hi' on line 2 and calls greet on line 3, without shopt -s expand_aliases. What happens on line 3?",
    question: "A script defines alias greet='echo hi' on line 2 and calls greet on line 3, without shopt -s expand_aliases. What happens on line 3?",
    options: ["It prints hi", "It prints greet", "greet: command not found is reported for that line", "The whole script fails to parse before it runs"],
    answer: 2,
    explanation: "Alias expansion is off by default in non-interactive shells, so greet is treated as an unknown command and the error appears on that line. The script keeps running unless set -e is on."
  },
  { id: "aliases-vs-functions-q3", type: "mcq", difficulty: "apply", title: "Function arguments",
    prompt: "The function shout() { echo \"$1!\"; } is defined, and then you run shout hi there. What is printed?",
    question: "The function shout() { echo \"$1!\"; } is defined, and then you run shout hi there. What is printed?",
    options: ["hi there!", "hi!", "there!", "shout!"],
    answer: 1,
    explanation: "Inside the function $1 is the first argument of this call, which is hi. The second argument is not used by the body, so there is no output for it."
  },
  { id: "aliases-vs-functions-q4", type: "mcq", difficulty: "analyze", title: "Variable leaking from a function",
    prompt: "A function sets x=5 and does not use local. After the function returns, what is x in the calling shell?",
    question: "A function sets x=5 and does not use local. After the function returns, what is x in the calling shell?",
    options: ["unset", "The previous value, unchanged", "5, because the function runs in the same shell", "5, but only inside a subshell"],
    answer: 2,
    explanation: "A function runs in the current shell, so an assignment without local changes the caller's variable. Declaring the variable with local would keep the caller's value unchanged."
  }
];

window.QUESTION_BANK["customising-the-prompt-ps1"] = [
  { id: "customising-the-prompt-ps1-q1", type: "mcq", difficulty: "recall", title: "Directory escape",
    prompt: "Which PS1 escape shows the current directory with your home directory abbreviated as a tilde?",
    question: "Which PS1 escape shows the current directory with your home directory abbreviated as a tilde?",
    options: ["\\h", "\\u", "\\w", "\\j"],
    answer: 2,
    explanation: "\\w expands to the working directory and replaces $HOME with a tilde. \\h is the host name, \\u is the user name, and \\j is the number of jobs."
  },
  { id: "customising-the-prompt-ps1-q2", type: "mcq", difficulty: "apply", title: "Prompt marker for root",
    prompt: "Which escape prints a dollar sign for a normal user and a hash sign when the shell runs as root?",
    question: "Which escape prints a dollar sign for a normal user and a hash sign when the shell runs as root?",
    options: ["\\$", "\\s", "\\n", "\\j"],
    answer: 0,
    explanation: "\\$ is the escape for the privilege marker, which is $ for a normal user and # for root. \\s is the shell name, \\n is a newline, and \\j is the job count."
  },
  { id: "customising-the-prompt-ps1-q3", type: "mcq", difficulty: "apply", title: "Why color markers matter",
    prompt: "Why must color escape sequences in PS1 be wrapped in \\[ and \\]?",
    question: "Why must color escape sequences in PS1 be wrapped in \\[ and \\]?",
    options: ["It makes the colors brighter", "It tells bash the sequence takes no visible width", "It is required only for root", "It turns off prompt expansion"],
    answer: 1,
    explanation: "Without the markers, bash counts the invisible color codes as visible characters, and line editing and the cursor position go wrong. The markers do not change the color or the expansion."
  },
  { id: "customising-the-prompt-ps1-q4", type: "mcq", difficulty: "analyze", title: "Expanding a stored prompt",
    prompt: "PS1 holds the text \\u in \\w \\$ . When you print ${PS1@P}, you see the user name rather than the literal backslash-u. Why?",
    question: "PS1 holds the text \\u in \\w \\$ . When you print ${PS1@P}, you see the user name rather than the literal backslash-u. Why?",
    options: ["PS1 is always expanded when it is assigned", "The escape is only for root", "The @P transformation is a no-op", "The @P transformation applies prompt escape expansion to the string"],
    answer: 3,
    explanation: "The @P operator runs the same escape expansion that bash uses when it draws a prompt, so the stored template is expanded for display. Assignment does not expand the escapes, and the escapes are not limited to root."
  }
];

window.QUESTION_BANK["locale-lang-and-lc-all"] = [
  { id: "locale-lang-and-lc-all-q1", type: "mcq", difficulty: "recall", title: "Top of the priority order",
    prompt: "Which variable overrides every LC_* category variable and LANG?",
    question: "Which variable overrides every LC_* category variable and LANG?",
    options: ["LANG", "LC_ALL", "LC_CTYPE", "LC_COLLATE"],
    answer: 1,
    explanation: "LC_ALL has the highest priority, so when it is set and not empty it decides every category. LANG is the lowest of the set, and the category variables sit between the two."
  },
  { id: "locale-lang-and-lc-all-q2", type: "mcq", difficulty: "apply", title: "Category beats LANG",
    prompt: "LANG is en_US.UTF-8 and LC_COLLATE is C, with LC_ALL unset. Which collation rules does sort use?",
    question: "LANG is en_US.UTF-8 and LC_COLLATE is C, with LC_ALL unset. Which collation rules does sort use?",
    options: ["Error, the two settings conflict", "Language-aware rules from LANG", "C rules from LC_COLLATE", "Byte-order rules from LANG"],
    answer: 2,
    explanation: "LC_COLLATE is a category variable, and it overrides LANG for that category when LC_ALL is unset. The two settings do not conflict, and the sort uses C rules."
  },
  { id: "locale-lang-and-lc-all-q3", type: "mcq", difficulty: "apply", title: "Byte-order sort",
    prompt: "Input lines are b, A, a, B. You run printf 'b\\nA\\na\\nB\\n' | LC_ALL=C sort. What is printed?",
    question: "Input lines are b, A, a, B. You run printf 'b\\nA\\na\\nB\\n' | LC_ALL=C sort. What is printed?",
    options: ["a A b B", "A B a b", "A a B b", "a b A B"],
    answer: 1,
    explanation: "The C locale sorts by byte value, so every uppercase letter comes before every lowercase letter. The interleaved results come from a language-aware locale, which is not used here."
  },
  { id: "locale-lang-and-lc-all-q4", type: "mcq", difficulty: "analyze", title: "Sort differs between machines",
    prompt: "The same script sorts a file differently on two machines that both set LANG to a UTF-8 locale. What is the most reliable fix?",
    question: "The same script sorts a file differently on two machines that both set LANG to a UTF-8 locale. What is the most reliable fix?",
    options: ["Rename the input files", "Use echo instead of sort", "Set LC_ALL=C on the sort command", "Add a sleep before sort"],
    answer: 2,
    explanation: "Setting LC_ALL=C on the command fixes the collation rules regardless of the user environment, which makes the output the same everywhere. Renaming files or replacing sort does not address the locale."
  }
];

window.QUESTION_BANK["case-execve-and-the-environment"] = [
  { id: "case-execve-and-the-environment-q1", type: "mcq", difficulty: "recall", title: "The call that starts a program",
    prompt: "Which system call takes the program path, the argument array, and the environment array?",
    question: "Which system call takes the program path, the argument array, and the environment array?",
    options: ["fork", "execve", "waitpid", "getenv"],
    answer: 1,
    explanation: "execve receives the path, argv, and envp, and it replaces the process image with the new program. fork only duplicates the process, waitpid waits for a child, and getenv reads a variable inside a running program."
  },
  { id: "case-execve-and-the-environment-q2", type: "mcq", difficulty: "apply", title: "What execve keeps",
    prompt: "Which of these does execve keep the same for the calling process?",
    question: "Which of these does execve keep the same for the calling process?",
    options: ["The program image", "The PID", "The environment passed in the call", "The memory map of the old program"],
    answer: 1,
    explanation: "The PID stays the same, while the program image and memory map are replaced and the environment is the one passed in the call. That is why a child started with exec keeps its place in the process tree."
  },
  { id: "case-execve-and-the-environment-q3", type: "mcq", difficulty: "apply", title: "Reading the arrays",
    prompt: "What does strace -v -e trace=execve show for a program launch?",
    question: "What does strace -v -e trace=execve show for a program launch?",
    options: ["Only the PID", "Keystrokes typed in the terminal", "The file contents that the program reads", "The argv and envp arrays of each execve call"],
    answer: 3,
    explanation: "With -v the trace prints the full argument and environment arrays for each execve call. The other options describe output from different tools or different system calls."
  },
  { id: "case-execve-and-the-environment-q4", type: "mcq", difficulty: "analyze", title: "Scheduled job cannot find a tool",
    prompt: "A scheduled job cannot find a tool that works in your terminal. What is the best first check?",
    question: "A scheduled job cannot find a tool that works in your terminal. What is the best first check?",
    options: ["Copy your full shell environment into the job", "Compare the PATH the job receives with the PATH in your terminal", "Reinstall the tool", "Run the job as root"],
    answer: 1,
    explanation: "The job receives its own environment array, which is often much smaller than your terminal's. Comparing PATH shows the missing directory, and copying the whole environment would bring in unrelated and sensitive values."
  }
];

window.QUESTION_BANK["build-dotfiles-installer"] = [
  { id: "build-dotfiles-installer-q1", type: "mcq", difficulty: "recall", title: "Handling a conflicting file",
    prompt: "What should the installer do with an existing file in the destination that does not match the source?",
    question: "What should the installer do with an existing file in the destination that does not match the source?",
    options: ["Delete it", "Overwrite it in place", "Move it into the backup directory", "Stop the whole run without changes"],
    answer: 2,
    explanation: "Moving the file into the backup directory keeps the original and makes the change reversible. Deleting or overwriting it would lose the user's settings."
  },
  { id: "build-dotfiles-installer-q2", type: "mcq", difficulty: "apply", title: "Why readlink -f",
    prompt: "Why does the installer compare links with readlink -f instead of comparing the raw paths?",
    question: "Why does the installer compare links with readlink -f instead of comparing the raw paths?",
    options: ["It creates the link", "It resolves different spellings of one file to a single absolute path", "It deletes old links", "It prints the process ID"],
    answer: 1,
    explanation: "Two different paths can point to the same file, for example through a relative path or another link. readlink -f resolves both to one canonical path, so the comparison is reliable."
  },
  { id: "build-dotfiles-installer-q3", type: "mcq", difficulty: "apply", title: "Missing argument",
    prompt: "The installer begins with set -eu and uses ${1:?usage} for the source. What happens when the script is run with no arguments?",
    question: "The installer begins with set -eu and uses ${1:?usage} for the source. What happens when the script is run with no arguments?",
    options: ["It silently uses an empty path", "It stops with an error on the missing argument", "It creates a directory with an empty name", "It continues with a default source"],
    answer: 1,
    explanation: "The ${1:?} form prints the message and exits with a non-zero status when the argument is missing or empty. This stops the installer before it touches any file."
  },
  { id: "build-dotfiles-installer-q4", type: "mcq", difficulty: "analyze", title: "Running the installer twice",
    prompt: "You run the installer a second time with the same arguments. Which result is correct?",
    question: "You run the installer a second time with the same arguments. Which result is correct?",
    options: ["It leaves correct links alone and does not overwrite the backup", "It backs up each link again into the backup directory", "It fails because the links already exist", "It deletes the backup directory"],
    answer: 0,
    explanation: "A correct link is skipped by the readlink test, and nothing is moved into the backup. An installer that is safe to rerun is the property this build is meant to demonstrate."
  }
];
