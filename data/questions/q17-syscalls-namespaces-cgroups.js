window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["tracing-syscalls-with-strace"] = [
  { id: "tracing-syscalls-with-strace-q1", type: "mcq", difficulty: "recall", title: "Writing the trace to a file",
    prompt: "Which strace option sends the trace to a file instead of the terminal?",
    question: "Which strace option sends the trace to a file instead of the terminal?",
    options: ["-c", "-o", "-e", "-p"],
    answer: 1,
    explanation: "The -o option names an output file for the trace. The -c option switches to a summary table, -e selects which calls to trace, and -p attaches to a running process."
  },
  { id: "tracing-syscalls-with-strace-q2", type: "mcq", difficulty: "apply", title: "Showing only path lookups",
    prompt: "You run strace ls /nope and want to see only the calls that take a path name. Which option does that?",
    question: "You run strace ls /nope and want to see only the calls that take a path name. Which option does that?",
    options: ["-e trace=file", "-c", "-p 1", "-e trace=network"],
    answer: 0,
    explanation: "The file class in -e trace=file selects every call that takes a path. The -c option only prints counts, and -e trace=network selects socket calls, which ls does not make for a missing path."
  },
  { id: "tracing-syscalls-with-strace-q3", type: "mcq", difficulty: "apply", title: "Reading a failed call",
    prompt: "A trace line ends with = -1 ENOENT. What does that line tell you?",
    question: "A trace line ends with = -1 ENOENT. What does that line tell you?",
    options: ["The call succeeded and returned one byte", "The process was killed by signal 1", "The call failed because the path or file does not exist", "File descriptor 1 was closed"],
    answer: 2,
    explanation: "A return value of -1 with an error name means the call failed, and ENOENT means no such file or directory. The other answers describe a successful return or a signal, which do not match the error name."
  },
  { id: "tracing-syscalls-with-strace-q4", type: "mcq", difficulty: "analyze", title: "Where the trace goes in a pipeline",
    prompt: "You run strace ls /workspace | wc -l. Which statement about the output is correct?",
    question: "You run strace ls /workspace | wc -l. Which statement about the output is correct?",
    options: ["The trace is counted, because strace writes to standard output", "The count includes the trace lines, because both go to the pipe", "The count only includes the listing lines, because strace writes its report to standard error", "The count is zero, because strace blocks the pipe"],
    answer: 2,
    explanation: "strace writes its report to standard error, which stays on the terminal, so the pipe receives only what ls prints to standard output. The other answers assume strace writes to standard output or blocks the pipe, and neither is true."
  }
];

window.QUESTION_BANK["the-proc-filesystem"] = [
  { id: "the-proc-filesystem-q1", type: "mcq", difficulty: "recall", title: "The arguments file",
    prompt: "Which file in /proc/PID holds the arguments of a process, separated by NUL bytes?",
    question: "Which file in /proc/PID holds the arguments of a process, separated by NUL bytes?",
    options: ["status", "cmdline", "maps", "cwd"],
    answer: 1,
    explanation: "The cmdline file stores the argument vector with NUL separators. The status file holds named fields, maps lists memory regions, and cwd is a link to the working directory."
  },
  { id: "the-proc-filesystem-q2", type: "mcq", difficulty: "apply", title: "Finding the working directory",
    prompt: "Which command prints the directory that a process is working in?",
    question: "Which command prints the directory that a process is working in?",
    options: ["cat /proc/self/status", "ls /proc/self/fd", "readlink /proc/self/cwd", "cat /proc/self/cmdline"],
    answer: 2,
    explanation: "cwd is a symbolic link to the working directory, and readlink prints its target. The status and cmdline files do not hold a path, and fd lists descriptors rather than the working directory."
  },
  { id: "the-proc-filesystem-q3", type: "mcq", difficulty: "apply", title: "What self means",
    prompt: "Why does the path /proc/self/status show a different process depending on which program opens it?",
    question: "Why does the path /proc/self/status show a different process depending on which program opens it?",
    options: ["It always points to PID 1", "It is updated only at boot", "It is a fixed copy of the init PID", "It links to the directory of the process that opens it"],
    answer: 3,
    explanation: "The self entry is a link that resolves to the calling process. A program that reads it sees its own status, which is why grep and cat show different PIDs when they read the same path."
  },
  { id: "the-proc-filesystem-q4", type: "mcq", difficulty: "analyze", title: "Why the command line runs together",
    prompt: "When you run cat /proc/self/cmdline in a terminal, the arguments appear run together. What explains that?",
    question: "When you run cat /proc/self/cmdline in a terminal, the arguments appear run together. What explains that?",
    options: ["The file stores only the first argument", "The kernel removes all spaces from the file", "The file uses NUL bytes between arguments, which the terminal does not show as spaces", "The file is written as one line with no separators"],
    answer: 2,
    explanation: "The arguments are separated by NUL bytes, and a terminal displays those as nothing rather than as spaces. The file holds every argument, so the first option is wrong, and the separators exist, which rules out the last option."
  }
];

