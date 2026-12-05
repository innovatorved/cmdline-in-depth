window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m02"] = Object.assign(window.MODULE_CONTENT["m02"] || {}, {
  "filesystem-hierarchy": {
    title: "The Filesystem Hierarchy: /, /etc, /usr, /var & /proc",
    intuition: "<p>Linux presents every file, directory, device, and kernel interface as one tree that starts at a single root, written as a slash. The layout is a convention, and each top-level directory answers one question: where programs live, where configuration lives, where changing data lives, and where the kernel exposes its state. Once you know which directory answers which question, you can guess where a file should be before you search for it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>One tree with one root</h2>' +
      '<p>On Linux every file lives somewhere under a single directory called the root, written as a slash. There are no drive letters. A disk, a USB stick, a network share, or a virtual filesystem is attached at some directory, called a mount point, and from then on its contents appear as ordinary directories underneath that point. When you type <code>cd /var/log</code>, the shell does not care which device stores those files. The kernel resolves the name one component at a time, starting at the root, and it follows whatever filesystem is mounted at each step.</p>' +
      '<p>This model explains several things that surprise newcomers. A directory can be a mount point, so its old contents are hidden while a filesystem is attached over it. Two machines can share the same path name for different data. And a path such as <code>/proc/version</code> does not exist on any disk at all, because the kernel generates its contents at the moment you read it.</p>' +
      '<h2>The top-level directories</h2>' +
      '<p>The Filesystem Hierarchy Standard is a convention, not a law, but nearly every distribution follows its general plan. The table lists the directories that appear throughout this course and the question each one answers.</p>' +
      '<table><thead><tr><th>Directory</th><th>What lives there</th></tr></thead><tbody>' +
      '<tr><td><code>/bin</code>, <code>/sbin</code></td><td>Essential programs needed to boot and repair the system</td></tr>' +
      '<tr><td><code>/usr</code></td><td>Most installed software: <code>/usr/bin</code>, <code>/usr/lib</code>, <code>/usr/share</code></td></tr>' +
      '<tr><td><code>/etc</code></td><td>System-wide text configuration</td></tr>' +
      '<tr><td><code>/home</code>, <code>/root</code></td><td>Per-user home directories, and the home directory of the root account</td></tr>' +
      '<tr><td><code>/var</code></td><td>Data that changes while the system runs: logs, caches, mail, spool queues</td></tr>' +
      '<tr><td><code>/tmp</code></td><td>Temporary files, usually cleared at boot or on a timer</td></tr>' +
      '<tr><td><code>/dev</code></td><td>Device files for terminals, disks, and special devices such as <code>/dev/null</code></td></tr>' +
      '<tr><td><code>/proc</code>, <code>/sys</code></td><td>Virtual filesystems that expose kernel state and settings</td></tr>' +
      '<tr><td><code>/run</code></td><td>Runtime data for the current boot, usually kept in memory</td></tr>' +
      '</tbody></table>' +
      '<h2>Where software and configuration belong</h2>' +
      '<p>Programs you did not write usually sit under <code>/usr</code>. The executables are in <code>/usr/bin</code>, shared libraries in <code>/usr/lib</code>, and architecture-independent data such as documentation templates and locale files in <code>/usr/share</code>. Software that you build yourself and install without a package manager often goes to <code>/usr/local</code>, which keeps it apart from the packaged system. Configuration is different. Text files that control how a service or the whole machine behaves are placed in <code>/etc</code>, so an administrator can back up one directory and recover most of what makes the machine behave the way it does.</p>' +
      '<p>The split between programs and configuration is also a safety property. Ordinary users cannot write to <code>/usr/bin</code> or to most of <code>/etc</code>, so a mistake in an ordinary session cannot silently replace a system program. The permissions shown by <code>ls -ld</code> reveal who may create files in a directory, and a later unit explains how to read them.</p>' +
      '<pre><code class="language-bash">ls -ld /etc /usr/bin /var /tmp</code></pre>' +
      '<p>Read the first column of each line. The leading character is the file type, and the nine characters after it are the permission bits. The directory <code>/tmp</code> is usually writable by everyone, and the sticky bit on it is what stops one user from deleting another user\'s files there. That detail belongs to the permissions module, so for now notice only that the directories differ.</p>' +
      '<h2>Changing data: /var and /tmp</h2>' +
      '<p>Files that grow or change while the system runs belong in <code>/var</code>. Logs go to <code>/var/log</code>, package caches to <code>/var/cache</code>, and queues such as outgoing mail to <code>/var/spool</code>. Keeping this data apart from <code>/usr</code> lets an administrator mount <code>/var</code> on its own disk. It also means a log that fills up cannot stop the programs in <code>/usr</code> from running, because they are on a different filesystem.</p>' +
      '<p><code>/tmp</code> holds scratch files that you can afford to lose. Many systems mount it as a memory-backed filesystem, which is why it is fast and empty after a reboot. A program that writes to a predictable name in <code>/tmp</code> needs care, because another user may create the same name first. The permissions module returns to this problem.</p>' +
      '<h2>Windows into the kernel: /proc, /sys and /dev</h2>' +
      '<p>The directories <code>/proc</code> and <code>/sys</code> look like files and directories, but the kernel generates their contents on demand. Reading <code>/proc/version</code> asks the kernel for its version string, and writing to some files under <code>/proc/sys</code> changes kernel parameters. Every running process has a directory under <code>/proc</code> named by its process ID, and the special name <code>self</code> refers to the process that is doing the reading. Inside your shell, <code>$$</code> expands to the shell\'s own PID, so <code>/proc/$$</code> is the directory of your shell.</p>' +
      '<p><code>/dev</code> holds device files. A device file is an entry in the tree that connects a name to a kernel driver. Writing to <code>/dev/null</code> discards the data, and reading from it returns end of file at once. Terminals appear as names such as <code>/dev/pts/0</code>, which the first module described.</p>' +
      '<pre><code class="language-bash">cat /proc/version\necho "my shell is PID $$"\nls -l /proc/$$/cwd</code></pre>' +
      '<p>The last command shows a symbolic link. The entry <code>cwd</code> is a link whose target is your shell\'s current directory, which is one of several facts the kernel exposes through <code>/proc</code>. The output of the first command begins with the word Linux and then the kernel release, followed by build details that vary from one kernel to the next.</p>' +
      '<h2>Practice the layout in the lab</h2>' +
      '<p>Start with <code>ls /</code> and compare the names with the table. Then read the identity of the distribution with <code>cat /etc/os-release</code>. The lab runs an Alpine Linux userland on a real kernel, so the names are the same as on a desktop system while the contents of some directories are smaller than you might expect.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>The lab has no man pages. For a quick reminder of what a directory is for, use <code>ls</code> and <code>cat</code> on its files. For the authoritative description of the layout, the man7.org page for <code>hier(7)</code> is the reference. Many minimal containers ship without man pages, so get used to asking the program itself with <code>--help</code>.</p></div>' +
      '</div>',
    keyTakeaways: [
      "Linux has one tree that starts at /, and other filesystems are attached to it at mount points.",
      "/usr holds most installed software, /etc holds configuration, and /var holds data that changes while the system runs.",
      "/proc and /sys are generated by the kernel on demand, so their files do not live on a disk.",
      "/dev holds device files, and /dev/null discards everything written to it."
    ],
    furtherReading: [
      { title: "hier(7): description of the file hierarchy", url: "https://man7.org/linux/man-pages/man7/hier.7.html" },
      { title: "Filesystem Hierarchy Standard, the Linux kernel documentation index", url: "https://docs.kernel.org/filesystems/index.html" }
    ]
  },

  "absolute-relative-and-dot-paths": {
    title: "Absolute, Relative & Dot Paths",
    intuition: "<p>A path is a string that the kernel walks one component at a time. An absolute path starts at the root and means the same file wherever you stand. A relative path starts at your current directory and means something different in each directory. The entries <code>.</code> and <code>..</code> are real directory entries, not shell tricks, and they let you move around the tree in either form.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two ways to name the same file</h2>' +
      '<p>If a path string starts with a slash, the walk begins at the root directory, and the path is absolute. <code>/etc/hosts</code> always means the same file, no matter where you are. If the string does not start with a slash, the walk begins at the current working directory, and the path is relative. <code>hosts</code> means the entry called hosts in the directory where you are standing. The same file can be named both ways, and the kernel resolves both names to one inode.</p>' +
      '<p>Absolute paths are unambiguous, which makes them the right choice in scripts, in cron jobs, and in configuration files, where the working directory is not under your control. Relative paths are short and comfortable when you work interactively inside one project. Neither form is better in general. The question to ask is where the walk starts, and whether you know that place with certainty.</p>' +
      '<h2>The dot entries are real directory entries</h2>' +
      '<p>Every directory on Linux contains two entries that the filesystem maintains. The name <code>.</code> refers to the directory itself, and <code>..</code> refers to its parent. They are ordinary entries that point at real inodes, which is why <code>ls -a</code> shows them and why the root directory\'s <code>..</code> points back at the root. The same structure is why hard links to directories are forbidden in ordinary use: a loop of directory links would make the tree impossible to walk.</p>' +
      '<p>Using them, you can write a path that goes up and back down. <code>/usr/bin/../lib</code> names the same directory as <code>/usr/lib</code>, provided that <code>/usr/bin</code> is an ordinary directory. The kernel walks the path from left to right. Each <code>..</code> means the parent of the directory the walk has just reached, which is not always the same as chopping the last component off the text. That difference matters once symbolic links are involved, and a later part of this unit shows why.</p>' +
      '<h2>The shell\'s shortcuts</h2>' +
      '<p>Bash expands a leading tilde before it runs the command. A bare <code>~</code> becomes the value of <code>$HOME</code>, and <code>~name</code> becomes the home directory of another account. A single hyphen given to <code>cd</code> means the directory you were in before, which bash keeps in the variable <code>OLDPWD</code>. These expansions happen in the shell, so the program receives the expanded text. That is why <code>echo ~</code> prints a path, while a program that receives the literal characters tilde would look for a file with that exact name.</p>' +
      '<pre><code class="language-bash">echo ~\ncd /etc\ncd -\npwd</code></pre>' +
      '<p>The last line prints the directory you returned to, and <code>cd -</code> also prints it, because it is useful to see where you landed. This is the same mechanism that makes a pair of cd commands act like a back button.</p>' +
      '<h2>Normalizing a path with realpath</h2>' +
      '<p>A path that contains <code>.</code>, <code>..</code>, or repeated slashes can be simplified to a canonical form. The GNU tool <code>realpath</code> resolves a path to an absolute name, and it follows symbolic links along the way. The <code>-m</code> option lets it accept names that do not exist yet, which is useful when you are planning a directory layout. Because <code>realpath</code> does the work against the real filesystem, the result is the physical location of the file.</p>' +
      '<pre><code class="language-bash">mkdir -p /workspace/demo/a/b\nrealpath -m /workspace/demo/./a/../a/b//</code></pre>' +
      '<p>The output is <code>/workspace/demo/a/b</code>. Every dot segment was removed and the doubled slash was collapsed. Notice that the command name and the option both come before the path, which is the usual shape for GNU tools: options first, then operands.</p>' +
      '<h2>Relative paths in scripts and cron jobs</h2>' +
      '<p>A relative path is resolved against the working directory of the process that opens the file, not against the directory of the script that contains the path. A script that writes to <code>output/result.txt</code> works when you run it from the project root and creates a surprising directory somewhere else when a scheduler starts it from its own working directory. Cron, systemd units, and editors often start programs in a directory that you did not expect, so a script should either use absolute paths or change into a known location before it does anything else.</p>' +
      '<p>A practical pattern is to find the directory that holds the script and build every path from it. Bash can do this with a few lines at the top of the file, and the rest of the script then refers to <code>$base/output/result.txt</code>. The result is longer than a bare relative name, but it behaves the same wherever the script starts. Avoid the other extreme of hardcoding a home directory, because the script then fails on any other account or machine.</p>' +
      '<p>Relative paths are still the right tool at a prompt. When you type a command, the working directory is the one you can see in your prompt, and a short name is what you want. The discipline is to know which situation you are in. Interactive work can be relative. Anything that runs unattended should state its starting point.</p>' +
      '<h2>When simplifying the text gives the wrong answer</h2>' +
      '<p>Suppose <code>a</code> is a symbolic link to <code>/srv/data/deep/dir</code>. The text <code>a/../b</code> looks like it names <code>b</code> in the current directory. The kernel does not see it that way. It follows the link first, so <code>a/..</code> is the parent of <code>/srv/data/deep/dir</code>, which is <code>/srv/data/deep</code>. The result is <code>/srv/data/deep/b</code>. Removing the <code>a/..</code> from the text first would produce a different and wrong file.</p>' +
      '<p>This is why bash offers a logical and a physical view of the current directory, and why the next unit covers both. The rule of thumb is simple. When symbolic links are involved, trust <code>realpath</code> or the physical directory from <code>pwd -P</code>, not a string that you have simplified by hand.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Shell tab completion and many programs print paths relative to where you started. A relative path is only meaningful together with the current directory of the process that reads it. If you copy a relative path into a script that runs from somewhere else, it may name a different file.</p></div>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab home directory is <code>/workspace</code>. Make a few nested directories, then name the same one three ways: with a relative path, with an absolute path, and with a path that goes up and back down. Use <code>realpath</code> to confirm they agree. The guided lab for this unit asks you to save the canonical result in a file so the checker can read it.</p>' +
      '</div>',
    keyTakeaways: [
      "An absolute path starts at / and names the same file everywhere; a relative path starts at the current directory.",
      ". is the directory itself and .. is its parent, both real directory entries.",
      "Bash expands ~ and cd - before the program runs, so the program sees only the expanded text.",
      "Simplifying a path by hand can be wrong when symbolic links are involved; realpath resolves the real location."
    ],
    furtherReading: [
      { title: "Bash manual: Tilde Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU coreutils manual: realpath invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "cd-pwd-and-the-working-directory": {
    title: "cd, pwd & the Working Directory",
    intuition: "<p>Every process has a current working directory, and relative paths are resolved against it. The shell keeps its own copy of that location, which it reports through <code>pwd</code> and the variable <code>PWD</code>. The <code>cd</code> builtin changes the shell\'s copy, and only the shell\'s copy. Knowing that a child process inherits the directory but cannot change its parent\'s directory explains a lot of confusing behavior.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The working directory belongs to the process</h2>' +
      '<p>The kernel stores a current working directory for every process. When a program opens a relative path, the kernel resolves that path starting from this directory. The value is not a string kept by the program. It is a reference to an inode, and it stays valid even if the directory is later renamed or moved. If the directory is removed while a process sits in it, the process keeps the reference, and its relative paths continue to work until it asks for a path that goes outside the removed directory.</p>' +
      '<p>When you start a command, the child process inherits the working directory of the shell that launched it. Bash then passes its own environment to the child, and the child starts in the same place. Nothing that the child does with <code>cd</code> can affect the parent, because changing the directory is an action on the process itself. This is the reason a program cannot change your shell\'s directory for you. The shell has to make the change, and <code>cd</code> is a builtin for exactly that reason.</p>' +
      '<pre><code class="language-bash">cd /workspace\nbash -c \'cd /etc && pwd\'\npwd</code></pre>' +
      '<p>The inner bash changes to <code>/etc</code> and prints it. The outer shell still prints <code>/workspace</code>, because the inner shell changed only its own working directory. If you want a change that persists, you must run <code>cd</code> in the shell you are using, or source the script.</p>' +
      '<h2>pwd and its two answers</h2>' +
      '<p>The command <code>pwd</code> prints the working directory, but it can answer in two ways. By default, the bash builtin prints the logical path, which is the path as the shell understood it, including any symbolic links you passed through. The option <code>-P</code> prints the physical path, which is the real location after all links are resolved. The external program <code>/bin/pwd</code> behaves the same way with the same options. The logical path is stored in the variable <code>PWD</code>, and the physical path is what the kernel actually knows.</p>' +
      '<p>The difference is visible only when a link is involved. Create a link and move into it, then ask for both views. The logical view keeps the name you typed, which is usually what you want for prompts and for reading a path back. The physical view tells you where the files really are, which matters for backups, for comparing directories, and for any tool that must avoid following links.</p>' +
      '<pre><code class="language-bash">cd /workspace\nln -sfn /etc shortcut\ncd shortcut\npwd\npwd -P</code></pre>' +
      '<p>The first pwd prints <code>/workspace/shortcut</code>. The second prints <code>/etc</code>. Both are correct answers to different questions.</p>' +
      '<h2>cd and its options</h2>' +
      '<p>With no argument, <code>cd</code> moves to <code>$HOME</code>. With a hyphen, it moves to <code>$OLDPWD</code> and prints the new location. Bash\'s <code>cd</code> accepts <code>-L</code> and <code>-P</code>. The default is <code>-L</code>, which keeps the logical path. The option <code>-P</code> asks for the physical location, which means that <code>..</code> is then resolved against the real directory rather than against the text. If you are in a logical directory reached through a link and you use <code>cd ..</code>, the shell may take you back up the name you typed, while <code>cd -P ..</code> takes you to the physical parent.</p>' +
      '<p>The variable <code>CDPATH</code> is a colon-separated list of directories that bash searches when a relative name does not start with <code>./</code> or <code>/</code>. It is convenient for jumping to a project from anywhere, but it also changes what a short name means, so scripts usually leave it unset. If bash uses a directory found through <code>CDPATH</code>, it prints the directory it changed to, which makes the effect visible.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not write <code>cd dir && rm -rf *</code> without checking that the directory change succeeded. If <code>cd</code> fails and the shell continues, the removal runs in the wrong directory. Write <code>cd dir || exit 1</code> in scripts, so that a failed move stops the script.</p></div>' +
      '<h2>Subshells keep a directory change contained</h2>' +
      '<p>Parentheses start a subshell, which is a copy of the shell with its own working directory. A cd inside parentheses changes only the copy, so the directory of the outer shell is unchanged when the group ends. This is a clean way to run a few commands in another directory without the need to remember where you came from. A typical use is <code>(cd build &amp;&amp; make)</code>, where the make command runs inside the build directory and your prompt stays where it was.</p>' +
      '<p>Braces group commands without starting a subshell, so a cd inside braces changes the current shell. Choosing between the two is a common source of bugs. If you want the change to persist, use braces or no grouping at all. If you want it to disappear, use parentheses. Both forms return the exit status of the last command, which lets you chain them with <code>||</code> to stop on failure.</p>' +
      '<p>The same idea applies to pushd and popd, which keep a stack of directories that you can return to. They are convenient at a prompt, but a script is easier to read when it uses subshells and absolute paths, because a reader can see the directory of every command without tracing a stack.</p>' +
      '<h2>Why scripts should avoid relying on the current directory</h2>' +
      '<p>A script that uses relative paths works only from the directory where its author ran it. A common pattern is to find the directory of the script and move there first. The idiom <code>cd "$(dirname "$0")"</code> does that, although it has edge cases with symbolic links. An even safer habit is to build absolute paths from a variable that you set once, so every line of the script names its files without depending on where the script was started.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>Use the lab to change directories, record where you are, and confirm the difference between the logical and physical views. Each lab step writes its result into a file in <code>/workspace</code>, because the checker cannot see the state of your shell. The shell state disappears when the step ends, so the file is the evidence that counts.</p>' +
      '</div>',
    keyTakeaways: [
      "Each process has its own working directory, and a child process cannot change its parent\'s directory.",
      "pwd prints the logical path by default, and pwd -P prints the physical path after links are resolved.",
      "cd - returns to the previous directory, which bash stores in OLDPWD.",
      "Scripts should check that cd succeeds before they run commands that change files."
    ],
    furtherReading: [
      { title: "Bash manual: Bourne Shell Builtins (cd, pwd)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX Shell Command Language", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },

  "listing-files-with-ls": {
    title: "Listing Files with ls: The Flags That Matter",
    intuition: "<p><code>ls</code> is the most used command in the terminal, and its output is built from metadata that the kernel stores for every file. The default view shows names. The long view shows the type, permissions, link count, owner, group, size, and modification time. Flags such as <code>-a</code>, <code>-h</code>, <code>-S</code>, and <code>-d</code> change which entries appear and how they are ordered, and they all work by asking the filesystem for the same data.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What ls prints by default</h2>' +
      '<p>Run <code>ls</code> with no arguments and it lists the entries in the current directory, skipping names that start with a dot. When the output goes to a terminal, the names are arranged in columns, sorted alphabetically by the current locale, and often colored by file type. When the output goes to a pipe or a file, <code>ls</code> prints one name per line. This difference is deliberate. The program checks whether standard output is a terminal before it decides how to format the list.</p>' +
      '<p>The default view is for people. Its names are useful, but they do not tell you what kind of entry each name is, how large it is, or who may change it. For that you need the long format.</p>' +
      '<pre><code class="language-bash">ls\nls -l /etc | head -n 5</code></pre>' +
      '<h2>Reading the long listing column by column</h2>' +
      '<p>The flag <code>-l</code> asks for one line per entry with these fields in order: the file type and permission bits, the number of hard links, the owner name, the group name, the size in bytes, the modification time, and the name. A symbolic link shows the target after an arrow. The first line of output is often a total in blocks, which you can ignore for now.</p>' +
      '<table><thead><tr><th>Column</th><th>Meaning</th></tr></thead><tbody>' +
      '<tr><td>First character</td><td>File type: <code>-</code> regular, <code>d</code> directory, <code>l</code> symbolic link, and others covered later in this unit</td></tr>' +
      '<tr><td>Next nine characters</td><td>Permission bits for owner, group, and others, read in threes</td></tr>' +
      '<tr><td>Second field</td><td>Hard link count. For a directory, it counts subdirectories plus two</td></tr>' +
      '<tr><td>Owner and group</td><td>Names looked up from the numeric user and group IDs stored in the inode</td></tr>' +
      '<tr><td>Size</td><td>Length in bytes. For a directory it is the size of the entry table, not the contents</td></tr>' +
      '<tr><td>Time</td><td>Modification time by default, shown in your locale</td></tr>' +
      '</tbody></table>' +
      '<p>Every column comes from the inode, except the name, which comes from the directory entry. The next units explain why that split matters.</p>' +
      '<h2>Hidden files, all files, and directories</h2>' +
      '<p>A name that starts with a dot is hidden by convention. The flag <code>-a</code> shows every entry, including <code>.</code> and <code>..</code>. The flag <code>-A</code> shows the hidden entries but leaves out <code>.</code> and <code>..</code>, which is usually what you want. When you pass a directory as an argument, <code>ls</code> lists its contents. The flag <code>-d</code> changes that: it shows the directory entry itself, which is necessary when you want to read the permissions of a directory rather than the files inside it.</p>' +
      '<pre><code class="language-bash">ls -ld /workspace\nls -lA /workspace</code></pre>' +
      '<h2>Sorting and sizes</h2>' +
      '<p>By default the entries are sorted by name. The flag <code>-S</code> sorts by size, largest first, and <code>-t</code> sorts by modification time, newest first. Add <code>-r</code> to reverse any order. The flag <code>-h</code> prints sizes in human units such as K and M, but it changes only the presentation, not the order. These options combine: <code>ls -lhtr</code> shows the newest entry last, which is convenient at the bottom of a long listing.</p>' +
      '<p>The flag <code>-R</code> recurses into subdirectories. For a large tree, the find command from a later module is more precise, because it gives you tests on names, sizes, and times and it does not print the directory headers that make recursive output hard to parse.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>ls -1</code> when you want one name per line in a predictable format, for example to pipe into <code>wc -l</code> or <code>grep</code>. Even so, scripts should prefer globs or find over parsing <code>ls</code>, because file names can contain spaces and newlines.</p></div>' +
      '<h2>Reading times and sizes correctly</h2>' +
      '<p>The time column in a long listing is the modification time, and its format changes with the age of the file. Recent files show the time of day, while older files show the date and the year. The rule is intentional, and it helps a person scan a listing. It does not help a script, which should ask for an exact value with stat instead. The option <code>--time-style</code> in GNU ls lets you choose a fixed format, such as full ISO times, when you need the output to be stable to read.</p>' +
      '<p>Sizes need the same care. The number in the size column is the length of the file in bytes, which is the logical size. It is not the amount of disk space the file occupies. A file of one byte still occupies at least one block, and a file with holes may occupy much less than its logical size. The flag <code>-s</code> prints the allocated size in blocks, and the difference between the two numbers is a quick way to see whether a file is sparse. Combine <code>-s</code> with <code>-h</code> when you want a readable allocation.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntruncate -s 10M sparse.img\nls -lh sparse.img\nls -sh sparse.img</code></pre>' +
      '<p>The first listing shows a logical size of ten megabytes, while the second shows how much space is actually allocated, which is close to zero because the file has no written data. This distinction explains why copying a sparse file without special options can make it much larger.</p>' +
      '<h2>Why scripts should not parse ls</h2>' +
      '<p>The output of <code>ls -l</code> is designed for a person, and its format is not a stable interface. Column widths change with the data, the time format depends on the locale and on how old the file is, and a name that contains a newline breaks any line-based parser. A safe script uses a glob such as <code>*.txt</code>, which the shell expands before the program runs, or it uses <code>find -print0</code> with a null-delimited consumer. Use <code>ls</code> for looking at things and the other tools for doing things with them.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>In the lab you will create a small directory, list it three ways, sort it by size, and save each result in <code>/workspace</code>. Notice how the hidden file appears only with <code>-a</code> or <code>-A</code>, and how the order changes with <code>-S</code>.</p>' +
      '</div>',
    keyTakeaways: [
      "ls reads metadata from each inode, and the long format shows type, permissions, links, owner, group, size, and time.",
      "-a shows hidden entries including . and .., -A shows hidden entries without those two, and -d shows a directory itself.",
      "-S sorts by size, -t sorts by time, and -r reverses either order.",
      "Scripts should use globs or find instead of parsing the human-readable output of ls."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: ls invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "POSIX Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },

  "inodes-and-directory-entries": {
    title: "Inodes & Directory Entries",
    intuition: "<p>A file in Linux is two separate things: an inode, which holds the metadata and the location of the data, and a name, which is an entry in a directory that points at the inode. The name is not part of the file. This split explains hard links, why renaming is cheap, why a deleted file can keep using space, and why a full disk can still have free inodes or the reverse.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A name is not the file</h2>' +
      '<p>Most people think of a file as a thing with a name. The kernel thinks of it differently. The data and the metadata about it live in an object called an inode, which has a number that is unique on its filesystem. A directory is a table that maps names to inode numbers. When you open <code>notes.txt</code>, the kernel looks up that name in the directory, finds an inode number, and then works with the inode from that point on. The name is the handle you use to reach the inode, not the inode itself.</p>' +
      '<p>This is the reason the same data can have several names, and the reason you can change a name without copying anything. A rename inside one directory updates one entry in the table. It does not touch the data blocks on disk.</p>' +
      '<h2>What an inode stores</h2>' +
      '<p>An inode holds the file type and permission bits, the owner user and group IDs, the size in bytes, a link count, and three timestamps. It also records the locations of the data blocks, either directly or through indirect structures, depending on the filesystem. The name of the file is not stored in the inode. That is why <code>stat</code> can show you everything about a file except its name, which it gets from the path you typed.</p>' +
      '<p>Each inode also has a number, and <code>ls -i</code> prints it in front of each entry. The numbers are meaningful only on one filesystem. Two files on different disks can have the same inode number, and the number is not a stable identifier across machines or backups.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho hello &gt; note.txt\nls -li note.txt\nstat -c \'%i %h %s %n\' note.txt</code></pre>' +
      '<p>The first column of <code>ls -li</code> is the inode number. The <code>stat</code> format string prints the inode number, the hard link count, the size, and the name. The two numbers match because they describe the same inode.</p>' +
      '<h2>The directory is a table of names</h2>' +
      '<p>A directory is a file whose contents are a list of records. Each record holds an inode number and a name, and the filesystem stores the records in a structure that makes lookup fast. When a program lists a directory, the kernel reads those records and returns them. The program then calls <code>stat</code> on each name if it wants the metadata. This is why listing a directory of many files with long format is slower than listing names alone. The names are cheap, and the metadata requires one lookup per entry.</p>' +
      '<p>Creating a file means adding a record to a directory and allocating an inode. Deleting a file, in the common case, means removing the record from the directory. The inode and its data blocks are released only when no name refers to them and no process still has the file open.</p>' +
      '<h2>Link counts and deletion</h2>' +
      '<p>The link count in the inode counts how many directory entries point at it. A new regular file starts with a count of one. Adding a hard link increases the count by one, and removing any name decreases it. The kernel frees the data only when the count reaches zero and no process holds the file open. This second rule is the one that surprises people. If a program is writing to a log file and you delete the log, the name disappears at once, but the space is not freed until the program closes the file. The program keeps writing to an inode that no longer has a name.</p>' +
      '<pre><code class="language-bash">cd /workspace\nexec 3&gt; scratch.txt\nrm scratch.txt\nls -l /proc/$$/fd/3\nexec 3&gt;&amp;-</code></pre>' +
      '<p>The listing of the descriptor shows a target such as <code>/workspace/scratch.txt (deleted)</code>. The data still exists through that file descriptor. Closing descriptor 3 finally releases it.</p>' +
      '<h2>From a name to an inode, step by step</h2>' +
      '<p>When you open a path such as <code>/workspace/notes/todo.txt</code>, the kernel starts at the root inode and reads the directory <code>/</code>, which is a table of names. It finds the entry for <code>workspace</code>, takes that inode number, and reads that directory. It repeats the lookup for <code>notes</code> and finally for <code>todo.txt</code>. Each step reads one table and produces one inode number. The kernel caches the results in a structure called the dentry cache, so repeated lookups of the same path are fast, but the logic is the same.</p>' +
      '<p>This model explains why a rename of a parent directory does not change the inode numbers of the files inside it. The names along the path change, but the inodes do not move. It also explains why a file can be opened after its directory has been removed, if the process already holds a descriptor for it, and why a path lookup can fail halfway through when a directory on the path is missing or is not searchable by the current user.</p>' +
      '<h2>Inodes can run out</h2>' +
      '<p>Filesystems create a fixed number of inodes when they are made, and the count is separate from the number of data blocks. A disk can have free space and still refuse to create files if every inode is in use. This happens with filesystems that hold millions of tiny files. The command <code>df -i</code> reports inode usage on systems that support it. Running out of inodes produces the error "No space left on device", which is confusing if you only check the size of the disk.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Inode numbers are assigned by the filesystem. Do not use them as a permanent identifier for files in scripts. If you need to know that two paths name the same file, compare the device and inode numbers that stat reports for both, in the same command.</p></div>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab asks you to see an inode number for a file and then to create a second name for the same inode. Keep in mind that the number itself will differ between machines and between runs. The check looks at what the two names share, not at the value of the number.</p>' +
      '</div>',
    keyTakeaways: [
      "A file name is an entry in a directory that points at an inode; the inode holds metadata and data locations.",
      "A directory is a table that maps names to inode numbers, and renaming updates one entry.",
      "The kernel frees the data only when the link count is zero and no process has the file open.",
      "Filesystems have a fixed number of inodes, so a disk can run out of them before it runs out of space."
    ],
    furtherReading: [
      { title: "stat(2): get file status", url: "https://man7.org/linux/man-pages/man2/stat.2.html" },
      { title: "GNU coreutils manual: ls invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "hard-links-and-symlinks": {
    title: "Hard Links vs Symbolic Links",
    intuition: "<p>Linux has two ways to give a second name to a file. A hard link is a second directory entry that points at the same inode, so both names are equally real. A symbolic link is a small file that stores a path, and the kernel follows that path when you use it. The first survives the deletion of the original name, and the second can point at nothing at all. Knowing which one you have is the difference between a backup that works and one that silently does not.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Hard links: two names for one inode</h2>' +
      '<p>A hard link is created with <code>ln</code> and no option. It adds a directory entry that points at an existing inode. Nothing is copied. Both names have the same inode number, the same permissions, the same size, and the same data, and each name is equally valid. The link count in the inode becomes two. Removing one name leaves the other working, and the data is freed only after the last name goes away and the last open descriptor closes.</p>' +
      '<p>There are limits. A hard link cannot cross a filesystem boundary, because an inode number is meaningful only on one filesystem and the directory entry must refer to an inode that lives there. Ordinary users cannot hard link a directory, because it would create cycles in the tree. The kernel keeps the single special case of <code>.</code> and <code>..</code>, which are hard links that the filesystem maintains.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho "shared data" &gt; original.txt\nln original.txt second-name.txt\nls -li original.txt second-name.txt</code></pre>' +
      '<p>Both lines show the same inode number, and the link count printed by <code>ls -l</code> is two. If you edit either file, you edit the single copy of the data. If you rename one, the other is unaffected.</p>' +
      '<h2>Symbolic links: a path stored as data</h2>' +
      '<p>A symbolic link is created with <code>ln -s</code>. It has its own inode, with the file type set to a link, and its data is the text of a path. When the kernel resolves a path that passes through the link, it substitutes the stored text and continues the walk. The link has no knowledge of the target inode, so the target can be on another filesystem, can be a directory, or can be deleted and replaced without the link noticing.</p>' +
      '<p>The stored text can be absolute or relative. A relative target is interpreted relative to the directory that contains the link, not relative to your current directory when you run a command. This rule causes many broken links, because the link works when you test it from one place and fails when a script runs from another.</p>' +
      '<pre><code class="language-bash">cd /workspace\nln -s original.txt soft-name.txt\nls -l soft-name.txt\nreadlink soft-name.txt</code></pre>' +
      '<p>The long listing shows the type <code>l</code> and an arrow to the target text. The <code>readlink</code> command prints the stored text without following it.</p>' +
      '<h2>Dangling links and what they reveal</h2>' +
      '<p>A symbolic link whose target does not exist is called dangling. The link still exists, and <code>ls -l</code> still shows it, but reading through it fails with "No such file or directory". You can test the difference between a dangling link and a missing name with <code>-L</code>, which is true for a symbolic link even when its target is missing, and <code>-e</code>, which follows the link and is false when the target is absent.</p>' +
      '<pre><code class="language-bash">cd /workspace\nln -s missing-target.txt broken.txt\ntest -L broken.txt &amp;&amp; echo "link exists"\ntest -e broken.txt || echo "target is missing"</code></pre>' +
      '<p>Dangling links often appear after a directory is moved or a package is removed. The fix is to recreate the target or to remove the link. Do not assume that a link is valid just because <code>ls</code> shows it.</p>' +
      '<h2>What a copy does and does not share</h2>' +
      '<p>A copy with <code>cp</code> creates a new inode with its own data blocks. Changing the copy never changes the original, and the two files can later diverge. A hard link is different, because it shares the inode, so there is only one file and two names. The option <code>cp -l</code> creates hard links instead of copies for each file it would have copied, which is the trick behind many fast snapshot schemes. The option <code>cp -s</code> creates symbolic links instead.</p>' +
      '<p>Editors make the difference visible. Some editors write a new file and rename it over the old name, which breaks a hard link because the old inode is no longer reachable from that name. Others write into the existing inode, which keeps the link intact. If a file must stay linked to another name, check how the editor saves before you rely on the link.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho one &gt; base.txt\ncp base.txt copied.txt\nln base.txt linked.txt\necho two &gt;&gt; base.txt\ncat copied.txt linked.txt</code></pre>' +
      '<p>The copy still contains only <code>one</code>, while the hard link shows both lines, because they share one inode. This is the practical difference a person needs to remember when deciding between the two.</p>' +
      '<h2>Choosing between them</h2>' +
      '<p>Use a hard link when you want two names for the same content inside one filesystem, and when you want the data to survive the removal of either name. Backup tools such as rsync and many deduplicating systems use hard links for this purpose. Use a symbolic link when the target may move, when it lives on another filesystem, when it names a directory, or when you want the link to be visibly a pointer. Most "shortcuts" in a Linux system are symbolic links, because they are flexible and easy to see.</p>' +
      '<p>A common mistake is to create a symbolic link to a directory with <code>ln -s dir existing-dir</code> when <code>existing-dir</code> is already a directory. The link is then created inside it, not in place of it. Use <code>ln -sfn</code> to replace an existing link without descending into the directory it names.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Editing through a hard link changes every name at once, which is often what you want. Editing a file that is reached through a symbolic link changes the target. Deleting the target of a symbolic link leaves the link dangling but does not delete the link.</p></div>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a target file in a new directory and then asks you to make a hard link, a symbolic link, and a dangling link. Each step checks the file that you create, so the evidence is on disk where the checker can see it.</p>' +
      '</div>',
    keyTakeaways: [
      "A hard link is a second directory entry for the same inode, and it cannot cross filesystems or point at a directory.",
      "A symbolic link stores a path, can point anywhere, and can dangle when its target is missing.",
      "A relative symbolic link is resolved from the directory that contains the link, not from your current directory.",
      "Use ln -sfn to replace a symbolic link that points at a directory without creating a link inside it."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: ln invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "link(2): make a new name for a file", url: "https://man7.org/linux/man-pages/man2/link.2.html" }
    ]
  },

  "stat-timestamps-and-metadata": {
    title: "stat, Timestamps & File Metadata",
    intuition: "<p><code>ls -l</code> shows you a summary of a file, but <code>stat</code> shows the full metadata that the kernel holds in the inode. That includes the three timestamps, which record different events and are easy to confuse. The modification time changes when the data changes, the change time changes when the metadata changes, and the access time records reads. Knowing which is which tells you what really happened to a file.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What stat reports</h2>' +
      '<p>The command <code>stat</code> asks the kernel for the attributes of an inode and prints them. With no options it shows the file name, size, number of blocks, I/O block size, device and inode numbers, link count, the access rights in octal and symbolic form, the owner and group, and the three timestamps. The output is long because it is complete. For scripts, the <code>-c</code> option takes a format string, so you can request exactly the fields you need.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho "twelve bytes" &gt; sample.txt\nstat sample.txt\nstat -c \'size=%s mode=%a type=%F\' sample.txt</code></pre>' +
      '<p>Useful format directives include <code>%s</code> for size in bytes, <code>%a</code> for permissions in octal, <code>%A</code> for them in symbolic form, <code>%F</code> for the file type as a word, <code>%i</code> for the inode number, <code>%h</code> for the link count, and <code>%y</code> or <code>%Y</code> for the modification time in readable or epoch form.</p>' +
      '<h2>The three timestamps</h2>' +
      '<table><thead><tr><th>Timestamp</th><th>Changes when</th><th>Shown by</th></tr></thead><tbody>' +
      '<tr><td>Access (atime)</td><td>The file contents are read</td><td><code>stat -c %x</code>, <code>ls -lu</code></td></tr>' +
      '<tr><td>Modification (mtime)</td><td>The file contents are written or truncated</td><td><code>stat -c %y</code>, default <code>ls -l</code></td></tr>' +
      '<tr><td>Change (ctime)</td><td>The inode changes: permissions, owner, link count, or contents</td><td><code>stat -c %z</code>, <code>ls -lc</code></td></tr>' +
      '</tbody></table>' +
      '<p>The change time is the one people misread. It is not the time the file was created, and it is not the time of the last edit to a name. Chmod, chown, and a new hard link all update it, and so does writing to the data. A file can have an old modification time and a recent change time after someone changed its permissions. The kernel also has a birth time on some filesystems, which stat reports as <code>%w</code> when it is available. Do not depend on it, because many tools and filesystems do not record it.</p>' +
      '<h2>Why access time is usually lazy</h2>' +
      '<p>Updating the access time on every read would require a disk write for every read, which is expensive. Most Linux filesystems mount with the option <code>relatime</code>, which updates the access time only when it is older than the modification time or more than a day old. The result is that atime is a rough signal, not a precise log of reads. Do not use it to decide whether a file is safe to delete.</p>' +
      '<p>A common question is whether a time can be trusted at all. The answer depends on who wrote it. The kernel sets the timestamps itself, using its own clock, so they are reliable for ordinary work on one machine. A program can ask the kernel to set a modification time to an arbitrary value, which is what touch does, so a timestamp copied from an archive or set by a tool is only as trustworthy as the tool. Forensic work and build systems therefore look at several fields and at the source of each value, rather than at one number.</p>' +
      '<h2>Setting times with touch</h2>' +
      '<p>The command <code>touch</code> updates the access and modification times of a file, and it creates the file if it does not exist. The option <code>-d</code> sets an exact time, and an at-sign followed by a number of seconds since the Unix epoch is accepted by GNU touch. This is useful for building test files with known dates. Changing the times with touch also updates the change time, because the inode has been modified.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch -d @1000000000 sample.txt\nstat -c \'%Y %n\' sample.txt</code></pre>' +
      '<p>The output shows the epoch value, which is independent of your time zone. Epoch seconds are the best format for comparing times in scripts, because they are plain integers.</p>' +
      '<h2>Which operations update which time</h2>' +
      '<p>It helps to walk through common operations and note which timestamps they touch. Reading a file with <code>cat</code> normally updates only the access time, and only under the lazy rule described above. Writing to a file updates the modification time and, because the inode changed, the change time as well. Changing permissions with <code>chmod</code> updates only the change time, since the contents are untouched. Renaming a file updates the change time of the file and of the directory that holds it, because the directory contents changed.</p>' +
      '<p>Copying with <code>cp</code> gives the new file the current time for all three timestamps, unless you ask it to preserve the originals with <code>-p</code>. Note that <code>-p</code> preserves the modification time and the access time, but the change time always reflects the moment of the copy, because the kernel records that the new inode was created. A backup that must keep the original change time cannot be made with an ordinary copy, which is one reason backup tools work at a lower level.</p>' +
      '<p>When you debug a build, the modification time usually answers "did the source change" and the change time answers "did anything about this file change". Using the right one prevents false alarms, such as a rebuild triggered by a permission change that does not affect the output.</p>' +
      '<h2>Comparing timestamps in practice</h2>' +
      '<p>The command <code>find</code> from a later module can select files by time with options such as <code>-newer</code> and <code>-mtime</code>. For a single file, comparing two epoch values with stat is enough. The most common need is to know whether one file changed after another was built. Compare modification times for content and change times for metadata, and remember that copying a file with <code>cp</code> without preserve options gives the copy a new modification time.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The times shown by stat are in the timezone of the process, and the format of the default output includes fractional seconds on Linux. For scripts, prefer <code>%Y</code> and compare integers. Avoid parsing the default text.</p></div>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab asks you to record the size of a file, the type of a directory, and an epoch timestamp that you set yourself. Each value goes into its own file in <code>/workspace</code> so that the checker can compare it exactly.</p>' +
      '</div>',
    keyTakeaways: [
      "stat prints the full inode metadata, and -c takes a format string for the fields you need.",
      "mtime changes with the data, ctime changes with any inode change, and atime records reads but is updated lazily.",
      "touch -d @SECONDS sets an exact time, and epoch seconds are the safest format for scripts.",
      "The change time is not the creation time, and birth time is not available on every filesystem."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: stat invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "stat(2): get file status", url: "https://man7.org/linux/man-pages/man2/stat.2.html" }
    ]
  },

  "file-types-devices-fifos-sockets": {
    title: "File Types: Regular, Directory, Device, FIFO & Socket",
    intuition: "<p>Every name in the tree refers to an inode of some type, and the type decides what reads and writes mean. A regular file holds bytes. A directory holds names. A device file connects to a driver. A FIFO is a pipe with a name, and a socket is an endpoint for communication between processes. The type lives in the inode mode bits, and the first character of <code>ls -l</code> shows it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The type is part of the inode</h2>' +
      '<p>The mode field of an inode contains a few bits that identify the file type, and the rest of the mode holds the permissions. The kernel checks the type before it applies a system call. Opening a directory for writing as if it were a file fails, and reading a socket with <code>cat</code> does not give you a file. The file type is set when the inode is created and does not change for the life of the inode.</p>' +
      '<p>The long listing shows the type as the first character of each line. The most common values are the hyphen for a regular file, the letter <code>d</code> for a directory, and the letter <code>l</code> for a symbolic link. The others are <code>c</code> for a character device, <code>b</code> for a block device, <code>p</code> for a named pipe, and <code>s</code> for a socket. The command <code>stat -c %F</code> prints the same information as words.</p>' +
      '<pre><code class="language-bash">stat -c \'%F\' /etc /dev/null /etc/hostname 2&gt;/dev/null\nls -l /dev/null</code></pre>' +
      '<p>The directory <code>/etc</code> is reported as a directory. The device <code>/dev/null</code> is a character special file. Its listing starts with <code>c</code>, and the two numbers before the date are its major and minor device numbers, which identify the driver and the particular device.</p>' +
      '<h2>Regular files and directories</h2>' +
      '<p>A regular file is the type most people mean by a file. Its data is a sequence of bytes, and the filesystem maps those bytes to blocks. Most programs work only with regular files, which is why many tools fail or behave oddly when given a device or a FIFO. A directory is also a file to the kernel, but its contents are records of names and inode numbers, as the earlier unit explained. The kernel allows only a few operations on a directory, such as listing it and looking up names within it.</p>' +
      '<h2>Symbolic links</h2>' +
      '<p>A symbolic link is a file whose data is a path. It is listed with the type <code>l</code>, and it can point at any type of inode, including a directory or a device. The kernel follows it during path lookup, so most programs never see the link as a link unless they ask. Tools such as <code>ls -l</code>, <code>stat</code>, and <code>find -type l</code> can tell them apart. The option <code>-L</code> in many commands tells them to follow links.</p>' +
      '<h2>Device files</h2>' +
      '<p>A character device transfers data one byte at a time, such as a terminal or a random number generator, and a block device transfers fixed-size blocks, such as a disk. Each device file contains a major number, which selects the driver, and a minor number, which selects the specific device that the driver manages. You rarely create device files by hand on a modern system, because the kernel and the device manager create them when hardware appears. Creating one requires privileges. The unprivileged lab cannot make new device nodes, but it can read the existing ones.</p>' +
      '<p>The device <code>/dev/null</code> is the simplest example. It accepts writes and discards them, and reads return end of file. The device <code>/dev/zero</code> returns an endless stream of zero bytes, which is useful for making test files of a chosen size. Both are character devices.</p>' +
      '<h2>Named pipes (FIFOs)</h2>' +
      '<p>A named pipe is created with <code>mkfifo</code>. It appears in the directory tree with the type <code>p</code>, but it holds no data on disk. Opening it for reading blocks until a writer opens it, and the reverse. The kernel moves bytes from the writer to the reader through memory. A FIFO gives two unrelated programs a rendezvous point in the filesystem, which an anonymous pipe made by the shell cannot do. Anonymous pipes, the vertical bar between commands, are covered in the process module.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkfifo demo-pipe\nls -l demo-pipe\nstat -c \'%F\' demo-pipe</code></pre>' +
      '<h2>Sockets</h2>' +
      '<p>A Unix domain socket is an endpoint for communication between processes on the same machine. It appears as a file of type <code>s</code>, and programs connect to it by name. The Docker client and many system services use this mechanism, and you will often see sockets under <code>/run</code>. The socket file does not contain the messages. The kernel handles them in memory, and the file is only the rendezvous point. A socket exists only while a process has it open, so a stale socket file left behind by a crashed program can block a new one from starting.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a command reports that it expected a regular file and got something else, run <code>stat -c %F</code> on the path first. It tells you immediately whether you have a device, a pipe, a socket, or a link.</p></div>' +
      '<h2>Why the type matters to a program</h2>' +
      '<p>Most programs check the type before they act, and many fail with a message that looks confusing until you know the type. A tool that copies a file reads from it until end of file, so pointing it at a FIFO blocks until a writer appears, and pointing it at a character device may read forever. A program that expects a directory and finds a symbolic link to a file must decide whether to follow the link. The type therefore decides whether a command is safe to run on a given path, and checking it first is a good habit in scripts.</p>' +
      '<p>The same reasoning applies to device files. Writing to the wrong device can destroy data, so a script that accepts a path from a user should check the type before it writes. The test <code>-f</code> accepts only regular files, which is a safer default than testing for existence alone.</p>' +
      '<h2>Finding files by type</h2>' +
      '<p>Later modules use <code>find -type</code> with the letters f, d, l, p, s, c, and b to select entries by type. The same letters appear in the long listing, so the vocabulary carries over. Use the type test whenever you want to act on files of one kind and leave the others alone.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>In the lab you will create a named pipe, read the type of a device file, and then find a symbolic link by type. The checks look at the output that you save, so the evidence matches the type the kernel reports.</p>' +
      '</div>',
    keyTakeaways: [
      "The file type is stored in the inode, and the first character of ls -l shows it: - regular, d directory, l link, c and b devices, p FIFO, s socket.",
      "Device files connect a name to a driver through major and minor numbers, and /dev/null discards everything written to it.",
      "A named pipe is a rendezvous point with no data on disk, and a socket is an in-memory channel between processes.",
      "stat -c %F prints the type as a word, and find -type selects entries by type."
    ],
    furtherReading: [
      { title: "pipe(7) and FIFOs: man7 overview", url: "https://man7.org/linux/man-pages/man7/pipe.7.html" },
      { title: "unix(7): sockets for local interprocess communication", url: "https://man7.org/linux/man-pages/man7/unix.7.html" }
    ]
  },

  "case-how-ls-reads-a-directory": {
    title: "System Deep-Dive: How ls Reads a Directory",
    intuition: "<p>When you run <code>ls</code>, the program does not read your files. It asks the kernel for the names in a directory, sorts them, and asks for metadata one entry at a time. The only system call that returns names is a directory read, and everything else is library code and formatting. Tracing one run shows how the abstractions from this unit fit together, and why some listings are fast while others are slow.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The program is a small pipeline</h2>' +
      '<p>The GNU <code>ls</code> program does four jobs in order. First it parses its options and its arguments. Then it opens each directory it must list. For every entry it reads, it may ask for the metadata. Finally it sorts the entries and writes them in the chosen format. Each job depends on the kernel for something different. The opening and reading depend on the directory operations of the filesystem. The metadata depends on the inode. The formatting depends only on the program, and it is the part most people look at.</p>' +
      '<p>The program is not a special case. Other directory tools, such as <code>find</code>, follow the same basic steps. What differs is how much of the metadata each one needs, and that difference is the main source of the performance gap between listing names and listing full details.</p>' +
      '<h2>Opening a directory</h2>' +
      '<p>The C library call <code>opendir</code> opens the directory with the <code>openat</code> system call and returns a handle. The kernel checks the read permission on the directory and returns a file descriptor. Notice that the check is on the directory itself. A directory with read permission but without execute permission lets you read the names but not follow them, which is the source of a subtle rule that the permissions module covers in detail.</p>' +
      '<h2>Reading the entries</h2>' +
      '<p>The library call <code>readdir</code> is built on the system call <code>getdents64</code>. The kernel fills a buffer with records, and each record holds an inode number, an offset, a type byte, and the name. The type byte is a hint that comes from the directory entry itself, which lets a program learn the type without a separate call on most filesystems. The names come back in the order the filesystem stores them, which is rarely alphabetical and is not stable across runs. That is why sorting must happen in the program.</p>' +
      '<p>A single call returns as many records as fit in the buffer, so a large directory takes several calls. The program repeats the call until the kernel returns zero bytes, which signals the end of the directory.</p>' +
      '<h2>Asking for metadata</h2>' +
      '<p>If the chosen format needs more than the name, the program calls <code>lstat</code> or the related <code>fstatat</code> for each entry. The "l" means that the call does not follow a symbolic link, so the program sees the link itself. For a long listing, this means one system call and one inode lookup per file. For a directory of ten thousand entries, that is ten thousand calls, and each one may read an inode from disk if it is not cached. This is the reason <code>ls -l</code> can feel slow on network filesystems and on very large directories.</p>' +
      '<p>The flag <code>-f</code> in GNU ls turns off sorting, implies <code>-a</code>, and skips the metadata calls when no long format is requested. The result is much faster for huge directories, and it is the right choice when you only need the names and their order does not matter.</p>' +
      '<h2>Sorting and formatting</h2>' +
      '<p>After the entries are collected, the program sorts them. The default comparison uses the collation rules of the current locale, which is why <code>ls</code> can produce a different order in different environments. Then it measures the widths of the columns, chooses how many columns fit the terminal width, and writes the output. When standard output is a terminal, colors are added by looking up file types and modes in a table that the environment can change.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Setting the variable <code>LS_COLORS</code> changes the colors that ls uses. Setting <code>TERM</code> or redirecting output changes whether colors are used at all. None of these settings change the files on disk.</p></div>' +
      '<h2>What the kernel does not know</h2>' +
      '<p>The directory read does not give the program a path. Names are relative to the directory handle, and the program combines them with the directory name to build a path for stat calls. A name that contains a slash cannot occur, because the kernel forbids it inside a directory record. A name can contain a newline, however, and that is the reason line-oriented parsers of ls output are unsafe.</p>' +
      '<h2>Lessons for your own tools</h2>' +
      '<p>If you write a script that needs the names in a directory, a glob is the simplest and safest choice, because the shell does the directory read and the sorting for you and passes the names as separate arguments. If you need metadata for each entry, <code>find</code> with an action such as <code>-printf</code> or a single <code>stat</code> call over many names is far more efficient than a loop that runs one command per file. The principle is the same one that governs ls: pay for metadata only when you use it.</p>' +
      '<p>You can watch this sequence with strace in the lab. Trace only the system calls you care about, and notice that the names arrive before the metadata calls begin.</p>' +
      '<pre><code class="language-bash">strace -e trace=openat,getdents64 ls /workspace 2&gt;&amp;1 | tail -n 4</code></pre>' +
      '</div>',
    keyTakeaways: [
      "ls opens a directory, reads its entries with getdents64, optionally calls lstat for each one, then sorts and formats the result.",
      "Names come back in storage order, so any sorting happens in the program using the current locale.",
      "A long listing costs one metadata lookup per entry, which is why ls -f and find are faster when metadata is not needed.",
      "Parsing ls output is unsafe because names may contain newlines; globs and find are the safer tools."
    ],
    furtherReading: [
      { title: "getdents(2): get directory entries", url: "https://man7.org/linux/man-pages/man2/getdents.2.html" },
      { title: "stat(2): lstat and fstatat", url: "https://man7.org/linux/man-pages/man2/stat.2.html" }
    ]
  },

  "build-tree-clone": {
    title: "Build: A tree Clone in Bash",
    intuition: "<p>Building a small version of a real command is the fastest way to find out whether you understand it. In this build you write <code>mytree.sh</code>, a script that prints a directory as an indented list, using only the shell and the tools you have already met. The task forces you to think about names, directories, sorting, and recursion, and the reference solution shows one clean way to combine them.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>/workspace/mytree.sh</code>. It takes exactly one argument, a directory, and prints every entry under that directory as an indented listing. The rules are short. Each level of nesting adds two spaces of indentation. Entries in a directory are printed in sorted order by name. A subdirectory is printed with a trailing slash, and its contents follow it, indented one level further. Hidden entries whose names start with a dot are skipped. Symbolic links are printed by name and are not followed, even when they point at a directory. If the number of arguments is wrong, the script prints a usage line to standard error and exits with status 2.</p>' +
      '<p>For the sample tree that the lab creates, the expected output has five lines. The file <code>a.txt</code> comes first, then the directory <code>sub/</code>, which contains <code>b.txt</code> and a deeper directory <code>deeper/</code> holding <code>c.txt</code>. The output must match exactly, including the spacing, because the checker compares the text.</p>' +
      '<h2>Start with the loop</h2>' +
      '<p>The core of the script is a loop over the entries in a directory. The shell glob <code>"$dir"/*</code> expands to the names in sorted order, and it omits names that start with a dot, which is the behavior the specification asks for. The loop must also handle an empty directory, where the glob does not match and the literal pattern is passed through. Testing that the entry exists, or that it is a symbolic link, handles that case cleanly.</p>' +
      '<p>Inside the loop, use <code>basename</code> or parameter expansion to strip the directory part from the name. Parameter expansion with <code>##*/</code> is faster and does not start another program. Then decide whether the entry is a real directory. The test <code>-d</code> follows symbolic links, so the test for a real directory must also check <code>-L</code> and reject links.</p>' +
      '<h2>Recurse with a function</h2>' +
      '<p>A recursive function is the natural fit. The function takes two arguments, the directory to walk and the current depth. It computes the indentation as a string of spaces with <code>printf</code> and a width specifier, then prints each entry. When an entry is a real directory, the function prints the name with a slash and calls itself with one more level of depth. Local variables keep the recursion from overwriting the outer loop\'s state, which is the reason for the <code>local</code> declaration in the reference solution.</p>' +
      '<h2>Checking your work</h2>' +
      '<p>Make the sample tree with the commands in the first lab step, then run the script with that tree as the argument. Compare the output with the expected listing in the lab. If a line is missing, check the glob and the empty directory case. If the order is wrong, check whether you sorted by the glob or by a command that uses a different collation. If a symbolic link is followed and its contents appear, the real-directory test is wrong.</p>' +
      '<h2>Common mistakes to watch for</h2>' +
      '<p>The first common mistake is forgetting that the glob omits hidden names, so a directory that contains only hidden files prints nothing. That may be correct under the specification, but it is worth noticing. The second is printing the top-level directory name in the listing. The specification asks for the entries inside the argument, not the argument itself, so the first loop must start from the contents.</p>' +
      '<p>The third mistake is building the indentation with a loop that appends spaces one at a time. It works, but it is slower and harder to read than a single printf with a width. The fourth is forgetting to quote the path in the glob. A directory name with a space in it breaks an unquoted expansion, and the quotes around the variable are what keep the walk correct. Test your script on a directory whose name contains a space before you consider it finished.</p>' +
      '<p>Finally, notice that the recursion depth is limited only by the length of the paths the kernel accepts. For a deep tree, the function could hit that limit, but for the sample tree in the lab, the depth is three and there is no concern.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference solution is short and uses only the shell builtins it needs. Read it after you have written your own version, and compare the choices. In particular, notice how the link test comes before the directory test, and how the function passes its depth as a plain integer.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# mytree.sh DIR: print a tree-like listing of DIR, sorted, without following links\nset -eu\n[ $# -eq 1 ] || { echo "usage: mytree.sh DIR" &gt;&amp;2; exit 2; }\n\nwalk() {\n  local dir=$1 depth=$2 entry name indent\n  indent=$(printf \'%*s\' $((depth * 2)) \'\')\n  for entry in "$dir"/*; do\n    [ -e "$entry" ] || [ -L "$entry" ] || continue\n    name=${entry##*/}\n    if [ -d "$entry" ] &amp;&amp; [ ! -L "$entry" ]; then\n      printf \'%s%s/\\n\' "$indent" "$name"\n      walk "$entry" $((depth + 1))\n    else\n      printf \'%s%s\\n\' "$indent" "$name"\n    fi\n  done\n}\n\nwalk "$1" 0</code></pre>' +
      '<p>The script runs as a normal program. Make it executable with <code>chmod</code> if you want to run it by name, but the lab runs it with <code>bash</code> so the permission bits are not needed for the check.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Once the basic version works, try adding a depth limit as an optional second argument, or print a count of entries at the end. Each extension teaches a different skill. A depth limit makes you thread a value through the recursion, and a count makes you think about where state should live. Keep the script under thirty lines even as you extend it, which is a good sign that the design is clear.</p>' +
      '</div>',
    keyTakeaways: [
      "A tree-like listing is a recursive walk over sorted directory entries, with indentation that grows by one level per directory.",
      "Testing with -L before -d keeps a symbolic link from being followed and listed as a directory.",
      "The glob that expands a directory returns names in sorted order and skips names that start with a dot.",
      "Use local variables inside a recursive function so each call has its own state."
    ],
    furtherReading: [
      { title: "Bash manual: Pathname Expansion and the test builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX Shell Command Language", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  }
});
