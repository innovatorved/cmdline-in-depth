window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m11"] = Object.assign(window.MODULE_CONTENT["m11"] || {}, {
  "scheduling-with-cron": {
    title: "Scheduling with cron",
    intuition: "<p>Cron is a daemon that wakes up every minute, reads a set of tables, and runs the commands whose time has come. Each table line describes a schedule in five time fields followed by a command. Once you can read that one line format, you can schedule a backup, a cleanup, or a report without writing a loop that sleeps. The schedule lives in a file, so it survives reboots and can be reviewed like any other text.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What cron does</h2>' +
      '<p>The cron daemon, usually called crond, starts at boot and stays in the background. Each minute it checks the schedule tables of every user and the system directories, finds the entries that match the current minute, and starts their commands. The commands run without a terminal, with a minimal environment, and under the account that owns the table. Cron does not wait for the command to finish, so a slow job can overlap the next run unless the job guards against it.</p>' +
      '<p>Because cron reads plain files, a schedule is easy to review and to copy between machines. The same file can be checked with a text editor, a diff, or a script, and nothing needs to be running in memory to keep it.</p>' +
      '<h2>The five time fields</h2>' +
      '<p>Every crontab line starts with five fields, separated by spaces. They are, in order, minute, hour, day of month, month, and day of week. Each field can be a number, a range such as 1-5, a list such as 1,15, a step such as */10, or an asterisk, which means every value. Minutes run from 0 to 59, hours from 0 to 23, days of month from 1 to 31, months from 1 to 12, and days of week from 0 to 7, where both 0 and 7 mean Sunday.</p>' +
      '<p>The command follows the five fields after a single space. Everything after the fifth field up to the end of the line is the command, so it may contain spaces and redirections. The line below runs a backup script at 02:30 every day.</p>' +
      '<pre><code class="language-bash">30 2 * * * /usr/local/bin/backup.sh</code></pre>' +
      '<p>Read it aloud as follows: at minute 30, at hour 2, on any day of the month, in any month, on any day of the week. The asterisks are the same as the word every in each field.</p>' +
      '<h2>Steps and common schedules</h2>' +
      '<p>A step value divides a field into regular points. The field <code>*/15</code> in the minute position means minutes 0, 15, 30, and 45. The field <code>0-30/10</code> means minutes 0, 10, 20, and 30. Steps are the cleanest way to write a repeated schedule, and they are easier to verify than a long list.</p>' +
      '<p>Some schedules are common enough to remember. Every five minutes is <code>*/5 * * * *</code>. Every weekday at nine in the morning is <code>0 9 * * 1-5</code>. The first day of each month at midnight is <code>0 0 1 * *</code>. Writing a schedule and checking it against this list is a good way to catch an off-by-one mistake before it runs.</p>' +
      '<h2>Per-user tables and the system table</h2>' +
      '<p>Each user has a crontab, and the crontab command installs and lists that table. On Alpine the tables for busybox crond live in <code>/etc/crontabs</code>, one file per user, and the root table is the most important one. A user without privileges cannot read the root table, and cannot install a table for another account. The system also reads files in the directories under <code>/etc</code> named cron.hourly, cron.daily, and similar, whose scripts run on that schedule without a table line.</p>' +
      '<p>A per-user table runs as that user, so a user can schedule work for their own files without any privilege. The rest of this unit uses a file in /workspace to practice the syntax, because the lab does not run a cron daemon and does not let you install a table.</p>' +
      '<h2>Where the output goes</h2>' +
      '<p>Cron tries to send a command output to the owner of the table, usually by mail. Most systems do not have a working mail agent, so output is simply lost. The safe habit is to redirect both standard output and standard error to a log file that you control, and to write the log path in the crontab line itself.</p>' +
      '<pre><code class="language-bash">0 2 * * * /usr/local/bin/backup.sh &gt;&gt; /var/log/backup.log 2&gt;&amp;1</code></pre>' +
      '<p>The redirection is part of the command, so cron passes it to the shell. The double angle brackets append to the log rather than overwrite it, which keeps the history.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A line in a crontab is run by a shell, but that shell has a minimal PATH. Put full paths in the command, such as /bin/tar rather than tar, so that the job works the same way from cron as it does from your terminal.</p></div>' +
      '<p>A schedule is also a promise about load. Several jobs that all start at the top of the hour compete for the disk and the CPU at the same moment, and a slow backup that starts at 02:00 can still be running when a report starts at 02:00 too. Spread the jobs across different minutes, such as 02:05 and 02:20, so that each one has room to finish. A schedule that spreads the work is also easier to read in the log, because each job has its own time window.</p>' +
      '<p>Cron has no built-in way to stop two runs of the same job from overlapping. A script that may run longer than its interval can protect itself with a lock file that it creates at start and removes at exit, or with the flock utility from util-linux. Adding a guard like this turns a slow job into a skipped run rather than two copies of the same work.</p>' +
      '<h2>Hands-on: write a schedule file</h2>' +
      '<p>Write a file with one schedule line that runs every five minutes, and check its shape with grep. The lab checks the file, so the schedule itself does not run here.</p>' +
      '<pre><code class="language-bash">echo "*/5 * * * * /workspace/backup.sh" &gt; mycron\ncat mycron</code></pre>' +
      '<p>The file holds one line that starts with the step field, followed by the path of a script. A real crontab can hold many such lines, and each one is independent of the others. The next units cover the traps that show up when you write more than one line.</p>' +
      '</div>',
    keyTakeaways: [
      "A crontab line has five time fields for minute, hour, day of month, month, and day of week, followed by the command.",
      "Steps such as */15 and ranges such as 1-5 let you write repeated schedules in one field.",
      "Cron runs commands with a minimal environment and no terminal, so use full paths and redirect output to a log you control.",
      "The lab has no cron daemon, so schedules are practiced as files and checked by their shape."
    ],
    furtherReading: [
      { title: "crontab(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/crontab.5.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "crontab-syntax-and-pitfalls": {
    title: "crontab Syntax & Pitfalls",
    intuition: "<p>Most cron problems come from a small set of rules that are easy to forget: a percent sign ends the command, the environment is nearly empty, day of month and day of week combine with OR, and a missing newline at the end of the file can drop the last line. Each rule is simple once you know it. This unit lists the traps and shows how to write lines that avoid them.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The percent sign</h2>' +
      '<p>In a crontab, an unescaped percent sign in the command is special. Cron turns the first percent sign into a newline that is fed to the command as standard input, and any later percent signs become more newlines. The effect is that a date format such as <code>%Y-%m-%d</code> is cut apart and the command receives the wrong text. The fix is to escape every percent sign in the command with a backslash.</p>' +
      '<pre><code class="language-bash">0 0 * * * date +\\%Y-\\%m-\\%d &gt;&gt; /workspace/dates.log</code></pre>' +
      '<p>The backslashes tell cron to pass literal percent signs to date. Without them, the line would appear to run without error and would produce a broken log file. Test any command that contains a percent sign in a terminal first, and then escape it for the table.</p>' +
      '<h2>Day of month and day of week</h2>' +
      '<p>When both the day-of-month field and the day-of-week field are restricted, cron runs the job when either one matches. This is the surprising part. A line that says the thirteenth of the month, on a Friday, runs on every thirteenth and on every Friday. If you want a Friday that is the thirteenth, you must write the check in the command itself, for example by testing the date inside a script.</p>' +
      '<p>When one of the two fields is an asterisk, only the other one counts, which is the behavior most people expect. The OR rule only matters when both are restricted.</p>' +
      '<pre><code class="language-bash">0 6 1 * 1 /workspace/report.sh</code></pre>' +
      '<p>This line runs at 06:00 on the first of each month and also at 06:00 on every Monday, because the two restricted fields combine with OR. Many people read the line as the first Monday of the month, which is not what it says.</p>' +
      '<h2>The environment is minimal</h2>' +
      '<p>Cron gives each job a short list of environment variables. The PATH is usually only the system directories, the HOME variable is set to the owner home, and the rest of your shell environment is absent. A command that works in your terminal can therefore fail in cron with a message such as command not found. The fix is to use absolute paths for every program, and to set PATH in the table if the job needs more.</p>' +
      '<p>Many crontabs begin with a PATH line that lists the directories the jobs need. The line is read as an assignment, not as a schedule, so it has no time fields.</p>' +
      '<pre><code class="language-bash">PATH=/usr/local/bin:/usr/bin:/bin</code></pre>' +
      '<h2>Missing newline and extra spaces</h2>' +
      '<p>Cron reads a table line by line, and some implementations ignore the last line of a file that has no trailing newline. A crontab that looks correct can silently drop its final job. Always end the file with a newline, which is what the echo command does by default and what most editors add. Extra spaces between the fields are fine, but a tab or a space inside a field is not.</p>' +
      '<h2>Ranges, lists, and steps together</h2>' +
      '<p>You can combine the three forms, but a combination that looks clever is often wrong. A range with a step, such as <code>1-30/5</code>, means the values 1, 6, 11, 16, 21, 26 within the range. A list can hold ranges, such as <code>1-5,10</code>. The safest approach is to write one simple form per field and read the result aloud before you save the file.</p>' +
      '<p>Weekdays are a common place for a mistake. The field <code>1-5</code> means Monday through Friday, because Monday is 1 and Friday is 5. The field <code>5-1</code> is not a valid range, and most implementations reject it or run it wrongly.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A typo in a time field may not cause an error. The line may be accepted and then never run, or run at a time you did not intend. Check every new line by reading it back in plain English.</p></div>' +
      '<h2>Testing a line before you install it</h2>' +
      '<p>The simplest test is to run the command by hand, with the same environment you expect cron to provide. The env command with a minimal set of variables gives you a close approximation. The second test is to check the schedule with a tool that prints the next run times, which many systems provide for crontab files.</p>' +
      '<pre><code class="language-bash">env -i PATH=/usr/bin:/bin HOME="$HOME" date +%H:%M</code></pre>' +
      '<p>The command runs date with an almost empty environment. If it works here, it is much more likely to work from cron. Use the same pattern to test the command part of a crontab line.</p>' +
      '<p>Consider how a schedule behaves across a daylight saving change. Cron evaluates the table in the local time of the machine, so a job set for 02:30 may run twice or not at all on the night the clocks change. A job that must run exactly once per day should record the date it last ran and skip a second run on the same date.</p>' +
      '<p>Finally, keep crontab lines readable. A line with a long pipeline and several redirections is hard to read in the table, so move complex work into a script and put only the schedule and the script path in the table. The table then shows the timing at a glance, and the script can be reviewed, tested, and versioned separately.</p>' +
      '<h2>Hands-on: write lines that avoid the traps</h2>' +
      '<p>Write two crontab lines to files. The first is a dated log line that escapes its percent signs. The second runs a weekday job at 09:00 and uses a range for the weekdays.</p>' +
      '<pre><code class="language-bash">echo "0 0 * * * date +\\%Y-\\%m-\\%d &gt;&gt; /workspace/dates.log" &gt; dated.cron\necho "0 9 * * 1-5 /workspace/report.sh" &gt; weekday.cron\ncat dated.cron weekday.cron</code></pre>' +
      '<p>The first file must contain escaped percent signs, and the second must contain the range 1-5 in the weekday field. Read both files back to be sure the backslashes and the spaces are where you expect them.</p>' +
      '</div>',
    keyTakeaways: [
      "An unescaped percent sign in a crontab command becomes a newline, so escape each one with a backslash.",
      "When both day of month and day of week are restricted, cron runs the job when either one matches.",
      "Cron runs with a minimal environment, so use absolute paths and test a line with env -i before installing it.",
      "Always end a crontab file with a newline, and read every new time field back in plain English."
    ],
    furtherReading: [
      { title: "crontab(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/crontab.5.html" },
      { title: "env(1) - GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "one-off-and-delayed-jobs": {
    title: "One-Off and Delayed Jobs",
    intuition: "<p>Not every job repeats. Sometimes you want a command to run once, in an hour, after a server has finished booting, or when the load drops. Cron is the wrong tool for that, and a loop with sleep is fragile. Tools such as at and batch are built for one-off work, and the shell gives you simpler building blocks for short delays. This unit covers those building blocks, the timeout command that limits a job, and the trade-offs you accept with each.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Three kinds of delay</h2>' +
      '<p>A delayed job waits for a time, a condition, or an event before it runs. A timed job starts at a specific moment, such as 18:00 tomorrow. A conditional job starts when the system load is low, which is what batch is for. An event job starts after another command finishes. The shell can express the second and third kinds with wait and with &amp;&amp;, while cron and at express the first kind with a clock.</p>' +
      '<p>The choice matters because each tool has a different failure mode. A job tied to a clock is missed if the machine is off at that moment, unless the tool catches up. A job started in the background of your shell is lost when the shell exits, unless you protect it as the nohup lesson showed.</p>' +
      '<h2>The at command</h2>' +
      '<p>The at command reads a job from standard input and runs it at a time you give. It keeps the job in a queue that is managed by a daemon, so the job survives your logout. Typical usage is at followed by a time such as now plus five minutes, or 18:00. The batch command is related, and it runs a job when the load average drops below a threshold.</p>' +
      '<p>The at command is not installed on this lab machine, and the daemon that runs its queue is not running either. On a system that has it, you can ask at to list the queue with atq. The usual reason for a missing at is that minimal images leave it out, so check with command -v before you rely on it.</p>' +
      '<pre><code class="language-bash">command -v at || echo "at is not installed here"</code></pre>' +
      '<h2>Delay in the shell</h2>' +
      '<p>A subshell with a sleep can run a command later, without any scheduler. The parentheses create the child, sleep waits, and the command runs when the sleep ends. The ampersand moves the whole group to the background, so the terminal is free for other work.</p>' +
      '<pre><code class="language-bash">(sleep 2; echo later &gt; later.txt) &amp;\nwait\ncat later.txt</code></pre>' +
      '<p>The wait builtin blocks until the background group has finished, which makes the example deterministic. Without the wait, the cat would run before the file exists. The pattern is fine for a short delay in a script, but it ends when the shell exits, so it is not a substitute for a scheduler.</p>' +
      '<h2>Limiting a job with timeout</h2>' +
      '<p>The timeout command runs another command and stops it after a time limit. If the limit is reached, it sends a signal, which is SIGTERM by default, and it exits with status 124. The status is a useful signal in its own right, because a script can distinguish a job that timed out from one that failed.</p>' +
      '<pre><code class="language-bash">timeout 2 sleep 10; echo "status=$?"</code></pre>' +
      '<p>The sleep is set to run for ten seconds, but timeout stops it after two. The status line prints 124, which means the command was cut short. Use timeout for any job that might hang, such as a network request, so that one stuck command does not block the rest of a schedule.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>timeout can send a different signal with the -s option, and it can send KILL after a grace period with -k. A program that catches SIGTERM may need the stronger signal to stop, which the signals lesson of the previous module described.</p></div>' +
      '<h2>Reporting that a delayed job ran</h2>' +
      '<p>A one-off job should leave a record that it ran and how it ended. The simplest record is a line in a log file that includes the status. Write the log line in the same command, so that the record exists even when the job fails partway. This is the same habit as the cron redirection in the previous unit, applied to a single job.</p>' +
      '<h2>Choosing a tool</h2>' +
      '<p>Use cron for a repeated job with a fixed schedule. Use at for one job at a set time on a system that has it. Use a backgrounded subshell with a wait for a short delay inside a script. Use timeout to put a limit on any command that might not finish. Use batch when the job should run only when the machine is idle. The right answer is usually the one with the fewest moving parts that still survives the events you care about.</p>' +
      '<p>A delayed job also needs a plan for failure. If the delay is long, the machine may reboot before the job runs, and an in-memory sleep is lost with it. For work that must happen after a reboot, a scheduled entry that the system reads at boot is the right tool, while a subshell is only for work that is short enough to finish in the same session. Decide which case you are in before you write the job, because the two cases need different tools.</p>' +
      '<p>Timeouts need the same care. A timeout that is too short kills good work, and a timeout that is too long hides a hang until the schedule has already slipped. Measure a typical run first, and set the limit at a comfortable multiple of that time. Record the limit in the script next to the timeout call, so that the next person who reads the job knows why it is set to that value.</p>' +
      '<h2>Hands-on: delay and limit</h2>' +
      '<p>Run a delayed write and a timed-out sleep, and save the results in files. The first file proves that the delayed job ran, and the second records the exit status of the limited job.</p>' +
      '<pre><code class="language-bash">(sleep 1; echo delayed &gt; delayed.txt) &amp;\nwait\ntimeout 1 sleep 5; echo "status=$?" &gt; timeout.txt\ncat delayed.txt timeout.txt</code></pre>' +
      '<p>The file delayed.txt holds one word, and timeout.txt holds the status line. The status should be 124. Those two results are the pattern to check whenever you write a one-off job.</p>' +
      '</div>',
    keyTakeaways: [
      "at and batch run one-off jobs from a managed queue, but this lab machine has neither at nor its daemon.",
      "A subshell with sleep, followed by wait, runs a short delayed command inside a script.",
      "timeout stops a command after a limit and exits with status 124, which lets a script tell a timeout from a failure.",
      "Choose the tool with the fewest moving parts that still survives the events you care about."
    ],
    furtherReading: [
      { title: "timeout(1) - GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "at(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/at.1.html" },
      { title: "Bash Reference Manual: Lists of Commands", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "case-how-the-dynamic-linker-loads": {
    title: "System Deep-Dive: How the Dynamic Linker Loads a Program",
    intuition: "<p>When you type a command, the kernel does not run the program directly. It maps the program file, notices that the file names an interpreter, and starts the dynamic loader first. The loader then finds every shared library the program needs, maps them, resolves the symbols that connect them, and finally jumps to the program entry point. This case follows those steps for a single run of ls, so that a loader error or a slow start makes sense.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The problem</h2>' +
      '<p>A program starts quickly, but a few of them start slowly, and some fail at launch with a message about a missing shared object. Both problems happen before the program runs its own code, so they are invisible to a debugger attached at main. To understand them, you need to follow the work the kernel and the loader do between the execve call and the first line of the program. This case uses ls on the lab machine as the example.</p>' +
      '<h2>Step one: the kernel reads the header</h2>' +
      '<p>The execve system call opens the file and reads its header. An ELF file starts with a fixed header that names the type of the file and its entry point, and a program header table that describes the segments to map. The kernel also looks for a segment called the interpreter, which holds the path of the dynamic loader. For a dynamic program, that path is the loader, not the program.</p>' +
      '<pre><code class="language-bash">file /bin/ls</code></pre>' +
      '<p>The output names the type of the file and says it is dynamically linked. The interpreter path is recorded in the file itself, and the kernel uses it to decide what to run first. A statically linked program has no interpreter, and the kernel jumps to its entry point directly.</p>' +
      '<h2>Step two: the kernel starts the loader</h2>' +
      '<p>The kernel maps the program segments into the new address space and then maps the loader. It places the program arguments and environment on the stack, and it starts execution at the loader entry point, not at the program. From this point, the loader is the first code that runs in the process, and it runs with the same PID that execve kept.</p>' +
      '<h2>Step three: the loader finds the libraries</h2>' +
      '<p>The loader reads the dynamic section of the program, which lists the names of the libraries it needs. For each name, it searches the embedded RPATH and RUNPATH directories, the LD_LIBRARY_PATH variable, and then the configured system directories. The first match is mapped into memory. The loader then looks at each library in turn, because a library can need others, and it builds the complete list.</p>' +
      '<pre><code class="language-bash">ldd /bin/ls</code></pre>' +
      '<p>The ldd output is the list the loader built, shown with the path where each library was found. On this machine the loader is the musl loader, and the C library it provides is part of the same file. The order of the lines shows the order of discovery, which is useful when two copies of a library exist.</p>' +
      '<h2>Step four: relocation and symbol resolution</h2>' +
      '<p>A shared library does not know the address where it will be mapped, so the loader adjusts the code and data that refer to addresses. This process is called relocation. The loader also resolves symbols, which are names such as the function that prints a string. A call from the program to a library function is bound to the address of the function in the library that provides it.</p>' +
      '<p>Binding can be done at load time or at the first call. Lazy binding delays the work until a function is used, which speeds up the start. Some hardened programs choose eager binding, so that every symbol is resolved at start and a missing one fails at once.</p>' +
      '<h2>Step five: run initializers and jump to main</h2>' +
      '<p>Before control reaches the program, the loader runs the constructor functions of each library, in dependency order. The C library uses this step to set up its state. Only then does the loader jump to the program entry point, which calls main. The program sees its arguments, its environment, and a working C library.</p>' +
      '<h2>Where the time goes</h2>' +
      '<p>A slow start usually spends its time in relocation, in searching many directories for a library, or in reading many files from a cold disk. A failure at start usually happens in the search step, and the loader prints the name of the library it could not find. Both costs grow with the number of libraries, which is why a program that links many optional libraries starts more slowly than one that does not.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a program fails at start with a loader error, compare the missing name with the output of ldd for that program. The name is the library the search could not satisfy, and the fix is to make it visible on the search path.</p></div>' +
      '<h2>What to check when a program will not start</h2>' +
      '<p>Start with the interpreter line from file, then list the libraries with ldd, and look for the word not found. Check the runpath and LD_LIBRARY_PATH if the library exists somewhere else on disk. Finally, read the loaded libraries of a running process from its maps file, because that shows what the loader actually mapped.</p>' +
      '<pre><code class="language-bash">grep -c "\\.so" /proc/$$/maps</code></pre>' +
      '<p>The command counts the shared objects that the current shell has mapped. A running process shows its real libraries, which is the ground truth when the static view from ldd is not enough.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel reads the ELF interpreter path and starts the dynamic loader first, with the same PID that execve kept.",
      "The loader searches embedded RPATH and RUNPATH directories, LD_LIBRARY_PATH, and then the system directories, and maps each library it finds.",
      "Relocation and symbol binding connect the program to the library code before main runs.",
      "A loader failure names the missing library, and /proc/PID/maps shows what a running process actually loaded."
    ],
    furtherReading: [
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "ld.so(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/ld.so.8.html" },
      { title: "elf(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/elf.5.html" }
    ]
  },
  "build-backup-rotator": {
    title: "Build: A Scheduled Backup Rotator",
    intuition: "<p>A backup job that runs on a schedule needs two things: it must create a new archive each run, and it must delete old archives so the disk does not fill up. A rotator does both in one short script. It keeps the newest N archives, removes the rest, and leaves the directory in a predictable state. This build combines the tools from this module, including tar, the file sorting you have seen, and the job schedules from the cron units, into one reusable command.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>rotate.sh</code> in <code>/workspace</code>. It takes three arguments: the source directory to back up, the destination directory that holds the archives, and the number of archives to keep. Each run creates one new gzip-compressed tar archive in the destination, named with a time stamp that includes nanoseconds, so two runs in the same second do not overwrite each other. After the new archive is written, the script keeps the newest N archives and deletes the older ones.</p>' +
      '<p>The script must check its arguments and exit with status 2 when they are missing. It must exit with a nonzero status if the archive cannot be written, and it must not delete anything in that case. Those two rules protect the existing backups when something goes wrong.</p>' +
      '<h2>Design decisions</h2>' +
      '<p>The name carries the time, so the newest archive is also the last one in a sorted list. Sorting by name is therefore enough to decide which archives are old, and the script needs no database. The nanoseconds field keeps the names unique even for rapid runs. A GNU date that supports the N format is needed for this, which the lab provides.</p>' +
      '<p>Deleting is the risky step, so the script creates the new archive first and deletes only after tar has returned success. If tar fails, the script exits before the deletion loop, and every older backup stays in place. This ordering is the most important property of the design.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference below is one way to meet the specification. It is short enough to read in one pass, and each block corresponds to a rule above.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\n# usage: rotate.sh SOURCE_DIR DEST_DIR KEEP\nif [ "$#" -ne 3 ]; then echo "usage: rotate.sh SOURCE DEST KEEP" &gt;&amp;2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p "$dest" || exit 1\nname="backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz"\ntar -czf "$dest/$name" -C "$src" . || exit 1\ni=0\nfor f in $(ls -1 "$dest"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ "$i" -gt "$keep" ]; then rm -f -- "$f"; fi\ndone</code></pre>' +
      '<p>The first block checks the argument count and exits with status 2 when it is wrong. The second block creates the destination and writes the archive, and it stops with status 1 if either step fails, before any deletion. The loop sorts the archive names in reverse, so the newest comes first, and it removes every archive after the first N.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>The loop relies on archive names without spaces, which the time-stamp format guarantees. If you change the naming scheme, test the loop with a name that contains a space before you schedule the script.</p></div>' +
      '<h2>Scheduling the rotator</h2>' +
      '<p>To run the rotator every night, add a crontab line that calls it with full paths and a log file, as the cron units described. The line runs at 03:00 and keeps the newest seven archives. Write the line and read it back, but do not install it in this lab, because the lab has no cron daemon.</p>' +
      '<pre><code class="language-bash">0 3 * * * /workspace/rotate.sh /workspace/data /workspace/backups 7 &gt;&gt; /workspace/rotate.log 2&gt;&amp;1</code></pre>' +
      '<h2>Testing the rotator</h2>' +
      '<p>Test the script on a small source directory first. Run it several times, with a short pause between runs so the time stamps differ, and count the archives in the destination. With a keep value of 2, three runs should leave exactly two archives. Then run it once with the wrong number of arguments and confirm that it exits with status 2 and deletes nothing.</p>' +
      '<pre><code class="language-bash">mkdir -p src &amp;&amp; echo data &gt; src/a.txt\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2\nls backups | wc -l</code></pre>' +
      '<p>The final count is 2. The checks in the lab repeat this test in a fresh directory, so the number of archives is the signal that the rotation works.</p>' +
      '<h2>Extensions to consider</h2>' +
      '<p>A production rotator would verify each archive with tar -tzf before deleting old ones, write its log lines with a time stamp, and refuse to run if another copy is already active. Each of these is a small addition, and each one should be tested with the same counting method as the base version.</p>' +
      '<h2>Hands-on: write and run the rotator</h2>' +
      '<p>Create rotate.sh with the reference logic, prepare the source directory, and run the rotator three times with keep set to 2. Then count the archives. The lab checks the count and the script, so the count must be exactly two.</p>' +
      '</div>',
    keyTakeaways: [
      "The rotator creates the new archive first, and it deletes older archives only after tar returns success.",
      "Time-stamped archive names sort chronologically, so sorting in reverse finds the newest N without a database.",
      "Check the argument count and exit with status 2 when it is wrong, so the script never deletes with bad input.",
      "Test a rotator with repeated runs and a count of the results before you schedule it."
    ],
    furtherReading: [
      { title: "GNU tar Manual", url: "https://www.gnu.org/software/tar/manual/tar.html" },
      { title: "GNU Coreutils Manual: date", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  }
});
