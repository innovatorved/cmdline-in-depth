window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m11"] = Object.assign(window.MODULE_CONTENT["m11"] || {}, {
  "package-managers-apk-and-apt": {
    title: "Package Managers: apk and apt",
    intuition: "<p>A package manager is a database plus a set of rules. The database records which files belong to which package, which versions are installed, and which other packages each one needs. The tool uses that database to install, upgrade, and remove software without leaving orphaned files behind. Alpine uses apk, Debian and Ubuntu use apt on top of dpkg, and the ideas are the same. Once you know where the database lives, you can answer most questions about installed software without a network connection.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a package manager keeps</h2>' +
      '<p>A package is an archive of files plus metadata. The metadata includes a name, a version, an architecture, a list of dependencies, and often a list of the files it installs. The package manager keeps a local copy of that metadata for everything installed on the machine. It also keeps an index of the packages available from remote repositories, so it can find an update or a dependency that is not yet on disk.</p>' +
      '<p>Those two pieces explain most of the behavior you see. The installed database answers questions about this machine. The repository index answers questions about what could be installed. A command that changes the system needs both, and a command that only reads the installed database can work offline.</p>' +
      '<h2>apk on Alpine</h2>' +
      '<p>Alpine Linux uses <code>apk</code>. Its main subcommands are <code>add</code> to install, <code>del</code> to remove, <code>upgrade</code> to update, and <code>info</code> to query. Repositories are listed in <code>/etc/apk/repositories</code>. Installing and removing need administrative rights, so an ordinary user runs only the query commands.</p>' +
      '<p>The installed database is a plain text file, <code>/lib/apk/db/installed</code>. Each package is a block of lines. A line that starts with <code>P:</code> gives the package name, a <code>V:</code> line gives its version, an <code>A:</code> line gives the architecture, and an <code>S:</code> line gives the compressed size. You can read the block for one package directly, which is useful when a query command is not available.</p>' +
      '<pre><code class="language-bash">grep -c "^P:" /lib/apk/db/installed\ngrep -A1 "^P:bash$" /lib/apk/db/installed</code></pre>' +
      '<p>The first command counts the installed packages, one <code>P:</code> line each. The second prints the name line for bash and the line after it, which holds the version. The output is the same for every user, and it needs no network.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Some apk query subcommands consult the repository index, and when the machine has no network they print a warning about fetching it. Read the local database when you only need facts about installed software. Keep the repository commands for machines that are online and that you are allowed to change.</p></div>' +
      '<h2>apt on Debian and Ubuntu</h2>' +
      '<p>Debian and Ubuntu use <code>apt-get</code> and <code>apt</code> for the same kinds of work, with <code>dpkg</code> underneath as the low-level tool that unpacks a single package. The installed database is <code>/var/lib/dpkg/status</code>, which has a similar block format. The <code>dpkg -S</code> command finds the package that owns a file, and <code>dpkg -L</code> lists the files of a package. Those two commands answer the questions you usually ask of apk.</p>' +
      '<p>This course machine uses apk, so the commands above are the ones you can run. The apt commands are described here so that you recognize them on other systems. A command written for one distribution rarely runs unchanged on another, because the package names, the repository layout, and the database paths differ.</p>' +
      '<h2>Ownership: which package owns this file</h2>' +
      '<p>The most useful question to ask about a file is which package installed it. If a file is missing or changed, you need to know whether the package manager put it there, so that you can reinstall the package rather than guess. On Alpine the answer comes from the <code>F:</code> and <code>R:</code> lines of the installed database, where a directory line is followed by file lines. On Debian the same question is answered by <code>dpkg -S</code>.</p>' +
      '<p>You can find the package for bash in the database by reading its block. Its files are listed below its header, which is useful when you want to know what a package has placed on disk.</p>' +
      '<pre><code class="language-bash">grep -A3 "^P:bash$" /lib/apk/db/installed</code></pre>' +
      '<p>The block contains a few header lines, and the file lists appear further down. The exact lines depend on the package version, so read them in the lab instead of memorizing them.</p>' +
      '<p>It helps to think of the installed database as a ledger that the package manager writes to in a single careful step. When you install a package, the manager adds its file list, its version, and its dependency links in one transaction. When you remove one, it removes the entries in the reverse order. A half-finished change leaves the ledger inconsistent, which is why package managers take a lock while they work and why a second command may wait or refuse to run. If you find a lock file left behind after an interrupted run, do not delete it until you have checked that no manager process is still running.</p>' +
      '<p>Version numbers deserve a note too. A version such as 5.3.9-r1 has two parts: the upstream version of bash and a revision number that the Alpine maintainers add when they rebuild the package. Two installed packages with the same upstream version but different revisions are not the same build, so compare the whole string when you check whether a fix is present.</p>' +
      '<h2>Dependencies and why removal is safe</h2>' +
      '<p>A package can depend on other packages, and the package manager refuses to remove a package that other installed packages need. That is the reason a removal may report that a second package must go too. The database records each dependency, so the manager can answer the question before it changes anything. Reading the database gives you the same picture, although you will need to follow the links by hand.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Before you remove a package on a real system, ask the manager what depends on it. The answer is cheaper than repairing a system that lost a library it needed.</p></div>' +
      '<h2>Hands-on: read the installed database</h2>' +
      '<p>Work through the database from the outside in. Count the packages, read the block for one package, and then save the count and the bash version to files. The checks in the lab read those files, so run the commands in /workspace.</p>' +
      '<pre><code class="language-bash">grep -c "^P:" /lib/apk/db/installed &gt; count.txt\ngrep -A1 "^P:bash$" /lib/apk/db/installed &gt; bash-pkg.txt\ncat count.txt bash-pkg.txt</code></pre>' +
      '<p>The first file holds one number, which is the count of installed packages. The second holds the package name and the line that starts with <code>V:</code>. Together they give you a small, offline inventory of the machine, which is the first step of most package investigations.</p>' +
      '</div>',
    keyTakeaways: [
      "A package manager keeps an installed database and a repository index, and the two answer different questions.",
      "On Alpine, /lib/apk/db/installed is a plain text file in which each P: line starts a package block with its V: version.",
      "Some apk query commands consult the repository index, so read the installed database when the machine is offline.",
      "dpkg -S and dpkg -L answer the ownership and file-list questions on Debian and Ubuntu."
    ],
    furtherReading: [
      { title: "Alpine Linux package management (apk)", url: "https://wiki.alpinelinux.org/wiki/Alpine_Package_Keeper" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "installing-from-source": {
    title: "Installing from Source: configure, make & install",
    intuition: "<p>Some software is not packaged for your system, or the packaged version is too old. In that case you can build it from its source code, which is the usual route for open-source C programs. The classic sequence is configure, make, and make install. Configure checks the machine and writes a build recipe, make compiles according to that recipe, and install copies the results into place. Each step is separate, so you can read the output of each one and stop when something does not fit.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Why build from source</h2>' +
      '<p>A package manager is the preferred way to install software, because it tracks files, versions, and dependencies. Building from source is what you do when no package exists, when you need a patched version, or when you want a build with particular options. You take on the work the package maintainer normally does: finding the dependencies, choosing the options, and placing the files. The trade-off is that the package manager no longer knows about the files you install, so you must keep track of them yourself.</p>' +
      '<h2>The three steps</h2>' +
      '<p>Most projects that use the GNU build system follow the same three steps. The first is <code>./configure</code>, a script generated by autoconf. It inspects the compiler, the libraries, and the headers on the machine, and it writes a file called Makefile that records what it found. The second is <code>make</code>, which reads the Makefile and runs the compiler on each source file in the right order. The third is <code>make install</code>, which copies the built programs, libraries, and documentation to the install location.</p>' +
      '<p>A common shape for the whole process is shown below. It is a sketch for a real project, not a command to run on this machine, which has no compiler and no source tree to build.</p>' +
      '<pre><code class="language-bash">./configure --prefix="$HOME/.local"\nmake\nmake install</code></pre>' +
      '<p>The <code>--prefix</code> option sets the top of the install tree. With a prefix inside your home directory, the files go into <code>$HOME/.local/bin</code> and the other standard subdirectories, and you need no administrative rights. Without a prefix, the default is usually <code>/usr/local</code>, which requires root.</p>' +
      '<h2>Reading configure output</h2>' +
      '<p>Configure prints a long list of checks, such as whether a C compiler works, whether a header exists, and which version of a library it found. The last lines are the most useful. A failed check that the project requires ends the run with an error message that names the missing item. The fix is almost always to install the named development package and run configure again.</p>' +
      '<p>To see the options a project accepts, read its help text rather than its documentation. The option list is generated from the same script that performs the checks, so it is the authoritative list for that version.</p>' +
      '<pre><code class="language-bash">./configure --help | head -n 20</code></pre>' +
      '<h2>Make and parallel builds</h2>' +
      '<p>The make program decides what to rebuild by comparing the time stamps of the source files with the time stamps of the outputs. A file is rebuilt only when its source is newer than the object file that came from it. This is why a second run of make after a small change is fast. The <code>-j</code> option runs several compile steps at once, which speeds up large builds on machines with several cores. The number after <code>-j</code> is the count of jobs, and <code>-j</code> alone asks for as many as the make program allows.</p>' +
      '<p>A dry run prints the commands that make would run without running them. The <code>-n</code> option is the safe way to inspect a build you did not write.</p>' +
      '<pre><code class="language-bash">make -n | head -n 5</code></pre>' +
      '<h2>Install, uninstall, and tracking</h2>' +
      '<p>The install step copies files, and it does not record them anywhere that the package manager can read. If you want to remove the software later, you must either run an uninstall target that the project provides, or keep a list of the files it installed. A simple habit is to install into a dedicated prefix directory, so that removing the software means removing that one directory. Another useful habit is to keep the build directory around until the install is verified.</p>' +
      '<p>The DESTDIR variable makes make install copy into a staging directory instead of the real prefix. Package builders use it so that they can capture the exact files before they move them into place.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not run make install as root for software you have not read. The install step writes to system directories, and a bad install script can overwrite files that the package manager owns.</p></div>' +
      '<p>Source builds also depend on the environment in ways that a package hides from you. The configure script records the compiler flags, the library paths, and the optional features it found, and it stores them in the generated files. If you change the machine, such as by installing a new library, run configure again so the recipe matches the machine. A stale Makefile is a common cause of a build that succeeds but produces a program that fails at run time.</p>' +
      '<p>Before a build, it is worth reading the README and the install notes that ship with the source. Many projects list the required libraries and the minimum versions, and those notes are usually more accurate than the error messages from a failed configure run. Keep the source tarball and its checksum next to the build, so that you can prove later which source produced which program.</p>' +
      '<h2>This lab machine</h2>' +
      '<p>The lab does not have make, a C compiler, or a source tree, so you cannot run the build in it. The lab does have the tools that the build steps rely on, such as the shell, the file utilities, and the library inspection tools that the next unit covers. The hands-on part of this unit asks you to write the build plan as a file and to check whether make is installed, so you can see the answer for yourself.</p>' +
      '<h2>Hands-on: write a build plan</h2>' +
      '<p>Write the three build commands into a plan file, in the order they must run. Then test whether make exists on this machine and save the answer.</p>' +
      '<pre><code class="language-bash">printf "%s\\n" "./configure --prefix=$HOME/.local" make "make install" &gt; plan.txt\nif command -v make &gt;/dev/null 2&gt;&amp;1; then echo yes; else echo no; fi &gt; make.txt</code></pre>' +
      '<p>The file <code>plan.txt</code> lists the three steps in order, and <code>make.txt</code> holds yes or no. The answer for this lab is no, which is the reason you cannot run the build here.</p>' +
      '</div>',
    keyTakeaways: [
      "The classic build is ./configure to write a Makefile, make to compile, and make install to copy the results.",
      "Use --prefix inside your home directory to install without root, and read configure --help for the real option list.",
      "make rebuilds only files whose sources are newer than their outputs, and make -n prints the commands without running them.",
      "Software installed by make install is not tracked by the package manager, so keep a separate prefix to make removal easy."
    ],
    furtherReading: [
      { title: "GNU Make Manual", url: "https://www.gnu.org/software/make/manual/make.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "shared-libraries-and-ldd": {
    title: "Shared Libraries & ldd",
    intuition: "<p>Most programs do not carry their own copy of the C library or the other common code they use. They list the shared libraries they need, and a dynamic loader finds those libraries and maps them into the process before the program starts. The <code>ldd</code> command shows that list. When a program fails with a message about a missing shared object, the list tells you exactly which file the loader could not find, which is faster than guessing.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Static and dynamic linking</h2>' +
      '<p>When a program is linked statically, all of its library code is copied into the executable file, and the program can run without any other library present. When a program is linked dynamically, the executable records the names of the shared libraries it needs, and the loader connects them at startup. Dynamic linking saves disk space and memory, because many programs can share one copy of a library in memory. It also means that a program depends on the libraries that exist on the machine where it runs.</p>' +
      '<p>Most of the programs in a Linux system are dynamically linked. You can tell by reading the first bytes of the file with the file command, which names the interpreter for dynamic binaries.</p>' +
      '<pre><code class="language-bash">file /bin/ls</code></pre>' +
      '<p>The output says the file is an ELF executable and that it is dynamically linked, and it names the interpreter. The interpreter is the dynamic loader itself, and on this machine it is the musl loader for aarch64.</p>' +
      '<h2>What ldd shows</h2>' +
      '<p>The <code>ldd</code> program prints the shared libraries that a dynamic executable would load, and where each one was found. It does this by asking the loader to resolve the dependencies. Each line has a library name, an arrow, the path where it was found, and a load address. A line with only a path, starting with a slash, is the loader itself.</p>' +
      '<pre><code class="language-bash">ldd /bin/ls</code></pre>' +
      '<p>The output lists the C library and the loader, which are the two libraries almost every program needs. On this machine the loader is <code>/lib/ld-musl-aarch64.so.1</code>, because the Alpine base uses the musl C library. A Debian or Ubuntu system would show glibc instead. The format is the same either way.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>ldd works by running the program loader with special settings, and on some systems it can execute the program. Do not run ldd on a binary you do not trust. Use objdump or readelf for untrusted files, when those tools are installed.</p></div>' +
      '<h2>Where the loader looks</h2>' +
      '<p>The loader searches a fixed set of directories, in an order that is easy to state. First come directories embedded in the program as an RPATH, when the program has one and no RUNPATH. Then come the directories in the LD_LIBRARY_PATH environment variable, then directories embedded as a RUNPATH, then the system library directories listed in the loader configuration, and finally the default library directories. The first match wins. That order explains why setting LD_LIBRARY_PATH can change which copy of a library a program uses, and why doing so is a common source of confusion.</p>' +
      '<p>Setting LD_LIBRARY_PATH is a quick test, but it is a poor permanent fix. It affects every program started from that shell, and it bypasses the normal rules of the system. The better habit is to install the library where the loader already looks, or to set a runpath when you build the program.</p>' +
      '<h2>A missing library</h2>' +
      '<p>When a library is missing, ldd prints a line that says not found in place of a path. That line is the answer to the question that caused the program to fail. The usual fixes are to install the package that provides the library, to correct the path in LD_LIBRARY_PATH, or to rebuild the program against the library that is actually installed.</p>' +
      '<p>A program that fails at startup with a loader error usually prints the name of the missing file. You can confirm the diagnosis by comparing that name with the output of ldd for the same program.</p>' +
      '<p>Two details trip people up. The first is that the loader search order applies to every library, including those that other libraries load. A library can be found through a path that you did not expect, because the directory that holds it was listed in a runpath baked into a different program. The second is that the same library name can refer to different files on different machines, and only the path shown by ldd tells you which one a program will use. When you debug a library problem, record the full path, not only the name.</p>' +
      '<p>A program that works in your terminal but fails under a service often has a different environment. The service may not set LD_LIBRARY_PATH, may run with a different working directory, or may use a different user with different file permissions. Compare the environment of the two runs before you change the libraries, because the cause is usually an environment difference rather than a missing file.</p>' +
      '<h2>Libraries in a running process</h2>' +
      '<p>The loaded libraries are not only visible through ldd. A running process maps them into its address space, and the kernel records the mappings in <code>/proc/PID/maps</code>. Reading that file shows the libraries for one live process, including any that were loaded later with the dlopen call, which ldd cannot see.</p>' +
      '<pre><code class="language-bash">grep -c "\\.so" /proc/$$/maps</code></pre>' +
      '<p>The command counts the mappings in your shell whose name contains .so, which is the usual suffix of a shared object. The count varies, but it is never zero for a bash process, because bash loads its own libraries at startup.</p>' +
      '<h2>Hands-on: inspect the loader</h2>' +
      '<p>Save the library list of two programs in files. The first is ls, and the second is bash, which is a larger program with more dependencies. Compare the two outputs afterward.</p>' +
      '<pre><code class="language-bash">ldd /bin/ls &gt; ldd-ls.txt\nldd /bin/bash &gt; ldd-bash.txt\nwc -l ldd-ls.txt ldd-bash.txt</code></pre>' +
      '<p>The line counts show how many libraries each program needs. Open the files and look for the loader line in each, which is the one that starts with a slash and has no arrow.</p>' +
      '</div>',
    keyTakeaways: [
      "A dynamically linked program lists its shared libraries, and the dynamic loader maps them in before the program starts.",
      "ldd prints each needed library and the path where the loader found it, and a line that says not found names a missing library.",
      "The loader searches embedded RPATH and RUNPATH directories, LD_LIBRARY_PATH, and then the configured system directories, and the first match wins.",
      "/proc/PID/maps shows the libraries that a live process has mapped, including those loaded later by dlopen."
    ],
    furtherReading: [
      { title: "ld.so(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/ld.so.8.html" },
      { title: "proc(5) - Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "init-systems-and-services": {
    title: "Init Systems & Services",
    intuition: "<p>The first process the kernel starts is PID 1, and it is responsible for starting everything else. That process is the init system. It runs the boot scripts, starts the services that should run all the time, restarts them when they fail, and stops them at shutdown. Different distributions use different init systems, but they answer the same questions: what runs at boot, in what order, and who restarts it when it dies.</p>",
    content: '<div class="lesson-content">' +
      '<h2>PID 1 and its duties</h2>' +
      '<p>The kernel does very little on its own after it starts. It hands control to a single program, which it runs as PID 1. That process must start the rest of the system, and it must also collect the orphaned processes that other programs leave behind, as the process lessons in the previous module explained. The init system does both jobs, and everything else on the machine is a descendant of it.</p>' +
      '<p>Init systems differ in how they describe the work. The oldest design, System V init, reads a table file and runs each line in turn. Modern systems such as systemd describe each service with a unit file and track its processes as a group. Alpine uses OpenRC, which uses small shell scripts that are run by a dependency-aware supervisor. The concepts are the same, and only the file formats differ.</p>' +
      '<h2>inittab: the table format</h2>' +
      '<p>The inittab format is simple enough to read in full. Each line has four colon-separated fields: an identifier, the run levels it applies to, an action, and the command to run. Actions such as sysinit run once at boot, and respawn runs the command again whenever it exits. Respawn is how a console login program stays available.</p>' +
      '<p>This course machine uses a short inittab. You can read it directly, and it is a useful model of how init works.</p>' +
      '<pre><code class="language-bash">grep -v "^#" /etc/inittab | grep -v "^$" | head -n 6</code></pre>' +
      '<p>The lines show the one-time startup tasks marked sysinit and the commands marked respawn. The first field of each line is empty in many entries, which is normal for the simple form of the table. The fields are easy to recognize once you know their order.</p>' +
      '<h2>Services and their controls</h2>' +
      '<p>A service is a long-running program that the init system manages. The usual commands to control a service are start, stop, restart, and status. On a systemd machine they are systemctl subcommands. On an OpenRC machine they are rc-service subcommands. Those commands need root, because they change the state of the machine, but the status query is often available to users.</p>' +
      '<p>The important habit is to ask the init system rather than the process table when you want to know whether a service is supposed to run. A process can be running after it was stopped, and a service can be configured but not started. The init system holds the configuration and the intended state.</p>' +
      '<h2>Runlevels and boot order</h2>' +
      '<p>A runlevel is a named set of services that should be running. Traditional systems had numbered runlevels, such as single-user mode and multi-user mode, and the init table selected the services for each one. Modern init systems often replace runlevels with targets or dependency graphs, but the goal is the same: start the right things in the right order, and skip the rest when booting into a minimal state.</p>' +
      '<p>Order matters because services depend on each other. A network service needs the network. A database needs the disk. The init system uses the dependency declarations to decide what can start in parallel and what must wait.</p>' +
      '<p>Dependencies between services have a practical consequence. When a service that others depend on is stopped, the init system may stop its dependents as well, or it may refuse to stop it until they are stopped first. Read the dependency declarations before you restart a core service on a busy machine, because a restart can take down a chain of other services for a short time. The same care applies at boot, where a service that waits for a disk or a network can delay the rest of the system if its dependency never becomes ready.</p>' +
      '<p>Startup scripts also run with a limited environment, and they often run before the disks you expect are mounted. A script that assumes a home directory or a writable log path can fail at boot even though it works when you run it by hand. Good startup scripts check their prerequisites, write a clear message when a prerequisite is missing, and exit with a status the init system can report. The logs described in the next unit are where those messages end up.</p>' +
      '<h2>Restarting and supervision</h2>' +
      '<p>A supervised service is restarted when it exits, and the init system keeps track of how often that happens. A respawn rule in inittab is the simplest form of supervision. Modern init systems add limits on restart rates, so that a service that crashes at once does not keep the machine busy. The process supervisor you built in the previous module applies the same idea at small scale.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>This lab machine has no service manager that you can control. The inittab file is read-only to a user, and no OpenRC or systemd is running. The lessons describe the commands you would use on a real Alpine or Debian system, and the lab shows the files that define the boot behavior.</p></div>' +
      '<h2>Hands-on: read the boot table</h2>' +
      '<p>Save the startup entries of the boot table in a file, and count the respawn entries. The file tells you which programs the system keeps running and how the table is organized.</p>' +
      '<pre><code class="language-bash">grep -n "sysinit" /etc/inittab &gt; sysinit.txt\ngrep -c "respawn" /etc/inittab &gt; respawn.txt\ncat sysinit.txt</code></pre>' +
      '<p>The first file lists the line numbers and text of the one-time startup entries. The second holds the number of respawn entries. Compare the two files with the description above, and note which entry is a respawn for a console.</p>' +
      '</div>',
    keyTakeaways: [
      "PID 1 is the init system, which starts the boot tasks, runs the services, and collects orphaned processes.",
      "In the inittab format, sysinit runs once at boot and respawn restarts a program each time it exits.",
      "Service management commands need root, but the intended state is held by the init system, so ask it rather than the process table.",
      "Dependency order decides what starts in parallel, and restart limits stop a crashing service from taking the machine."
    ],
    furtherReading: [
      { title: "init(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/init.8.html" },
      { title: "systemd documentation", url: "https://systemd.io/" },
      { title: "Alpine Linux OpenRC documentation", url: "https://wiki.alpinelinux.org/wiki/OpenRC" }
    ]
  },
  "system-logs-and-dmesg": {
    title: "System Logs & dmesg",
    intuition: "<p>A system keeps two kinds of records. The kernel writes its own messages into a fixed-size ring buffer, which dmesg prints. Services and programs write their messages into log files, usually under /var/log, or into a journal. The kernel messages explain what happened to the hardware and the kernel, and the service logs explain what each program did. Knowing where each one lives is the first step in any investigation that starts with something went wrong.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The kernel ring buffer</h2>' +
      '<p>The kernel logs its messages with the printk function. The messages go into a ring buffer in memory, which has a fixed size. When the buffer is full, the oldest messages are overwritten. The buffer holds the boot messages, the device probes, the driver warnings, and the errors reported by the kernel. Because it lives in memory, it is cleared at reboot.</p>' +
      '<p>The <code>dmesg</code> command prints the buffer. Each line starts with a time stamp in seconds since boot, shown in square brackets. The time stamps are the most useful part when you correlate a kernel message with an event in a service log.</p>' +
      '<pre><code class="language-bash">dmesg | head -n 3</code></pre>' +
      '<p>The first lines are the kernel version and the early boot messages. The exact text depends on the kernel, so the lab only checks that a version line exists. On some systems dmesg is restricted to root, and then it prints a permission error instead of the buffer. The restriction is controlled by a sysctl setting, and reading it is a separate question from reading the log.</p>' +
      '<h2>Log files under /var/log</h2>' +
      '<p>Services write to log files in <code>/var/log</code>, one file per service or one file for each facility. Some programs write their own files, and others hand their messages to a logging daemon such as syslogd or syslog-ng, which sorts them by facility and priority. The directory is therefore a good first place to look when you know which service failed.</p>' +
      '<p>Many log files grow without limit unless a rotation tool trims them. The logrotate program, which the course does not cover, is the usual tool for that job. When you read a log, start at the end, because the most recent entries describe the current problem.</p>' +
      '<pre><code class="language-bash">ls -l /var/log</code></pre>' +
      '<p>The listing shows the files and their sizes. A file that is very large or that has an old time stamp may be a problem, and the size alone is a useful first signal.</p>' +
      '<h2>Reading a log safely</h2>' +
      '<p>The tail command prints the last lines of a file, and the -f option follows the file as new lines arrive. The grep command finds lines that match a pattern. Combining the two lets you watch for errors while a service runs. Reading logs is a read-only task, so it is one of the safest things a user can do on a shared machine.</p>' +
      '<pre><code class="language-bash">tail -n 5 /var/log/apk.log</code></pre>' +
      '<p>The apk log records package operations. Even when a log is short, the last lines tell you what was done most recently. A log that is empty is also informative, because it means nothing has been written since the file was created.</p>' +
      '<h2>Timestamps and time zones</h2>' +
      '<p>Log lines often carry a time stamp, and the time stamp only makes sense with a time zone. Kernel time stamps are relative to boot, so they do not match wall-clock time. Log files usually use local time, and some systems write UTC. When you correlate events from two sources, convert them to the same clock first, and check whether a time zone change happened between the events.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When two logs disagree about the time of an event, check the boot time in the kernel log first. A clock that was set late at boot often explains a gap in the timestamps.</p></div>' +
      '<p>Logs also need care in what you write down. A log line can contain a user name, an address, a path, or a token that the program printed by mistake. When you copy a log into a bug report or a chat, check it first and remove anything that identifies a person or grants access. The same caution applies to the files you collect for later analysis, which should be stored with the same permissions as the originals.</p>' +
      '<p>Finally, a log is only useful if the service writes to it at the level you need. Many programs have a verbosity setting, and the default often hides the detail that explains a failure. Raise the level for one investigation, reproduce the problem, and then lower it again, so that the logs do not grow without limit or fill the disk during the investigation.</p>' +
      '<h2>Where to look first</h2>' +
      '<p>A short checklist helps when something is broken. Start with the kernel buffer for hardware and boot errors. Then read the log for the service that failed, from the end. Then check the disk, because a full disk breaks many services at once, and the next units of this module explain how to measure it. Finally, check the time stamps to put the events in order.</p>' +
      '<p>Permissions matter as much as location. A log file that a service writes is often readable only by its owner, and a user may see an empty result from a command that is simply not allowed to read the file. An empty output is therefore not proof that nothing happened. Check the permissions with ls -l before you conclude that a log is quiet, and remember that a permission error from a log reader is itself a useful clue.</p>' +
      '<h2>Hands-on: collect the evidence</h2>' +
      '<p>Save the first line of the kernel log and the list of log files in two files. The first file shows that the kernel log is readable, and the second shows what the system keeps.</p>' +
      '<pre><code class="language-bash">dmesg | head -n 1 &gt; dmesg-first.txt\nls /var/log &gt; logs.txt\ncat dmesg-first.txt logs.txt</code></pre>' +
      '<p>The first file should contain a time stamp and the words Linux version. The second should list apk.log. You can use the same two commands on any Linux machine to collect a first set of facts about a problem.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel writes its messages to a fixed-size ring buffer that dmesg prints, and the buffer is cleared at reboot.",
      "Services write log files under /var/log or to a journal, and the most recent lines near the end describe the current problem.",
      "Kernel time stamps are relative to boot, so convert all sources to one clock before you correlate events.",
      "Reading logs is read-only, which makes tail, grep, and dmesg safe first steps on a shared machine."
    ],
    furtherReading: [
      { title: "dmesg(1) - util-linux manual", url: "https://github.com/util-linux/util-linux" },
      { title: "syslog(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/syslog.2.html" },
      { title: "The Linux kernel documentation", url: "https://docs.kernel.org/" }
    ]
  }
});