window.QUESTION_BANK["open-files-and-the-fd-table"] = [
  { id: "open-files-and-the-fd-table-q1", type: "mcq", difficulty: "recall", title: "Standard error",
    prompt: "Which file descriptor number is standard error by convention?",
    question: "Which file descriptor number is standard error by convention?",
    options: ["0", "1", "2", "3"],
    answer: 2,
    explanation: "Descriptor 0 is standard input, 1 is standard output, and 2 is standard error. Descriptor 3 and above are opened on demand, for example by exec."
  },
  { id: "open-files-and-the-fd-table-q2", type: "mcq", difficulty: "apply", title: "Sending both streams to one file",
    prompt: "Which command sends both standard output and standard error of ls /nope to out.txt?",
    question: "Which command sends both standard output and standard error of ls /nope to out.txt?",
    options: ["ls /nope 2>&1 > out.txt", "ls /nope > out.txt 2>&1", "ls /nope 2> out.txt", "ls /nope > out.txt"],
    answer: 1,
    explanation: "Redirections apply left to right, so > out.txt must come before 2>&1 to make descriptor 2 a copy of the file. The first option copies the terminal into 2 before the file is set, and the last two leave the error on the terminal or drop it."
  },
  { id: "open-files-and-the-fd-table-q3", type: "mcq", difficulty: "apply", title: "Writing to descriptor 3",
    prompt: "After you run exec 3> notes.txt, what does echo hi >&3 do?",
    question: "After you run exec 3> notes.txt, what does echo hi >&3 do?",
    options: ["Prints hi on the terminal", "Writes hi into notes.txt through descriptor 3", "Creates a file named 3", "Fails because descriptor 3 is reserved"],
    answer: 1,
    explanation: "The exec redirection opens notes.txt on descriptor 3 for the rest of the shell, and >&3 writes to that descriptor. Descriptor 3 is not reserved, and the command does not create a file called 3."
  },
  { id: "open-files-and-the-fd-table-q4", type: "mcq", difficulty: "analyze", title: "Order of the redirections",
    prompt: "In the command ls /nope 2>&1 > out.txt, where does the error message go?",
    question: "In the command ls /nope 2>&1 > out.txt, where does the error message go?",
    options: ["Into out.txt", "Nowhere, because 2 is discarded", "To the terminal, because 2 was copied before 1 was redirected", "To the terminal and out.txt"],
    answer: 2,
    explanation: "Redirections are processed from left to right, so descriptor 2 is copied from the terminal before descriptor 1 moves to out.txt. The error therefore stays on the terminal, and only standard output reaches the file."
  }
];

