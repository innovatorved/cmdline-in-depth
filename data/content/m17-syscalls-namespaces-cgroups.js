window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m17"] = Object.assign(window.MODULE_CONTENT["m17"] || {}, {
  "tracing-syscalls-with-strace": {
    title: "Tracing System Calls with strace",
    intuition: "<p>Every program you run asks the kernel for help: open a file, allocate memory, write to a terminal, create a process. Those requests are system calls. strace stands between a program and the kernel and prints each request and its result, so you can see what a command does without reading its source.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Programs ask the kernel for everything</h2>' +
      '<p>A user program cannot touch the disk, the network card, or another process\'s memory directly. It has to ask the kernel. The request goes through a fixed set of entry points called system calls, and each one has a name and a number. <code>openat</code> opens a file, <code>read</code> and <code>write</code> move bytes, <code>execve</code> replaces the program image, and <code>mmap</code> maps memory into the address space. The C library wraps these calls in functions that look ordinary, so <code>fopen</code> eventually becomes a system call that you never see in the source.</p>' +
      '<p>When a command misbehaves, the system calls usually tell the story faster than the code. If a program reports that a file is missing, the trace shows which path it tried and what the kernel answered. If a program hangs, the trace shows the call it is blocked in. strace is the tool that prints that conversation.</p>' +
      '<h2>What strace prints</h2>' +
      '<p>strace starts a command, uses the ptrace interface to stop it at each system call entry and exit, and prints one line per call. A line contains the call name, its arguments in a readable form, and the return value after the equals sign. A failed call returns -1 and sets an error number, and strace prints both the number and its name, such as <code>ENOENT</code>, which means no such file or directory.</p>' +
      '<p>strace writes its report to standard error, not standard output. That matters when you pipe or redirect a command. The program\'s own output stays on standard output, and the trace lands on the terminal beside it, which is usually what you want. The option <code>-o</code> sends the trace to a file instead, which keeps the terminal clean.</p>' +
      '<pre><code class="language-bash">strace -o trace.txt ls /workspace</code></pre>' +
      '<p>The listing appears on the terminal, and trace.txt holds the system calls. The first line of the trace is an <code>execve</code> call that started <code>ls</code>. The last line reports the exit status, such as <code>+++ exited with 0 +++</code>.</p>' +
      '<h2>Filtering the noise</h2>' +
      '<p>A simple program makes a few dozen system calls, and a shell pipeline can make hundreds. Most are not interesting for a given question. The <code>-e</code> option selects which calls to trace. The expression <code>-e trace=openat</code> keeps only file opens, and <code>-e trace=file</code> keeps every call that takes a path name. Other classes include <code>network</code>, <code>process</code>, and <code>memory</code>. The strace manual page describes the full set of classes.</p>' +
      '<pre><code class="language-bash">strace -e trace=file ls /nope</code></pre>' +
      '<p>This run shows the path lookups that <code>ls</code> attempts. The failed lookup on <code>/nope</code> ends with <code>ENOENT</code>, and the program then prints its error message and exits with status 2. The trace explains the message: the kernel said the path does not exist, and the program reported that fact.</p>' +
      '<h2>Summaries and counts</h2>' +
      '<p>Reading every line is not always practical. The <code>-c</code> option counts calls instead of printing them. It prints a table with the time spent in each call, the number of calls, the number of errors, and the call name, with a total row at the bottom. This summary answers questions such as whether a program spends its time reading small chunks or waiting on the network.</p>' +
      '<pre><code class="language-bash">strace -c -o summary.txt ls /workspace</code></pre>' +
      '<p>Summary mode is also a fast way to compare two versions of a tool. If one version makes many more <code>read</code> calls, its buffering is probably smaller, and that often explains a slowdown.</p>' +
      '<h2>Limits you should know</h2>' +
      '<p>strace slows the traced program down, because every call stops the process twice. Timing numbers from a traced run are useful for relative comparisons, not for absolute speed. strace also sees only the calls a process makes. A program that asks a library for work, and the library asks the kernel, still shows only the kernel side, so the trace is accurate but can be harder to connect to the code.</p>' +
      '<p>Attaching to a running process with <code>-p</code> requires permission to trace that process. On many systems the kernel\'s Yama policy limits attaching to processes that are not your own children. The lab only traces commands it starts, which is the common case.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab has no man pages. Use <code>strace --help</code> for the option list, and read the strace and system call pages on man7.org for the details of each call.</p></div>' +
      '<h2>Where this leads</h2>' +
      '<p>The rest of this module uses the same idea. The <code>/proc</code> filesystem shows the state that the kernel keeps for each process, file descriptors show which files are open, and namespaces and cgroups show how the kernel isolates a process. Each of those sections can be checked with strace, which makes the kernel side of a command visible.</p>' +
      '<h2>Reading one line carefully</h2>' +
      '<p>A typical trace line for a file open looks like the sample below. It is output, not a command to type.</p>' +
      '<pre><code class="language-text">openat(AT_FDCWD, "/etc/passwd", O_RDONLY) = 3</code></pre>' +
      '<p>Read it from left to right. The name is the system call, and the arguments follow in parentheses. AT_FDCWD means a relative path is resolved from the current working directory. The quoted string is the path, and O_RDONLY is the flag set. The number after the equals sign is the return value, which here is the new file descriptor 3, because 0, 1, and 2 were already open. A return value of -1 followed by an error name means the call failed. Learning to read those four parts of a line is most of the skill, and the rest is knowing which calls matter for your problem.</p>' +
      '<p>When you only want to know whether a program read a file at all, search the trace for the path. The trace is plain text with one call on each line, so grep returns the call together with its result.</p>' +
      '<h2>Questions strace answers well</h2>' +
      '<p>Three questions come up again and again. Why did a command fail with a vague message? Look for the last call that returned an error, because the message usually reflects it. Which configuration file did a program read? Filter for openat and read the paths in order. Why is a program slow? Read the summary and see whether the time sits in a few calls, such as a long read or a blocking wait. Each question maps to one option, and remembering that mapping saves a lot of time.</p>' +
      '</div>',
    keyTakeaways: [
      "A system call is the request a program makes to the kernel for any action on files, memory, processes, or the network.",
      "strace prints each system call with its arguments and return value, and writes the trace to standard error unless you use -o.",
      "-e trace= filters the calls you see, and -c replaces the trace with a summary table of counts and time.",
      "A failed call returns -1 and an error name such as ENOENT, which usually explains a failure faster than the program's message."
    ],
    furtherReading: [
      { title: "strace(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/strace.1.html" },
      { title: "syscalls(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" },
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" }
    ]
  },
  "the-proc-filesystem": {
    title: "The /proc Filesystem",
    intuition: "<p>/proc is not a real disk. It is a window into the kernel's live state, with one directory for each process and a set of files for the system as a whole. Reading a file there asks the kernel to generate the answer at that moment, so the numbers are always current. Once you know its layout, you can inspect any process without installing a tool.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A filesystem that generates its contents</h2>' +
      '<p>Most files live on a disk, and their bytes were written when someone saved them. The files under <code>/proc</code> work differently. The kernel creates them in memory when they are read and forgets them afterward. When you run <code>cat /proc/loadavg</code>, the kernel computes the three load averages and returns them as text. The file has no size on disk, and running <code>ls -l</code> on it often reports a size of zero.</p>' +
      '<p>The filesystem is mounted as type <code>proc</code>. It holds two kinds of entries. The numbered directories, one per process ID, describe a single process. The other files, such as <code>meminfo</code>, <code>cpuinfo</code>, and <code>mounts</code>, describe the whole system. A third group, such as <code>sys</code>, holds tunable kernel settings that you can read and sometimes write.</p>' +
      '<h2>The per-process directory</h2>' +
      '<p>Each process has a directory named by its PID. Inside it, several files and links expose the state of that process. <code>status</code> is a readable list of fields such as the name, state, parent PID, user IDs, and memory use. <code>cmdline</code> holds the arguments the process was started with. <code>cwd</code> is a link to the directory the process is working in, and <code>exe</code> links to the program file. <code>fd</code> is a directory of open files, and <code>maps</code> describes the memory layout. The man page <code>proc(5)</code> lists every entry.</p>' +
      '<pre><code class="language-bash">grep -E "^(Name|PPid|Uid):" /proc/$$/status</code></pre>' +
      '<p>The dollar-dollar parameter expands to the PID of the current shell, so this command prints the name, parent, and user ID of bash. The three fields are written as a key, a colon, and a value, which makes them easy to filter with grep.</p>' +
      '<h2>The self link</h2>' +
      '<p>Writing the PID of a process into a path is awkward when the process is the one doing the reading. The link <code>/proc/self</code> points at the directory of the process that opens it. A program that reads <code>/proc/self/status</code> sees its own status, not the status of the shell that started it. This is why the examples in this module use <code>self</code> rather than a fixed number.</p>' +
      '<pre><code class="language-bash">readlink /proc/self/cwd</code></pre>' +
      '<p>The <code>readlink</code> command prints the target of a link. Run this way, it prints the directory where the command runs, because the link <code>cwd</code> under <code>readlink</code> points at that working directory.</p>' +
      '<h2>Reading the command line</h2>' +
      '<p>The <code>cmdline</code> file stores the arguments separated by NUL bytes, not spaces. A terminal shows NUL as nothing, so the output runs together. Translating the NUL bytes with <code>tr</code> makes the file readable. It is a good example of a file whose format is designed for programs and not for people.</p>' +
      '<pre><code class="language-bash">cat /proc/self/cmdline | tr "\\0" " "; echo</code></pre>' +
      '<p>The pattern is worth remembering. Many /proc files use simple text, but some use NUL separators, and <code>environ</code> works the same way. Knowing which format a file uses saves a lot of confusion.</p>' +
      '<h2>System-wide files</h2>' +
      '<p><code>/proc/meminfo</code> reports memory totals, including the amount available for new programs. <code>/proc/loadavg</code> holds the three load averages, followed by the running and total process counts and the most recent PID. <code>/proc/mounts</code> and <code>/proc/self/mountinfo</code> list the mounted filesystems, which the chroot lesson uses. <code>/proc/sys</code> holds kernel settings, and most of them need extra privileges to change.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a tool such as <code>ps</code> or <code>top</code> looks wrong, read the same numbers directly from /proc. The tools are only readers, so the file is the primary source.</p></div>' +
      '<h2>Permissions and privacy</h2>' +
      '<p>A process can read its own directory fully. Reading another user\'s process is restricted: some files, such as <code>environ</code>, are readable only by the process owner, and the <code>hidepid</code> mount option can hide other users\' processes entirely. Because the lab runs as an unprivileged user, you see your own processes and the public system files, which is enough for the exercises.</p>' +
      '<p>Reading /proc is also cheap. The files are generated on demand, so a script that polls a status file does not write to a disk. This is one reason monitoring tools read /proc directly.</p>' +
      '<h2>Practice habit</h2>' +
      '<p>Whenever a command reports a number you do not trust, look for the file that holds it. Most of the numbers that ps, free, and top print come from /proc. Learning the paths makes those tools feel like thin wrappers around the kernel.</p>' +
      '<h2>Parsing /proc in scripts</h2>' +
      '<p>Because /proc files are text with a stable layout, scripts read them with the same tools used on any text. The status file separates each key from its value with a colon, so cut with the colon delimiter picks out one value, and awk can compare numbers. A monitoring script might read the VmRSS line of a process and print it in megabytes. The fields are documented in proc(5), and the names stay the same across kernel versions even when new fields are added.</p>' +
      '<p>Two cautions apply. First, a process can exit between the moment you list its PID and the moment you read its file, so a read can fail with a no such file error. A careful script treats that as normal and moves on. Second, /proc numbers are a snapshot. Two readings taken a second apart differ, and a rate needs the difference between readings divided by the interval, not a single number.</p>' +
      '<h2>Why /proc is not a backup target</h2>' +
      '<p>Copying /proc with cp does not give you a copy of the system. The files are regenerated on every read, and many of them report a size of zero. A tool that needs to capture a state should read each file in one go and save the text, which is what the exercises in this module do with redirection.</p>' +
      '</div>',
    keyTakeaways: [
      "/proc is a generated view of kernel state, and its files are created when they are read rather than stored on disk.",
      "Each numbered directory describes one process, with status, cmdline, cwd, exe, fd, and maps files inside.",
      "/proc/self is a link to the process that opens it, which lets a program inspect itself without knowing its PID.",
      "Some /proc files, such as cmdline and environ, separate fields with NUL bytes, so translate them before reading."
    ],
    furtherReading: [
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "The Linux kernel documentation for /proc", url: "https://docs.kernel.org/filesystems/proc.html" },
      { title: "Bash Reference Manual: Shell Parameters", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "open-files-and-the-fd-table": {
    title: "Open Files & the FD Table",
    intuition: "<p>Every process keeps a small numbered table of the files it has open. Numbers 0, 1, and 2 are standard input, output, and error, and everything else is opened on demand. Redirection, pipes, and most of the surprises in shell scripting are changes to this table, so learning the table makes those behaviors predictable.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The descriptor table</h2>' +
      '<p>Each process has a file descriptor table, an array indexed by small integers. When a program opens a file, the kernel stores a reference to the open file in the lowest free slot and returns that slot number. The number is called a file descriptor. Programs use the number in later calls such as <code>read</code>, <code>write</code>, and <code>close</code>, and never see the internal file structure.</p>' +
      '<p>By convention, descriptor 0 is standard input, 1 is standard output, and 2 is standard error. A shell sets these up before it starts a command. In an interactive terminal, all three point at the same pseudo-terminal, which is why error messages and normal output both appear on the screen.</p>' +
      '<h2>Looking at the table</h2>' +
      '<p>The directory <code>/proc/PID/fd</code> contains one link for each open descriptor. The name of the link is the number, and the target is the file it refers to. For a terminal the target is a device such as <code>/dev/pts/0</code>. For a file it is a path, and for a pipe the target is a name such as <code>pipe:[12345]</code>.</p>' +
      '<pre><code class="language-bash">ls -l /proc/self/fd</code></pre>' +
      '<p>Each line shows a descriptor and where it points. In the lab, descriptors 0, 1, and 2 point at the pseudo-terminal, unless the command was started with a redirection. The number of the listing command itself is also open briefly, because the directory is open while <code>ls</code> reads it.</p>' +
      '<h2>Redirection changes the table</h2>' +
      '<p>A redirection is a request to change a slot before the command runs. The sequence <code>cmd &gt; out.txt</code> opens <code>out.txt</code>, places it in slot 1, and then starts <code>cmd</code>. The program only sees slot 1 and writes to it without knowing that the target changed. Redirections are processed left to right, and each one copies or opens a descriptor for the next step.</p>' +
      '<p>The order matters. Consider <code>ls /nope &gt; out.txt 2&gt;&amp;1</code>. First slot 1 is set to <code>out.txt</code>. Then slot 2 is made a copy of slot 1, so both standard output and error go to the file. Reversing the two redirections sends error to the terminal and only standard output to the file, because slot 2 was copied before slot 1 changed.</p>' +
      '<pre><code class="language-bash">ls /nope > stdout.txt 2> stderr.txt; wc -c stdout.txt stderr.txt</code></pre>' +
      '<p>This separates the two streams completely. The standard output file stays empty because <code>ls</code> printed nothing useful, and the error file holds the message. Scripts that separate output and errors depend on this behavior.</p>' +
      '<h2>exec and persistent descriptors</h2>' +
      '<p>The <code>exec</code> builtin, used without a command, changes descriptors of the current shell. The line <code>exec 3&gt; notes.txt</code> opens the file on descriptor 3 for the rest of the script or session. Any command run after it inherits the descriptor, unless it was marked close-on-exec. Writing <code>echo hi &gt;&amp;3</code> then sends text to the file. The line <code>exec 3&gt;&amp;-</code> closes it.</p>' +
      '<p>This technique lets a script open a log file once and write to it from many commands, without repeating the path in every redirection.</p>' +
      '<h2>Sharing after fork</h2>' +
      '<p>When bash forks a child, the child gets a copy of the descriptor table. The entries refer to the same open file descriptions, so the two processes share the same file offset. This is why a pipeline such as <code>(echo a; echo b) | cat</code> works: both commands write to one pipe, and the reader sees the bytes in order. It is also why a child that reads from a file moves the offset for its parent.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Descriptors you open with exec stay open for every command in that shell. Close them with <code>exec 3&gt;&amp;-</code> when you are done, or a later command may write to the wrong file.</p></div>' +
      '<h2>Limits and practice</h2>' +
      '<p>The table has a per-process limit, which you can read with <code>ulimit -n</code>. A program that opens files without closing them eventually fails with a too-many-files error. In the lab, that limit is high enough for these exercises, but the habit of closing what you open is the same everywhere.</p>' +
      '<h2>Pipes are descriptors too</h2>' +
      '<p>A pipe is a pair of descriptors created by the pipe system call, one for reading and one for writing. The shell creates the pipe, forks each stage of the pipeline, and rewires slot 0 of the reader and slot 1 of the writer to the pipe ends before each program runs. The programs in the pipeline do not know a pipe exists. A listing of the descriptors inside a pipeline shows a target such as pipe followed by a number for the slots the shell connected.</p>' +
      '<p>This also explains why a pipeline stays open until every stage ends. Each stage holds its own descriptors, and closing the write end is what tells the reader that no more input is coming. When a stage exits, its descriptors close, and the next stage sees end of file. A program that keeps a copy of a write end open never sees end of file, and that is a common reason a pipeline hangs.</p>' +
      '<h2>Descriptor leaks</h2>' +
      '<p>A program that opens files in a loop and forgets to close them is leaking descriptors. The symptom is an error about too many open files, and the diagnosis is the same listing as before. Count the lines in the fd directory and look for a target that repeats, because repeated links to the same file are the signature of a leak. The shell limit is the number that ulimit reports for open files, and you can read the current value with ulimit with the n option.</p>' +
      '</div>',
    keyTakeaways: [
      "Descriptors 0, 1, and 2 are standard input, output, and error, and redirections change which file each number refers to before the command runs.",
      "ls /proc/self/fd lists the open descriptors of a process, with each link pointing at its file or device.",
      "Redirections are applied left to right, so the order of 2>&1 and > changes where error messages go.",
      "exec with a redirection changes descriptors for the current shell, and exec 3>&- closes them."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Redirections", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "open(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/open.2.html" },
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
    ]
  },
  "memory-maps-and-vmas": {
    title: "Memory Maps: /proc/PID/maps",
    intuition: "<p>A process sees one large address space, but the kernel divides it into regions: code, data, heap, stack, and every shared library. Each region is a virtual memory area, or VMA. The file /proc/PID/maps lists them, so you can answer questions such as which libraries a program loaded and where its stack lives.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Virtual addresses and regions</h2>' +
      '<p>Programs use virtual addresses. The kernel and the processor translate those addresses into physical memory pages, and the translation is set per process. The address space is not one block. It is a list of regions, each with a start, an end, and a set of rights. A region might hold the program code, a writable data segment, the heap that <code>malloc</code> grows, the stack for function calls, or a file that was mapped with <code>mmap</code>.</p>' +
      '<p>The kernel calls each region a virtual memory area. It stores them in a sorted structure and checks every memory access against them. An access outside every region produces a segmentation fault, and an access that breaks the rights of its region, such as a write to read-only code, does the same.</p>' +
      '<h2>Reading the map</h2>' +
      '<p>The file <code>/proc/PID/maps</code> prints one line per region. A typical line has six fields: the address range, the permissions, the offset into the backing file, the device, the inode number, and the pathname. The permissions are four characters: read, write, execute, and either p for private or s for shared. Regions with no pathname are anonymous memory, and special labels such as <code>[heap]</code>, <code>[stack]</code>, and <code>[vdso]</code> name the others.</p>' +
      '<pre><code class="language-bash">cat /proc/self/maps > maps.txt; head -n 5 maps.txt</code></pre>' +
      '<p>The first lines are usually the program code, which has permissions like <code>r-xp</code>. It is readable and executable, but not writable, which protects code from being changed while it runs. Later lines show data and the loader.</p>' +
      '<h2>Shared libraries are just mappings</h2>' +
      '<p>A dynamically linked program does not contain the code of the C library. At startup, the dynamic loader maps each shared library file into the address space, and the regions show the library paths in the last field. The library code is mapped with execute permission, and its data is private to the process, which is why a library file can be shared by many processes without copying the code into memory for each one.</p>' +
      '<p>On the lab machine the C library is musl, the one that Alpine Linux uses, so the loader and library names contain musl. Filter for the suffix <code>.so</code> to see them.</p>' +
      '<pre><code class="language-bash">awk \'{print $6}\' maps.txt | grep / | sort -u | grep \'[.]so\'</code></pre>' +
      '<p>The awk command prints the sixth field, grep keeps lines that contain a slash, sort removes duplicates, and the final grep keeps the shared objects. The list is short because each library appears once even if it has several regions.</p>' +
      '<h2>The stack and the heap</h2>' +
      '<p>The stack is marked with <code>[stack]</code>. It grows downward and holds return addresses and local variables for each function call. The heap is marked <code>[heap]</code> on many programs, and it grows upward as <code>malloc</code> asks for more memory with <code>brk</code> or <code>mmap</code>. Large allocations often get their own anonymous mapping instead of extending the heap.</p>' +
      '<p>Reading the lines for these regions tells you whether memory is growing in the heap or in separate mappings, which matters when a program slowly uses more memory over time.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The pathnames in maps are the paths the file had when it was mapped. A file that was deleted after mapping shows "(deleted)" at the end of its line, and its memory stays in use until the process exits.</p></div>' +
      '<h2>Counting and comparing</h2>' +
      '<p>Counting executable regions with <code>awk</code> is a quick way to see how much code a program maps. Comparing two maps from different moments shows growth: a region whose range gets larger is a region that was extended. The format is stable enough that small awk scripts work across kernels, which is the reason the lab asks for these fields.</p>' +
      '<p>For a summary of memory use per process, the <code>VmRSS</code> and <code>VmSize</code> lines of the status file are easier to read than a full map.</p>' +
      '<h2>Address space layout randomization</h2>' +
      '<p>Each time a program starts, the kernel can place the stack, the heap, and the libraries at random addresses. This randomization makes it harder for an attacker to predict where code lives. The addresses in the map therefore differ from run to run, which is why the lab checks pathnames and permissions rather than addresses. A check that compared addresses would pass once and fail the next time.</p>' +
      '<p>Randomization does not change permissions or labels. A region named stack is a stack on every run, and a line with r-xp is code on every run. When you compare maps across runs, compare the pathnames and the permissions, and ignore the first field.</p>' +
      '<h2>When a region grows</h2>' +
      '<p>The heap grows when malloc needs more room, and the kernel grants it either by moving the program break or by creating a new mapping. A program that allocates many small pieces extends its heap region, while a single large allocation usually gets a region of its own. Taking two maps during a run shows which of these happened, and the line whose range got larger tells you where the memory went.</p>' +
      '<h2>Reading the permissions column</h2>' +
      '<p>The permission field is the fastest way to classify a region. A region with r-x and p is code that the loader mapped from a file, and it should never be writable. A region with rw and p is private data, such as the data segment or the heap, and it can change but is not visible to other processes. A region with s is shared, which means that writes are visible to any process that maps the same object, and shared memory is how some programs pass large data without copying it. A region with no permission bits at all, written as ---p, is reserved space that is not yet usable, which is common for guard pages that catch overflows.</p>' +
      '<p>Reading the field from top to bottom gives a quick picture of a program. Code comes first, then data, then the heap and the libraries, and the stack sits near the top of the user space. Most programs follow that order, so a region that breaks it is worth a second look.</p>' +
      '</div>',
    keyTakeaways: [
      "A process address space is a list of virtual memory areas, each with an address range, permissions, and a pathname or label.",
      "/proc/PID/maps has six fields per line, with permissions such as r-xp for readable and executable code.",
      "Shared libraries appear as mappings of their files, so a library is shared by many processes without copying its code.",
      "The [stack] and [heap] labels mark the regions that grow during function calls and allocations."
    ],
    furtherReading: [
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "mmap(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/mmap.2.html" },
      { title: "The Linux kernel documentation for /proc", url: "https://docs.kernel.org/filesystems/proc.html" }
    ]
  },
  "namespaces-overview": {
    title: "Namespaces: PID, Mount, UTS & Net",
    intuition: "<p>A namespace is a private view of one kind of global resource. A process in a PID namespace sees its own process numbers, a process in a network namespace sees its own interfaces, and so on. Containers are built from these views, and the view is a kernel object that you can inspect through /proc.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Global resources and private views</h2>' +
      '<p>On a Linux system some resources exist once for the whole machine: the process table, the mount table, the host name, the network stack, the list of inter-process communication queues, and the user and group IDs. Namespaces wrap one of these resources so that a set of processes sees a private copy. The kernel gives each process a pointer to its namespace set, and system calls that look up process IDs, mounts, or interfaces consult that pointer.</p>' +
      '<p>Namespaces are the isolation half of a container. They hide things. A container cannot see the host\'s process list, cannot mount over the host\'s files, and cannot see the host\'s network interfaces, because each of those views belongs to its own namespace. The other half is cgroups, which limit how much a group of processes may use.</p>' +
      '<h2>The main namespace types</h2>' +
      '<p>Linux has several namespace types, each named after what it isolates. The most common are these:</p>' +
      '<ul><li><strong>mnt</strong> isolates the mount table, so mounts made inside the namespace are not seen outside it.</li><li><strong>pid</strong> gives processes their own numbering, and the first process in a new PID namespace is PID 1 inside it.</li><li><strong>uts</strong> isolates the host name and the domain name.</li><li><strong>net</strong> gives its own network interfaces, routing tables, and firewall rules.</li><li><strong>ipc</strong> isolates System V message queues and shared memory names.</li><li><strong>user</strong> maps user and group IDs, so a process can be root inside a namespace without being root outside.</li><li><strong>cgroup</strong> virtualizes the view of the cgroup hierarchy.</li></ul>' +
      '<p>The man page <code>namespaces(7)</code> is the reference for the whole list and for how each one behaves.</p>' +
      '<h2>Seeing your namespaces</h2>' +
      '<p>The directory <code>/proc/PID/ns</code> contains one link per namespace type. Each link has a target of the form <code>type:[inode]</code>, where the number is the inode of the namespace object. Two processes that are in the same namespace show the same number for that type. Changing namespace means the link changes to a different number.</p>' +
      '<pre><code class="language-bash">ls -l /proc/self/ns</code></pre>' +
      '<p>The output lists links such as <code>mnt -&gt; mnt:[4026531841]</code>. The exact numbers are not important. What matters is that they exist, and that a separate command can read them and compare them. Some kernels show more entries, such as time or cgroup, and the lab kernel may show a subset.</p>' +
      '<pre><code class="language-bash">readlink /proc/self/ns/uts</code></pre>' +
      '<p>This prints one identifier, which names the UTS namespace of the shell that runs the command. A process that starts a new UTS namespace gets a different identifier, and its host name can change without affecting the rest of the system.</p>' +
      '<h2>Comparing namespaces</h2>' +
      '<p>Namespace identifiers are useful for answering a simple question: are two processes isolated from each other? If the net link of two processes has the same number, they share a network stack. If the pid numbers differ, one of them is in a separate PID view. Scripts can compare the identifiers with a plain string comparison.</p>' +
      '<p>Because inode numbers are assigned by the kernel and change on every boot, do not write them into a file that will be read later. Compare them while both values are current.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Namespace identifiers answer "same or different". They do not tell you what the namespace contains. For the contents, read the process\'s own status, mount table, and interfaces from inside the namespace.</p></div>' +
      '<h2>Who creates namespaces</h2>' +
      '<p>A process creates a namespace with the <code>unshare</code> system call or a <code>clone</code> flag such as <code>CLONE_NEWPID</code>, and it joins an existing one with <code>setns</code>. The next lesson uses the unshare and nsenter programs, which wrap those calls. Creating most namespaces needs privilege, and some kernels allow unprivileged users to create user namespaces, which then grant the rest. Whether this lab kernel allows that is something you will check directly.</p>' +
      '<p>Namespaces stay alive as long as at least one process is in them, even if the creating process has exited. This is why a container can keep running a shell after its init has exited, and why stale namespaces sometimes show up in /proc.</p>' +
      '<h2>Nested PID namespaces</h2>' +
      '<p>PID namespaces nest. A process in a child PID namespace has one PID in its own namespace and a different PID in each ancestor namespace, and the host sees the number from the outermost view. The process list from the host therefore shows every process, while the list from inside a container shows only the processes in that container, with small numbers starting from one. A tool that prints PIDs must say which view it is using, because the same process can have two numbers.</p>' +
      '<p>The other namespace types work differently. A mount table or a network interface belongs to exactly one namespace at a time, and moving an interface between namespaces is an explicit operation. Reading the namespace link tells you which namespace a process is in right now, and that is the only question the link answers.</p>' +
      '<h2>Why the links help when debugging</h2>' +
      '<p>When a tool reports one network interface and you see another, compare the net links of the tool and of your shell. A mismatch means the tool runs in a different network namespace, and the fix is to run it inside the namespace where the interface lives. The comparison takes seconds and avoids guesses about firewalls or routing tables.</p>' +
      '<h2>A common mistake with inode numbers</h2>' +
      '<p>Some people try to identify a namespace by its number and expect the same number to appear after a reboot. The kernel assigns each namespace an inode number from an internal pool, so the number has no meaning across boots. The number is only useful for comparing live processes, and that is the use the lab makes of it. Treat a saved listing as a snapshot of one moment, and read the links again before you compare them.</p>' +
      '</div>',
    keyTakeaways: [
      "A namespace gives a set of processes a private view of one global resource, such as process IDs, mounts, host name, or network interfaces.",
      "The seven common namespace types are mnt, pid, uts, net, ipc, user, and cgroup, and each is documented in namespaces(7).",
      "ls -l /proc/PID/ns shows one link per namespace, and matching identifiers mean two processes share that namespace.",
      "Namespaces are isolation and cgroups are limits, and a container is built from both."
    ],
    furtherReading: [
      { title: "namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/namespaces.7.html" },
      { title: "pid_namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/pid_namespaces.7.html" },
      { title: "mount_namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/mount_namespaces.7.html" }
    ]
  },
  "unshare-and-nsenter": {
    title: "unshare & nsenter",
    intuition: "<p>unshare runs a program in brand new namespaces, and nsenter runs a program inside the existing namespaces of another process. Together they are the command-line form of the system calls that container tools use. You do not need them to understand containers, but you need them to test your guesses about one.</p>",
    content: '<div class="lesson-content">' +
      '<h2>unshare: start a program in new namespaces</h2>' +
      '<p>The unshare program calls the unshare system call for the flags you give it, and then runs a command in the new namespaces. Each flag names a namespace type. <code>--pid</code> creates a PID namespace, <code>--mount</code> creates a mount namespace, <code>--uts</code> creates a UTS namespace, <code>--net</code> creates a network namespace, and <code>--user</code> creates a user namespace. The command runs inside all of them at once.</p>' +
      '<p>The unshare program is in the util-linux package, which is installed in the lab. Its help text lists the flags, and it is the first place to check the exact spelling on your system.</p>' +
      '<pre><code class="language-bash">unshare --help > unshare-help.txt 2>&amp;1; grep -- "--pid" unshare-help.txt</code></pre>' +
      '<p>The PID option has one quirk that trips people up. The unshare call puts the calling process in a new PID namespace, but the next process it creates becomes PID 1 there. For that reason unshare needs <code>--fork</code>, so that the program runs in a child. Without it, the command you run is not the first process in the namespace, and programs that expect to be PID 1 behave oddly.</p>' +
      '<h2>Mounts inside the namespace</h2>' +
      '<p>A mount namespace starts as a copy of the parent\'s mount table. Changes made inside it, such as mounting a new proc filesystem, are invisible outside. The option <code>--mount-proc</code> mounts a fresh /proc in the new namespace, so that tools such as ps show only the processes of the new PID namespace. Without it, /proc still reflects the host, and ps lies about what is running.</p>' +
      '<pre><code class="language-bash">sudo unshare --pid --fork --mount-proc ps aux</code></pre>' +
      '<p>The command above uses sudo, which is not available in the lab. It is shown because it is the usual form on a real system. On your own machine, it prints only the processes inside the namespace, usually just ps and the shell that started it.</p>' +
      '<h2>Unprivileged use</h2>' +
      '<p>Creating most namespaces requires the CAP_SYS_ADMIN capability, which root has. A user namespace is the exception. An unprivileged user can create one when the kernel allows it, and inside it that user holds all capabilities. That is how rootless containers work. The kernel may disable unprivileged user namespaces, and some distributions do so by default.</p>' +
      '<p>The lab kernel is a custom build, so the result is not predictable. The exercise asks you to run <code>unshare -U true</code> and record the exit status without requiring success. A status of zero means the kernel allowed the user namespace. Any other status means it refused, and that refusal is itself a useful fact about the kernel.</p>' +
      '<pre><code class="language-bash">unshare -U true; echo "status=$?"</code></pre>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab has no man pages. For the reference, use <code>unshare --help</code> and the unshare(1) page on man7.org.</p></div>' +
      '<h2>nsenter: enter an existing namespace</h2>' +
      '<p>nsenter does the reverse. Given the PID of a running process, it joins that process\'s namespaces and runs a command in them. The <code>-t</code> option names the PID, and options such as <code>-n</code> for the network, <code>-m</code> for mounts, and <code>-p</code> for PIDs choose which namespaces to join. Without options, it joins all of them.</p>' +
      '<p>Joining a namespace needs the same privilege as creating one. In practice nsenter is used by administrators and by container runtimes that want to run a debugging tool inside a running container, without installing it there. Its help text lists the options, which the lab step saves to a file.</p>' +
      '<pre><code class="language-bash">nsenter --help > nsenter-help.txt 2>&amp;1; grep -- "--target" nsenter-help.txt</code></pre>' +
      '<h2>A checklist for experiments</h2>' +
      '<p>When you experiment with these tools, check three things in order. First, read the help text for the exact flags. Second, decide which namespace you need and whether you can create it without privilege. Third, look at the result from /proc, comparing namespace links before and after the command. The links are the evidence that the namespace changed, so they are better than any guess from the output alone.</p>' +
      '<h2>Options you will meet next</h2>' +
      '<p>The option --map-root-user maps your user ID to zero inside a new user namespace, so the program believes it is root while holding no real privilege outside. It is useful for tests that check how a program behaves as root. The option --kill-child sends a signal to the program when unshare itself exits, which avoids leftover processes in a namespace after a failure.</p>' +
      '<h2>Interpreting the exit status</h2>' +
      '<p>Like any wrapper, unshare passes the exit status of the command it runs back to the shell, so the status check written for true works for any program. A status that the shell uses for a command that could not start, such as 126 or 127, usually means the path or the permissions are wrong, and the namespace never came into play. A plain failure with a message on standard error is the case to read carefully, because the message names the failing setup step. Read the message before you change anything, because it is the cheapest evidence you will get.</p>' +
      '<h2>Why the lab records results instead of requiring them</h2>' +
      '<p>The lab machine is an emulated kernel that an unprivileged user runs. The kernel may allow some namespaces and refuse others, and the exact list is a fact to discover, not a requirement to satisfy. For that reason the exercises ask you to capture the help text and the exit status, which you can always produce, and they do not ask for a namespace to be created. A real Linux machine can run the same commands and show the result you would expect from a privileged setup.</p>' +
      '<p>The habit is useful outside the lab too. When a tool refuses to do something, record the exact message and the status before deciding what it means. A recorded failure is data, and it is often the fastest way to learn how the system is configured.</p>' +
      '</div>',
    keyTakeaways: [
      "unshare runs a command in new namespaces, where each flag such as --pid, --mount, --uts, --net, or --user creates one type.",
      "A new PID namespace needs --fork, because the first process started inside it becomes PID 1 there.",
      "nsenter joins the namespaces of an existing process by PID, and it needs the same privilege as creating a namespace.",
      "An unprivileged user can create a user namespace only when the kernel allows it, so record the exit status and read it as evidence."
    ],
    furtherReading: [
      { title: "unshare(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/unshare.1.html" },
      { title: "nsenter(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/nsenter.1.html" },
      { title: "unshare(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/unshare.2.html" }
    ]
  },
  "cgroups-v2-basics": {
    title: "cgroups v2 Basics",
    intuition: "<p>Namespaces decide what a process can see, and control groups decide how much it can use. A cgroup is a set of processes whose CPU time, memory, process count, and I/O are measured and limited together. Version 2 gives every controller a single tree, which makes the rules easier to read.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Groups of processes, not single processes</h2>' +
      '<p>A limit on one process is easy to get around: the process forks a child, and the child has its own budget. Control groups solve this by attaching limits to a group. Every process belongs to exactly one cgroup in each hierarchy, and the kernel adds up the usage of the members. A service that starts twenty workers is limited as one unit, not twenty separate times.</p>' +
      '<p>Cgroups have two jobs. They account, which means measuring CPU, memory, and I/O for the group, and they control, which means enforcing limits or weights. Monitoring tools read the accounting files, and container runtimes write the control files.</p>' +
      '<h2>The v2 unified hierarchy</h2>' +
      '<p>The first version of cgroups had a separate tree for each controller, so a process could sit in one group for memory and another for CPU. Version 2 uses a single unified hierarchy for all controllers. The filesystem is mounted with the type cgroup2, usually at <code>/sys/fs/cgroup</code>. The kernel documentation describes the rules, and the most important one is the no internal processes rule: a group that has child groups does not hold processes itself, except at the root.</p>' +
      '<p>You can tell which version a system uses by reading the membership file of your own process. Under v2 there is exactly one line, and it begins with <code>0::</code> followed by a path.</p>' +
      '<pre><code class="language-bash">cat /proc/self/cgroup</code></pre>' +
      '<p>The path after the last colon is the group your shell belongs to, relative to the root of the hierarchy. A v1 system would list several lines, one per controller, each with a name in the middle field.</p>' +
      '<h2>Control files</h2>' +
      '<p>Every cgroup directory contains files that you read or write. A few are common to all groups: <code>cgroup.procs</code> lists the PIDs in the group, and writing a PID there moves that process into the group. <code>cgroup.controllers</code> lists the controllers available at that level, and <code>cgroup.subtree_control</code> chooses which of them are passed to child groups.</p>' +
      '<p>The controller files have names with a prefix. <code>memory.max</code> sets the hard memory limit, and <code>memory.current</code> shows the usage. <code>cpu.max</code> sets a quota per period, and <code>cpu.stat</code> reports the time used. <code>pids.max</code> limits the number of processes the group can create, which is a simple defense against fork bombs.</p>' +
      '<pre><code class="language-bash">ls /sys/fs/cgroup</code></pre>' +
      '<p>On a system with cgroup v2 mounted, the listing includes the control files described above. The lab kernel may mount the hierarchy in a different place or with fewer controllers, so the lab only asks you to read what is there.</p>' +
      '<h2>Limits are enforced by the kernel</h2>' +
      '<p>When a group reaches its memory limit, the kernel first tries to reclaim memory from that group. If it cannot, the OOM killer chooses a process in the group and kills it. For CPU, a quota means the group is paused for the rest of the period once it uses its share, so a busy process cannot starve others on the same machine. These rules work for any program, including one that was never written with limits in mind.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A memory limit that is too low does not fail politely. The process is killed when it exceeds the limit and the reclaim fails, so set limits with measurements from memory.current, not guesses.</p></div>' +
      '<h2>Who can change them</h2>' +
      '<p>Creating a cgroup or writing a limit normally needs root, or a delegated subtree where the owner has been given write access to the directory. Systemd uses delegation to let user services manage their own groups. The lab user is unprivileged, so the exercises only read the membership and the root listing, and that is enough to see how the tree is laid out.</p>' +
      '<h2>cgroups and namespaces together</h2>' +
      '<p>A container uses both mechanisms. A PID namespace hides the other processes, a cgroup limits the container to a memory budget, and both are attached to the same set of processes. The cgroup namespace adds one more trick: it makes the container see its own group as the root, so the paths in /proc/self/cgroup do not reveal the host layout. Reading the membership file before and after entering a container shows that change.</p>' +
      '<p>For the full reference, read cgroups(7) on man7.org and the cgroup v2 document in the kernel documentation.</p>' +
      '<h2>Accounting files you can read</h2>' +
      '<p>Even without permission to write, a process can read the accounting files of its own group. cpu.stat reports usage_usec, the total CPU time the group has used in microseconds, along with counters that show how often the quota paused the group. memory.current holds the current usage in bytes, and memory.stat breaks that usage down into anonymous memory, file cache, and kernel memory. Monitoring tools that show these numbers in a table are reading exactly these files.</p>' +
      '<p>Accounting values only grow while the group runs, so a rate needs the difference between two readings over an interval, just as with the counters in /proc. A single reading is a snapshot, and a snapshot is useful for limits but not for speed.</p>' +
      '<h2>Hierarchy and inheritance</h2>' +
      '<p>A child group does not inherit a limit automatically, but the kernel checks every ancestor. A process in a leaf group is limited by its own memory.max and by the limit of each parent on the path. The tightest limit wins, which lets an administrator put one budget on a whole service while each worker group gets a smaller slice of it.</p>' +
      '<h2>Limits and the reading habit</h2>' +
      '<p>A good habit is to read a limit before you change it. Read memory.max, cpu.max, and pids.max for the group, then read the usage files for the same group, and only then decide whether the limit is too low. A usage number close to the limit means the group is being throttled or killed, and a usage number far below it means the limit is not the problem. The same two-step reading works on a laptop and on a production host.</p>' +
      '</div>',
    keyTakeaways: [
      "A cgroup groups processes so that CPU, memory, process count, and I/O are measured and limited together.",
      "Cgroup v2 uses one unified hierarchy, and /proc/PID/cgroup shows a single 0:: line for your membership.",
      "Control files such as cgroup.procs, memory.max, cpu.max, and pids.max read or set limits for a group.",
      "Namespaces control what a process can see, while cgroups control how much it can use, and containers use both."
    ],
    furtherReading: [
      { title: "cgroups(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/cgroups.7.html" },
      { title: "Control Group v2 - Linux kernel documentation", url: "https://docs.kernel.org/admin-guide/cgroup-v2.html" },
      { title: "namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/namespaces.7.html" }
    ]
  },
  "chroot-and-pivot-root": {
    title: "chroot & pivot_root",
    intuition: "<p>A process resolves every absolute path from its root directory. chroot changes that root for one process tree, and pivot_root changes the root of a whole mount namespace. Both are ways to give a program a different filesystem view, and both are easy to misunderstand, because neither one is a security boundary by itself.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What the root directory is</h2>' +
      '<p>Every process has a root directory. When a process opens <code>/etc/passwd</code>, the kernel starts at the process root and follows the path. Normally the process root is the real root of the filesystem, so the path means what it says. Change the process root, and the same path means a different file. A process that is inside a different root cannot name a file outside it using an absolute path.</p>' +
      '<p>The current directory is a separate setting. A relative path starts from the working directory, and that does not change with the root. This distinction explains several behaviors covered below.</p>' +
      '<h2>chroot: change the root for one tree</h2>' +
      '<p>The chroot system call sets the root directory of the calling process. Children inherit the root, so a command run under chroot sees the new root for everything it opens. The chroot program does the same thing and then runs a command. For example, <code>chroot /some/dir /bin/sh</code> starts a shell whose <code>/</code> is <code>/some/dir</code>.</p>' +
      '<p>To run chroot, the kernel requires the CAP_SYS_CHROOT capability, which normally means root. The lab user is unprivileged, so chroot fails with a permission error. The exercise records that status instead of requiring success, because the failure is informative: it shows which operations are reserved for privileged users.</p>' +
      '<pre><code class="language-bash">chroot /workspace true 2> chroot-err.txt; echo "status=$?"</code></pre>' +
      '<p>A failing chroot leaves the error text in the file. The status is what you should read first. On a system where the call works, the command still needs a true program inside the new root, so an empty directory gives its own error.</p>' +
      '<h2>chroot is not a sandbox</h2>' +
      '<p>A chroot does not isolate a process from the kernel, the network, or other processes. A process with root privilege inside a chroot can, with well-known techniques, leave it, because the process root is not stored with any extra restriction. Chroot is useful for building software against an alternative system tree, or for a service that starts as root, sets up its files, and then drops privileges. It is not a security mechanism by itself, and you should not rely on it for untrusted code.</p>' +
      '<h2>Mounts and the root</h2>' +
      '<p>chroot only changes the path lookup. A chroot directory that contains a bind mount of /proc still shows the host processes, and a directory that is the same as the host root shows everything. Real isolation comes from combining chroot with mount namespaces, so that the new root is a separate mount table. The next step is pivot_root.</p>' +
      '<p>The file <code>/proc/self/mountinfo</code> lists the mounts visible to your process, with the mount point in the fifth field. The lab reads that field, which is the root of your view when you run as an ordinary user.</p>' +
      '<pre><code class="language-bash">awk \'{print $5}\' /proc/self/mountinfo | sort -u</code></pre>' +
      '<h2>pivot_root: change the root of a namespace</h2>' +
      '<p>pivot_root swaps the root filesystem of the calling mount namespace. It takes a new root directory, which must itself be a mount point, and a directory under it where the old root is moved. After the call, the old root is still mounted, and it can be unmounted so the process has no path back to the host filesystem. Container runtimes use this sequence for that reason.</p>' +
      '<p>Because pivot_root changes the mount table, it only makes sense inside a private mount namespace. In the host namespace, moving the root would affect everything on the machine, so the kernel requires privilege and a suitable mount layout. The steps are: make the new root a bind mount, call pivot_root, change into the new root, and unmount the old one.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>A chroot changes where paths start. pivot_root changes which mounts exist. Container runtimes use the second because it also removes the old root, which chroot leaves in place.</p></div>' +
      '<h2>Reading the reference</h2>' +
      '<p>The chroot(2) and pivot_root(2) pages on man7.org describe the exact requirements and the errors that each call can return. In the lab, use the --help text for the chroot command, and read the pages online for the rest. The key habit is the same as before: check the status and the file list, not the story.</p>' +
      '<h2>What a new root needs</h2>' +
      '<p>A chroot target must contain every file the program opens by an absolute path. A shell needs its own binary, the libraries it loads, and the configuration files that its startup reads. A missing piece is the most common reason a chroot seems broken: the program starts, prints an error about a missing file, and exits. The fix is to copy or bind mount the missing files into the root, not to change the program.</p>' +
      '<h2>Why bind mounts are common</h2>' +
      '<p>A bind mount makes a directory appear at a second place without copying it. Binding the host /usr into a new root shares the files, but it also shares any changes, so careful setups bind them read-only. A private mount namespace keeps the mounts made inside a container from reaching the host, which is one place where chroot becomes useful only together with a mount namespace.</p>' +
      '<h2>Checking the root you are in</h2>' +
      '<p>A quick way to see whether a process is inside a chroot is to compare the root directory of the process with the real root. On Linux, the directory /proc/self/root is a link to the process root, so reading it from inside the process shows where the process believes the root is. Compare the inode of that directory with the inode of the real root, and a difference means a changed root. Checks like this help when a service reports a missing file that exists on the host, because the answer is often that the service sees a different root than the one you are looking at.</p>' +
      '</div>',
    keyTakeaways: [
      "A process resolves absolute paths from its root directory, and chroot changes that root for a process and its children.",
      "chroot needs privilege and is not a sandbox, because a privileged process inside it can often leave.",
      "pivot_root swaps the root of a mount namespace, and it removes the old root when the old root is unmounted.",
      "Use /proc/self/mountinfo to see the mounts visible to a process, with the mount point in the fifth field."
    ],
    furtherReading: [
      { title: "chroot(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chroot.2.html" },
      { title: "pivot_root(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/pivot_root.2.html" },
      { title: "mount_namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/mount_namespaces.7.html" }
    ]
  },
  "case-what-a-container-really-is": {
    title: "System Deep-Dive: What a Container Really Is",
    intuition: "<p>A container is not a special kind of object in the kernel. It is an ordinary process with a few extra settings: its own namespaces, a cgroup, a root filesystem, and a filter on system calls. Once you can name those settings, you can inspect any container with the same tools you already used in this module.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The scenario</h2>' +
      '<p>A developer reports that a service running in a container can see processes it should not see, and that a memory limit seems to be ignored. The container runtime is not available on the workstation, but the service is running as a process on a Linux host. The question is what the container actually consists of, and what the kernel has been told to do. The goal is to answer it from the kernel\'s own records, not from the runtime\'s configuration file.</p>' +
      '<h2>Step 1: find the process</h2>' +
      '<p>A container has an init process that the host sees as an ordinary PID. The first question is which PID that is, and the answer comes from the process table. Tools such as ps list the processes with their parent PIDs, so a container\'s init shows a parent that belongs to the runtime, not to a login shell.</p>' +
      '<p>Once you have a candidate PID, the status file confirms it. Its parent PID, user IDs, and name tell you whether the process is a container init or an ordinary program. A user ID that is not zero on the host, while the process believes it is root, is a sign of a user namespace.</p>' +
      '<h2>Step 2: compare the namespaces</h2>' +
      '<p>The namespace links in /proc/PID/ns are the core of the answer. Compare them with the links of your own shell. Every type that matches is shared with the host. Every type that differs is private to the container. A container that shows a different pid link and a different mnt link, but the same net link, has its own process view and mount table and shares the host network stack. That pattern is common, and it explains why the container\'s processes are hidden from the host shell but its network is not.</p>' +
      '<pre><code class="language-bash">ls -l /proc/self/ns</code></pre>' +
      '<p>Run this in the host shell and in a shell inside the container, then compare the two listings. The comparison is a list of yes and no answers, which you can write down before reading anything else.</p>' +
      '<h2>Step 3: read the cgroup</h2>' +
      '<p>The membership file shows the group that the container belongs to. Under cgroups v2 there is one line. The path after the last colon shows the container\'s group, and the control files in that directory show its limits. The limits are the answer to the memory complaint. If memory.max holds a value, the kernel enforces it, and if it reads max, there is no limit at all. A missing limit explains the complaint without any mystery in the application.</p>' +
      '<p>The same reasoning applies to cgroup namespaces. When the cgroup namespace is private, the container sees its own group as the root, so the path it reads looks shorter than the path on the host. Two readers can see different paths for the same group, and both are correct.</p>' +
      '<h2>Step 4: read the root filesystem</h2>' +
      '<p>The container\'s view of the filesystem comes from its mount namespace and its root, which chroot or pivot_root set. The mountinfo file lists what the container can see. A container whose mountinfo lists the host /proc as a bind mount can see host processes through /proc, which breaks the process isolation from step 2. A correct container shows a fresh proc mount and a root that is a directory from its image.</p>' +
      '<p>The lab cannot create these mounts, so the exercise is about reading the evidence and recognizing a broken setup. The method is the same on a real host.</p>' +
      '<h2>Step 5: the system call filter</h2>' +
      '<p>Namespaces and cgroups do not stop a process from calling a dangerous system call. A seccomp filter does that, and it is attached to the process and inherited by children. The status file has a Seccomp line that shows the mode: 0 for none, 1 for strict, and 2 for a filter. A container that reports mode 2 is filtering calls, and the rules are in the runtime\'s profile. You can see which calls are blocked by watching for EPERM in an strace run of a failing command.</p>' +
      '<pre><code class="language-bash">grep Seccomp /proc/self/status</code></pre>' +
      '<h2>Putting the answer together</h2>' +
      '<p>The complaint about visible processes is explained by a shared PID namespace or a /proc mount from the host. The complaint about memory is explained by a missing limit in memory.max. Both answers came from /proc, not from the runtime\'s configuration, which is the point of the exercise: the kernel records what is in effect, and the files show it. A container is ordinary processes with a documented set of settings, and any of them can be checked from a shell.</p>' +
      '<h2>Step 6: write down what you found</h2>' +
      '<p>A useful investigation ends with a short record. List the PID, the namespace comparison, the cgroup path and its limit, the mount evidence, and the Seccomp mode. Each entry should name the file it came from, so that another person can repeat the reading. The record also becomes the test plan for a fix: after a change, read the same files again and check that each answer changed in the expected way.</p>' +
      '<h2>Limits of this method</h2>' +
      '<p>Reading /proc shows the kernel state for the processes you can see. It cannot show the intent of the runtime, such as a configuration that was meant to set a limit but failed to write it. When the files and the intent disagree, the files win, because they describe what is actually in effect. The disagreement is then a bug to trace, and the trace starts from the files.</p>' +
      '</div>',
    keyTakeaways: [
      "A container is an ordinary process with its own namespaces, a cgroup, a root filesystem, and often a seccomp filter.",
      "Comparing /proc/PID/ns links with your own shell shows which namespaces the container shares with the host.",
      "memory.max in the container's cgroup directory is the enforced limit, and max means no limit is set.",
      "The Seccomp line in /proc/PID/status shows whether the process is filtered, which explains blocked system calls."
    ],
    furtherReading: [
      { title: "namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/namespaces.7.html" },
      { title: "cgroups(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/cgroups.7.html" },
      { title: "Control Group v2 - Linux kernel documentation", url: "https://docs.kernel.org/admin-guide/cgroup-v2.html" }
    ]
  },
  "build-mini-container": {
    title: "Build: A Mini Container with unshare and chroot",
    intuition: "<p>A useful mini container is a directory tree that you can enter, a set of new namespaces, and one command to run inside them. Building one by hand shows that every container feature is a plain kernel setting, and it shows what is missing when a container fails to start.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The plan</h2>' +
      '<p>The mini container has three parts. The first is a root filesystem, a directory that contains everything the program needs, such as a shell and its libraries. The second is a set of namespaces that hide the host\'s process list, host name, and mounts from the program. The third is a launch command that enters the root with chroot and starts the shell. The lab builds the first part and writes the second and third as a script, and it checks the syntax without requiring the namespaces to be created.</p>' +
      '<h2>Build the root filesystem</h2>' +
      '<p>A root filesystem needs directories with standard names: bin for programs, etc for configuration, and proc as the mount point for the process filesystem. Create them under a directory called rootfs, and write a host name file so that the box identifies itself.</p>' +
      '<pre><code class="language-bash">mkdir -p rootfs/bin rootfs/proc rootfs/etc\necho mini > rootfs/etc/hostname</code></pre>' +
      '<p>A real root filesystem also needs programs. A common choice is a static build of BusyBox, which packs a shell and the usual utilities into one binary that has no shared library dependencies. A static binary is the simplest choice for chroot, because the new root does not need copies of the libraries. The lab does not copy a binary, but the same layout works with one placed in rootfs/bin.</p>' +
      '<h2>Ask for namespaces</h2>' +
      '<p>The launcher calls unshare with the flags that create the isolation. <code>--uts</code> gives the box its own host name, <code>--mount</code> keeps mounts private to it, and <code>--pid --fork</code> gives it its own process numbering. The <code>--fork</code> flag matters, because the first process in a new PID namespace must be the one that becomes PID 1 inside it.</p>' +
      '<p>A hostname change inside the box should not affect the host. That is the simplest test of the UTS namespace, and it is cheap to run on a machine where you have the privilege.</p>' +
      '<h2>Enter the root</h2>' +
      '<p>After unshare, the launcher calls chroot to set the new root, and then runs the shell. The path /workspace/rootfs is the directory the shell sees as /. Inside, the shell can list bin and etc, and it cannot reach the host files above the root through an absolute path. Remember that chroot is not a full sandbox, so the namespaces and the directory layout do the isolation work together.</p>' +
      '<h2>The script</h2>' +
      '<p>A short script is easier to repeat than a long command. The script sets the strict options, calls unshare with the flags, and passes the chroot and shell at the end. Each line is one step, so a failure points at one step.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\nset -eu\nunshare --uts --mount --pid --fork chroot /workspace/rootfs /bin/sh</code></pre>' +
      '<p>In the lab, running this script is optional. An unprivileged user usually cannot create these namespaces, and the error is a useful result. The step that matters is the syntax check, which bash -n performs without running any command.</p>' +
      '<h2>Check before you run</h2>' +
      '<p>bash -n reads a script, parses it, and reports syntax errors. It does not expand variables or run commands, so it is safe to use on a script that would fail or change the system. A clean result means the script is at least well formed, which catches missing quotes and unbalanced if statements early.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A syntax check does not prove the script works. It does not check that the binaries exist, that the paths are right, or that you have privilege. Those are runtime checks, and the step that follows the build is to run the script on a machine where the privilege exists.</p></div>' +
      '<h2>What you built</h2>' +
      '<p>The directory is the filesystem, the flags are the isolation, and the command is the process. Real container runtimes add cgroup limits, a pivot_root instead of chroot, dropped capabilities, and a seccomp filter. Each addition is one more kernel setting, and you now know where to look for each one.</p>' +
      '<h2>Testing the result</h2>' +
      '<p>Once the script runs on a machine that allows namespaces, test each feature separately. Inside the box, run hostname and compare it with the host. Run ps and check that the process list is short. List the proc directory and check that it is mounted. Each test looks at one kernel setting, so a failure points at one flag.</p>' +
      '<h2>Common failures</h2>' +
      '<p>An error that says operation not permitted means the namespace or the chroot needs privilege or a kernel setting. An error that says no such file or directory names a missing path, often a shell or a library inside the root. A shell that starts but prints nothing usually lacks the terminal device, because /dev was not populated. Naming the failure before you change the script saves time, and the list above covers most first attempts.</p>' +
      '</div>',
    keyTakeaways: [
      "A mini container is a root directory, a set of namespaces, and a launcher that calls chroot inside them.",
      "unshare --pid needs --fork, so that the command becomes PID 1 in the new namespace.",
      "bash -n checks a script's syntax without running it, which is a safe first check for a launcher.",
      "Real containers add cgroup limits, pivot_root, dropped capabilities, and seccomp on top of this basic layout."
    ],
    furtherReading: [
      { title: "chroot(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chroot.2.html" },
      { title: "unshare(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/unshare.1.html" },
      { title: "Bash Reference Manual: Bash Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  }
});
