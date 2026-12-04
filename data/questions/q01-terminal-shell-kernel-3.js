window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["case-linux-kernel-in-the-browser"] = [
  { id: "case-linux-kernel-in-the-browser-q1", type: "mcq", difficulty: "recall", title: "Identify the kernel identity command",
    prompt: "Which command prints the kernel name, release, and machine architecture on one line?",
    question: "Which command prints the kernel name, release, and machine architecture on one line?",
    options: ["nproc", "uname -a", "free -m", "df -h /"],
    answer: 1,
    explanation: "uname -a prints the kernel name, host name, release, and architecture. nproc counts processing units, free reports memory, and df reports disk space, so none of those describe the kernel itself." },
  { id: "case-linux-kernel-in-the-browser-q2", type: "mcq", difficulty: "apply", title: "Interpret the CPU and memory numbers",
    prompt: "In the lab, nproc prints 1 and free -m shows about 241 MB total with no swap. Which conclusion is best supported?",
    question: "In the lab, nproc prints 1 and free -m shows about 241 MB total with no swap. Which conclusion is best supported?",
    options: [
      "The lab runs builds in parallel across several CPUs",
      "The machine has large swap, so memory is effectively unlimited",
      "nproc is wrong, because the lab must have several CPUs",
      "One CPU and little memory with no swap, so heavy work runs serially and memory is tight"
    ],
    answer: 3,
    explanation: "nproc counts the processing units available, and free -m reports total memory and swap. Zero swap and about 241 MB means memory has no overflow area, which is why large jobs can exhaust RAM." },
  { id: "case-linux-kernel-in-the-browser-q3", type: "mcq", difficulty: "apply", title: "Predict what survives a reload",
    prompt: "You run touch /workspace/scratch.txt in the lab, reload the tab, and then run ls /workspace. What do you see?",
    question: "You run touch /workspace/scratch.txt in the lab, reload the tab, and then run ls /workspace. What do you see?",
    options: [
      "scratch.txt, because the file was written into the read-only erofs image",
      "scratch.txt, because tmpfs keeps its contents across page reloads",
      "No scratch.txt, because the write went to the in-memory upper layer that the reload discards",
      "A network error, because new files must be uploaded before they can be listed"
    ],
    answer: 2,
    explanation: "Writes go to the tmpfs upper layer of the overlay, and the read-only erofs image is never modified. Reloading the tab discards the memory-backed layer, so the file is gone." },
  { id: "case-linux-kernel-in-the-browser-q4", type: "mcq", difficulty: "analyze", title: "Explain why JSPI is needed",
    prompt: "Why does the lab need JSPI (JavaScript Promise Integration)?",
    question: "Why does the lab need JSPI (JavaScript Promise Integration)?",
    options: [
      "It lets synchronous kernel code pause and wait for asynchronous browser work, such as fetching disk blocks",
      "It compresses the 25 MiB disk image into the erofs format",
      "It opens a network socket so the shell can reach the internet",
      "It draws the terminal with WebGL for faster rendering"
    ],
    answer: 0,
    explanation: "The kernel's disk reads are synchronous from its point of view, but fetching a block is asynchronous in the browser. JSPI bridges the two, which is why a recent Chromium-based browser is required. The network and rendering options describe things the lab does not do." }
];

window.QUESTION_BANK["build-command-explainer"] = [
  { id: "build-command-explainer-q1", type: "mcq", difficulty: "recall", title: "Read the type -t kind for a builtin",
    prompt: "What does type -t printf print in bash 5 on Linux?",
    question: "What does type -t printf print in bash 5 on Linux?",
    options: ["file", "keyword", "builtin", "alias"],
    answer: 2,
    explanation: "printf is a shell builtin, and type -t prints builtin. A printf program also exists on disk, but type -t reports the first match in lookup order, which is the builtin, not the file." },
  { id: "build-command-explainer-q2", type: "mcq", difficulty: "apply", title: "Choose the command that prints a path",
    prompt: "Which command prints the path that the shell would run for ls?",
    question: "Which command prints the path that the shell would run for ls?",
    options: ["command -v ls", "type -t ls", "file ls", "echo $PATH ls"],
    answer: 0,
    explanation: "command -v prints the name or full path the shell would run, which is what the explain script uses for file names. type -t prints only the kind word, such as file, and file ls inspects a file named ls in the current directory rather than the command." },
  { id: "build-command-explainer-q3", type: "mcq", difficulty: "apply", title: "Predict the exit status of a partial miss",
    prompt: "A script named explain follows the specification. You run ./explain cd nosuchcmd; echo $?. What number does echo $? print?",
    question: "A script named explain follows the specification. You run ./explain cd nosuchcmd; echo $?. What number does echo $? print?",
    options: ["0", "127", "2", "1"],
    answer: 3,
    explanation: "The script itself is found and runs. Because nosuchcmd is not found, the script exits 1. The 127 status is for a command that cannot be found at all, which is not the case for explain." },
  { id: "build-command-explainer-q4", type: "mcq", difficulty: "analyze", title: "Explain why an alias is not found",
    prompt: "A developer defines alias ll in ~/.bashrc, then runs ./explain ll, which reports ll: not found. What explains this?",
    question: "A developer defines alias ll in ~/.bashrc, then runs ./explain ll, which reports ll: not found. What explains this?",
    options: [
      "type -t never reports aliases, even in an interactive shell",
      "The script runs in a non-interactive shell that does not read ~/.bashrc, so the alias does not exist in that shell",
      "Aliases are stored as files in /workspace, which the script cannot read",
      "Bash ignores any alias definition that appears in ~/.bashrc"
    ],
    answer: 1,
    explanation: "Aliases exist in an interactive shell's memory and are expanded only there by default. The script starts a new non-interactive bash that never reads ~/.bashrc, so its type -t looks in an empty alias table." }
];