window.QUESTION_BANK["memory-maps-and-vmas"] = [
  { id: "memory-maps-and-vmas-q1", type: "mcq", difficulty: "recall", title: "Reading the permission field",
    prompt: "In /proc/PID/maps, what does the permission field r-xp mean?",
    question: "In /proc/PID/maps, what does the permission field r-xp mean?",
    options: ["Readable, writable, and executable, shared", "Readable and executable, private", "Read-only, shared", "Executable only"],
    answer: 1,
    explanation: "The four characters are read, write, execute, and private or shared, so r-xp means readable and executable, private. The region has no write bit, which protects code from changes."
  },
  { id: "memory-maps-and-vmas-q2", type: "mcq", difficulty: "apply", title: "Listing shared libraries",
    prompt: "Which pipeline lists the unique shared library paths in maps.txt?",
    question: "Which pipeline lists the unique shared library paths in maps.txt?",
    options: ["wc -l maps.txt", "awk '{print $2}' maps.txt", "awk '{print $6}' maps.txt | grep / | sort -u | grep '[.]so'", "cat /proc/self/status"],
    answer: 2,
    explanation: "The sixth field is the pathname, so awk prints paths, grep keeps those with a slash, sort -u removes duplicates, and the last grep keeps .so files. The second field is the permission string, which does not hold paths."
  },
  { id: "memory-maps-and-vmas-q3", type: "mcq", difficulty: "apply", title: "A failing address check",
    prompt: "A test compares the address range of the stack between two runs of the same program and fails. What is the right fix?",
    question: "A test compares the address range of the stack between two runs of the same program and fails. What is the right fix?",
    options: ["Compare the pathname and permissions instead of the address, because address space layout randomization moves addresses between runs", "Run the program as root so the addresses stay fixed", "Delete maps.txt before each run", "Compare the inode column, which is always the same"],
    answer: 0,
    explanation: "Address space layout randomization changes the addresses on each run, so the test should check stable facts such as the label and the permissions. Running as root does not fix the addresses, and the inode column does not describe the stack."
  },
  { id: "memory-maps-and-vmas-q4", type: "mcq", difficulty: "analyze", title: "Deleted mapped file",
    prompt: "A line in /proc/PID/maps ends with (deleted). What does that tell you?",
    question: "A line in /proc/PID/maps ends with (deleted). What does that tell you?",
    options: ["The file was never mapped", "The region is the stack", "The kernel has removed the region from the process", "The file was deleted after it was mapped, and its memory stays in use until the region is unmapped or the process exits"],
    answer: 3,
    explanation: "The kernel keeps the mapping alive after the file name is removed, so the memory remains in use until the region goes away. The other answers describe a region that does not exist or a different kind of region."
  }
];

window.QUESTION_BANK["namespaces-overview"] = [
  { id: "namespaces-overview-q1", type: "mcq", difficulty: "recall", title: "Namespace for host names",
    prompt: "Which namespace type isolates the host name and the domain name?",
    question: "Which namespace type isolates the host name and the domain name?",
    options: ["mnt", "net", "uts", "ipc"],
    answer: 2,
    explanation: "The UTS namespace holds the host name and domain name. The mnt namespace isolates mounts, net isolates network interfaces, and ipc isolates message queues and shared memory names."
  },
  { id: "namespaces-overview-q2", type: "mcq", difficulty: "apply", title: "Sharing a network stack",
    prompt: "You want to know whether two processes share a network stack. Which values do you compare?",
    question: "You want to know whether two processes share a network stack. Which values do you compare?",
    options: ["The pid links in /proc/PID/ns", "The net links in /proc/PID/ns", "The cmdline files", "The Uid lines in /proc/PID/status"],
    answer: 1,
    explanation: "The net link in /proc/PID/ns names the network namespace, so equal values mean a shared stack. The pid link refers to process numbering, and the other two files do not describe namespaces."
  },
  { id: "namespaces-overview-q3", type: "mcq", difficulty: "apply", title: "Listing the namespace links",
    prompt: "Which command lists one link per namespace that your shell belongs to?",
    question: "Which command lists one link per namespace that your shell belongs to?",
    options: ["ls /proc/self/fd", "ls -l /proc/self/ns", "cat /proc/self/cgroup", "readlink /proc/self/maps"],
    answer: 1,
    explanation: "The ns directory has one link per namespace type, and ls -l shows each target. The fd directory lists descriptors, cgroup shows the cgroup membership, and maps is a list of memory regions that readlink cannot print."
  },
  { id: "namespaces-overview-q4", type: "mcq", difficulty: "analyze", title: "Why unshare needs fork for PIDs",
    prompt: "When unshare creates a new PID namespace, why is --fork needed for the command to become PID 1 inside it?",
    question: "When unshare creates a new PID namespace, why is --fork needed for the command to become PID 1 inside it?",
    options: ["Because unshare cannot run without a child process", "Because --fork makes the namespace permanent", "Because the kernel requires two processes to create a PID namespace", "Because the PID namespace applies to children created after the call, so the command needs its own child process"],
    answer: 3,
    explanation: "A call that creates a PID namespace puts only the processes created afterward into it. With --fork, unshare creates a child that starts the command as the first process there. The other answers invent requirements the kernel does not have."
  }
];

