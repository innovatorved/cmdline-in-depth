window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m18"] = Object.assign(window.MODULE_CONTENT["m18"] || {}, {
  "measuring-with-time": {
    title: "Measuring with time",
    intuition: "<p>Before you tune anything, measure it. The time keyword in bash reports how long a command took in three ways: wall-clock time, time spent in your program, and time spent in the kernel on its behalf. Those three numbers answer different questions, and mixing them up is the most common mistake in performance work.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Three clocks</h2>' +
      '<p>A command takes time in three different senses. The real time is the wall clock: the time that passed between starting and finishing, as you would measure with a stopwatch. The user time is the CPU time that the program spent running its own code. The system time is the CPU time the kernel spent on the program\'s behalf, such as reading files, allocating memory, and creating processes. The real time can be larger than the sum of the other two when a program waits for the disk, the network, or another process.</p>' +
      '<p>This difference matters. A program with high user time is busy computing, and a faster algorithm would help. A program with high system time is making many system calls, and a different read size or fewer file operations would help. A program with real time much larger than user plus system is mostly waiting, and the CPU is not the bottleneck at all.</p>' +
      '<h2>The time keyword</h2>' +
      '<p>time is a reserved word in bash, not an external program, so it is available in every bash session without installing anything. It takes a command or a whole pipeline and prints the three times when the command ends. The report goes to standard error, which is why it appears on the terminal even when the command output is redirected.</p>' +
      '<pre><code class="language-bash">time sleep 1</code></pre>' +
      '<p>The output has a blank line, then the three lines real, user, and sys, each with minutes and fractional seconds. A sleep does almost no work, so its user and system times are tiny while its real time is about one second. That contrast is the simplest way to see what the three numbers mean.</p>' +
      '<h2>Capturing the report</h2>' +
      '<p>Because the report goes to standard error, you can capture it. Group the command with braces so that the redirection applies to the whole group, including the report. Without the braces, the redirection applies only to the command, and the report is printed to the terminal anyway.</p>' +
      '<pre><code class="language-bash">{ time sleep 1; } 2> timing.txt</code></pre>' +
      '<p>The file now holds the three lines, and the command output, if any, still goes wherever it was going before. That is useful when you time a script in a loop and collect all the reports in one file.</p>' +
      '<h2>Controlling the format</h2>' +
      '<p>The shell variable TIMEFORMAT sets the layout of the report. It uses percent escapes: %R is the real time in seconds, %U is the user time, %S is the system time, and %P is the share of a CPU used. Setting TIMEFORMAT to %R prints just the elapsed seconds, which is convenient for a script that records one number per run. Assign it before the timed command, because the shell reads it when the command finishes.</p>' +
      '<pre><code class="language-bash">TIMEFORMAT=%R; { time sleep 0.2; } 2> elapsed.txt</code></pre>' +
      '<p>The POSIX format is a fixed layout that scripts can parse on any system. The option <code>-p</code> selects it, and each line holds a label and a number with a decimal point and no unit.</p>' +
      '<pre><code class="language-bash">{ time -p sleep 0; } 2> posix.txt</code></pre>' +
      '<h2>Timing a pipeline</h2>' +
      '<p>A pipeline is one unit for time. The report covers the whole pipeline, from the start of the first stage to the end of the last one. To find the slow stage, time the stages separately, or put each one into its own timed group. The total real time tells you how long the user waits, and the per-stage user times tell you where the CPU goes.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Repeat a measurement before you trust it. A single run can include cache effects, a background job, or a pause for the disk. Three runs that agree within a few percent are a much better basis for a decision than one fast run.</p></div>' +
      '<h2>Measurement habits</h2>' +
      '<p>Measure the same input each time, and change one thing at a time. Keep the timing output with the command that produced it, because a number without its command is hard to reproduce later. When you compare two versions of a tool, compare their user and system times as well as the real time, because a change that moves work from user to system time may not be a real improvement.</p>' +
      '<p>The lab machine has no man pages, so use the help builtin for the keyword: the command help time shows the options that bash supports. For the POSIX rules, the shell command language page on the Open Group site describes the -p format. The next lessons use time to frame the other tools in this module, starting with the measures of memory and CPU pressure.</p>' +
      '<h2>When user time is larger than real time</h2>' +
      '<p>On a machine with several cores, a program with several threads can accumulate more user time than real time, because the CPU clocks add up the seconds spent by every thread. A user plus system total greater than the real time is not an error. It means the work ran in parallel, and the ratio of the two numbers is a rough count of how many cores were busy. The percent sign in TIMEFORMAT, written as %P, reports that ratio directly, so a single-threaded command shows a value near one hundred percent and a parallel one shows more.</p>' +
      '<h2>Timing from inside a script</h2>' +
      '<p>Inside a script, the SECONDS variable counts whole seconds since the shell started, which is too coarse for short commands. Bash 5 also provides EPOCHREALTIME, which holds the current time in seconds with a microsecond fraction. Save its value before and after a command, then subtract the two numbers with awk or with bash arithmetic on the integer parts. The result is wall-clock time, the same thing the real line reports, and it works even when you need the number in the middle of a larger script instead of in a report file.</p>' +
      '<p>The overhead of the time keyword is negligible for any command that runs longer than a few milliseconds, so there is no need to avoid it for real measurements. The overhead matters only for very short commands, where the result is dominated by process creation, and a loop of many runs is a better measurement than one run.</p>' +
      '</div>',
    keyTakeaways: [
      "Real time is wall-clock time, user time is CPU time in the program, and sys time is CPU time the kernel spends on its behalf.",
      "The time keyword is part of bash, and its report goes to standard error, so group the command with braces to redirect it.",
      "TIMEFORMAT controls the layout, with %R for elapsed seconds, and time -p prints the fixed POSIX format.",
      "Measure several runs and compare user and system time along with real time before deciding that a change helped."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Pipelines", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "getrusage(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/getrusage.2.html" }
    ]
  },
  "cpu-and-memory-pressure": {
    title: "CPU & Memory Pressure: top, free & vmstat",
    intuition: "<p>A slow machine is usually short of one resource: CPU time, memory, or the ability to read and write storage. top, free, and vmstat show those resources at a glance. Reading them in the right order, from the load to the memory to the swap and I/O columns, tells you which resource to look at next.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Load is a queue, not a percentage</h2>' +
      '<p>The load average is the number of processes that are running or waiting for a CPU, averaged over one, five, and fifteen minutes. The kernel also counts processes that are in uninterruptible sleep, usually waiting for the disk. The number is not a percentage. A load of 4 on a four-core machine means the queue is about as long as the number of cores, and a load of 8 means that half of the work is waiting.</p>' +
      '<p>The current load is in the file /proc/loadavg, and the uptime command prints the same three numbers with the time since boot. Compare the load with the core count, which you can read from the nproc command. A load that stays above the core count for minutes is a sign of CPU pressure.</p>' +
      '<pre><code class="language-bash">cat /proc/loadavg; nproc</code></pre>' +
      '<h2>Memory: free and available</h2>' +
      '<p>free reports the memory of the whole machine. The -m option prints megabytes, which is easier to read than kibibytes. The most important column is available, not free. Linux uses spare memory as a cache for files, so free memory is normally small on a healthy machine. Available memory is the estimate of how much a new program could get without swapping, and it is the number that tells you whether memory is short.</p>' +
      '<pre><code class="language-bash">free -m</code></pre>' +
      '<p>The row labelled Mem shows the physical memory, and the Swap row shows the swap space on disk. Any use of swap is a sign that the machine once ran short, and heavy swap use while the machine is busy is a sign of real memory pressure.</p>' +
      '<h2>vmstat: a sample over time</h2>' +
      '<p>vmstat prints a line of statistics for each interval, which makes it the best tool for seeing change. Give it an interval and a count. The first line is an average since boot, and the following lines cover the interval. The columns are grouped under headings. Under procs, r is the number of runnable processes and b is the number blocked on I/O. Under memory, swpd is swap in use. Under swap, si and so are the amounts swapped in and out per second. Under io, bi and bo are blocks read and written. Under cpu, us, sy, id, wa, and st are the shares of user, system, idle, I/O wait, and stolen time.</p>' +
      '<pre><code class="language-bash">vmstat 1 2</code></pre>' +
      '<p>Read the line for the interval, not the average. Persistent r values above the core count point at CPU pressure. A persistent wa value shows the CPU waiting for storage, and nonzero si and so values show memory pressure that forces swapping.</p>' +
      '<h2>top: the process table</h2>' +
      '<p>top shows the same resources and then ranks the processes that use them. Interactive top refreshes the screen, which is awkward in a file. The -b option selects batch mode, which writes plain text, and -n 1 asks for a single frame. Batch mode is the form you want in scripts and in reports.</p>' +
      '<pre><code class="language-bash">top -b -n 1 | head -n 12</code></pre>' +
      '<p>The header lines repeat the load, the task counts, the CPU shares, and the memory totals. The table below it has one row for each process, with the PID, the user, the CPU and memory percentages, and the command. Sort order matters. The interactive keys choose the sort column, and in batch mode the process list is in the default order, so read the %CPU and %MEM columns for the largest values.</p>' +
      '<h2>Pressure stall information</h2>' +
      '<p>Newer kernels expose pressure stall information in /proc/pressure. Each file reports the share of time that tasks waited because of a resource, as averages over ten, sixty, and three hundred seconds. A value near zero means no waiting, and a high value means that tasks were stalled. The lab kernel may or may not provide these files, so check that they exist before you rely on them.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Read the resources in a fixed order each time: load first, then memory, then swap, then I/O wait. A habit of the same order makes it easy to see which number changed.</p></div>' +
      '<h2>Reading the three together</h2>' +
      '<p>A machine with a high load, a small available value, and steady swap activity is short of memory, and the processes that use the most memory are the first suspects. A machine with a high load, plenty of available memory, and low I/O wait is short of CPU. A machine with high wait and a long b column is waiting on storage. The three numbers select the next tool to use, which is the purpose of this lesson.</p>' +
      '<p>The lab machine has no man pages. Use the --help option of each command to check the flags, and read the proc filesystem lesson in the Linux module for the files that these commands read.</p>' +
      '<h2>Caches make free look full</h2>' +
      '<p>Linux keeps recently used file data in memory, and it gives that memory back as soon as a program asks for it. As a result, a healthy machine often shows little free memory and a large buff/cache column. The used column in free excludes the cache, and the available column adds back the part of the cache that can be dropped at once. Reading the free column alone is the most common way to mistake a busy but healthy machine for one that is out of memory.</p>' +
      '<h2>Swap is not always a symptom</h2>' +
      '<p>Some swap use is normal on a machine that has been busy for a long time, because the kernel moves rarely used pages out of memory to make room for the cache. The question is whether swap activity is happening now. A nonzero swpd with zero si and so is old, and it is harmless. Nonzero si and so values during a slow task mean that the machine is swapping under load, which is the pressure that makes everything feel slow.</p>' +
      '<h2>Reading the processes that use memory</h2>' +
      '<p>When top shows a process with a large %MEM value, check whether the value grows over time or stays flat. A flat value is a large but stable program, and it may be fine. A value that rises between two samples is the one to investigate, because a leak or a runaway cache looks like that. Two batch frames a few seconds apart are enough to see the trend, and the same method works with ps sorted by memory.</p>' +
      '</div>',
    keyTakeaways: [
      "The load average counts runnable and waiting processes, so compare it with the number of cores from nproc.",
      "free -m reports memory in megabytes, and the available column is the one that shows how much room a new program has.",
      "vmstat with an interval shows what changes over time, with r and b for queues and si and so for swapping.",
      "top -b -n 1 writes one frame of the process table to a file, which makes it usable in reports and scripts."
    ],
    furtherReading: [
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "The Linux kernel documentation for /proc", url: "https://docs.kernel.org/filesystems/proc.html" },
      { title: "Pressure Stall Information - Linux kernel documentation", url: "https://docs.kernel.org/accounting/psi.html" }
    ]
  },
  "tmux-sessions-windows-panes": {
    title: "tmux: Sessions, Windows & Panes",
    intuition: "<p>tmux is a terminal multiplexer. It runs a server that owns shells, and a client that draws them on your screen. Because the shells belong to the server, they survive a closed window or a dropped connection, and you can attach to them again later. Sessions, windows, and panes are the three levels that organize them.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A server behind your terminal</h2>' +
      '<p>When you start tmux, it creates a server process in the background. The server holds the pseudo-terminals and the shells, and the client is the program that connects your terminal to the server. Closing your terminal window closes only the client. The server and its shells keep running, which is why a long job started in tmux survives a broken connection.</p>' +
      '<p>The server listens on a socket file. By default the socket lives in a directory under /tmp that belongs to your user. The -L option names a different socket, which lets you run a separate server for an experiment without touching your main one. The lab uses that option so the exercises never clash with each other.</p>' +
      '<h2>Sessions, windows, and panes</h2>' +
      '<p>A session is a named group of windows. A window is a full-screen view inside a session, and it can have one or more panes. A pane is a single pseudo-terminal, with its own shell. The hierarchy is session, then window, then pane, and each level has its own list that you can print with a list command.</p>' +
      '<pre><code class="language-bash">tmux -L demo new-session -d -s build -n shell</code></pre>' +
      '<p>The command above creates a session named build with a first window named shell. The -d option starts it detached, so the command returns without attaching. That is how scripts create sessions, and a person can attach later with attach-session.</p>' +
      '<h2>The prefix key</h2>' +
      '<p>Most tmux commands are typed after a prefix key. The default prefix is Ctrl-b. Press the prefix, release it, and then press a key. Prefix followed by c creates a window, prefix followed by a number selects a window, prefix followed by a percent sign splits the pane left and right, and prefix followed by a double quote splits it top and bottom. Prefix followed by d detaches the client, and the session keeps running.</p>' +
      '<p>The prefix is a configuration choice. Many people change it to Ctrl-a, because that key is easier to reach, and they unbind the old one so that the two do not conflict. The lab exercise does exactly that in a config file.</p>' +
      '<h2>Configuration in a file</h2>' +
      '<p>tmux reads its settings from a file, usually named tmux.conf. A setting uses the set command, and the -g option makes it global. The bind command attaches a key to a tmux command, and unbind removes a binding. Two common changes are the base index, which numbers windows from one instead of zero, and the prefix.</p>' +
      '<pre><code class="language-bash">set -g prefix C-a\nunbind C-b\nbind C-a send-prefix\nset -g base-index 1</code></pre>' +
      '<p>The line with send-prefix is important. Without it, pressing Ctrl-a twice does nothing useful, because the prefix key is consumed. With it, a second press sends a real Ctrl-a to the program in the pane, which matters for programs that use that key, such as the shell line editor in some setups.</p>' +
      '<h2>Listing and checking state</h2>' +
      '<p>The list commands print what the server holds. list-sessions shows the sessions, list-windows shows the windows of one session, and list-panes shows the panes of one window. The show-options command prints the value of an option, so you can confirm that a config file took effect. These commands work from a script, which makes them good for tests.</p>' +
      '<pre><code class="language-bash">tmux -L demo show-options -g prefix</code></pre>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A tmux command with no server running starts one. A command that asks for a session that does not exist fails with a message that names the session. Read that message first; it is usually a typo or a server on a different socket.</p></div>' +
      '<h2>Stopping cleanly</h2>' +
      '<p>kill-server stops the server and every session it holds. Use it to clean up after an experiment on a private socket, and do not run it on your main socket unless you mean to stop everything. Killing a single session with kill-session is safer when you only want to remove one.</p>' +
      '<p>The lab machine has tmux installed but no man pages. Run tmux with the -V option to print the version, and use the built-in list of commands in the tmux help key on a real terminal, or read the wiki on the project site.</p>' +
      '<h2>Targets and sending keys</h2>' +
      '<p>Commands that act on a window or a pane take a target. A target is written as the session name, a colon, the window name or index, and optionally a period and the pane index. A target such as build:logs names the logs window of the build session. The send-keys command types text into a target, so a script can start a command in another pane without attaching. The text is sent as if it had been typed, and a final key name such as Enter runs it.</p>' +
      '<p>Scripts that use send-keys should be careful about quoting, because the text is interpreted by tmux before it reaches the shell in the pane. Keep the text simple, and test it on a private socket before you rely on it in a real setup.</p>' +
      '<h2>Attaching from another terminal</h2>' +
      '<p>Attaching a client needs a real terminal, so it cannot run in a script that has no terminal attached. A person connects with attach-session and the session name, and the same server then shows the same windows in every client. Two clients attached to one session see the same panes, which is useful for pair work and for watching a long job from a second place. Detaching with the prefix followed by d leaves the session running for the next client.</p>' +
      '<h2>Zooming and resizing panes</h2>' +
      '<p>The zoom command toggles one pane to fill the whole window and back, which is the quickest way to read a long log in a split layout. Resizing with the arrow keys after the prefix moves the border between panes, and the layout commands arrange all the panes in a standard pattern, such as even horizontal or tiled. Layouts are a view on the same panes, so none of them stops a process.</p>' +
      '</div>',
    keyTakeaways: [
      "tmux runs a server that owns the shells, so a client can detach and attach again without stopping the work.",
      "The hierarchy is session, window, and pane, and the -L option selects a separate server socket for experiments.",
      "The default prefix is Ctrl-b, and a config file can change it with set -g prefix, unbind, and bind.",
      "show-options and list commands print server state, which lets a script check that a config took effect."
    ],
    furtherReading: [
      { title: "tmux wiki and documentation", url: "https://github.com/tmux/tmux/wiki" },
      { title: "tmux source repository", url: "https://github.com/tmux/tmux" },
      { title: "Bash Reference Manual: Job Control", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "vim-motions-operators-text-objects": {
    title: "vim: Motions, Operators & Text Objects",
    intuition: "<p>vim is a modal editor. In normal mode, the keys are commands, and the grammar is the power: an operator such as d, c, or y takes a motion or a text object that says what to act on. Learn the grammar once, and most editing tasks become a short sentence in keys.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Modes and the grammar</h2>' +
      '<p>vim has modes. Normal mode is where keys move the cursor and run commands, insert mode is where typed text goes into the file, and command mode is where you type a line that starts with a colon. Press Escape to return to normal mode from the other two. The editing grammar works in normal mode: a count, then an operator, then a motion or a text object. The count 3 with the operator d and the motion w means delete three words.</p>' +
      '<p>The operators act on a region. d deletes, c deletes and enters insert mode, y yanks into a register, and the greater-than and less-than signs indent. The region comes from a motion, which moves the cursor, or from a text object, which names a unit such as a word, a sentence, or the contents of quotes.</p>' +
      '<h2>Motions</h2>' +
      '<p>w moves to the start of the next word, b moves back to the start of the previous word, and e moves to the end of the word. A capital W does the same with words separated by spaces only. The zero key moves to column zero, the dollar sign to the end of the line, and f followed by a character moves to the next occurrence of that character on the same line. The t motion stops just before the character.</p>' +
      '<p>Because a motion is a region, you can see what an operator will do before you press it. dw deletes from the cursor up to the start of the next word, and dt followed by a comma deletes up to a comma. The motion is the noun, and the operator is the verb.</p>' +
      '<h2>Text objects</h2>' +
      '<p>Text objects are regions with a name. iw is the inner word, aw is the word with trailing space, and i followed by a quote is the text inside a pair of quotes. The difference between i and a is whether the delimiters are included. ci followed by a quote changes the text inside the quotes and leaves the quotes in place, which is often exactly what you want when you edit a string.</p>' +
      '<p>Text objects work with any operator. di followed by a parenthesis deletes what is inside the parentheses, and yi followed by a brace yanks the inside of a block. They make edits independent of where the cursor is inside the object.</p>' +
      '<h2>Batch mode for experiments</h2>' +
      '<p>vim can run without a terminal, which is useful for scripts and for teaching. The -e and -s options put vim in silent Ex mode, where it reads commands from standard input or from -c options. The -N option turns off compatibility with vi, and -u NONE skips your vimrc, so the result does not depend on your setup. Each -c option runs one command, and wq at the end writes the file and quits.</p>' +
      '<pre><code class="language-bash">vim -Nes -u NONE -c "normal! wdw" -c "wq" words.txt</code></pre>' +
      '<p>The normal command runs normal-mode keys from an Ex command, and the exclamation mark stops the keys from using any mapping. In batch mode the cursor starts on the last line of the file, which is a surprise the first time. Use gg to jump to the first line before you rely on the cursor position.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>In batch mode, normal with insert text ends insert mode for you. In an interactive session, you must press Escape. Forgetting that difference is the usual reason a script hangs or a change is lost.</p></div>' +
      '<h2>Practice with a purpose</h2>' +
      '<p>Pick one motion or object per day and use it on real text until it is automatic. Use the dot command to repeat the last change, which makes an operator plus motion very cheap to repeat. The vim documentation at the project site lists every motion, operator, and object, and the vimtutor program that ships with vim teaches the basics interactively on a real terminal.</p>' +
      '<h2>Registers and repeating changes</h2>' +
      '<p>Every delete and yank goes into a register. The unnamed register holds the most recent change, and p puts its contents after the cursor. Named registers, written with a quote followed by a letter, keep several values at once. The dot command repeats the last change, so a dw followed by a few dots deletes several words in a row, and the count before the dot changes how many times the change repeats.</p>' +
      '<h2>Undo and the file on disk</h2>' +
      '<p>The u key undoes the last change, and Ctrl-r redoes it. Undo history lives in the session, so it is lost when you quit, unless you enable persistent undo in your configuration. Writing the file with a colon followed by w saves the changes to disk, and a colon followed by q quits. A colon followed by q with an exclamation mark quits without saving, which is the way out of an unwanted change.</p>' +
      '<h2>Searching and substituting</h2>' +
      '<p>A slash followed by a pattern searches forward through the file, and n repeats the search. The substitute command in command mode changes text across lines. A form such as substitute with the pattern, the replacement, and the g flag changes every match on each line, and a range before the command limits it to certain lines. Batch mode accepts the same substitute command with the -c option, so an edit can be applied by a script and checked afterward.</p>' +
      '<h2>Visual selection</h2>' +
      '<p>The v key starts a character selection and V starts a line selection. Motions extend the selection, and an operator then acts on the whole selected region. Visual mode is the easiest way to see the region an operator will use, and it is worth using while you learn the grammar, because it shows the boundaries before anything changes.</p>' +
      '</div>',
    keyTakeaways: [
      "In normal mode, a command is a count, an operator, and a motion or text object, such as 3dw or ci followed by a quote.",
      "w, b, e, dollar sign, and f followed by a character are the common motions, and each one defines the region an operator acts on.",
      "Text objects such as iw and i followed by a quote select a unit independent of the cursor position inside it.",
      "vim -Nes -u NONE with -c options runs normal-mode keys in batch mode, so an edit can be scripted and checked."
    ],
    furtherReading: [
      { title: "vim documentation", url: "https://www.vim.org/docs.php" },
      { title: "Bash Reference Manual: Redirections", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "git-from-the-command-line": {
    title: "git from the Command Line",
    intuition: "<p>git stores history as snapshots. Each commit points to the full state of the project at that moment, with a parent link to the commit before it. A branch is only a name that points at one commit, and the staging area lets you choose what goes into the next snapshot. Most git commands are views or edits of those three ideas.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Objects, commits, and branches</h2>' +
      '<p>A git repository is a directory with a hidden .git folder inside it. That folder holds the objects: blobs for file contents, trees for directories, and commits, each of which names one tree and its parents. Every object is identified by a hash of its contents. Two commits with the same content and parents get the same identifier, which is why history cannot be changed silently.</p>' +
      '<p>A branch is a file that holds one commit identifier, and it moves forward when you commit on it. HEAD is the pointer that says which branch you have checked out. When you commit, git creates a new commit whose parent is the commit HEAD points to, and then moves the branch to the new commit.</p>' +
      '<h2>The three areas</h2>' +
      '<p>Your files live in three places. The working tree holds the files you edit. The index, also called the staging area, holds the content that will go into the next commit. The repository holds the committed history. git add copies changes from the working tree into the index, and git commit turns the index into a commit. git status compares the three and shows what differs.</p>' +
      '<pre><code class="language-bash">git init -q repo\necho hello &gt; repo/hello.txt\ngit -C repo add hello.txt\ngit -C repo status --short</code></pre>' +
      '<p>The -C option runs git as if you had changed into the directory first, which keeps scripts free of cd. The status output after an add shows a staged file marked with a letter in the first column. The short format prints one line per file, and the first column is the index state while the second is the working tree state.</p>' +
      '<h2>Identity and the first commit</h2>' +
      '<p>A commit records an author, so git needs a name and an email. Set them with git config, either globally or in one repository. A repository-level setting is the safer choice for a lab, because it does not change the account-wide configuration. Then commit with a message.</p>' +
      '<pre><code class="language-bash">git -C repo config user.name "Lab User"\ngit -C repo config user.email "lab@example.com"\ngit -C repo commit -q -m "first commit"</code></pre>' +
      '<p>The message is the subject line of the commit. Keep it short and describe the change, because the one-line log uses it as the only description. A commit without a message is not allowed, and an empty commit is refused unless you ask for it.</p>' +
      '<h2>Reading history</h2>' +
      '<p>git log lists commits from the newest to the oldest, starting at HEAD. The --oneline option prints one line per commit with a short identifier and the subject. git log --all includes every branch. git branch --list shows the branch names, with an asterisk on the one HEAD points to, and git switch -c creates a branch and moves to it.</p>' +
      '<pre><code class="language-bash">git -C repo log --oneline\ngit -C repo branch --list</code></pre>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a command is unclear, check its options with git help followed by the command name, or with the --help flag. The lab has no man pages, and git help prints the same reference in a shorter form.</p></div>' +
      '<h2>Committing changes to tracked files</h2>' +
      '<p>The -a option of commit stages every change to a file that git already tracks, and then commits. It does not add new files, which still need git add. For small edits to a project, commit -a is a quick way to make a commit, but it deserves care, because it also includes any change you forgot about.</p>' +
      '<h2>Recovering and checking</h2>' +
      '<p>git diff shows the changes in the working tree that are not yet staged, and git diff --cached shows the staged changes. git reflog lists where HEAD has pointed, which is the way back from a mistake such as a reset. Those commands are safe to run, because they only read. Commands that move branches or rewrite history are the ones to read about first.</p>' +
      '<p>For the reference, read the git book and the command documentation on the git-scm site. Both are free and both use the same terms as this lesson.</p>' +
      '<h2>Ignoring files you do not commit</h2>' +
      '<p>A file named .gitignore in the repository lists patterns for files that git should not track, such as build output, editor backups, and local secrets. Patterns that are already tracked stay tracked until you remove them from the index. Keep the ignore file in the repository so that every clone shares the same rules.</p>' +
      '<h2>Remotes and cloning</h2>' +
      '<p>A remote is another copy of the repository, usually on a server. git clone copies a repository and sets up its remote, and git push and git pull move commits between the copies. The lab has no network, so every exercise uses local repositories. The commands are the same when the remote is a server, which is why the local practice carries over directly.</p>' +
      '<h2>Why the commit identity is set in the repository</h2>' +
      '<p>A repository-level configuration stays with that repository, so a lab or a test does not change the identity used for other projects. The global configuration lives in a file in your home directory, and the local one lives inside .git. When both are set, the local value wins for that repository, which is what you want for an experiment.</p>' +
      '<h2>Stash and temporary work</h2>' +
      '<p>git stash saves the changes in the working tree and the index and returns the files to the last commit. A later git stash pop brings them back. It is a short-term holding area, so use it when you need a clean tree for a moment, and use a branch for anything that will last longer than an afternoon.</p>' +
      '<h2>Merges and conflicts</h2>' +
      '<p>Joining two branches with git merge creates a commit that has both branches as parents when the histories have diverged. When both branches changed the same lines, git marks the conflict in the file, and you choose the text to keep before you commit the resolution. The status command lists the files that still need attention, and the conflict markers are plain text you can read in any editor.</p>' +
      '</div>',
    keyTakeaways: [
      "A commit is a snapshot with a parent link, and a branch is a name that points at one commit that moves forward on each commit.",
      "The working tree, the index, and the repository are the three places that git status compares.",
      "git -C DIR runs a command in another repository, and repository-level user.name and user.email make commits possible without changing global settings.",
      "git log --oneline, git branch --list, and git diff only read the repository, which makes them safe checks."
    ],
    furtherReading: [
      { title: "Pro Git book", url: "https://git-scm.com/book/en/v2" },
      { title: "git documentation", url: "https://git-scm.com/docs" },
      { title: "Bash Reference Manual: Bash Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "processing-json-with-jq": {
    title: "Processing JSON with jq",
    intuition: "<p>JSON is the format of most APIs and many config files, and it is hard to read with grep because it nests. jq parses JSON and runs a small filter language over it. A filter takes a document in and produces one or more values out, and the pipe inside a filter chains steps the same way the shell pipe does.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Filters take documents in and produce values out</h2>' +
      '<p>jq reads JSON from standard input or from named files, and it prints the result of a filter, one value per line, as JSON. The simplest filter is the dot, which prints the whole document formatted. A key name after the dot selects a field, and brackets select array items. The filter .users[0].name reads the name of the first user in a document with a users array.</p>' +
      '<pre><code class="language-bash">jq . data.json</code></pre>' +
      '<p>The output is indented and colored on a terminal. The formatting is the first use of jq that many people find helpful, because a minified file becomes readable in one step.</p>' +
      '<h2>Iterating and raw output</h2>' +
      '<p>The brackets with nothing inside, as in .users[], iterate over every element. Each element is then passed on as a separate value, so the next part of the filter runs once per user. By default, strings are printed with their JSON quotes. The -r option prints raw strings, which is what you want when the output feeds another command.</p>' +
      '<pre><code class="language-bash">jq -r ".users[].name" data.json</code></pre>' +
      '<p>The -c option prints each value on one line in compact form, which is convenient for line-based tools such as sort and wc.</p>' +
      '<h2>select and map</h2>' +
      '<p>select keeps a value when its condition is true. The filter select(.active) keeps objects whose active field is true, and the pipe after it passes the kept objects on. map(f) applies a filter to each element of an array and returns a new array, which is a shorthand for an iteration wrapped in brackets. The two forms are common, and the choice is about readability.</p>' +
      '<pre><code class="language-bash">jq -r ".users[] | select(.active) | .name" data.json</code></pre>' +
      '<p>Read a filter from left to right. Each pipe gives the output of the left side to the right side as input. That is a different meaning of the pipe from the shell, but the reading habit is the same.</p>' +
      '<h2>Arithmetic and aggregates</h2>' +
      '<p>jq supports the four arithmetic operators, and it has built-in functions for arrays. add sums an array of numbers, and length counts its items. A filter that collects every age into an array with brackets, then adds them and divides by the length, computes an average. The result is a number, printed in full precision, so a rounded value needs a further step if you want fixed digits.</p>' +
      '<pre><code class="language-bash">jq "[.users[].age] | add / length" data.json</code></pre>' +
      '<p>The brackets build the array, the pipe passes it to add, and the division uses the result. The same pattern works for totals, counts of matching items, and maximums with max.</p>' +
      '<h2>Exit status and errors</h2>' +
      '<p>jq returns a non-zero status when the input is not valid JSON, and it prints a message that names the line and column. A filter that refers to a field that does not exist returns null rather than an error, which is worth knowing when a script expects a value. The -e option makes jq exit with status 1 when the last output is false or null, so a script can test a condition in a shell if statement.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>jq is installed on the lab machine, and its manual is online at the project site. The jq --help option lists the command-line flags, which is the quickest reference when you forget one.</p></div>' +
      '<h2>Writing filters in files</h2>' +
      '<p>A long filter belongs in a file. The -f option reads the filter from a file, which keeps the shell command short and makes the filter easy to test. Combining jq with the shell\'s own tools is the usual pattern: jq extracts and reshapes the data, and sort, uniq, and awk finish the job.</p>' +
      '<h2>Building new objects</h2>' +
      '<p>jq can build objects and arrays with the same syntax used for reading them. The filter {name: .name, age: .age} produces a new object with two fields, and the shorthand {name, age} does the same when the field names match. A filter that wraps the result in brackets returns an array, so a list of users can be reshaped into a list of short records in one step. This is the basis of most data cleanup with jq.</p>' +
      '<h2>Keys and sorting</h2>' +
      '<p>The keys function lists the field names of an object, and sort_by sorts an array by a value that the filter computes for each element. For example, sort_by(.age) orders users by age, and -r prints the sorted names one per line. Combining these with select gives a short report from a large file without writing a loop in the shell.</p>' +
      '<h2>Handling missing and null values</h2>' +
      '<p>Real data is often incomplete. A filter that reads a field from every user returns null for a user that lacks the field, and the null then goes into any calculation as a value of zero or as an error, depending on the operator. The alternative operator, written as <code>//</code> after an expression (as in <code>.port // 80</code>), returns a fallback when the value is missing, and select with a has check keeps only the objects that contain a field. Deciding which of these to use is part of writing a correct filter.</p>' +
      '<h2>Working with text output</h2>' +
      '<p>Once jq has produced the values you want, the raw option prints them as plain lines, and the usual text tools take over. Sort and uniq count repeated values, and cut or awk select columns from a table that jq printed with tabs. Keep the filter in one place and the text tools in a pipeline after it, so each stage is easy to test on its own.</p>' +
      '<p>Test every filter on a small sample first, with a file that has one object of each shape your data can take. A filter that works on the sample and fails on the real file usually misses a missing field or an empty array, and a three-object file exposes both cases in seconds. Keep the sample in the repository next to the filter, so the test can be rerun after every change.</p>' +
      '<p>jq also has a raw input option, -R, that reads each line of a file as a string, and a slurp option, -s, that reads the whole input into one array. Those two options turn a plain text log into structured data, which is a common first step before you apply a filter to a log file.</p>' +
      '</div>',
    keyTakeaways: [
      "The dot filter formats a document, a field name selects a value, and brackets select array items or iterate over every element.",
      "The -r option prints raw strings without JSON quotes, and -c prints compact one-line output for other tools.",
      "select keeps values that match a condition, and map applies a filter to every array element.",
      "add and length combine with brackets to compute totals and averages, and the result keeps full numeric precision."
    ],
    furtherReading: [
      { title: "jq manual", url: "https://jqlang.github.io/jq/manual/" },
      { title: "Bash Reference Manual: Pipelines", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: sort", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "history-and-readline": {
    title: "History & Readline Shortcuts",
    intuition: "<p>Every interactive bash session has two helpers: a history list of the commands you typed, and readline, the library that edits the line in front of you. History lets you recall and reuse commands, and readline turns the keys you press into editing actions. Both are controlled by names and bindings that you can list, save, and change.</p>",
    content: '<div class="lesson-content">' +
      '<h2>History is a list of past lines</h2>' +
      '<p>Bash keeps a list of the lines you enter in an interactive session. The list lives in memory while the shell runs, and it is saved to a file, usually .bash_history in your home directory, when the session ends. The variables HISTSIZE and HISTFILESIZE set how many lines are kept in memory and in the file. The history builtin prints the list with numbers, which you can reuse with an exclamation mark followed by the number.</p>' +
      '<p>History is an interactive feature. A script run with bash does not record its commands, because the history is turned on only for interactive shells. That is why the lab does not show history in a checked exercise: the checks run scripts, and the history of a script is empty.</p>' +
      '<h2>History expansion</h2>' +
      '<p>History expansion is a set of shortcuts that rewrite a line before it runs. The double exclamation mark repeats the last command, and the exclamation mark followed by a string repeats the most recent command that starts with that string. The word designator !$ means the last argument of the previous command, which is useful after a mkdir or a cp. Expansion happens before quoting is removed, so single-quoted text is left alone.</p>' +
      '<pre><code class="language-bash">mkdir -p reports/2026\ncd !$</code></pre>' +
      '<p>Run these as two separate commands. The !$ in the second line expands to the last argument of the previous history entry, which is reports/2026. History expansion works on earlier lines, not on an earlier command within the same line, so mkdir -p reports/2026 &amp;&amp; cd !$ would pick up the last argument of whatever you ran before it. Bash prints the expanded line before running it, so you can see what happened.</p>' +
      '<h2>Searching history</h2>' +
      '<p>Ctrl-r starts a reverse incremental search. You type part of a command, and readline finds the most recent line that contains it. Press Ctrl-r again to go further back, and press Enter to run the match or an arrow key to edit it. The search is faster than scrolling, and it works across sessions once the history file is saved.</p>' +
      '<p>The history builtin also accepts options. history -a appends the lines of the current session to the file now, which is useful when you run several terminals and want each one to see the others.</p>' +
      '<h2>Readline names and bindings</h2>' +
      '<p>Readline is a library, and every editing action has a name, such as beginning-of-line, end-of-line, and history-search-backward. A key is bound to a name, and the bindings are shown by bind -p, which prints them in a form that can be saved. bind -l lists the names of all readline functions, and bind -P shows which keys trigger each one.</p>' +
      '<pre><code class="language-bash">bind -l | grep history</code></pre>' +
      '<p>The control key notation in readline is Ctrl followed by a hyphen. Ctrl-a is beginning-of-line and Ctrl-e is end-of-line, which are the two most useful motions on a command line. Ctrl-u deletes from the cursor to the start of the line, and Ctrl-k deletes to the end.</p>' +
      '<h2>inputrc: saving your choices</h2>' +
      '<p>Readline reads its settings from a file named inputrc, usually in your home directory. A line in the file either sets a variable, such as editing-mode, or binds a key sequence to a function or a macro. The bind -f command reads a file on demand, which is handy for testing a binding without restarting the shell.</p>' +
      '<pre><code class="language-bash">bind -f my-inputrc</code></pre>' +
      '<p>A macro binding has a quoted key sequence on the left and a quoted string on the right, and the string is typed as if you had entered it. Escape sequences such as backslash C followed by a hyphen mean Ctrl, and backslash n means Enter.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Set editing-mode to vi in inputrc if you prefer vim-style editing of the command line. The change applies to readline and not to the shell language, so your scripts are unaffected.</p></div>' +
      '<h2>Practice on the lab machine</h2>' +
      '<p>The lab shell is not interactive during a checked step, so the exercises read the binding tables and load a small inputrc file with bind -f. Use the help builtin to read the bind command, and the online bash manual for the full list of readline names and variables.</p>' +
      '<h2>Expansion that avoids retyping</h2>' +
      '<p>Some expansions take the words of an earlier command. The sequence !:0 is the command name, and !:2 is the second word. The caret sign followed by a pattern replaces the first match in the previous command, which helps fix a typo in a long path without retyping the whole line. These expansions are printed before the line runs, so an unexpected substitution shows up on the screen rather than in a file.</p>' +
      '<h2>Keeping history useful</h2>' +
      '<p>Commands that start with a space are not saved when the variable HISTCONTROL includes ignorespace, which is a common way to keep a password or a token out of the history file. Duplicate lines can be removed with ignoredups or ignoreboth. These settings belong in your startup file, so they apply to every interactive shell you open.</p>' +
      '<h2>Searching by prefix</h2>' +
      '<p>Readline has a prefix search that works on the text before the cursor. Binding a key to history-search-backward makes the up arrow find only the lines that start with what you have typed, which is faster than scrolling through every recent command. The function names are the same as in bind -l, so a binding can be tested with bind -f before it is made permanent in the startup file.</p>' +
      '<h2>Vi and emacs modes</h2>' +
      '<p>Readline has two editing modes. Emacs mode is the default, with the control key motions described above. Vi mode gives you normal and insert modes on the command line, similar to vim. Switching modes changes how the keys behave, but it does not change how the shell parses a line, so a switch never changes what a command does.</p>' +
      '</div>',
    keyTakeaways: [
      "History keeps a list of interactive commands, and the double exclamation mark and !$ expand to earlier commands or their arguments.",
      "Ctrl-r starts a reverse search through history, and history -a writes the current session to the history file.",
      "bind -l lists readline function names, bind -p prints bindings in an inputrc format, and bind -f loads a file.",
      "Readline settings live in an inputrc file, and bind -f applies a file without restarting the shell."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: History Interaction", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Bash Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "building-your-own-toolkit": {
    title: "Building Your Own Toolkit",
    intuition: "<p>A good personal tool starts as a few lines in a file. It takes arguments, prints a clear result, explains itself when it is misused, and returns a status that other programs can read. Putting such a file on your PATH turns a one-off command into a tool you can use everywhere.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Start with a small script</h2>' +
      '<p>A script is a text file that bash runs line by line. Its first line, called the shebang, names the interpreter, such as /bin/bash. Arguments arrive in numbered parameters: $1 is the first argument, and $@ holds all of them. The count of arguments is in $#. A script that does one thing well is easier to trust than one that tries to do everything, so start with a single task and grow the script only when you need to.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\nfor f in "$@"; do\n  printf "%s %s\\n" "$(wc -l &lt; "$f")" "$f"\ndone</code></pre>' +
      '<p>This tool counts the lines in each file it is given. Quoting "$@" keeps each argument intact, even when a file name has spaces, which is the detail that breaks most first versions.</p>' +
      '<h2>Usage and exit status</h2>' +
      '<p>A tool should handle misuse politely. If it is run with no arguments, print a usage line to standard error, not standard output, so that a pipeline does not receive the message as data. Then exit with a non-zero status. The convention is status 2 for a usage error and 1 for other failures, and 0 only when the job is done. Scripts that call your tool depend on that status, so it matters as much as the output.</p>' +
      '<pre><code class="language-bash">if [ "$#" -eq 0 ]; then\n  echo "usage: tool FILE..." &gt;&amp;2\n  exit 2\nfi</code></pre>' +
      '<p>The test command compares the argument count, and the redirection sends the message to standard error. The exit statement sets the status of the whole script.</p>' +
      '<h2>Make it executable and findable</h2>' +
      '<p>A script becomes a command when it has the execute bit and it lives in a directory on PATH. chmod +x sets the bit. Running ./tool executes a script in the current directory, and a script in a directory on PATH runs by name from anywhere. A common home for personal tools is a bin directory in your home folder, added to PATH in a startup file.</p>' +
      '<pre><code class="language-bash">chmod +x wc-lines.sh\n./wc-lines.sh notes.txt</code></pre>' +
      '<p>The ./ prefix matters. Without it, bash searches PATH for the name, and a script in the current directory is not on PATH by default. The prefix tells bash exactly which file to run.</p>' +
      '<h2>Strict mode</h2>' +
      '<p>Strict mode makes a script stop when something goes wrong. set -e exits on the first failed command, set -u treats an unset variable as an error, and set -o pipefail makes a pipeline fail when any stage fails. Together they are written set -euo pipefail, and placing that line after the shebang protects every later line. Strict mode is not a complete safety net, because a failed command inside a condition does not stop the script, but it catches most silent failures.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>set -e does not stop a script when a failing command is the left side of an &amp;&amp; or || list, or when it is inside an if condition. Check such commands yourself when the result matters.</p></div>' +
      '<h2>Options with getopts</h2>' +
      '<p>When a tool needs flags, the built-in getopts command parses them in a loop. It reads options such as -o with a value, sets a variable for each one, and leaves the remaining arguments in place. The GNU and POSIX conventions for option names are described in the utility guidelines, and following them makes a tool feel familiar to anyone who uses the standard utilities.</p>' +
      '<h2>Temporary files and cleanup</h2>' +
      '<p>A tool that needs a scratch file should create it with mktemp, which picks a unique name in the temporary directory. A trap on EXIT removes the file when the script ends, even after an error. That pattern keeps the temporary directory clean, and it avoids clashes when two copies of the tool run at once.</p>' +
      '<p>Keep the toolkit small, test each tool on the lab machine, and read the usage text of the standard utilities for the flags you copy. The next lesson applies the same habits to a health report.</p>' +
      '<h2>Where tools belong</h2>' +
      '<p>A personal tool is easiest to use when it lives in a directory on PATH, such as a bin folder in your home directory. The type command with the -a option shows where a name resolves, and command -v prints the path of a command, which is useful for checking that a new tool is found before the old one. If a name is already taken by a builtin or an alias, the new script is shadowed, so check the lookup order before you wonder why a change has no effect.</p>' +
      '<h2>Testing a tool before you trust it</h2>' +
      '<p>Test a tool with small inputs whose answers you know, such as a file with three lines, and an empty file. Test the usage path and the exit status along with the output. Run bash -n on the script after each change, which catches a missing quote or an unbalanced block before any command runs. Keep the test inputs in a folder next to the script, so that a later change can be checked against the same cases.</p>' +
      '<h2>Documenting usage in the script</h2>' +
      '<p>A comment block at the top of the script should say what the tool does, what it takes, and what it returns. The usage line printed on error should match the comment, so that the two never disagree. A short example in the comment is often the fastest way for a future reader to understand the tool, and it doubles as a test case.</p>' +
      '<p>Good tools share a few habits. They read from standard input when no file is given, so that they fit in a pipeline. They write results to standard output and errors to standard error, so their output can be captured. They exit with a clear status, and they do nothing destructive without an explicit flag. A tool that follows these habits can be combined with the standard utilities and tested like any of them.</p>' +
      '<p>When a tool grows past a few screens, split the shared steps into functions defined at the top of the script, and keep the main flow short. The function names then read as a table of contents, which is easier to maintain than one long block.</p>' +
      '</div>',
    keyTakeaways: [
      "A script takes arguments from $1 and $@, and quoting \"$@\" keeps each argument intact.",
      "Print usage to standard error and exit with status 2 for misuse, so that callers can rely on the status.",
      "chmod +x makes a script executable, and ./name runs a script in the current directory without PATH.",
      "set -euo pipefail after the shebang stops most scripts at the first silent failure."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Scripts", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "case-profiling-a-slow-pipeline": {
    title: "System Deep-Dive: Profiling a Slow Pipeline",
    intuition: "<p>A pipeline is slow for one reason at a time, and the work of profiling is finding that reason. Time the whole, time the stages, look at the system while it runs, and then trace the calls of the slowest stage. Each step narrows the question, and the answer comes from numbers rather than guesses.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The report</h2>' +
      '<p>A colleague says a daily report takes twenty minutes, and the pipeline reads a large log, filters it, counts events, and sorts the counts. The goal is to find out which stage is slow and why, and to make a change that the numbers support. The pipeline is a shell line of several commands joined by pipes, and each stage is a separate process that runs at the same time as the others.</p>' +
      '<h2>Step 1: time the whole</h2>' +
      '<p>Start with the total. Wrap the pipeline in the time keyword and write the report to a file. The real time is the number the user cares about, and the user and system times tell you whether the work is computation or kernel activity. A pipeline with a total user time close to its real time is busy on the CPU. A pipeline whose real time is much larger than the sum of user and system is waiting for something.</p>' +
      '<pre><code class="language-bash">{ time sort -u words.txt | wc -l; } 2> total.txt</code></pre>' +
      '<p>Keep this report. It is the baseline for every later comparison, and a change that does not reduce it is not a fix.</p>' +
      '<h2>Step 2: time each stage</h2>' +
      '<p>Pipelines are concurrent, so the stage times do not add up to the total. To find the slow stage, run each part separately with its input redirected from a file. A stage that takes most of the time alone is the one to change. A stage that is fast alone but slow in the pipeline may be waiting for its input, which points at the stage before it.</p>' +
      '<p>The bash variable PIPESTATUS records the exit status of each stage after a pipeline finishes. It does not record time, but it does confirm that every stage ran, which matters when a stage fails early and the others finish quickly. A pipeline that looks fast may simply have stopped at the first error.</p>' +
      '<h2>Step 3: watch the system while it runs</h2>' +
      '<p>Start the pipeline in the background, and in another terminal or a second command run vmstat with an interval. The r column shows the number of runnable processes, and the wa column shows CPU time waiting for storage. If r stays near the core count and wa is low, the stages are CPU bound. If wa rises and bi is high, the pipeline reads storage faster than it can process the data, and the fix is to read less or read it in larger chunks.</p>' +
      '<p>top in batch mode shows which process uses the most CPU at one moment. Run it once during the slow part, and the top row names the stage.</p>' +
      '<pre><code class="language-bash">vmstat 1 5</code></pre>' +
      '<h2>Step 4: trace the slow stage</h2>' +
      '<p>When the stage is known, strace shows what it does with the kernel. The summary mode prints the number of calls and their time for each system call. If the stage makes millions of tiny read calls, the buffering is poor, and a larger read or a tool that buffers by default is the fix. If the time sits in one call, such as a wait on a socket, the problem is outside the stage.</p>' +
      '<pre><code class="language-bash">strace -c -o strace-summary.txt sort -u words.txt > /dev/null</code></pre>' +
      '<p>Read the summary from the top. The call with the largest time share is where the stage spends its life, and the calls next to it explain why.</p>' +
      '<h2>Step 5: change one thing and measure again</h2>' +
      '<p>Make one change, such as sorting with a larger buffer, reading the input once instead of twice, or replacing a loop with a single awk program. Measure the total again with the same input. A change that cuts the real time without raising the system time is a real improvement. A change that moves work from one stage to another is not finished until the total falls.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Write down each change next to its measurements. A profile that shows which change helped is worth more than a faster script that nobody can explain.</p></div>' +
      '<h2>What the case teaches</h2>' +
      '<p>Profiling is a sequence of narrow questions: how long, which stage, what the system is doing, which call dominates, and did the change help. The tools in this module answer one question each. The time keyword gives the clocks, free, vmstat, and top give the pressure, and strace gives the calls. Used in that order, they turn a vague complaint into a specific fix.</p>' +
      '<h2>Writing down the answer</h2>' +
      '<p>The result of a profile is a short statement that another person can check: the slow stage, the measured share of time, the system evidence, the change, and the new total. A statement like that is more useful than a faster script, because it tells the next person where to look when the data grows. Keep the raw files of the measurements next to the statement, so the numbers can be read again.</p>' +
      '</div>',
    keyTakeaways: [
      "Time the whole pipeline first, because the real time is the baseline and the user and system times show what kind of work it does.",
      "Time each stage alone with its input from a file, since stages in a pipeline run at the same time and their times do not add up.",
      "vmstat with an interval shows whether the slow stage is CPU bound or waiting on storage while it runs.",
      "strace -c shows the call counts and time for the slow stage, which points at buffering or waiting."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Pipelines", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "strace(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/strace.1.html" },
      { title: "GNU Coreutils Manual: sort", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "build-system-health-report": {
    title: "Build: A System Health Report Script",
    intuition: "<p>A health report is a short script that collects the numbers you check on every machine: load, memory, and disk. Writing it turns the habits from this module into a repeatable tool, and it shows how the parts fit together: read the sources, print clear sections, fail loudly, and write the result where someone can find it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The plan</h2>' +
      '<p>The report has three sections. The memory section comes from free, the disk section from df, and the load section from the load file in /proc. Each section starts with a heading line, so the output can be read by a person and searched by a script. The tool takes an optional output file, and without one it prints to standard output. Each step in the lab adds one property to this basic design.</p>' +
      '<h2>Sources and headings</h2>' +
      '<p>free -m prints the memory table in megabytes. df -h /workspace prints the disk usage of the file system that holds the workspace, in human-readable units. cat /proc/loadavg prints the three load averages and the running process counts. A heading is one echo line before each source, written in a fixed pattern such as two equals signs, the title, and two equals signs. A fixed pattern lets a later script split the report by section without guessing.</p>' +
      '<pre><code class="language-bash">echo "== Memory =="\nfree -m</code></pre>' +
      '<p>The report should be read by people first. Keep the headings short, and use the tools default output rather than reformatting it, so that anyone who knows the command recognizes the numbers.</p>' +
      '<h2>Strict mode and failures</h2>' +
      '<p>A report that silently skips a section is worse than no report, because it looks complete. Strict mode makes a missing command or an unset variable stop the script with a message. set -euo pipefail after the shebang gives that behavior, and pipefail matters because a report that pipes its output through a filter should fail when the source fails. The script should exit with a non-zero status when any section fails, so that a scheduler can notice.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>With set -e, a command whose failure you expect must be written so that the failure does not stop the script, for example with an || true at the end of the line. Use that form sparingly, and only when the failure is harmless.</p></div>' +
      '<h2>An output option</h2>' +
      '<p>A tool that always prints to standard output is hard to schedule, because a scheduler wants a file. An option such as -o FILE solves that while keeping the default. The script checks its first argument, and if it is -o, it sends the output to the next argument. Otherwise it keeps standard output. A brace group around the three sections means one redirection covers them all.</p>' +
      '<pre><code class="language-bash">out=/dev/stdout\nif [ "${1:-}" = "-o" ]; then out="$2"; fi\n{\n  echo "== Disk =="\n  df -h /workspace\n} > "$out"</code></pre>' +
      '<p>The default value in ${1:-} avoids an unset-variable error when no argument is given, which matters under set -u.</p>' +
      '<h2>Running it on a schedule</h2>' +
      '<p>A scheduler such as cron runs a command with a minimal environment, so the script should set its own paths and never depend on the current directory. Write the report to a file with a name that includes the date, and keep the most recent few. Those habits make the tool reliable when nobody is watching it.</p>' +
      '<h2>Checking the result</h2>' +
      '<p>Run the report by hand, then open the file and read each section. A report that prints the right headings but the wrong numbers is still wrong, so compare one value with the tool that produced it. Finally, check the exit status with echo of the status after the run, which confirms that the failure path works as well as the success path.</p>' +
      '<p>Save the script in a bin directory, give it a usage line, and keep it under version control. The health report is small, but it is the same kind of tool as the ones you will write for real problems.</p>' +
      '<h2>Failure paths</h2>' +
      '<p>A report should say what it could not read. If df fails because the path does not exist, the script should print a line that names the failed section and then exit with a non-zero status, rather than skipping the heading. A reader then knows the section is missing on purpose. Writing that line costs a few lines of script, and it saves a wrong conclusion later.</p>' +
      '<h2>Keeping old reports</h2>' +
      '<p>A scheduled report that always writes to the same file overwrites the history. Name each file with the date and a short tag, and delete the oldest files with a simple loop once a limit is reached. The trend across the saved files is often more useful than any single report, because it shows growth that a single snapshot cannot.</p>' +
      '<h2>Keeping the output readable</h2>' +
      '<p>A report is read on a small screen or in a log viewer, so keep each line short and avoid wide tables when a list would do. Use the same unit for each number, and print the time of the report at the top so that a reader knows how old the numbers are. When a section has many lines, cut it to the first few and say so in the heading.</p>' +
      '</div>',
    keyTakeaways: [
      "A health report combines free -m, df -h, and /proc/loadavg under fixed headings that a script can split on.",
      "set -euo pipefail makes a report fail loudly instead of printing a partial picture that looks complete.",
      "An -o FILE option keeps standard output as the default while letting a scheduler collect a file.",
      "Check the exit status and one value against the source tool before trusting a report."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: The Set Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: df", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
    ]
  }
});
