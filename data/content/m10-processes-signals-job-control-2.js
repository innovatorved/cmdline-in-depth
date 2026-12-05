window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m10"] = Object.assign(window.MODULE_CONTENT["m10"] || {}, {
  "nohup-disown-and-sighup": {
    title: "nohup, disown & SIGHUP",
    intuition: "<p>When a terminal window closes, the kernel sends SIGHUP to the session leader, which is usually your shell, and that shell passes the hangup on to its jobs. The name comes from a modem that dropped the phone line. A background job can survive the closing window if you tell it to ignore SIGHUP, or if you remove it from the shell job table before the window closes. Both tools exist for that reason, and they do different things.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Where SIGHUP comes from</h2>' +
      '<p>SIGHUP is signal 1. The kernel sends it in three main situations: the controlling terminal has been closed, the session leader has exited, or a terminal driver detects a hangup on a modem line. For a terminal window, the first case is the one you meet. The emulator closes its master side, the kernel sees that the slave has no more readers, and it delivers SIGHUP to the foreground process group and to the session leader.</p>' +
      '<p>The default action of SIGHUP is to terminate the process. A shell that receives it normally exits, and before it exits it resends SIGHUP to the jobs it still controls. A job started with an ampersand is one of those jobs, so closing the window usually kills it along with the shell. The fix is not to stop the signal from being sent. You change what the job does when the signal arrives, or you remove the job from the shell before the shell has a chance to forward the signal.</p>' +
      '<h2>nohup: ignore the hangup</h2>' +
      '<p>The <code>nohup</code> program runs another program with SIGHUP set to ignored. Because ignored signals stay ignored across exec, the child program never sees the hangup. The program also gets a few other changes. If standard input is a terminal, <code>nohup</code> redirects it from <code>/dev/null</code>. If standard output is a terminal, it writes the output to a file named <code>nohup.out</code> in the current directory, unless you redirect the output yourself.</p>' +
      '<pre><code class="language-bash">nohup sleep 300 &gt; job.log 2&gt;&amp;1 &amp;\necho $! &gt; job.pid</code></pre>' +
      '<p>In this form the output goes to <code>job.log</code>, so <code>nohup</code> does not create <code>nohup.out</code>. The error output is also redirected, because a message from <code>nohup</code> itself would otherwise appear on the terminal. The <code>$!</code> variable records the PID of the background process, which is the <code>nohup</code> process. Because <code>nohup</code> executes the sleep, the PID is the same as the sleep PID.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p><code>nohup</code> only protects against SIGHUP. It does not protect against SIGKILL, SIGTERM from a system shutdown, or an out-of-memory kill. Use it for one job that should outlive a closed terminal, not as a general service manager.</p></div>' +
      '<h2>disown: remove the job from the table</h2>' +
      '<p>The <code>disown</code> builtin is a bash feature. It removes a job from the shell job table, so the shell no longer forwards SIGHUP to it when the shell exits. The job itself is not changed, and it keeps running with the same PID. You can name the job with a job spec, or leave the argument out to use the current job.</p>' +
      '<pre><code class="language-bash">sleep 300 &amp;\njobs\ndisown %1\njobs</code></pre>' +
      '<p>The first <code>jobs</code> shows the sleep. After <code>disown</code>, the second <code>jobs</code> shows nothing, because the shell no longer tracks that job. You cannot use <code>fg</code> or <code>wait</code> on it afterward, so you must have recorded its PID first. The process still exists, and you can check it with <code>ps</code>.</p>' +
      '<p>Because <code>disown</code> does not change the signal disposition, a disowned job still dies if it receives SIGHUP from a terminal that it is attached to. Some people combine the two tools, using <code>nohup</code> to ignore the hangup and <code>disown</code> to keep the shell from tracking the job. Either tool alone is often enough.</p>' +
      '<h2>Ignoring SIGHUP from inside a script</h2>' +
      '<p>A script can ignore SIGHUP for itself with <code>trap</code>. Setting the trap to an empty string ignores the signal, and the ignored state is inherited by the programs the script starts. This is the same effect as <code>nohup</code>, applied to the whole script rather than one command.</p>' +
      '<pre><code class="language-bash">trap "" HUP\nsleep 300 &amp;\necho "ignoring HUP, pid $!"</code></pre>' +
      '<p>The first line sets SIGHUP to ignored for the shell. The background sleep inherits that disposition, so a hangup does not reach it. The message reports the PID so you can check the process later. A trap with an empty command ignores the signal, whereas a trap with a command runs that command when the signal arrives.</p>' +
      '<h2>Checking whether a process ignores HUP</h2>' +
      '<p>The kernel records the disposition of each signal in the <code>SigIgn</code> line of <code>/proc/PID/status</code>. The field is a bit mask with one bit per signal, written in hexadecimal. Bit 1, the value for SIGHUP, is the lowest bit. A value with that bit set means the signal is ignored.</p>' +
      '<pre><code class="language-bash">trap "" HUP\ngrep SigIgn /proc/$$/status</code></pre>' +
      '<p>Because the shell itself has set SIGHUP to ignored, the mask it prints includes that bit. You can compare it with the mask of a fresh shell, which does not ignore the signal. The mask is a hexadecimal number, so read it as a pattern of bits rather than as a decimal count.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Ignoring SIGHUP in a shell affects every program you start from that shell after the trap is set. Do not use a global ignore in an interactive shell unless you intend it, because it can hide the fact that a terminal has closed.</p></div>' +
      '<h2>Hands-on: keep a job alive</h2>' +
      '<p>Start a job with nohup, record its PID, and confirm that it runs with the expected command. The check in the lab looks only at the file, so you can run these commands in the terminal and see the process in <code>ps</code>.</p>' +
      '<pre><code class="language-bash">nohup sleep 300 &gt; job.log 2&gt;&amp;1 &amp;\necho $! &gt; job.pid\nps -o pid,args -p "$(cat job.pid)"</code></pre>' +
      '<p>The <code>ps</code> line shows the sleep command with the PID you recorded. Because the output was redirected, <code>job.log</code> stays empty, and no <code>nohup.out</code> file appears in the directory. The PID is the value that you would use later with <code>kill</code> to stop the job.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel sends SIGHUP when the controlling terminal closes, and the shell forwards it to its jobs before exiting.",
      "nohup runs a program with SIGHUP ignored, and it redirects output to nohup.out unless you redirect it yourself.",
      "disown removes a job from the shell job table without changing the signal the job receives, so the job keeps its PID.",
      "trap with an empty command ignores a signal, and the ignored state is inherited by programs the shell starts afterward."
    ],
    furtherReading: [
      { title: "nohup(1) - GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "signal(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/signal.7.html" },
      { title: "Bash Reference Manual: Job Control Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "zombies-and-orphans": {
    title: "Zombies & Orphans",
    intuition: "<p>When a child process ends, the kernel keeps a small record of its exit status until the parent asks for it. That leftover record is a zombie: the process is dead, but its entry is still in the table. An orphan is the opposite case, a child whose parent died first. The kernel gives orphans a new parent, so they always have someone to collect their status. Both situations are normal, and both show up in the process table.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Exit and reap</h2>' +
      '<p>A process ends with the <code>_exit</code> system call, which releases its memory and file descriptors. The kernel keeps only one thing: the exit status, and a few accounting numbers. The process is now a zombie, which is the state Z in <code>ps</code>. The zombie holds a PID, so that the parent can find out how the child ended. The parent collects the status with <code>wait</code>, and the kernel then removes the entry. This removal is called reaping.</p>' +
      '<p>A zombie uses almost no memory and no CPU. It is an entry in the process table, and the process table has a fixed size, so a parent that never reaps its children can eventually block new processes from starting. That is the real reason zombies matter. A few are harmless, but thousands from one buggy program are a problem.</p>' +
      '<h2>Seeing a zombie</h2>' +
      '<p>A zombie shows up as a process with the state Z and a command name in brackets in some tools. The <code>ps</code> output below lists the states of all processes, so you can search for any process in state Z.</p>' +
      '<pre><code class="language-bash">ps -eo pid,ppid,stat,comm | grep -w Z</code></pre>' +
      '<p>On a healthy system this command often prints nothing, because shells and init systems reap their children promptly. The command is useful when a machine feels full of stale processes. The PPID column tells you which parent is failing to reap, and that parent is the program to fix or restart.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>You cannot kill a zombie with a signal, because it is already dead. Sending SIGKILL does nothing useful. The only ways to clear a zombie are for the parent to call wait, or for the parent itself to exit so that the zombie is passed to a new parent that reaps it.</p></div>' +
      '<h2>Orphans and reparenting</h2>' +
      '<p>An orphan is a process that is still running after its parent has exited. The kernel reparents it to a process that acts as a reaper, usually PID 1 or a process that has marked itself as a child subreaper. The new parent calls wait when the orphan finishes, so the orphan does not become a zombie for long. The change of PPID is visible in <code>ps</code>, so you can observe it directly.</p>' +
      '<pre><code class="language-bash">sh -c \'sleep 300 &amp; echo $!\' &gt; orphan.txt\ncat orphan.txt</code></pre>' +
      '<p>The outer shell starts a background sleep and exits right away, so the sleep becomes an orphan. The command writes the PID of the sleep to <code>orphan.txt</code>. Read that PID and look up the sleep with <code>ps -o pid,ppid,args -p</code>. Its PPID is no longer the shell that started it, but a process that the kernel chose to adopt it.</p>' +
      '<h2>Shells reap their children</h2>' +
      '<p>An interactive shell reaps background jobs when they finish, and it prints a notice such as <code>Done</code> at the next prompt. A script that starts background jobs also reaps them, but only through <code>wait</code>, or through the normal reaping that the shell performs on SIGCHLD. Bash handles SIGCHLD by reaping every child that has exited, so a zombie from a bash job is rare.</p>' +
      '<p>The situation that produces zombies is a program written in another language that forks children and never calls wait for them. Each child finishes, stays a zombie, and holds its PID until the parent dies. A process supervisor, which you will build later in this module, must reap the processes it starts, or it becomes a source of zombies itself.</p>' +
      '<h2>init and subreapers</h2>' +
      '<p>PID 1 has a special role. It is usually the init system, and it reaps all orphans that reach it. A container or a minimal system may use a different process as PID 1, and that process must reap orphans too, or zombies accumulate. Linux also lets a process mark itself as a child subreaper with the <code>prctl</code> call, so that orphans from its descendants are adopted by it, not by PID 1. Service managers use this to supervise trees of daemons.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>If a process shows Z in <code>ps</code> and its parent is the shell you are working in, the cause is usually a missing wait in a script you wrote. Check the parent before you restart anything.</p></div>' +
      '<p>A useful habit is to check for zombies whenever a machine behaves strangely. A zombie is not a resource problem by itself, so an unexplained count of zombies points to a bug in the parent. The fix is almost always in the parent program: it needs to call wait for each child, or to install a handler for SIGCHLD that reaps them. Restarting the parent also works, because the kernel then reparents the zombies to PID 1, which reaps them. Restarting is a workaround, not a cure, so find the parent that is failing to reap.</p>' +
      '<h2>Hands-on: record the states</h2>' +
      '<p>In the lab, record the state of your own shell and then record a list of every process with its state. The first file shows how a live shell looks. The second file is a snapshot of the whole table, which you can compare later.</p>' +
      '<pre><code class="language-bash">grep State /proc/$$/status &gt; state.txt\nps -eo pid,stat,comm &gt; procs.txt\nhead -n 2 procs.txt</code></pre>' +
      '<p>The first line of <code>procs.txt</code> is the header with the column names, followed by one line per process. The state column is the same one you saw in the first unit. Zombies would appear with a Z in that column, and in a healthy lab you should see none.</p>' +
      '</div>',
    keyTakeaways: [
      "A child that has exited stays a zombie, with state Z, until its parent calls wait and reaps it.",
      "Zombies use almost no resources, but they hold PIDs in a fixed-size table, so a parent that never reaps can block new processes.",
      "An orphan is reparented by the kernel to a reaper such as PID 1 or a child subreaper, so it is collected when it ends.",
      "Killing a zombie with a signal does nothing, because the process is already dead, and only a reap or the parent exit clears it."
    ],
    furtherReading: [
      { title: "wait(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/wait.2.html" },
      { title: "_exit(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/_exit.2.html" },
      { title: "prctl(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/prctl.2.html" }
    ]
  },
  "resource-limits-and-ulimit": {
    title: "Resource Limits & ulimit",
    intuition: "<p>Every process has limits on what it may consume: open files, memory, CPU time, and the number of processes its user may create. The shell builtin <code>ulimit</code> reads and sets those limits for the shell and everything it starts. Each limit has a soft value, which the process may raise up to the hard value, and a hard value, which only a privileged user can raise. Knowing both values explains many errors that look like random failures.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Soft and hard limits</h2>' +
      '<p>The kernel tracks resource limits with the <code>getrlimit</code> and <code>setrlimit</code> system calls. A limit has two numbers. The soft limit is the value the kernel enforces right now. The hard limit is the ceiling that the soft limit may be raised to. An unprivileged process may lower its hard limit and may raise its soft limit up to the hard limit, but it cannot raise the hard limit. Only a process with administrative rights can do that.</p>' +
      '<p>Limits are inherited. When a shell starts a child, the child receives the current limits of the shell. So if you lower a limit in your shell, every program you start from that shell is affected, and the change ends when the shell exits.</p>' +
      '<h2>Reading limits with ulimit</h2>' +
      '<p>The <code>ulimit</code> builtin prints the current limit for one resource. Without a flag it prints the file size limit, which is the soft value. The <code>-S</code> flag selects the soft value, and <code>-H</code> selects the hard value. The most common resource flags are <code>-n</code> for open files, <code>-u</code> for processes, <code>-s</code> for stack size, <code>-v</code> for virtual memory, and <code>-t</code> for CPU seconds.</p>' +
      '<pre><code class="language-bash">ulimit -Sn\nulimit -Hn</code></pre>' +
      '<p>The first command prints the soft limit on open file descriptors, and the second prints the hard limit. In many containers the two numbers are different, and the soft limit is the one that starts failing first. A value of <code>unlimited</code> means the kernel does not enforce a limit for that resource.</p>' +
      '<p>To see every limit at once, use <code>ulimit -a</code>. The output lists each resource with its unit and its current soft value. Look for the line that says <code>open files</code>, and compare it with the value you read on its own.</p>' +
      '<pre><code class="language-bash">ulimit -a</code></pre>' +
      '<h2>Setting a soft limit in a subshell</h2>' +
      '<p>You can lower the soft limit of the shell with <code>ulimit -Sn 256</code>. Doing so changes the shell for the rest of its life, which is usually not what you want. A safer habit is to run the change inside a subshell, so the parent shell keeps its own limits. The parentheses create a child shell, change its limit, and print the result, and then the child exits.</p>' +
      '<pre><code class="language-bash">(ulimit -Sn 256; ulimit -Sn)\nulimit -Sn</code></pre>' +
      '<p>The first line prints 256, because the subshell lowered its soft limit. The second prints the original soft value of your shell, which is unchanged. This pattern is the usual way to test a program under a tighter limit without disturbing the rest of your session.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Lowering the hard limit cannot be undone in the same process. If you run <code>ulimit -Hn 256</code> in a shell, that shell cannot raise its hard open-file limit again, so use a subshell for experiments with hard limits.</p></div>' +
      '<h2>When a limit causes a failure</h2>' +
      '<p>A process that reaches a limit receives an error from the system call, not a signal. A program that opens too many files gets EMFILE, which most programs print as a message such as too many open files. A program that creates too many processes gets EAGAIN from fork. The shell prints the message from the program and the program exits with its usual error status.</p>' +
      '<p>The file size limit behaves differently. If a process writes past the soft file size limit, the kernel sends SIGXFSZ, which by default ends the process. That is the one resource limit that delivers a signal, and it is useful for catching a runaway log file.</p>' +
      '<p>Limits also interact with each other. A process can run out of open files even when the disk has space, because the open-file limit is separate from the file system. A process can run out of processes even when memory is free, because the process limit is separate from the memory limit. When an error appears, ask which limit it came from. The error text usually names the resource, and the limits file for the process confirms the value.</p>' +
      '<h2>Limits and services</h2>' +
      '<p>Services are started by an init system, and their limits come from its configuration, not from your shell. A service that needs many open files sets the limit in its unit or init script. The shell <code>ulimit</code> is for interactive work and for scripts, where you want a clear and temporary change. When a service fails with a limit error, check the limits of the process itself, which the next lab shows you how to read.</p>' +
      '<pre><code class="language-bash">grep "open files" /proc/$$/limits</code></pre>' +
      '<p>The file <code>/proc/PID/limits</code> shows the limits of any process, including the soft and hard values for each resource. This file is the source of truth, and it is the best place to look when you need the limit of a process that someone else started.</p>' +
      '<p>When you raise a soft limit, remember that it can never go above the hard limit. A common mistake is to write ulimit -Sn 100000 in a script and expect it to work on a machine where the hard limit is 1024. The shell reports an error, and the script continues with the old value unless it checks the exit status. A robust script reads the hard limit first, computes the largest value it may use, and then sets the soft limit to that value. Checking the status of the ulimit call is part of the same habit.</p>' +
      '<h2>Hands-on: test a soft limit</h2>' +
      '<p>Run the commands in the lab. The first writes a subshell limit to a file, the second writes the hard limit of your shell, and the third writes the full table so you can open it later.</p>' +
      '<pre><code class="language-bash">(ulimit -Sn 256; ulimit -Sn) &gt; nofile.txt\nulimit -Hn &gt; hard.txt\nulimit -a &gt; limits.txt</code></pre>' +
      '<p>The file <code>nofile.txt</code> should contain 256, and the lower soft value leaves your shell unchanged. The hard value in <code>hard.txt</code> is whatever the lab gives your user, and it may be a number or the word unlimited. The full table lists the limit names with their values.</p>' +
      '</div>',
    keyTakeaways: [
      "Each resource limit has a soft value that the kernel enforces and a hard value that only a privileged user can raise.",
      "ulimit -Sn and ulimit -Hn print the soft and hard limits on open files, and ulimit -a prints every limit.",
      "A subshell such as (ulimit -Sn 256) changes a limit only for that child, so the parent shell keeps its values.",
      "/proc/PID/limits shows the limits of any process, which is the reliable way to check a service that someone else started."
    ],
    furtherReading: [
      { title: "getrlimit(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/getrlimit.2.html" },
      { title: "Bash Reference Manual: Bash Builtin Commands", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
    ]
  },
  "case-how-ctrl-c-reaches-a-process": {
    title: "System Deep-Dive: How Ctrl+C Reaches a Process",
    intuition: "<p>Ctrl-C looks like one key with one effect, but the path it takes is a chain of kernel and shell decisions. The emulator sends a byte, the line discipline turns that byte into a signal, the kernel delivers the signal to a process group, and each process chooses what to do. This case follows that chain from the keyboard to the exit status, and it shows where a program can change the outcome.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The problem</h2>' +
      '<p>A user runs a long command, presses Ctrl-C, and expects the command to stop. Most of the time it does. Sometimes it does not, sometimes the shell keeps running, and sometimes a program prints a message and then keeps going. To explain those cases, you need to know exactly which component decides what Ctrl-C means. This case study traces the path one key press takes through the system, and then it looks at the three places where the result can differ.</p>' +
      '<h2>Step one: the emulator sends a byte</h2>' +
      '<p>The terminal emulator does not know what Ctrl-C means. It reads the key press and writes the byte 0x03 to the master side of the pseudo-terminal. The same byte is produced for every program, because the emulator is only a front end. The byte travels through the kernel to the slave side, which is the input that bash and the program read from.</p>' +
      '<h2>Step two: the line discipline decides</h2>' +
      '<p>The line discipline is kernel code between the two ends of the pseudo-terminal. It checks the byte against the control characters in the terminal settings. The <code>stty -a</code> command prints those settings, and the <code>intr</code> entry is the byte that means interrupt. In the lab that byte is <code>^C</code>.</p>' +
      '<pre><code class="language-bash">stty -a | grep -o "intr = [^;]*"</code></pre>' +
      '<p>When the line discipline sees the interrupt byte and the signal generation flag is on, it does not pass the byte to the reader. Instead it sends SIGINT to the foreground process group of the terminal. This decision is made in the kernel, which is why a program that is blocked, or that ignores its input, still receives the interrupt.</p>' +
      '<h2>Step three: the kernel delivers the signal</h2>' +
      '<p>SIGINT is delivered to every process in the foreground group. Each process has a signal disposition for SIGINT. The default action is to terminate, so a program that does nothing special exits at once, and the kernel records the signal as the reason for the exit. A process can instead install a handler, which runs when the signal arrives, or it can ignore SIGINT entirely.</p>' +
      '<p>The shell is a special case. Interactive bash ignores SIGINT while it waits for you, so that Ctrl-C at the prompt only cancels the current line. When bash starts a foreground job, it restores the default action for the child, so the child receives the interrupt and stops.</p>' +
      '<h2>Step four: the status the shell reports</h2>' +
      '<p>When the child is killed by SIGINT, the shell does not see an ordinary exit code. It reports 128 plus 2, which is 130, in the special parameter <code>$?</code>. A script can test for that value to tell an interrupted run apart from a normal failure.</p>' +
      '<pre><code class="language-bash">sleep 300 &amp;\nkill -INT $!\nwait $!; echo "status $?"</code></pre>' +
      '<p>The command sends SIGINT to a background sleep directly, which is the same signal Ctrl-C sends to the foreground group. The status printed is 130. The number follows the convention described in the signals lesson, and the value tells the caller that the job ended by a signal.</p>' +
      '<h2>Where the outcome can change</h2>' +
      '<p>The path has three places where the result can differ from what you expect. The first is the terminal state. A full-screen program such as vim switches the tty to raw mode, which turns off signal generation. Ctrl-C then arrives as an ordinary byte, and the program decides what to do. That is why Ctrl-C can cancel a pending command in vim without ending the editor.</p>' +
      '<p>The second is the program itself. A program can install a handler for SIGINT, which lets it finish a write, remove a temporary file, or ask the user to confirm. A program that catches SIGINT and keeps running does not stop when you press Ctrl-C a single time. Pressing it again usually works only if the program was written to handle a second press.</p>' +
      '<p>The third is the process group. The signal goes to the foreground group only. A background job started with an ampersand is in a different group, so Ctrl-C does not reach it. A pipeline is one group, so Ctrl-C stops every stage of the pipeline together.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A script started with bash in the foreground can ignore SIGINT with <code>trap "" INT</code>. Such a script continues to run after Ctrl-C, which surprises people who expect every script to stop when they press the key.</p></div>' +
      '<h2>What to check when Ctrl-C does nothing</h2>' +
      '<p>The steps above give a checklist. First, confirm the interrupt byte with <code>stty -a</code>. Then look at the program state with <code>ps</code>, because a process in state D cannot be interrupted until its I/O completes. Finally, check whether the program has a handler, which you can read from the <code>SigCgt</code> and <code>SigIgn</code> lines in <code>/proc/PID/status</code>. Each line is a bit mask of the signals with that disposition.</p>' +
      '<pre><code class="language-bash">grep -E "Sig(Cgt|Ign)" /proc/$$/status</code></pre>' +
      '<p>The output shows the caught and ignored masks for your shell. Each one is a hexadecimal number in which each bit stands for one signal. A process that ignores or catches SIGINT has the matching bit set in one of those lines, which explains why it did not stop when you pressed the key.</p>' +
      '</div>',
    keyTakeaways: [
      "The emulator sends the byte 0x03, and the line discipline turns it into SIGINT for the foreground process group when signal generation is on.",
      "Each process chooses the result: the default action ends it, a handler can run code, and an ignore setting makes the signal do nothing.",
      "A program killed by SIGINT reports 130 in $?, which is 128 plus 2.",
      "Raw mode, a handler, and a background job in a different process group are the three common reasons that Ctrl-C seems to do nothing."
    ],
    furtherReading: [
      { title: "termios(3) - Linux manual page", url: "https://man7.org/linux/man-pages/man3/termios.3.html" },
      { title: "signal(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/signal.7.html" },
      { title: "tty(4) - Linux manual page", url: "https://man7.org/linux/man-pages/man4/tty.4.html" }
    ]
  },
  "build-process-supervisor": {
    title: "Build: A Process Supervisor That Restarts on Crash",
    intuition: "<p>A supervisor is a small program that starts another program, watches its exit status, and starts it again if it fails. Real supervisors do much more, but the core loop is short. Building it forces you to use everything from this module: fork and wait to run the child, exit statuses to decide what happened, and a restart limit so a broken program does not loop forever. The reference solution is under thirty lines of bash.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>supervise.sh</code> in <code>/workspace</code>. It takes a maximum restart count as its first argument and the command to run as the remaining arguments. It runs the command in the foreground. If the command exits with status 0, the supervisor prints nothing extra, exits 0, and stops. If the command fails, the supervisor prints a line to standard error that says which restart it is about to make, waits a short time, and runs the command again. After the maximum number of restarts, it prints a final message and exits with the last status of the command.</p>' +
      '<p>The script must keep the exit status of the child, not the status of the echo or the sleep. It must not restart a command that succeeded. It must refuse to run without a command. These rules are small, but they are the place where most first attempts go wrong.</p>' +
      '<h2>Design decisions</h2>' +
      '<p>The supervisor runs the child directly, not through a string. Using the arguments as an array of words avoids quoting problems, and the child receives exactly the arguments you passed. The script saves the status right after the command runs, because every later command overwrites <code>$?</code>. The restart count lives in a plain variable, which the loop compares to the maximum before each new attempt.</p>' +
      '<p>A short pause between restarts keeps a crashing program from using all the CPU. The pause in this specification is a tenth of a second, which is short enough for a lab and long enough for a real program to show up as a repeated failure. A production supervisor would use an exponential backoff, which doubles the pause after each failure.</p>' +
      '<h2>What the solution must demonstrate</h2>' +
      '<p>A correct supervisor passes three simple tests. First, a command that succeeds on the first try runs once, and the supervisor exits 0. Second, a command that always fails is run exactly one more time than the maximum allows, and the supervisor exits with that command status. Third, the messages on standard error show the restart numbers in order, which lets you check the count without reading the code.</p>' +
      '<p>To test the second rule, use the command <code>false</code>, which always exits with status 1. With a maximum of two restarts, the program runs three times in total: once at the start and twice more. The supervisor then exits 1. The three attempts are visible as two restart messages followed by the final message.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference below is one way to satisfy the specification. It uses a function-free loop, a saved status, and a counter. Read it line by line, and compare each line with the rule it implements.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\n# usage: supervise.sh MAX_RESTARTS COMMAND [ARGS...]\nmax=$1; shift\nif [ "$#" -eq 0 ]; then echo "no command" &gt;&amp;2; exit 2; fi\nrestarts=0\nwhile true; do\n  "$@"\n  status=$?\n  if [ "$status" -eq 0 ]; then\n    exit 0\n  fi\n  if [ "$restarts" -ge "$max" ]; then\n    echo "giving up after $restarts restarts, status $status" &gt;&amp;2\n    exit "$status"\n  fi\n  restarts=$((restarts + 1))\n  echo "restart $restarts after status $status" &gt;&amp;2\n  sleep 0.1\ndone</code></pre>' +
      '<p>The first line after the shebang shifts the maximum off the argument list, so <code>"$@"</code> holds only the command. The check for an empty command runs before the loop. Inside the loop the command runs, its status is saved, and a zero status exits at once. The restart branch compares the counter to the maximum, and it either gives up with the last status or increments the counter and pauses.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Write the script before you test it. Then run it once with a command that succeeds, once with a command that fails, and once with no command. Each run shows a different branch of the code.</p></div>' +
      '<h2>Extensions to try</h2>' +
      '<p>Once the basic version works, you can extend it. Record each restart in a log file that is passed as an environment variable. Stop restarting when the child runs for longer than a set time, which tells the supervisor the failure was transient. Forward SIGTERM to the child so that stopping the supervisor also stops the program. Each change adds one rule, so test each one before you add the next.</p>' +
      '<h2>Hands-on: write and run the supervisor</h2>' +
      '<p>In the lab, create the script in <code>/workspace</code>, make it executable, and run it with a command that always fails. The messages go to standard error, which you can capture in a file for the check.</p>' +
      '<pre><code class="language-bash">bash supervise.sh 2 false 2&gt; supervise.log; echo "status $?"</code></pre>' +
      '<p>The log should contain two restart messages and one giving-up message. The status printed at the end is 1, because <code>false</code> exits with 1. Run the same script with <code>true</code> and check that the status is 0 with no restart messages at all.</p>' +
      '</div>',
    keyTakeaways: [
      "A supervisor runs the child, saves its exit status at once, and restarts it only when the status is nonzero.",
      "A restart limit makes the supervisor stop, and it exits with the last status of the child, not the status of its own messages.",
      "Pass the command as an array of words using quoted $@ so that arguments are not split or globbed.",
      "Test each branch separately: a command that succeeds, a command that fails until the limit, and a missing command."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Special Parameters", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "fork(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/fork.2.html" },
      { title: "wait(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/wait.2.html" }
    ]
  }
});