window.QUESTION_BANK["unshare-and-nsenter"] = [
  { id: "unshare-and-nsenter-q1", type: "mcq", difficulty: "recall", title: "Flag for a user namespace",
    prompt: "Which unshare flag creates a new user namespace?",
    question: "Which unshare flag creates a new user namespace?",
    options: ["--net", "--mount-proc", "--user", "--uts"],
    answer: 2,
    explanation: "The --user flag, short for -U, creates a user namespace. The --net and --uts flags create network and UTS namespaces, and --mount-proc remounts /proc rather than creating a namespace."
  },
  { id: "unshare-and-nsenter-q2", type: "mcq", difficulty: "apply", title: "Entering a network namespace",
    prompt: "You want to run ip inside the network namespace of process 4242. Which command does that?",
    question: "You want to run ip inside the network namespace of process 4242. Which command does that?",
    options: ["unshare --net ip", "nsenter -t 4242 -n ip", "nsenter -n 4242 ip", "unshare -t 4242 -n ip"],
    answer: 1,
    explanation: "nsenter takes the target PID with -t and chooses the namespace with -n. The unshare command creates new namespaces rather than joining one, and the other two forms put the PID in the wrong place."
  },
  { id: "unshare-and-nsenter-q3", type: "mcq", difficulty: "apply", title: "Reading the recorded status",
    prompt: "The file unshare-try.txt contains status=0 after unshare -U true. What does that tell you?",
    question: "The file unshare-try.txt contains status=0 after unshare -U true. What does that tell you?",
    options: ["The kernel refused the user namespace", "unshare crashed before running true", "The status came from the shell, not from unshare", "unshare and true both succeeded"],
    answer: 3,
    explanation: "The status line records the exit status of unshare, which is zero only when the namespace was created and true ran without error. A refusal or a crash would give a non-zero status."
  },
  { id: "unshare-and-nsenter-q4", type: "mcq", difficulty: "analyze", title: "Root inside a user namespace",
    prompt: "A process inside a new user namespace maps its user ID to 0 and can create other namespaces. Why does that not make it root on the host?",
    question: "A process inside a new user namespace maps its user ID to 0 and can create other namespaces. Why does that not make it root on the host?",
    options: ["Because the kernel deletes its capabilities on exit", "Because user namespaces cannot contain processes", "Because user ID 0 is always remapped to 65534", "Because capabilities inside a user namespace apply only to resources owned by that namespace, not to the host"],
    answer: 3,
    explanation: "Capabilities granted by a user namespace are scoped to resources that the namespace owns. Host files, host processes, and host mounts remain under the host's own rules. The remapping to 65534 is a different mechanism that does not apply here."
  }
];

window.QUESTION_BANK["cgroups-v2-basics"] = [
  { id: "cgroups-v2-basics-q1", type: "mcq", difficulty: "recall", title: "The membership file",
    prompt: "Which file in a cgroup directory lists the process IDs that belong to the group?",
    question: "Which file in a cgroup directory lists the process IDs that belong to the group?",
    options: ["cgroup.procs", "memory.max", "cpu.stat", "cgroup.controllers"],
    answer: 0,
    explanation: "cgroup.procs lists the PIDs in the group, and writing a PID to it moves that process. memory.max sets a limit, cpu.stat reports usage, and cgroup.controllers lists the available controllers."
  },
  { id: "cgroups-v2-basics-q2", type: "mcq", difficulty: "apply", title: "Reading a v2 membership line",
    prompt: "The file /proc/self/cgroup contains one line, 0::/user.slice/app.service. What does that tell you?",
    question: "The file /proc/self/cgroup contains one line, 0::/user.slice/app.service. What does that tell you?",
    options: ["The process uses cgroups v1 with a single controller", "The process has no cgroup at all", "The process runs as root", "The system uses the cgroups v2 unified hierarchy, and the process belongs to that group path"],
    answer: 3,
    explanation: "A single 0:: line is the mark of the unified v2 hierarchy, and the path after the last colon names the group. Version 1 would list several lines with controller names, and the other answers do not follow from the line."
  },
  { id: "cgroups-v2-basics-q3", type: "mcq", difficulty: "apply", title: "The max value",
    prompt: "The memory.max file of a group contains the word max. What does that mean?",
    question: "The memory.max file of a group contains the word max. What does that mean?",
    options: ["The group is limited to zero bytes", "The group uses more memory than any other group", "The limit is the same as the current usage", "No memory limit is set for the group"],
    answer: 3,
    explanation: "The value max means the controller does not enforce a limit at that level. A limit of zero would prevent any allocation, and the other answers describe usage rather than a limit."
  },
  { id: "cgroups-v2-basics-q4", type: "mcq", difficulty: "analyze", title: "Effective limit with a parent",
    prompt: "A child group sets memory.max to 2 GB, and its parent sets 1 GB. What is the effective limit for a process in the child?",
    question: "A child group sets memory.max to 2 GB, and its parent sets 1 GB. What is the effective limit for a process in the child?",
    options: ["2 GB, because child limits override parents", "3 GB, the sum of both", "Unlimited, because the child is a leaf group", "1 GB, because the kernel checks every ancestor and the tightest limit applies"],
    answer: 3,
    explanation: "Each limit on the path from the process to the root applies, so the parent's 1 GB caps the child. A child cannot escape a parent's limit by setting its own larger value, and the sum and unlimited answers have no basis in the model."
  }
];

