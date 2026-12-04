window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m01"] = Object.assign(window.MODULE_CONTENT["m01"] || {}, {
  "arguments-options-and-conventions": {
    title: "Arguments, Options & Utility Conventions",
    intuition: "<p>A program receives its command line as a plain list of strings. The shell only splits your typed line into that list. Deciding what <code>-l</code> or <code>--color=never</code> means is entirely the program's job, and most of the rules you know about flags are conventions that programs choose to follow.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a program actually receives</h2>' +
      '<p>When you type <code>ls -la /workspace</code> and press Enter, the shell does not hand that line to <code>ls</code> as one string. It splits the line into words using whitespace and quoting rules, performs its expansions, and then asks the kernel to start the program with the <code>execve(2)</code> system call. That call takes the path of the program, an array of strings called the argument vector (<code>argv</code>), and an array of environment strings. The kernel copies these arrays into the new process unchanged. It never looks inside them.</p>' +
      '<p>For the command above, <code>argv</code> holds three entries: <code>ls</code>, <code>-la</code>, and <code>/workspace</code>. The option <code>-la</code> is one entry, not two. To the kernel it is just three characters, and only <code>ls</code> decides that they mean "long listing" and "show hidden files".</p>' +
      '<p>By convention, <code>argv[0]</code> is the name the program was started under, and the program may read it. The caller chooses that value, not the program. You can see this directly:</p>' +
      '<pre><code class="language-bash">bash -c \'echo "argv[0] is $0"\' my-name</code></pre>' +
      '<p>The output is <code>argv[0] is my-name</code>. Nothing about <code>my-name</code> is a file or a command. It is simply the first element that bash placed in the argument vector for the script.</p>' +
      '<h2>Who decides what an option means</h2>' +
      '<p>Options are not a shell feature. Neither the shell nor the kernel knows that <code>-r</code> is special. The program parses <code>argv</code>, decides which entries are options, and reacts to them. This is why the same letter can mean different things in different tools: <code>-r</code> means recursive in <code>cp</code> and <code>grep</code>, but reverse order in <code>sort</code>. If you remember only one thing from this lesson, remember this. A flag is a request that a specific program understands, and you must read that program\'s documentation to know what it accepts.</p>' +
      '<p>The shell does affect what the program receives in one important way. Pathname expansion (globbing) happens before the program starts, so a pattern such as <code>*</code> is replaced by the matching file names. If a file in the directory happens to be named <code>-n</code>, the program gets <code>-n</code> as an ordinary argument and may treat it as an option. The section on ending option parsing with <code>--</code> shows how to handle that.</p>' +
      '<h2>The POSIX conventions for short options</h2>' +
      '<p>The POSIX standard describes how most command-line utilities should parse their arguments. The guidelines are in the Utility Conventions chapter, and they define the vocabulary you will see in every man page. The important rules are these:</p>' +
      '<ul>' +
      '<li>An <strong>option</strong> is a hyphen followed by a single letter or digit, such as <code>-a</code>.</li>' +
      '<li>Options that take no argument can be grouped after one hyphen. <code>-la</code> means the same as <code>-l -a</code>.</li>' +
      '<li>An option that takes an <strong>option-argument</strong> reads its value from the next word, or from the rest of the same word. Both <code>-n 2</code> and <code>-n2</code> are valid for <code>head</code>.</li>' +
      '<li>The <strong>operands</strong> are the remaining non-option arguments, usually file names or values.</li>' +
      '<li>The word <code>--</code> ends option processing. Everything after it is an operand, even if it starts with a hyphen.</li>' +
      '</ul>' +
      '<p>Try the option-argument forms:</p>' +
      '<pre><code class="language-bash">seq 5 | head -n 2\nseq 5 | head -n2</code></pre>' +
      '<p>Both commands print <code>1</code> and <code>2</code>. The POSIX guidelines also say options should come before operands. GNU tools, which Linux systems use, relax that rule by default. They scan the whole argument list, so <code>ls /workspace -l</code> works. Scripts that must be portable should still put options first.</p>' +
      '<h2>Long options and the GNU style</h2>' +
      '<p>POSIX has only short options. GNU programs also accept <strong>long options</strong> with two hyphens and a word, such as <code>--all</code> or <code>--color=never</code>. Long options are much easier to read in scripts. The rules for arguments are:</p>' +
      '<ul>' +
      '<li>For a long option with a required argument, you can write the value after an equals sign (<code>--color=never</code>) or as the next word (<code>--color never</code>). The equals form is the one to use in scripts.</li>' +
      '<li>Some long options take an optional argument. For those, only the equals form works, because a following word could be a file name.</li>' +
      '<li>GNU <code>getopt_long</code> also accepts any unambiguous prefix of a long option name. <code>ls --almost</code> means <code>--almost-all</code>. Abbreviations are convenient at a prompt, but write the full name in scripts because a later release may add a longer option with the same prefix.</li>' +
      '</ul>' +
      '<h2>Ending option parsing with --</h2>' +
      '<p>Suppose a directory contains a file whose name starts with a hyphen. A name like <code>-weird</code> looks like a bundle of short options to any tool that scans <code>argv</code>. The <code>--</code> marker tells the program that no more options follow. Two common forms work the same way:</p>' +
      '<pre><code class="language-bash">touch -- -weird\nls -l -- -weird\nrm -- -weird</code></pre>' +
      '<p>Without the marker, <code>touch -weird</code> is parsed as the options <code>-w</code>, <code>-e</code>, and so on. GNU <code>touch</code> rejects the first letter it does not know, and you see an error similar to <code>touch: invalid option -- \'w\'</code> followed by a hint to run <code>touch --help</code>. An alternative to <code>--</code> is to name the file with a path prefix, such as <code>./-weird</code>. The name no longer starts with a hyphen, so no tool can read it as an option.</p>' +
      '<h2>Parsing options yourself: getopt and getopts</h2>' +
      '<p>If you write a tool, you do not have to implement this from scratch. The C library provides <code>getopt(3)</code>, which scans <code>argv</code> for short options and returns one option at a time. GNU systems also provide <code>getopt_long</code> for long options. Bash has a builtin called <code>getopts</code> that does the same job for shell functions and scripts. Run <code>help getopts</code> in the lab to read its short description. A small example:</p>' +
      '<pre><code class="language-bash">f() { local OPTIND=1 o; while getopts "ab:" o; do echo "opt=$o arg=${OPTARG-}"; done; shift $((OPTIND-1)); echo "operands: $*"; }\nf -a -b file1 x</code></pre>' +
      '<p>The output is three lines. <code>-a</code> takes no argument. <code>-b</code> takes one, and bash stores it in <code>OPTARG</code>. After the loop, <code>shift</code> removes the parsed options so that only operands remain. The <code>local OPTIND=1</code> line gives each call a fresh starting point, which matters when the function is called more than once.</p>' +
      '<h2>Hands on: see what a program receives</h2>' +
      '<p>A small function that prints each argument in brackets is the clearest way to see word boundaries. The <code>"$@"</code> form keeps every argument as one word, including arguments that contain spaces:</p>' +
      '<pre><code class="language-bash">show() { printf \'[%s]\\n\' "$@"; }\nshow -la "two words" -- -weird</code></pre>' +
      '<p>The output is:</p>' +
      '<pre><code class="language-text">[-la]\n[two words]\n[--]\n[-weird]</code></pre>' +
      '<p>The function itself does not know about <code>--</code>. It receives the marker as an ordinary argument and passes it along. Only a program that parses options would treat it as a terminator. Now compare the two ways of writing a long listing:</p>' +
      '<pre><code class="language-bash">ls -la /workspace\nls -l -a /workspace</code></pre>' +
      '<p>Both commands print the same output, because the grouped form and the separated form produce the same options for <code>ls</code>. The shell does not care which form you use. Only <code>ls</code> decides what it means.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel passes a program its argument vector (argv) as an array of strings and does not interpret them; the program's own code decides what each option means.",
      "POSIX short options are a hyphen and one letter, can be grouped (-la), take option-arguments as the next word or the rest of the same word, and end at --.",
      "GNU long options use --name or --name=value; use the equals form in scripts and write full option names rather than abbreviations.",
      "Use -- or a ./ prefix to pass a file whose name starts with a hyphen, such as touch -- -weird and rm -- -weird."
    ],
    furtherReading: [
      { title: "POSIX Utility Conventions (Base Definitions, Chapter 12)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" },
      { title: "POSIX Shell Command Language (Chapter 2)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "getopt(3) manual page", url: "https://man7.org/linux/man-pages/man3/getopt.3.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },

  "reading-man-pages-and-help": {
    title: "Reading man Pages, --help & info",
    intuition: "<p>Documentation on a Unix-like system is spread across several sources: man pages, info manuals, a short <code>--help</code> summary inside each program, and the shell itself, which documents its own builtins. The skill is knowing which source covers the thing you are asking about, and then knowing how to read the notation it uses.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Where documentation lives</h2>' +
      '<p>A command you type can be one of three kinds of thing: a shell builtin that bash runs itself, a shell keyword such as <code>if</code>, or an external program stored as a file somewhere on <code>$PATH</code>. Each kind has a different home for its documentation. Builtins and keywords are documented by bash, and you read them with the <code>help</code> builtin. External programs are usually documented in <strong>man pages</strong>, and many GNU programs also have longer <strong>info</strong> manuals. Nearly every program also prints a usage summary when you pass <code>--help</code>.</p>' +
      '<p>Before you look anything up, find out which kind of thing you have. The <code>type</code> builtin does this:</p>' +
      '<pre><code class="language-bash">type printf\ntype time\ntype -a echo</code></pre>' +
      '<p>The output in the lab is <code>printf is a shell builtin</code>, then <code>time is a shell keyword</code>, and for <code>type -a echo</code>, two lines: <code>echo is a shell builtin</code> followed by <code>echo is /bin/echo</code>. The last case matters. Bash runs its own <code>echo</code> at the prompt, but the external program <code>/bin/echo</code> also exists and is the one you get if you run it by its full path or from a script started by another shell. Knowing this tells you that <code>help echo</code> describes the builtin, and <code>man 1 echo</code> describes the program.</p>' +
      '<h2>Man page sections</h2>' +
      '<p>A man page belongs to one of several numbered sections. The same name can exist in more than one section, and the number tells you which kind of thing it documents. The standard sections on Linux are:</p>' +
      '<table><thead><tr><th>Section</th><th>Covers</th><th>Example</th></tr></thead><tbody>' +
      '<tr><td>1</td><td>User commands (executable programs and shell utilities)</td><td><code>man 1 ls</code></td></tr>' +
      '<tr><td>2</td><td>System calls, the kernel interface</td><td><code>man 2 openat</code></td></tr>' +
      '<tr><td>3</td><td>Library functions, mostly the C library</td><td><code>man 3 printf</code></td></tr>' +
      '<tr><td>4</td><td>Special files, such as device files</td><td><code>man 4 tty</code></td></tr>' +
      '<tr><td>5</td><td>File formats and configuration files</td><td><code>man 5 passwd</code></td></tr>' +
      '<tr><td>7</td><td>Overviews, conventions, and miscellany</td><td><code>man 7 pty</code></td></tr>' +
      '<tr><td>8</td><td>System administration commands</td><td><code>man 8 mount</code></td></tr>' +
      '</tbody></table>' +
      '<p>The classic example is <code>printf</code>. Section 1 documents the <code>printf</code> command you run in a shell, and section 3 documents the C library function <code>printf(3)</code> that programs call. Both pages are correct for their own purpose. When you write <code>man printf</code> with no section, man shows the first match in its search order, which is usually section 1. Write the section number explicitly when you mean the other one. The same convention appears in documentation as <code>printf(3)</code>, which means "the page printf in section 3".</p>' +
      '<h2>Reading the SYNOPSIS</h2>' +
      '<p>Every man page has a <strong>SYNOPSIS</strong> section that gives the syntax in a compact notation. Learning the notation is more useful than memorizing the options. The common symbols are:</p>' +
      '<ul>' +
      '<li><code>[ ]</code> marks something optional, such as <code>[OPTION]</code>.</li>' +
      '<li><code>...</code> after an item means it can be repeated, as in <code>[FILE]...</code>.</li>' +
      '<li><code>|</code> separates alternatives. You pick one side.</li>' +
      '<li>Bold text or capitalized words such as <code>FILE</code> stand for a value you supply, and <code>-</code> or <code>--</code> prefixes are literal.</li>' +
      '</ul>' +
      '<p>So <code>ls [OPTION]... [FILE]...</code> means that you can give zero or more options and then zero or more file names. In the lab, you can get the same information from the program itself with <code>--help</code>, which is covered below.</p>' +
      '<h2>Navigating a man page</h2>' +
      '<p>On a normal system, <code>man</code> opens the page in <code>less</code>, a pager. The keys are the ones to learn:</p>' +
      '<ul>' +
      '<li><strong>Space</strong> and <strong>b</strong> move a page forward and back.</li>' +
      '<li><strong>/</strong> followed by a pattern searches forward, and <strong>n</strong> jumps to the next match.</li>' +
      '<li><strong>g</strong> and <strong>G</strong> go to the top and bottom.</li>' +
      '<li><strong>q</strong> quits and returns you to the prompt.</li>' +
      '</ul>' +
      '<p>To find a page when you only know a topic, use <code>man -k</code> or its equivalent <code>apropos</code>. Both search the one-line NAME descriptions of every page:</p>' +
      '<pre><code class="language-bash">man -k copy\napropos copy</code></pre>' +
      '<p>The results are lines such as <code>cp (1) - copy files and directories</code>, which tell you the name and section to open next. <code>whatis ls</code> prints only the one-line description of a single page.</p>' +
      '<h2>info manuals and --help</h2>' +
      '<p>Many GNU projects maintain longer manuals in the <strong>info</strong> format, which has its own reader. Its navigation keys are different: <strong>n</strong> and <strong>p</strong> move to the next and previous node, <strong>u</strong> goes up one level, and <strong>Enter</strong> follows a link. The coreutils manual, which covers <code>ls</code>, <code>cp</code>, and friends, is written as info and is also published online at gnu.org. Reading the online version is often faster than the terminal reader.</p>' +
      '<p>For a quick reminder of the options, <code>--help</code> is the fastest route. It prints a usage line and a list of options, and it does not open a pager:</p>' +
      '<pre><code class="language-bash">ls --help | head -n 6</code></pre>' +
      '<p>Be careful with <code>-h</code>. It is not a universal help flag. In <code>du</code> and <code>ls</code> it means human-readable sizes, and in other programs it means something else again. Use <code>--help</code> to get help.</p>' +
      '<h2>Bash builtins: the help command</h2>' +
      '<p>Man pages do not document builtins like <code>cd</code>. Bash documents them itself, through the <code>help</code> builtin. It prints the syntax and a description:</p>' +
      '<pre><code class="language-bash">help cd\nhelp -d cd\nhelp -s cd</code></pre>' +
      '<p><code>help cd</code> prints the full description. <code>help -d cd</code> prints only the one-line summary. <code>help -s cd</code> prints only the synopsis line. These flags exist in bash 5, and they are the fastest way to check the syntax of a builtin. The reference for everything else bash does is the <code>bash(1)</code> man page, whose section named SHELL BUILTIN COMMANDS is the long form of the same material. The GNU Bash Reference Manual online is the same content in a readable form.</p>' +
      '<h2>In this lab: no man or info</h2>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab image does not include the <code>man</code> or <code>info</code> programs, and it does not include the man page files. They were removed to keep the image small. Typing <code>man ls</code> here fails with a "command not found" error. This is common on real systems too: minimal containers and embedded images often ship without documentation, so learning to work without it is a useful skill.</p></div>' +
      '<p>In the lab, use these instead: <code>--help</code> for external programs, <code>help</code> for builtins, <code>type</code> to identify what you are running, and the online pages at man7.org for the full text of a Linux man page. Once you have the page open, the section and notation rules above apply unchanged. On a real machine, the same commands work with man in front of them.</p>' +
      '</div>',
    keyTakeaways: [
      "Use type first to learn whether a name is a builtin, a keyword, or an external program, then choose the matching documentation source.",
      "Man sections matter: section 1 is commands, 2 is system calls, 3 is library functions, 5 is file formats, 7 is overviews, and 8 is administration commands.",
      "In a SYNOPSIS, square brackets are optional, an ellipsis means repeatable, and a vertical bar separates alternatives.",
      "The lab has no man or info; use --help, help (with -d or -s for short forms), and the man7.org pages instead."
    ],
    furtherReading: [
      { title: "man(1): an interface to the system reference manuals", url: "https://man7.org/linux/man-pages/man1/man.1.html" },
      { title: "man-pages(7): conventions for Linux manual pages", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual: Shell Builtin Commands", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },

  "system-calls-the-kernel-boundary": {
    title: "System Calls: Crossing into the Kernel",
    intuition: "<p>A program cannot read your disk or send bytes to the terminal by itself. It has to ask the kernel, and every such request passes through one narrow door called a system call. Almost everything a command does, from opening a file to starting another program, is a sequence of these requests.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two worlds: user space and kernel space</h2>' +
      '<p>The CPU runs code in one of two modes. Kernel code runs in <strong>kernel space</strong> with full access to memory and hardware. Your programs, including the shell, <code>ls</code>, and <code>cat</code>, run in <strong>user space</strong> with restricted access. A user-space process can only touch its own memory. It cannot read another process\'s memory, write to a disk controller, or change the page tables that define what memory it can see.</p>' +
      '<p>This separation is what makes a multi-user system safe. If any program could touch hardware directly, one buggy or malicious program could corrupt the file system or read another user\'s data. The kernel is the only code that owns the hardware, and it decides what each process may do.</p>' +
      '<h2>The trap: how a program asks for help</h2>' +
      '<p>A user-space program asks the kernel for a service with a <strong>system call</strong>. The program puts a call number and its arguments into agreed registers, then executes a special instruction. On x86-64 that instruction is <code>syscall</code>. On aarch64, the architecture the lab\'s programs are built for, it is <code>svc</code>. The instruction traps: the CPU switches to kernel mode and jumps to the kernel\'s system call entry point. The kernel checks the arguments, performs the work, places a return value in a register, and switches back to user mode.</p>' +
      '<p>The diagram shows the path for a file open. The program calls an ordinary function, the function traps into the kernel, and the kernel reaches the hardware only when it needs to.</p>' +
      '<div class="mermaid">flowchart TB\n  app["Program in user space"] --> libc["libc wrapper such as openat"]\n  libc -->|"trap into kernel"| kern["Kernel in kernel space"]\n  kern --> hw["Disk, terminal, network"]</div>' +
      '<h2>libc wrappers</h2>' +
      '<p>Programs rarely write the trap by hand. The C library (glibc on most Linux distributions, musl on Alpine and in this lab) provides a normal function for each system call. When a C program calls <code>open()</code> or <code>read()</code>, it is calling a small wrapper that sets up the registers and traps. The wrapper also converts the kernel\'s error report into a return value, which you will see in the errno section below. Some library calls make fewer system calls than you might expect. <code>printf()</code> writes into a user-space buffer, and the <code>write</code> call happens later, when the buffer is flushed.</p>' +
      '<p>The section 2 man pages describe the system calls themselves, and the section 3 pages describe the library wrappers. On Linux, <code>syscalls(2)</code> lists the calls and their numbers for each architecture. That page is the reference to check when you see a name in strace output.</p>' +
      '<h2>Common system calls</h2>' +
      '<p>Most everyday commands use a small set of calls. The table lists the ones you will meet most often in traces:</p>' +
      '<table><thead><tr><th>System call</th><th>What it does</th></tr></thead><tbody>' +
      '<tr><td><code>openat</code></td><td>Opens a file relative to a directory and returns a file descriptor</td></tr>' +
      '<tr><td><code>read</code></td><td>Copies bytes from a file descriptor into a user-space buffer</td></tr>' +
      '<tr><td><code>write</code></td><td>Copies bytes from a buffer to a file descriptor</td></tr>' +
      '<tr><td><code>close</code></td><td>Releases a file descriptor</td></tr>' +
      '<tr><td><code>execve</code></td><td>Replaces the current program image with a new program</td></tr>' +
      '<tr><td><code>clone</code></td><td>Creates a new process or thread; the C library uses it to implement <code>fork()</code></td></tr>' +
      '<tr><td><code>wait4</code></td><td>Waits for a child process to change state and collects its status</td></tr>' +
      '<tr><td><code>exit_group</code></td><td>Terminates every thread in the process with a status code</td></tr>' +
      '<tr><td><code>mmap</code></td><td>Maps memory or files into the address space</td></tr>' +
      '<tr><td><code>getdents64</code></td><td>Reads directory entries, which is how <code>ls</code> lists a directory</td></tr>' +
      '</tbody></table>' +
      '<p>When you type <code>ls /workspace</code>, bash forks a child with <code>clone</code>. The child calls <code>execve</code> to become <code>ls</code>. <code>ls</code> then uses <code>openat</code> and <code>getdents64</code> to read the directory. Bash waits with <code>wait4</code>, and <code>ls</code> finishes with <code>exit_group</code>. That is a full command in about ten calls, and most of them are hidden from you.</p>' +
      '<h2>File descriptors: the handle</h2>' +
      '<p>When <code>openat</code> succeeds, it returns a small integer called a <strong>file descriptor</strong>. The integer is an index into a table that the kernel keeps for each process. The descriptor is only a handle. The real file is described by the kernel, and the program refers to it by number in later calls like <code>read(3, ...)</code>. By convention, every process starts with three descriptors open: 0 for standard input, 1 for standard output, and 2 for standard error.</p>' +
      '<p>You can see the descriptors of your own shell. In the lab, this lists them:</p>' +
      '<pre><code class="language-bash">ls -l /proc/$$/fd</code></pre>' +
      '<p>Descriptors 0, 1, and 2 point at <code>/dev/pts/0</code>, the terminal. You will also see descriptor 255. Bash moves its own copy of the terminal to a high number so that it keeps it when a program redirects the standard descriptors. Redirection is just a change to this table. Writing <code>cmd &gt; out.txt</code> makes descriptor 1 refer to the file before <code>cmd</code> starts.</p>' +
      '<h2>errno and error messages</h2>' +
      '<p>When a system call fails, the kernel returns a negative error code, and the C wrapper stores a positive number in the thread-local variable <code>errno</code> and returns -1. Each number has a symbolic name that you can read in <code>errno(3)</code>. The errors you will see most are <code>ENOENT</code> (no such file or directory), <code>EACCES</code> (permission denied), and <code>EISDIR</code> (is a directory). Tools translate these names into the text you see:</p>' +
      '<pre><code class="language-bash">cat /nope</code></pre>' +
      '<p>The message is <code>cat: /nope: No such file or directory</code>. That text is the description of <code>ENOENT</code>, produced by the program that got the failure from <code>openat</code>. The kernel itself does not print any text.</p>' +
      '<h2>strace: a window on the calls</h2>' +
      '<p><code>strace</code> runs a program and prints each system call it makes, with its arguments and return value. It is the best tool for seeing what a command really does. Start with a file you can read:</p>' +
      '<pre><code class="language-bash">echo hello &gt; hello.txt\nstrace -e trace=openat,read,write cat hello.txt</code></pre>' +
      '<p>The <code>-e trace=</code> option limits output to the calls you name. A trimmed version of the output looks like this, with the file descriptor numbers and buffer sizes simplified:</p>' +
      '<pre><code class="language-text">openat(AT_FDCWD, "hello.txt", O_RDONLY) = 3\nread(3, "hello\\n", 131072) = 6\nwrite(1, "hello\\n", 6) = 6\nread(3, "", 131072) = 0</code></pre>' +
      '<p>Read the lines in order. <code>openat</code> returned descriptor 3. <code>read</code> returned six bytes. <code>write</code> sent those bytes to descriptor 1, the terminal. The final <code>read</code> returned zero, which means end of file. The word <code>hello</code> inside the quotes is the data that was copied, while each line that starts with a call name is strace\'s report.</p>' +
      '<p>Two more options are worth knowing. <code>strace -c</code> counts calls and prints a summary table, with the time and error count for each call. <code>strace -f</code> follows child processes, which matters when the program forks. Without <code>-f</code>, you see the shell start a child but not what the child does. Strace writes its output to standard error, not standard output, so use <code>2&gt;&amp;1</code> if you want to pipe it into another command. The fuller reference is the strace(1) man page.</p>' +
      '</div>',
    keyTakeaways: [
      "User programs run in user space and must ask the kernel, through a system call trap, for any access to files, processes, or hardware.",
      "libc wrappers such as open() and read() set up the registers and trap; on aarch64 the file-open call is openat, not open.",
      "File descriptors are integers that index the kernel's per-process table; 0, 1, and 2 are standard input, output, and error.",
      "strace shows each call and its errno-style result; it writes to stderr, so use 2>&1 before piping, and -f follows child processes."
    ],
    furtherReading: [
      { title: "syscalls(2): Linux system calls", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" },
      { title: "strace(1): trace system calls and signals", url: "https://man7.org/linux/man-pages/man1/strace.1.html" },
      { title: "execve(2): execute a program", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "fork(2): create a child process", url: "https://man7.org/linux/man-pages/man2/fork.2.html" }
    ]
  },

  "exit-status-basics": {
    title: "Exit Status: How Programs Report Success",
    intuition: "<p>Every finished program hands back one small number, its exit status. Zero means success and anything else means something went wrong, with the exact meaning up to the program. The shell uses that number for <code>if</code>, <code>&amp;&amp;</code>, and <code>||</code>, so understanding exit status is how you make commands work together.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Every process returns one number</h2>' +
      '<p>When a program ends, it calls <code>exit(3)</code>, or the lower-level <code>_exit(2)</code> system call, with a status number. <code>exit(3)</code> runs cleanup handlers and flushes the standard I/O buffers before it makes the system call, while <code>_exit(2)</code> ends the process at once. The parent process collects the number with <code>wait4</code>, which is the same collection step you saw in the system call lesson. Only the low eight bits survive. The status is therefore a value from 0 to 255.</p>' +
      '<p>You can see this with the shell. Bash exposes the last status as <code>$?</code>:</p>' +
      '<pre><code class="language-bash">ls /nope; echo "status=$?"</code></pre>' +
      '<p><code>ls</code> prints its error message to standard error, then exits with 2, and <code>echo</code> prints <code>status=2</code>. Read <code>$?</code> immediately after the command you care about. Any other command, including another <code>echo</code>, replaces it.</p>' +
      '<h2>Conventions for the numbers</h2>' +
      '<p>There is no universal meaning for each number. The program decides, and the man page or source documents the choice. The widely followed conventions are:</p>' +
      '<table><thead><tr><th>Status</th><th>Meaning</th></tr></thead><tbody>' +
      '<tr><td>0</td><td>Success</td></tr>' +
      '<tr><td>1</td><td>General failure; for <code>grep</code> and <code>diff</code> it means "no match" or "files differ"</td></tr>' +
      '<tr><td>2</td><td>Misuse or serious error; <code>ls</code> and <code>grep</code> use it for real errors such as an unreadable file</td></tr>' +
      '<tr><td>126</td><td>Found but not executable, such as a directory or a file without the execute bit</td></tr>' +
      '<tr><td>127</td><td>Command not found</td></tr>' +
      '<tr><td>128+N</td><td>Killed by signal N; for example 130 is Ctrl-C (SIGINT, signal 2) and 143 is SIGTERM (15)</td></tr>' +
      '</tbody></table>' +
      '<p>Try the two failure cases the shell itself produces:</p>' +
      '<pre><code class="language-bash">nosuchcommand; echo $?\n/etc; echo $?</code></pre>' +
      '<p>The first line prints an error that the command is not found, then 127. The second prints that <code>/etc</code> is a directory and cannot be run, then 126. Both messages come from bash, not from a program.</p>' +
      '<h2>true, false, and negation</h2>' +
      '<p><code>true</code> and <code>false</code> are commands that do nothing but exit with 0 and 1. They are useful for testing the shell itself:</p>' +
      '<pre><code class="language-bash">false; echo $?\ntrue; echo $?\n! true; echo $?</code></pre>' +
      '<p>The output is 1, 0, and 1. The <code>!</code> operator inverts a pipeline\'s status: it turns 0 into 1 and any nonzero status into 0. It is a shell keyword, not a command.</p>' +
      '<h2>Chaining with &amp;&amp; and ||</h2>' +
      '<p>The <code>&amp;&amp;</code> operator runs the right side only if the left side returned 0. The <code>||</code> operator runs the right side only if the left side returned nonzero. Both operators are evaluated left to right, with equal precedence:</p>' +
      '<pre><code class="language-bash">false &amp;&amp; echo yes || echo no\ntrue &amp;&amp; echo yes || echo no</code></pre>' +
      '<p>The first line prints <code>no</code>: <code>false</code> fails, so <code>echo yes</code> is skipped, and the <code>||</code> branch runs. The second line prints <code>yes</code>, because <code>true</code> succeeds and the <code>||</code> branch is skipped. This left-to-right reading is why <code>a &amp;&amp; b || c</code> is not the same as "a and then b or c" in every case. When <code>b</code> itself fails, <code>c</code> runs.</p>' +
      '<h2>if runs a command, not a boolean</h2>' +
      '<p>The <code>if</code> keyword does not evaluate a condition the way a programming language does. It runs a command and branches on its exit status. Any command works, and the most useful ones are quiet filters that report through their status. <code>grep -q</code> is the standard example: it prints nothing and exits 0 if the pattern matches, 1 if it does not, and 2 on an error.</p>' +
      '<pre><code class="language-bash">if echo "hello world" | grep -q hello; then echo found; fi</code></pre>' +
      '<p>The output is <code>found</code>. The pipeline\'s status is the status of its last command, which is <code>grep</code> here. <code>[</code> and <code>[[</code> work the same way: they are commands or keywords that return a status, and the <code>if</code> does not care how the status was produced.</p>' +
      '<h2>Pipelines and their status</h2>' +
      '<p>In a pipeline such as <code>a | b | c</code>, the status is that of the last command, <code>c</code>. The earlier commands can fail without changing the result. Bash keeps the status of each command in the array <code>PIPESTATUS</code>, which is overwritten by the next pipeline:</p>' +
      '<pre><code class="language-bash">false | true; echo $?\nfalse | true; echo ${PIPESTATUS[@]}</code></pre>' +
      '<p>The first line prints <code>0</code>, because <code>true</code> was last. The second prints <code>1 0</code>, the status of each stage. Each line reads the status right after its own pipeline. Any later command, including a separate <code>echo $?</code>, overwrites both <code>$?</code> and <code>PIPESTATUS</code>, so capture them immediately if you need them.</p>' +
      '<p>To make a pipeline fail when any stage fails, enable the <code>pipefail</code> option. It is off by default. Turn it on, run the check, then turn it off again so the change does not leak into later work:</p>' +
      '<pre><code class="language-bash">set -o pipefail; false | true; echo $?; set +o pipefail</code></pre>' +
      '<p>The output is <code>1</code>. With <code>pipefail</code>, the pipeline\'s status is the rightmost nonzero status, or 0 if every stage succeeded. This option is common in scripts, and it is also a useful habit to know when a long pipe reports success after a stage has failed.</p>' +
      '<h2>Signals and Ctrl-C</h2>' +
      '<p>A process that dies from a signal has no exit call to give a status, so the shell reports 128 plus the signal number. Bash does not hide this. Send a process a SIGTERM from inside a shell to see it:</p>' +
      '<pre><code class="language-bash">bash -c \'kill -TERM $$\'; echo $?</code></pre>' +
      '<p>The output is 143, which is 128 plus 15. If you run <code>sleep 100</code> at the prompt and press Ctrl-C, the status is 130, because Ctrl-C sends SIGINT, signal 2. To see it yourself, run <code>sleep 100</code>, press Ctrl-C, and then run <code>echo $?</code> at the next prompt. The same number appears for any command that you stop this way.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a command fails with 2, read its message before you retry. Exit 2 usually means the tool was given something it could not use, while 1 often just means "no match" for a search tool. Treating both the same hides the difference.</p></div>' +
      '</div>',
    keyTakeaways: [
      "Exit status is an integer from 0 to 255, where 0 means success; read $? immediately because the next command replaces it.",
      "Common conventions are 1 for general failure, 2 for misuse or errors, 126 for not executable, 127 for not found, and 128+N for death by signal N, such as 130 for Ctrl-C.",
      "if, &&, and || branch on a command's exit status; grep -q is the standard quiet test. A pipeline reports only its last command unless set -o pipefail is on.",
      "PIPESTATUS holds each stage's status for the most recent pipeline, and it is overwritten by the next command."
    ],
    furtherReading: [
      { title: "exit(3): cause normal process termination", url: "https://man7.org/linux/man-pages/man3/exit.3.html" },
      { title: "_exit(2): terminate the calling process", url: "https://man7.org/linux/man-pages/man2/_exit.2.html" },
      { title: "Bash Reference Manual: Exit Status", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX Shell Command Language: Exit Status and Errors", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  }
});
