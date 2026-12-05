window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m10"] = Object.assign(window.MODULE_CONTENT["m10"] || {}, {
  "what-is-a-process": {
    title: "What Is a Process: PID, PPID & State",
    intuition: "<p>A program is a file on disk. A process is that program running, with its own memory, open files, and a number the kernel uses to track it. Every command you type creates at least one process, and every process has a parent. Once you can read a process ID, its parent, and its state, most questions about a stuck or missing program become simple lookups instead of guesses.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A program is not a process</h2>' +
      '<p>A program is a file that contains machine code and data, such as <code>/bin/sleep</code>. Nothing happens when the file sits on disk. The kernel creates a process when something asks it to run that file. The process gets its own virtual memory, its own table of open file descriptors, a current directory, a set of credentials, and a unique number called the process ID, or PID.</p>' +
      '<p>The same program can run many times at once. Two terminals that each run <code>sleep 100</code> create two processes from one file. They share the code pages of the program in memory, but each process has separate variables, separate file descriptors, and separate state. Killing one of them does not affect the other.</p>' +
      '<h2>PID, PPID and the process tree</h2>' +
      '<p>Every process except the very first one has a parent. The parent process ID, or PPID, is the PID of the process that created it. Processes started from your shell have your shell as their parent. Your shell was started by the terminal emulator or the login program, and the first process in the system, PID 1, is started by the kernel itself.</p>' +
      '<p>Because each process records its parent, the whole system forms a tree. Look at any process and you can walk up the tree to find where it came from. Look at a process you want to stop and you can find the shell or service that started it. The tree is also why a parent can clean up after its children, a point the later units in this module return to when they describe fork, wait, and zombies.</p>' +
      '<h2>Process states</h2>' +
      '<p>At any moment the kernel records a state for each process. The most common states are shown in the <code>STAT</code> column of <code>ps</code>, with one letter each:</p>' +
      '<ul><li><strong>R</strong> means running or runnable: the process is on a CPU or waiting in line for one.</li>' +
      '<li><strong>S</strong> means interruptible sleep: the process is waiting for an event, such as keyboard input or a timer. Most shells and idle programs are in this state.</li>' +
      '<li><strong>D</strong> means uninterruptible sleep, usually waiting for disk I/O. A process in D state cannot be killed until the I/O finishes.</li>' +
      '<li><strong>T</strong> means stopped, for example by Ctrl-Z or SIGSTOP.</li>' +
      '<li><strong>Z</strong> means zombie: the process has exited, but its parent has not yet collected its exit status.</li></ul>' +
      '<p>Extra letters follow the main one. A lowercase <code>s</code> means the process is a session leader, and a <code>+</code> means it is in the foreground process group of its terminal. A typical interactive shell shows <code>Ss</code>, which means a sleeping session leader.</p>' +
      '<p>Keep the difference between a process and its state in mind when you read the table. The process is the thing, and its state is a snapshot of what the kernel is doing with it at that instant. A shell that is waiting for your next key and a shell that is running a long pipeline are the same process in two different states. A single reading is therefore a sample, and a single sample can mislead you. When you need to know whether something is stuck or merely busy, take two or three readings a second apart and compare them.</p>' +
      '<p>PIDs are also reused. When a process ends, the kernel eventually gives its number to a new process, so a PID you wrote down earlier may now belong to something else. Scripts that save a PID to a file should check the command name as well as the number before they send a signal. The later lessons in this module use that check whenever they stop a job.</p>' +
      '<p>Keep the difference between a process and its state in mind when you read the table. The process is the thing, and its state is a snapshot of what the kernel is doing with it at that instant. A shell that is waiting for your next key and a shell that is running a long pipeline are the same process in two different states. A single reading is therefore a sample, and a single sample can mislead you. When you need to know whether something is stuck or merely busy, take two or three readings a second apart and compare them.</p>' +
      '<p>PIDs are also reused. When a process ends, the kernel eventually gives its number to a new process, so a PID you wrote down earlier may now belong to something else. Scripts that save a PID to a file should check the command name as well as the number before they send a signal. The later lessons in this module use that check whenever they stop a job.</p>' +
      '<h2>Looking at your own shell</h2>' +
      '<p>The shell variable <code>$$</code> expands to the PID of the current shell. It is the quickest way to get a PID you know is alive, because the shell is running the line you are typing. The next command shows the PID, the parent, the state, and the command name for that one process.</p>' +
      '<pre><code class="language-bash">echo $$\nps -o pid,ppid,stat,comm -p $$</code></pre>' +
      '<p>The <code>-p</code> option restricts the output to the PIDs listed after it. The <code>-o</code> option chooses the columns. The <code>comm</code> column is the short command name, usually the file name of the program, and it is limited to 15 characters. The <code>args</code> column shows the full command line instead.</p>' +
      '<p>The kernel exposes the same facts through the <code>/proc</code> file system. Each process has a directory named after its PID, and the file <code>status</code> in that directory holds a readable summary. The next command selects three of its fields from the shell itself.</p>' +
      '<pre><code class="language-bash">grep -E "^(Name|State|PPid)" /proc/$$/status</code></pre>' +
      '<p>The <code>Name</code> line gives the command name, <code>State</code> gives the state with a description in parentheses, and <code>PPid</code> gives the parent. The values match what <code>ps</code> printed, because both tools read the same kernel data.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The state changes from moment to moment. A shell that shows <code>S</code> is not idle in a hidden way. It is sleeping in a read call, waiting for your next keystroke, and the kernel wakes it when the key arrives.</p></div>' +
      '<h2>Hands-on: read your process tree</h2>' +
      '<p>Run the commands below in the lab. The first prints the PID of your shell. The second prints the same shell with its parent and state. The third prints the state from <code>/proc</code>, which you can compare with the <code>STAT</code> column.</p>' +
      '<pre><code class="language-bash">echo "shell pid is $$"\nps -o pid,ppid,stat,comm -p $$\ngrep State /proc/$$/status</code></pre>' +
      '<p>The PID numbers differ from run to run, so do not memorize them. The pattern is what matters. The <code>PPID</code> of your shell is the PID of whatever started it, and the state column for an idle shell shows <code>S</code>. In the next unit you will list every process on the system and find these same relationships among the others.</p>' +
      '</div>',
    keyTakeaways: [
      "A program is a file, and a process is a running instance of it with its own PID, memory, and file descriptors.",
      "Every process records its parent PID, so the processes on a system form a tree that starts at PID 1.",
      "The STAT column shows the state: R running, S sleeping, D waiting for disk, T stopped, and Z zombie.",
      "The shell variable $$ gives your shell PID, and ps -p or /proc/PID/status show its state and parent."
    ],
    furtherReading: [
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "ps(1) - procps manual", url: "https://gitlab.com/procps-ng/procps" },
      { title: "fork(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/fork.2.html" }
    ]
  },
  "listing-processes-ps-top-proc": {
    title: "Listing Processes: ps, top & /proc",
    intuition: "<p>Three tools answer the question what is running on this machine. <code>ps</code> takes a snapshot and lets you choose the columns. <code>top</code> refreshes the list over time and sorts it by load. The <code>/proc</code> directory is the raw source that both of them read. Knowing all three lets you pick the right view for a quick check, an ongoing investigation, or a script.</p>",
    content: '<div class="lesson-content">' +
      '<h2>ps is a snapshot</h2>' +
      '<p>The <code>ps</code> program reads the process table once and prints what it found. Its options come in two families. The BSD style has no dash, as in <code>ps aux</code>. The POSIX style uses a dash, as in <code>ps -ef</code>. Both styles work in the lab because the installed <code>ps</code> is from procps-ng, which accepts both. The two families print slightly different default columns, so read the header before you trust a column.</p>' +
      '<p>A common starting point is to list every process with a few columns. The <code>head</code> command keeps the output short so that the first lines are easy to read.</p>' +
      '<pre><code class="language-bash">ps -eo pid,ppid,stat,comm | head -n 6</code></pre>' +
      '<p>The <code>-e</code> option selects every process, and <code>-o</code> picks the columns. The first line of output is the header, followed by the processes in PID order. PID 1 comes first, and later lines show the children it created.</p>' +
      '<h2>Filtering the list</h2>' +
      '<p>Scanning a long list by eye is slow. The <code>-C</code> option selects processes by command name, and <code>-p</code> selects by PID. The <code>pgrep</code> program from the same package prints only the PIDs that match a name, which is useful in scripts. The <code>args</code> column shows the full command line, which separates two processes that share a name, such as two instances of a shell script.</p>' +
      '<pre><code class="language-bash">ps -C sleep -o pid,args\npgrep -x bash</code></pre>' +
      '<p>If no <code>sleep</code> process is running, the first command prints only its header. The <code>pgrep -x</code> form matches the whole command name exactly, so it does not match a longer name that merely starts with the same letters.</p>' +
      '<p>The difference between these tools is mostly about time. Each one gives you a view of one moment, and the only way to see a trend is to repeat the view. A process whose CPU time keeps growing between two snapshots is busy, while one whose CPU time stays flat is idle even though it is running. When you need that comparison, save two snapshots to files and compare them with diff, or let top refresh for a few seconds. A process that appears in one snapshot and not in the next is not necessarily a problem, because short-lived commands come and go all the time.</p>' +
      '<h2>Showing the tree</h2>' +
      '<p>The <code>pstree</code> program, from the psmisc package, draws the parent and child relationships as indented text. With <code>-p</code> it adds the PID to each name. Run it on your own shell to see how far up the tree it goes.</p>' +
      '<pre><code class="language-bash">pstree -p $$</code></pre>' +
      '<p>The output starts at the top process of the branch that contains your shell and descends to the shell itself. If you run this from a child of your shell, such as a command substitution, the child is shown indented under the shell. This view is the fastest way to answer the question which program started this one.</p>' +
      '<h2>top for changing load</h2>' +
      '<p>The <code>top</code> program refreshes the list every few seconds, and by default it sorts by CPU use. Interactive use needs a full terminal. In the lab you can ask for one batch snapshot with <code>-b</code> and <code>-n 1</code>, and then pipe it to <code>head</code>. The first lines show the load averages, the task counts by state, and the memory summary, followed by the top processes.</p>' +
      '<pre><code class="language-bash">top -b -n 1 | head -n 12</code></pre>' +
      '<p>The task line counts processes by state, using the same letters as the STAT column. The summary is useful when you want to know whether the machine is busy, and the process lines below it tell you which process is busy.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>In an interactive top, press <code>k</code> to kill a process by PID, and <code>q</code> to quit. Be careful with <code>k</code>, because it sends SIGTERM to the process you name, which is a real signal to a real program.</p></div>' +
      '<h2>/proc is the source</h2>' +
      '<p>Every tool above reads the <code>/proc</code> file system. It is not a real disk. The kernel generates each file when you read it. Each process has a directory named after its PID, and the files inside describe it. The <code>cmdline</code> file holds the arguments separated by NUL bytes, and the <code>cwd</code> link points at the current directory. The <code>/proc/self</code> name always refers to the process that reads it.</p>' +
      '<pre><code class="language-bash">tr "\\0" " " &lt; /proc/self/cmdline; echo</code></pre>' +
      '<p>The command prints the arguments of the <code>tr</code> process itself, which shows that <code>/proc/self</code> follows the reader. The NUL separators become spaces so the output is readable. Reading <code>/proc</code> directly is useful when no tool is installed, which is the case on some minimal systems, and it is also how you check a value that a tool does not show.</p>' +
      '<h2>Hands-on: pick the right view</h2>' +
      '<p>Work through this short sequence. First, count how many processes exist. Then list the processes whose state begins with S, and finally draw the tree from your shell. Each command answers one question, and together they show how the three tools complement each other.</p>' +
      '<pre><code class="language-bash">ps -e --no-headers | wc -l\nps -eo stat,comm --no-headers | grep -c "^S"\npstree -p $$</code></pre>' +
      '<p>The counts change from run to run, so the exact numbers are not the point. Notice that the tree output and the process count come from the same table, and that a state filter uses the letters you learned in the previous unit. Use <code>ps</code> for a snapshot, <code>top</code> to watch change, and <code>/proc</code> when you need one raw value.</p>' +
      '</div>',
    keyTakeaways: [
      "ps takes a snapshot of the process table, and options such as -e, -p, -C, and -o choose processes and columns.",
      "pgrep prints matching PIDs for scripts, and pstree -p draws the parent and child relationships with PIDs.",
      "top -b -n 1 gives a single batch snapshot that can be piped to other commands, and it sorts by CPU use by default.",
      "Every tool reads /proc, where each process has a directory named after its PID that holds files such as status and cmdline."
    ],
    furtherReading: [
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "fork-exec-and-wait": {
    title: "fork, exec & wait",
    intuition: "<p>Starting a program on Unix is two steps, not one. A process first copies itself with <code>fork</code>, and then the copy replaces its program with <code>exec</code>. The parent waits for the copy to finish and reads its exit status. Almost every command you run goes through this sequence, so it explains the parent and child relationships you saw in the previous unit and why a shell can survive running a program that crashes.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two system calls, one new process</h2>' +
      '<p>The <code>fork</code> system call creates a new process that is a copy of the caller. The copy gets a new PID, and its PPID is the PID of the caller. Both processes continue from the same point in the code, and the only difference the call reports is its return value: the parent receives the child PID, and the child receives zero. The child keeps the open file descriptors of the parent, which is how a child inherits its terminal, its pipes, and its redirections.</p>' +
      '<p>The <code>execve</code> system call replaces the memory of the calling process with a new program loaded from a file. The PID does not change, the open file descriptors that are not marked close-on-exec stay open, and the parent relationship remains. Only the program image changes. If <code>execve</code> succeeds, it never returns to the old program. If it fails, it returns an error, which is how a shell learns that a file was not found or not executable.</p>' +
      '<p>Put the two together and you get the usual sequence for running a command. The shell forks. The child sets up its file descriptors, and then calls execve with the path of the program. The parent calls wait and blocks until the child ends.</p>' +
      '<h2>Watching the sequence with strace</h2>' +
      '<p>The <code>strace</code> program prints the system calls a process makes. Filtering the output to the process-creation calls shows the sequence without the noise of the program itself. The lab has strace installed, and it writes its report to standard error.</p>' +
      '<pre><code class="language-bash">strace -f -e trace=clone,clone3,execve,wait4 bash -c "true" 2>&amp;1 | tail -n 5</code></pre>' +
      '<p>The exact list depends on the C library and the kernel, so the names may differ on your machine. Look for an execve call that names the program you asked for, and for a process-creation call that comes before it. The <code>-f</code> option follows the children, which is how the trace shows the new process as well as the parent. On many systems the creation call is <code>clone</code> or <code>clone3</code>, because fork is implemented with clone.</p>' +
      '<h2>wait and the exit status</h2>' +
      '<p>A parent that forks should wait for its child. The <code>wait4</code> and <code>waitpid</code> system calls block until a child exits, and they return the child exit status. The shell does this for every foreground command, and it stores the status in <code>$?</code>. If the parent does not wait, the child stays in the process table as a zombie, which is the subject of a later unit.</p>' +
      '<p>The <code>wait</code> builtin does the same job for background jobs. Run a short program in the background, then wait for its PID and read the status.</p>' +
      '<pre><code class="language-bash">sleep 1 &amp; pid=$!\nwait "$pid"; echo "status=$?"</code></pre>' +
      '<p>The variable <code>$!</code> holds the PID of the most recent background job, and <code>wait</code> with that PID returns when the job ends. The status printed is zero, because <code>sleep 1</code> succeeded. If the job had failed, the same pattern would report its failure.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A command substitution such as <code>$(sleep 1)</code> also forks. The shell creates a child that writes its output into a pipe, reads that pipe, and waits for the child, which is why a substitution works like a small subshell.</p></div>' +
      '<h2>exec without a fork</h2>' +
      '<p>The <code>exec</code> builtin runs execve in the shell process itself, with no fork. When you use it with a program name, the shell is replaced by that program and the shell never comes back. This is common at the end of a wrapper script, where the wrapper sets up the environment and then hands control to the real program. The process keeps its PID, so a process manager that watches that PID sees the real program directly.</p>' +
      '<pre><code class="language-bash">sh -c "exec sleep 1; echo never printed"; echo "after: $?"</code></pre>' +
      '<p>The <code>echo</code> inside the quotes never runs, because <code>exec</code> replaced the shell with <code>sleep</code>. The outer shell prints the status of the whole command. The message is missing because the program that would have printed it was never started.</p>' +
      '<h2>Why the design works</h2>' +
      '<p>Forking before exec is useful because the child can change its environment between the two steps. It can redirect standard output to a file, close descriptors it does not want the program to see, or change its working directory. None of those changes affect the parent. The parent shell keeps its own directory, its own variables, and its own descriptors, and it is still running when the child finishes. This separation is why you can run a crashing program and still have a shell to type the next command in.</p>' +
      '<p>A later lesson in this module shows what a child receives from the parent during this copy, and how signals travel to the children after the fork.</p>' +
      '<h2>Hands-on: connect the pieces</h2>' +
      '<p>Run these commands in order. The first starts a child process that prints its parent PID. The second runs a background job and waits for it. The third replaces a shell with a program, so the trailing message never appears.</p>' +
      '<pre><code class="language-bash">bash -c \'echo child $$ has parent $PPID\'\nsleep 1 &amp; wait $!; echo "done $?"\nsh -c "exec true"; echo "status $?"</code></pre>' +
      '<p>In the first command the child reports its own PID and its parent, which is the bash process that started it. The second command shows the pattern of fork followed by wait in a single line. The third shows that exec gives the shell the exit status of the program that replaced it, and that the outer shell is still there to print it.</p>' +
      '</div>',
    keyTakeaways: [
      "fork creates a child that is a copy of the caller with a new PID, and execve replaces the child program without changing its PID.",
      "The child inherits open file descriptors from its parent, which is how redirections and pipes are set up before exec.",
      "A parent calls wait to collect the child exit status, and the shell stores it in $?.",
      "The exec builtin replaces the shell itself with a program, so the rest of the script does not run."
    ],
    furtherReading: [
      { title: "fork(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/fork.2.html" },
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "strace(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/strace.1.html" }
    ]
  },
  "signals-and-kill": {
    title: "Signals & kill",
    intuition: "<p>A signal is a short asynchronous message that the kernel delivers to a process. It can say interrupt, terminate, stop, or wake up, and the process decides how to respond, unless the signal is one it cannot catch. The <code>kill</code> command does not really kill anything. It asks the kernel to send a signal, and the signal number chooses the message. Knowing which signals exist, which ones can be caught, and what the shell reports afterward makes process control predictable.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a signal is</h2>' +
      '<p>A signal is a small integer that the kernel delivers to a process at any time. The process can be running, sleeping, or stopped when the signal arrives. The kernel does not send the whole message, only the number. Each signal has a default action, such as terminate, ignore, stop, or continue. A process can change some of those actions with a handler, and it can block some signals so they wait in a queue until it unblocks them.</p>' +
      '<p>Signals are the mechanism behind several keys you already know. Ctrl-C sends SIGINT, Ctrl-Z sends SIGTSTP, and Ctrl-\\ sends SIGQUIT. The terminal line discipline generates those signals for the foreground process group, as described in the terminal lesson earlier in this course.</p>' +
      '<h2>Listing the signal names</h2>' +
      '<p>The <code>kill</code> builtin in bash can list every signal name with its number. The <code>-l</code> option prints the list, and when you give it a number it prints the name for that number. Some signals have the same number on every Linux system, while others vary by architecture, so use the list on your system when a number matters.</p>' +
      '<pre><code class="language-bash">kill -l\nkill -l 15\nkill -l 9</code></pre>' +
      '<p>The first command prints the whole table on one set of lines. The second prints <code>TERM</code>, because signal 15 is SIGTERM. The third prints <code>KILL</code>, because signal 9 is SIGKILL. The most common signals are HUP (1), INT (2), QUIT (3), KILL (9), USR1 (10), USR2 (12), TERM (15), CONT (18), STOP (19), and TSTP (20) on Linux.</p>' +
      '<h2>Sending a signal</h2>' +
      '<p>The <code>kill</code> command takes a signal, then one or more PIDs. You can name the signal by number, as in <code>kill -9 PID</code>, or by name with or without the SIG prefix, as in <code>kill -TERM PID</code>. Without a signal option, kill sends SIGTERM. A program that receives SIGTERM is expected to clean up and exit, so it is the polite first choice.</p>' +
      '<p>The following block sends a user signal to the shell itself, after installing a trap that prints a message when the signal arrives.</p>' +
      '<pre><code class="language-bash">trap "echo got USR1" USR1\nkill -USR1 $$\necho back in the shell</code></pre>' +
      '<p>The trap runs as soon as the shell handles the signal. The message appears before the final echo, because the signal is delivered to the shell at the next safe point. The shell continues afterward, which shows that a handled signal does not end the process.</p>' +
      '<h2>SIGKILL and SIGTERM</h2>' +
      '<p>SIGKILL cannot be caught, blocked, or ignored. The kernel terminates the process directly, and the process gets no chance to flush files or remove temporary data. SIGTERM is different: it can be handled, so a program can save state before it exits. For that reason you should send SIGTERM first and use SIGKILL only when a process does not respond.</p>' +
      '<p>SIGSTOP is the stop signal that also cannot be caught, and SIGCONT resumes a stopped process. Ctrl-Z is the interactive version of SIGTSTP, which a program can catch, while SIGSTOP always stops the process.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not send SIGKILL to a process unless SIGTERM has failed. The process cannot clean up, so it may leave lock files or half-written data behind.</p></div>' +
      '<h2>The exit status after a signal</h2>' +
      '<p>When a process is killed by a signal, the shell does not see a normal exit code. It reports 128 plus the signal number in <code>$?</code>. A program that ends with SIGTERM therefore shows 143, and one that ends with SIGINT shows 130. The <code>kill -l</code> command understands this convention, so you can convert the status back into a name.</p>' +
      '<pre><code class="language-bash">kill -l 143\nkill -l 130</code></pre>' +
      '<p>These commands print <code>TERM</code> and <code>INT</code>. The arithmetic is 143 minus 128, which is 15, and 130 minus 128, which is 2. This is the same convention that the first lesson of the course used for Ctrl-C.</p>' +
      '<p>Signals also explain a common surprise with scripts. A script that traps SIGTERM to clean up will not exit when it receives the signal until its handler returns, and a long command inside the handler delays the exit. This is why a handler should do the minimum, set a flag, and let the main loop check the flag. The kernel does not wait for the handler, so the signal is delivered at once, but the work still has to finish before the process can end.</p>' +
      '<p>Finally, remember that a signal goes to a process, not to a command line. If a pipeline has three stages, a signal sent to one PID affects only that stage, and the others keep running until their input ends. To stop the whole pipeline, send the signal to every stage or to the process group. The job control lesson that follows shows how the shell groups the stages of a pipeline together so that a single Ctrl-C reaches all of them.</p>' +
      '<h2>Hands-on: send and observe</h2>' +
      '<p>Start a background sleep, record its PID in a file, and send it SIGTERM. The sleep does not catch the signal, so it stops at once. The lesson is in the status: the job ends by signal, not by normal completion.</p>' +
      '<pre><code class="language-bash">sleep 300 &amp; echo $! &gt; job.pid\nkill -TERM "$(cat job.pid)"\nwait "$(cat job.pid)"; echo "status $?"</code></pre>' +
      '<p>The final status is 143, because the sleep ended with SIGTERM. Run <code>kill -l 143</code> to see the name. The PID you record in the file changes each time, which is why the lab check reads the file rather than expecting a fixed number.</p>' +
      '</div>',
    keyTakeaways: [
      "A signal is a small number the kernel delivers to a process, and the default action depends on the signal.",
      "kill sends SIGTERM by default, and SIGKILL cannot be caught, blocked, or ignored, so use it only when SIGTERM fails.",
      "A process killed by a signal reports 128 plus the signal number in $?, so SIGTERM shows as 143 and SIGINT as 130.",
      "The kill -l command lists signal names, and kill -l with a number converts a number or an exit status back to a name."
    ],
    furtherReading: [
      { title: "signal(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/signal.7.html" },
      { title: "kill(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/kill.1.html" },
      { title: "Bash Reference Manual: Job Control Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "foreground-and-background-jobs": {
    title: "Foreground, Background & Job Control",
    intuition: "<p>A terminal has one foreground job at a time, the job that receives your keyboard. Job control lets the shell move work between the foreground and the background, pause it, and resume it, without starting a new terminal. The <code>&amp;</code> operator, the <code>jobs</code>, <code>fg</code>, and <code>bg</code> builtins, and Ctrl-Z all use the same mechanism: process groups tied to the terminal.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Process groups and the terminal</h2>' +
      '<p>Every process belongs to a process group, and related processes are grouped together. A pipeline such as <code>ls | sort</code> is one group, and a shell job with several processes is one group. Each terminal has one foreground process group. Only that group receives the keyboard input and the terminal signals such as SIGINT and SIGTSTP. Any other group that tries to read from the terminal is stopped by the kernel with SIGTTIN, and one that writes with the right setting is stopped with SIGTTOU.</p>' +
      '<p>The shell uses process groups to implement job control. It puts each job in its own group, gives that group the terminal when the job is in the foreground, and takes the terminal back when the job is done or stopped.</p>' +
      '<h2>Starting a job in the background</h2>' +
      '<p>An ampersand at the end of a command starts it in the background, and the shell returns the prompt at once. The shell prints a job number in brackets and the PID of the job. The <code>jobs</code> builtin lists the jobs of the current shell, with their state and their command line.</p>' +
      '<pre><code class="language-bash">sleep 300 &amp;\njobs</code></pre>' +
      '<p>The output shows the job as <code>Running</code>, with a number such as <code>[1]+</code>. The plus sign marks the current job, which is the default target of <code>fg</code> and <code>bg</code>. A job that is still running keeps writing to the terminal unless you redirect its output, which is why long background jobs usually redirect to a file.</p>' +
      '<h2>Moving jobs with fg and bg</h2>' +
      '<p>The <code>fg</code> builtin brings a job to the foreground and gives it the terminal. The <code>bg</code> builtin resumes a stopped job in the background. Both take a job spec such as <code>%1</code>, which means job number 1, and <code>%%</code> or <code>%+</code> means the current job. <code>%-</code> means the previous job, and <code>%sleep</code> matches the job whose command starts with that word.</p>' +
      '<p>Ctrl-Z is the usual way to stop a foreground job. The shell reports that the job is stopped, and the job keeps its place in the job table. You can then resume it in the foreground with <code>fg</code> or in the background with <code>bg</code>.</p>' +
      '<pre><code class="language-bash">sleep 200\n# press Ctrl-Z, then:\njobs\nbg %1\nfg %1</code></pre>' +
      '<p>Pressing Ctrl-Z stops the sleep, which then shows as <code>Stopped</code> in <code>jobs</code>. The <code>bg</code> command resumes it in the background, and <code>fg</code> brings it back. The comment line is there to remind you where the key press belongs, because a script cannot press a key.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Job control is a feature of interactive shells. A non-interactive bash, such as one that runs a script, does not print job messages unless you turn on monitor mode with <code>set -m</code>. The job commands still exist, but the scripts you run in the lab work without them.</p></div>' +
      '<h2>wait for background jobs</h2>' +
      '<p>The <code>wait</code> builtin is the script-friendly way to join background work. With no arguments it waits for every background child of the current shell. With a PID or a job spec it waits for that one job and returns its status. This is the same wait that the previous unit described at the system call level.</p>' +
      '<pre><code class="language-bash">sleep 1 &amp;\nsleep 2 &amp;\nwait\necho "all done"</code></pre>' +
      '<p>The final message appears only after both sleeps finish, because <code>wait</code> with no arguments blocks until all background children have exited. The total time is about two seconds, not three, because the two sleeps overlap.</p>' +
      '<h2>Jobs and the terminal close</h2>' +
      '<p>A job runs under the shell that started it. When that shell exits, the job may be left running with the shell as its parent, or it may receive a SIGHUP, depending on how the shell was set up. The next unit covers the tools for keeping a job alive after you close the terminal, including <code>nohup</code> and <code>disown</code>.</p>' +
      '<p>Job control also changes how you should think about output. A job in the background that writes to the terminal interrupts whatever you are typing, so long jobs should write to a file. A job that tries to read from the terminal while it is in the background is stopped by the kernel, which is why a background command that expects input appears to hang. Redirect its input from a file or from /dev/null, and redirect its output to a log, and the job can run without holding the terminal at all.</p>' +
      '<p>The job table is local to one shell. A job started in one terminal is invisible to the shell in another terminal, even when both shells run as the same user. If you close the shell that owns a job, the job is no longer in any job table, and only ps can find it. Remember the PID of anything you start in the background, and write it to a file if you expect to come back to it later.</p>' +
      '<h2>Hands-on: start, stop, and collect a job</h2>' +
      '<p>In the lab, start a background sleep, record its PID, and confirm with <code>ps</code> that it is running. Then wait for it to finish, which here means sending it SIGTERM and collecting its status.</p>' +
      '<pre><code class="language-bash">sleep 300 &amp; echo $! &gt; job.pid\nps -o pid,stat,args -p "$(cat job.pid)"\nkill "$(cat job.pid)"\nwait "$(cat job.pid)"; echo "status $?"</code></pre>' +
      '<p>The <code>ps</code> line shows the state <code>S</code> and the command <code>sleep 300</code>. After the kill, the status is 143. The job went through the same states that the foreground jobs go through, but it started in the background and was never stopped by a key.</p>' +
      '</div>',
    keyTakeaways: [
      "Each terminal has one foreground process group, which receives keyboard input and terminal signals such as SIGINT and SIGTSTP.",
      "An ampersand starts a job in the background, jobs lists them, and fg and bg move a job between the foreground and the background.",
      "Ctrl-Z stops the foreground job, and fg or bg resumes it, so a stopped job keeps its place in the job table.",
      "wait joins background jobs in a script, and job control messages appear only in interactive shells or after set -m."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Job Control", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "termios(3) - Linux manual page", url: "https://man7.org/linux/man-pages/man3/termios.3.html" },
      { title: "signal(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/signal.7.html" }
    ]
  }
});