window.QUESTION_BANK["chroot-and-pivot-root"] = [
  { id: "chroot-and-pivot-root-q1", type: "mcq", difficulty: "recall", title: "Capability for chroot",
    prompt: "Which capability does the chroot system call require?",
    question: "Which capability does the chroot system call require?",
    options: ["CAP_NET_ADMIN", "CAP_KILL", "CAP_SYS_CHROOT", "CAP_CHOWN"],
    answer: 2,
    explanation: "chroot requires CAP_SYS_CHROOT, which is normally held only by root. The other capabilities cover network administration, signals, and file ownership, which chroot does not need."
  },
  { id: "chroot-and-pivot-root-q2", type: "mcq", difficulty: "apply", title: "Changing only the root path",
    prompt: "Which command changes the root directory of one process and its children, without changing the mount table?",
    question: "Which command changes the root directory of one process and its children, without changing the mount table?",
    options: ["pivot_root", "unshare --mount", "mount --bind", "chroot"],
    answer: 3,
    explanation: "chroot changes only the process root used for path lookups. pivot_root changes the root of a mount namespace, and the mount and unshare commands change the mount table."
  },
  { id: "chroot-and-pivot-root-q3", type: "mcq", difficulty: "apply", title: "Missing command inside a root",
    prompt: "After chroot /some/dir, the shell inside reports that ls is not found, although the host has ls. What is the most likely cause?",
    question: "After chroot /some/dir, the shell inside reports that ls is not found, although the host has ls. What is the most likely cause?",
    options: ["The kernel refused chroot", "chroot cannot change directories", "The host ls was deleted", "The new root does not contain ls at a path in its PATH"],
    answer: 3,
    explanation: "After chroot, paths resolve inside the new root, so bin/ls must exist in that root. The host copy is not visible there, and the other answers describe failures that would show a different error."
  },
  { id: "chroot-and-pivot-root-q4", type: "mcq", difficulty: "analyze", title: "Why chroot is not a sandbox",
    prompt: "Why is chroot by itself not a reliable sandbox?",
    question: "Why is chroot by itself not a reliable sandbox?",
    options: ["Because chroot makes every file read-only", "Because chroot always closes the network", "Because chroot removes all processes from the host", "Because chroot changes only path lookups, so a privileged process inside can often leave, and processes, network, and mounts stay visible"],
    answer: 3,
    explanation: "chroot changes the path root and nothing else. Processes, network interfaces, and mounts are still shared with the host, and a privileged process can often escape. The other options describe behavior that chroot does not have."
  }
];

window.QUESTION_BANK["case-what-a-container-really-is"] = [
  { id: "case-what-a-container-really-is-q1", type: "mcq", difficulty: "recall", title: "Seccomp line",
    prompt: "Which line in /proc/PID/status shows whether seccomp filtering is in effect for a process?",
    question: "Which line in /proc/PID/status shows whether seccomp filtering is in effect for a process?",
    options: ["Seccomp", "VmRSS", "PPid", "Threads"],
    answer: 0,
    explanation: "The Seccomp field holds the filter mode. VmRSS reports resident memory, PPid holds the parent process ID, and Threads counts threads."
  },
  { id: "case-what-a-container-really-is-q2", type: "mcq", difficulty: "apply", title: "Few processes inside",
    prompt: "A container's init is visible in ps on the host, but ps inside the container lists only a few processes. Which setting explains this?",
    question: "A container's init is visible in ps on the host, but ps inside the container lists only a few processes. Which setting explains this?",
    options: ["The container has a different network namespace", "The container has a memory limit", "The container uses a seccomp filter", "The container has its own PID namespace"],
    answer: 3,
    explanation: "A private PID namespace gives the container its own numbering and hides processes outside it. The network namespace affects interfaces, the memory limit affects usage, and seccomp affects system calls, so none of them changes the process list."
  },
  { id: "case-what-a-container-really-is-q3", type: "mcq", difficulty: "apply", title: "Where the enforced limit lives",
    prompt: "Where do you read the memory limit that the kernel enforces for a container?",
    question: "Where do you read the memory limit that the kernel enforces for a container?",
    options: ["The cmdline of the container init", "The fd list of the shell", "memory.max in the container's cgroup directory", "The maps file of the host"],
    answer: 2,
    explanation: "The limit is a control file in the cgroup that the container belongs to. The command line, the descriptor list, and the memory map do not hold a limit."
  },
  { id: "case-what-a-container-really-is-q4", type: "mcq", difficulty: "analyze", title: "Mixed namespace links",
    prompt: "The net link of a container matches the host shell, but its pid and mnt links differ. What does that show?",
    question: "The net link of a container matches the host shell, but its pid and mnt links differ. What does that show?",
    options: ["The container shares the host network stack, but has its own process and mount views", "The container has no network at all", "The container runs as root on the host", "The host has been compromised"],
    answer: 0,
    explanation: "Matching net links mean the same network namespace, and differing pid and mnt links mean separate process and mount views. The other answers draw conclusions the namespace links cannot support."
  }
];

window.QUESTION_BANK["build-mini-container"] = [
  { id: "build-mini-container-q1", type: "mcq", difficulty: "recall", title: "Host name flag",
    prompt: "Which unshare flag gives the box its own host name?",
    question: "Which unshare flag gives the box its own host name?",
    options: ["--net", "--uts", "--user", "--ipc"],
    answer: 1,
    explanation: "The --uts flag creates a UTS namespace, which holds the host name. The net, user, and ipc flags create other namespace types."
  },
  { id: "build-mini-container-q2", type: "mcq", difficulty: "apply", title: "Why fork with PID",
    prompt: "Why does the launcher use --fork together with --pid?",
    question: "Why does the launcher use --fork together with --pid?",
    options: ["Because bash -n needs a child process", "Because --fork mounts /proc automatically", "So the command runs in a child that becomes PID 1 in the new namespace", "Because the flag only adds a comment to the script"],
    answer: 2,
    explanation: "Only processes created after the namespace exists enter it, and the first of them becomes PID 1. The --fork flag makes unshare create that child. The mount of /proc is a separate option."
  },
  { id: "build-mini-container-q3", type: "mcq", difficulty: "apply", title: "Checking without running",
    prompt: "Which command checks the launcher script for syntax errors without running any of its commands?",
    question: "Which command checks the launcher script for syntax errors without running any of its commands?",
    options: ["bash run-box.sh", "sh run-box.sh", "bash -n run-box.sh", "./run-box.sh --dry"],
    answer: 2,
    explanation: "The -n option makes bash read and parse the script without executing it. Running the script in any form would execute its commands, and the --dry option is not defined by this script."
  },
  { id: "build-mini-container-q4", type: "mcq", difficulty: "analyze", title: "Reading an operation not permitted error",
    prompt: "The launcher fails with Operation not permitted on the first line. What does that most likely tell you?",
    question: "The launcher fails with Operation not permitted on the first line. What does that most likely tell you?",
    options: ["The script has a syntax error", "The rootfs directory is missing", "The hostname file is wrong", "The unshare step needs privilege the user does not have"],
    answer: 3,
    explanation: "The error is the kernel refusing a privileged operation, which points at the namespace step. A syntax error would stop the script before it runs, and a missing directory or wrong file gives a different message."
  }
];
