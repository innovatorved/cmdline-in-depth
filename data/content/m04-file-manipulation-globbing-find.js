window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m04"] = Object.assign(window.MODULE_CONTENT["m04"] || {}, {
  "creating-files-and-directories": {
    title: "Creating Files & Directories: touch & mkdir -p",
    intuition: "<p>Creating a file on Linux is cheap: it is one directory entry and one inode, with no data yet. <code>touch</code> makes an empty file or updates the times of an existing one, and <code>mkdir</code> makes a directory, with <code>-p</code> creating every missing level of a path in one step. These commands look trivial, but they show how the kernel treats files as names plus metadata, and they set up the habits that keep scripts safe to rerun.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A new file is a new name and a new inode</h2>' +
      '<p>When you create a file, the kernel allocates an inode, records the file type, the owner, the permissions, and the three timestamps, and adds a name to a directory that points at the inode. No data blocks are allocated until something is written. That is why a fresh file has size zero, and why an empty file costs almost nothing on disk. The inode number is assigned by the filesystem, and the name is only a directory entry that can later be renamed or removed.</p>' +
      '<p>The permissions of a new file come from the process that creates it, minus the umask, which a later unit in this module covers. The owner is the effective user of the process. Nothing about the new file depends on the directory that holds it, except that the directory must be writable and searchable by the creator.</p>' +
      '<h2>touch: create or update</h2>' +
      '<p>The command <code>touch</code> has two jobs. If the named file does not exist, it creates an empty regular file. If the file exists, it updates the access and modification times to the current time without changing the contents. This second behavior is the reason touch is used to mark a file as newer, for example to tell a build tool that a target is up to date. It also explains why running touch on an existing file is harmless.</p>' +
      '<p>The option <code>-c</code> means do not create the file if it is missing, which is useful when you want to update times only when a file is already present. The option <code>-d</code> sets a time you choose, and the option <code>-r</code> copies the times of another file. Each of these updates the change time, because the inode has been modified.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch notes.txt\nstat -c \'%s %n\' notes.txt\necho "first line" &gt; notes.txt\ntouch notes.txt\nstat -c \'%s %n\' notes.txt</code></pre>' +
      '<p>The first size is zero. After the write and the touch, the size is still the length of the text, because touch leaves the contents alone. The times change, but the data does not.</p>' +
      '<h2>mkdir and the -p option</h2>' +
      '<p>The command <code>mkdir</code> creates a directory. By default it fails if any part of the path before the last name is missing, and it fails if the final name already exists. The option <code>-p</code> changes both rules. It creates every missing parent along the path, and it succeeds without error when the directory already exists. Running <code>mkdir -p</code> twice is therefore safe, which is what makes it a good first line in a script.</p>' +
      '<p>The option <code>-m</code> sets the permission bits of the new directories. It applies to the final directory only when you use -p, and it is a shortcut for a chmod that follows the mkdir. The option <code>-v</code> prints each directory as it is created, which is a good way to confirm what a command did.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p projects/2026/notes\nmkdir projects/2026/notes\necho "exit status: $?"</code></pre>' +
      '<p>The first command succeeds whether or not the path already exists. The second fails, because without -p mkdir refuses to create a directory that is already there, and the status prints as one.</p>' +
      '<h2>Atomic creation with noclobber</h2>' +
      '<p>A common bug in scripts is to write a file that another process is also writing. The shell offers a safety option, <code>set -o noclobber</code>, which stops the redirection operator from overwriting an existing file. With it on, the command <code>echo a &gt; lock</code> fails if lock exists. The override is <code>&gt;|</code>. This does not make creation atomic across all programs, but it turns an accidental overwrite into a visible error.</p>' +
      '<p>For a lock file, the lesson is the same as for any check-then-create sequence: testing for a file and then creating it leaves a window in which another process can act. The safe pattern uses one operation that fails if the name already exists, such as a noclobber redirect or a directory created with mkdir, which is atomic for the name it creates.</p>' +
      '<h2>Names, spaces and special characters</h2>' +
      '<p>Any byte except the slash and the NUL byte can appear in a file name. Spaces, newlines, and leading dashes are all legal, and they cause trouble. A name beginning with a dash looks like an option to a command, so the usual defense is the end-of-options marker, two dashes. Writing <code>touch -- -notes</code> creates a file named dash notes. Quote names with spaces, and prefer short names without special characters when you choose them yourself.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>mkdir -p</code> at the top of a script that writes into a directory, and check the result with <code>test -d</code> before you write. Doing so makes the script safe to run again after a partial failure.</p></div>' +
      '<h2>Timestamps and what touch sets</h2>' +
      '<p>A new file gets all three timestamps set to the moment of creation. The access time records reads, the modification time records changes to the data, and the change time records changes to the inode, which includes the creation itself. Because touch sets the modification and access times and then changes the inode, the change time also moves forward. This is why a file created with an old date from touch -d still shows a recent change time, a fact that the stat unit explains in detail.</p>' +
      '<p>Build systems use these times to decide whether a target is out of date. A target older than its source needs rebuilding, and touch on the target marks it as current. Use this carefully, because touching a file tells the build that it is up to date whether or not the contents match the sources.</p>' +
      '<h2>Directories as containers of names</h2>' +
      '<p>A directory is itself a file whose contents are a table of names. Creating a directory therefore creates an inode and two entries, the dot entry for itself and the dot-dot entry for its parent. The parent gains one link for each subdirectory, which is why its link count rises with the number of children. This detail is visible in long listings, where the second column of a directory counts its subdirectories plus two.</p>' +
      '<h2>Directory names and the working path</h2>' +
      '<p>A directory name is a directory entry like any other, so the same rules apply to it. A name can be long, but the kernel limits each component to 255 bytes and a full path to a larger fixed size, so very deep trees fail with a name-too-long error. Keep names short and meaningful, and avoid spaces in names that scripts will handle, because every script that touches the directory must then quote the path.</p>' +
      '<p>Before you create a tree in a script, decide where it lives. A relative path depends on the current directory, and a script started from cron or a service may start somewhere unexpected. Build the path from a known base, and check that the base exists with <code>test -d</code> before any mkdir runs. This turns a stray directory in the wrong place into an error you see immediately.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates nested directories, touches a file that already has content, and checks an exit status. Each result is saved in <code>/workspace</code>, so the checker can see the directories and files you made.</p>' +
      '</div>',
    keyTakeaways: [
      "A new file is a directory entry plus an inode, and it has no data blocks until something is written.",
      "touch creates a missing file and updates the times of an existing file without changing its contents.",
      "mkdir -p creates missing parents and succeeds if the directory already exists, which makes it safe to rerun.",
      "Use -- before names that start with a dash, and use noclobber to stop accidental overwrites."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: touch invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "GNU coreutils manual: mkdir invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "copy-move-and-rename": {
    title: "Copying, Moving & Renaming: cp & mv",
    intuition: "<p><code>cp</code> creates a new inode and copies the data into it, while <code>mv</code> usually changes only a directory entry. Inside one filesystem, moving or renaming is a single atomic operation, and that is why it is fast regardless of file size. Across filesystems, mv has to copy and then delete, which changes its cost and its failure modes. Knowing which case you are in explains most surprises with these two commands.</p>",
    content: '<div class="lesson-content">' +
      '<h2>cp makes a new file</h2>' +
      '<p>The command <code>cp</code> reads the source file and writes its bytes into a newly created file. The result is a separate inode with its own data blocks. Changing the copy never changes the original, and deleting the original does not affect the copy. The time taken depends on the size of the data, because every byte must be read and written. The new file receives the permissions of the source minus the umask, and the owner of the process, and it gets new timestamps unless you ask cp to preserve them.</p>' +
      '<p>Preserving attributes matters for backups. The option <code>-p</code> keeps the mode, the owner where permitted, and the timestamps. The option <code>-a</code> is the archive mode, which is recursive and also preserves symbolic links, so the copy is a faithful image of the tree. Use <code>-a</code> when you want a copy that behaves like the original.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p src\necho "data" &gt; src/file.txt\ncp src/file.txt copy.txt\ncp -r src backup\nls backup</code></pre>' +
      '<p>The first copy creates a new regular file. The recursive copy creates the directory backup and the file inside it. The listing shows file.txt.</p>' +
      '<h2>mv renames when it can</h2>' +
      '<p>The command <code>mv</code> behaves differently depending on where the destination is. Inside a single filesystem, it calls the rename system call. That call changes one directory entry from the old name to the new one, and it does not touch the data. A rename of a file that is one gigabyte long takes the same time as a rename of an empty file. The operation is also atomic: another process sees either the old name or the new name, never a half-written state.</p>' +
      '<p>Across filesystems the inode cannot be moved to another device by renaming, so mv copies the data, preserves what it can, and then removes the source. If the copy fails partway, the source is still intact, but the destination may be incomplete. That is why a cross-filesystem move of a large directory can be slow and can leave debris after an interruption.</p>' +
      '<h2>Renaming, moving into a directory, and overwriting</h2>' +
      '<p>The same command handles three cases. If the destination is an existing directory, mv moves the source inside it. If the destination does not exist, mv renames the source to that name. If the destination is an existing file, mv replaces it, and the old contents are lost without warning unless you ask for interaction. The option <code>-i</code> prompts before overwriting, and <code>-n</code> refuses to overwrite at all. The option <code>-t</code> names the target directory first, which is useful when you move several files into one place.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmv copy.txt renamed.txt\nmkdir -p archive\nmv renamed.txt archive/\nls archive</code></pre>' +
      '<p>The first command is a rename inside one directory. The second moves the file into a directory, which is still a rename because the directory is on the same filesystem.</p>' +
      '<h2>cp and mv with directories and links</h2>' +
      '<p>Copying a directory requires the recursive option, because cp refuses to copy a directory without it. Moving a directory is always cheap inside one filesystem, because only the entry changes. A symbolic link is moved as a link, not followed. These rules are easy to remember if you keep the model in mind: cp creates new data, and mv renames existing entries.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Watch the trailing slash and the target name. The command <code>cp -r src dest</code> creates dest as a copy of src if dest does not exist, but it copies src into dest if dest already exists. Check whether the destination exists before you run a recursive copy in a script.</p></div>' +
      '<h2>Preventing surprises</h2>' +
      '<p>Use <code>cp -i</code> and <code>mv -i</code> in interactive sessions if you want a prompt, or use <code>-n</code> in scripts to refuse overwrites. Use <code>-v</code> to see each action. For batch work, a dry run is safer than a guess: list the sources with ls or find first, confirm the destination, and only then run the copy or move.</p>' +
      '<h2>Copying with links and updates</h2>' +
      '<p>The option <code>-u</code> copies a file only when the source is newer than the destination, or when the destination is missing. It is a simple way to refresh a mirror without rewriting files that have not changed. Combined with <code>-a</code>, it gives a cheap incremental copy for a directory tree, although a dedicated tool such as rsync handles deletions and partial transfers better. The option <code>-l</code> creates hard links instead of copies, and <code>-s</code> creates symbolic links. These options turn cp into a way to build views of data without duplicating it.</p>' +
      '<p>A hard-link copy is only safe when nobody edits the files in place, because every name shares one inode. A symbolic-link copy depends on the source staying where it is. Choose the form that matches how the copy will be used, and say so in a comment when you write the script.</p>' +
      '<h2>Moving between filesystems in practice</h2>' +
      '<p>You can see whether a move will be a rename by comparing the device numbers of the source and destination directories. The command <code>stat -c %d</code> prints the device number. Equal numbers mean one filesystem, and a rename is possible. Different numbers mean mv will copy. This check takes a second and tells you what the cost will be before you start a large move.</p>' +
      '<p>When a copy across filesystems is interrupted, the destination may hold part of the data. A safe script copies to a temporary name on the destination filesystem, verifies the size or a checksum, and then renames the file into place. The final rename is the only step that makes the new name visible, which is the same atomic pattern the last unit of this module explains.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab copies a file, copies a directory, renames a file, and moves it into another directory. Each step leaves evidence in /workspace, and the checks look at the names and the contents rather than at the inode numbers.</p>' +
      '</div>',
    keyTakeaways: [
      "cp creates a new inode and copies the data, so the cost grows with the file size.",
      "Inside one filesystem, mv is a rename of a directory entry, which is fast and atomic.",
      "Across filesystems, mv copies and then deletes, and an interruption can leave the destination incomplete.",
      "A recursive copy into an existing directory places the copy inside it, so check the destination first."
    ],
    furtherReading: [
      { title: "rename(2): change the name or location of a file", url: "https://man7.org/linux/man-pages/man2/rename.2.html" },
      { title: "GNU coreutils manual: cp invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "deleting-safely-with-rm": {
    title: "Deleting Safely: rm, rmdir & Why There's No Undo",
    intuition: "<p>On Linux, <code>rm</code> does not erase data. It removes a directory entry, and the kernel frees the inode only when no name refers to it and no process has it open. There is no recycle bin in the command line. That makes deletion fast and final, and it means that the safety has to come from how you run the command, not from a recovery step afterward.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What rm actually does</h2>' +
      '<p>The command <code>rm</code> calls the unlink system call for each name it is given. Unlink removes one directory entry and decrements the link count of the inode. When the count reaches zero and no process holds the file open, the kernel frees the blocks and the inode. Until then, the data may still be readable through another name or through an open descriptor, which is the reason a running process can keep writing to a log file that has been removed.</p>' +
      '<p>Freed blocks are reused by the filesystem, and the old bytes may remain on the disk until they are overwritten. That is why a deleted file is not reliably recoverable with ordinary tools, and why shredding a file does not guarantee erasure on journaled filesystems or on solid state drives. The right defense is to avoid the deletion or to have a backup, not to count on recovery.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p trash/full\ntouch trash/a.txt\nrm trash/a.txt\nls trash</code></pre>' +
      '<p>The file is gone from the listing at once. The space is freed as soon as the link count reaches zero, which here is immediately.</p>' +
      '<h2>rmdir removes only empty directories</h2>' +
      '<p>The command <code>rmdir</code> removes a directory, but only when the directory is empty. It refuses to remove a directory that holds any entry, including hidden ones, and it reports "Directory not empty". This is a useful safety net. A script that uses rmdir instead of rm -r cannot delete a tree that contains files it does not know about. Use rmdir in the common case of removing a directory you created and expect to be empty.</p>' +
      '<h2>rm -r and the options that protect you</h2>' +
      '<p>The option <code>-r</code> removes a directory and everything under it. It is the most dangerous option in common use, because one wrong path deletes a tree. The option <code>-i</code> prompts before each removal, and <code>-I</code> prompts once when more than three files are removed or when the operation is recursive. The option <code>-f</code> suppresses prompts and errors for missing files, which is useful in scripts that must succeed even when a file is absent, but it also hides mistakes.</p>' +
      '<p>The option <code>-v</code> prints each name as it is removed. In a new directory, run the command with -v first to see what it would do, or use find to list the same names. A list you have read is far safer than a command you have only imagined.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch -- -start-with-dash.txt\nrm -v -- -start-with-dash.txt</code></pre>' +
      '<p>The double dash ends option parsing, so the name is treated as a file. Without it, rm would read the name as an option and fail.</p>' +
      '<h2>Protecting the root and other important paths</h2>' +
      '<p>GNU rm refuses to recurse into the root directory by default, which is a guard against a command like rm -rf / with a stray space. Keep that protection on, and be wary of variables that may expand to nothing. A command such as <code>rm -rf "$dir/"*</code> deletes everything in the current directory if $dir is empty, because the path becomes the root. Quoting the variable does not help when the variable is empty. Check the variable first, and use the shell option set -u to make an unset variable an error.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not run rm with a glob and no check. A pattern such as <code>rm *</code> in the wrong directory removes every file there, and a hidden file is only removed if you name it. Run ls with the same pattern first, and read the result.</p></div>' +
      '<h2>A safer habit: move before you remove</h2>' +
      '<p>A practical alternative is to move the files to a holding directory first, and to delete that directory after a delay. A move inside one filesystem is only a rename, so it is as fast as a delete and fully reversible until you empty the holding area. Many desktop trash systems do exactly this. On a server, the same pattern is a cheap insurance policy.</p>' +
      '<h2>Deleting in a loop</h2>' +
      '<p>A common script removes files older than a given age. It is tempting to write a loop over ls output, but a safer structure lets find select the files and performs the deletion with -delete or with -exec rm plus a batch. Use find -mtime with a clear limit, run the find without the action first to see the list, and only then add the action. A dry run with -print costs nothing and catches the mistake you did not expect.</p>' +
      '<p>Deleting a file that is open in another program does not stop that program. The program keeps writing to the unlinked inode until it closes the file, and the space appears only after it does. A tool that expects a file to disappear immediately can be confused by this, so restart the program or truncate the file if the space matters more than the program state.</p>' +
      '<h2>Recovering what was lost</h2>' +
      '<p>If the data matters, the defense is a copy made before the deletion, not a recovery tool after it. Snapshots on a filesystem that supports them, regular backups to another disk, and version control for text files are all reliable. Forensic recovery tools can sometimes find the bytes of a deleted file, but they cannot promise the whole file or its name, and they do not work on every storage device. Plan so that you never need them.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab removes an empty directory, shows that rmdir refuses a directory with contents, and removes a file in verbose mode. Each result is saved, so the checker can confirm both what was removed and what was refused.</p>' +
      '</div>',
    keyTakeaways: [
      "rm removes a name, and the kernel frees the data only when the link count is zero and no process has the file open.",
      "rmdir removes only empty directories, which makes it a useful guard in scripts.",
      "Use rm -v to see each removal, and -- before names that start with a dash.",
      "An unset variable in a path can turn rm -rf into a command that deletes far more than intended, so check variables first."
    ],
    furtherReading: [
      { title: "unlink(2): delete a name and possibly the file it refers to", url: "https://man7.org/linux/man-pages/man2/unlink.2.html" },
      { title: "GNU coreutils manual: rm invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "glob-patterns-and-brace-expansion": {
    title: "Glob Patterns & Brace Expansion",
    intuition: "<p>Globs and braces are how the shell turns short patterns into lists of names before any program runs. A glob matches existing names in the file system, while brace expansion builds names from a list and does not check that they exist. The two happen at different points in the shell's processing order, and mixing them up explains many puzzling results.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Expansion happens before the program starts</h2>' +
      '<p>When you type <code>ls *.txt</code>, ls never sees the asterisk. Bash expands the pattern against the directory and replaces the word with the matching names, which are passed to ls as separate arguments. If nothing matches, bash passes the pattern through unchanged unless a shell option says otherwise. The program receives only words, and it cannot tell whether a word came from a glob.</p>' +
      '<p>This is why globs are safe for building argument lists. The names are passed as separate arguments with their spaces intact, provided that you quote the expansion. It is also why globs are the preferred way to process files in a script, instead of parsing the output of ls.</p>' +
      '<h2>The basic glob characters</h2>' +
      '<p>An asterisk matches any string, including the empty string, but not a leading dot. A question mark matches exactly one character. A bracket expression such as <code>[abc]</code> matches one character from the set, and <code>[a-z]</code> matches a range according to the collation of the locale. An exclamation mark inside the brackets, as in <code>[!abc]</code>, negates the set. The leading dot rule is important: a hidden file is matched only by a pattern that begins with a dot, so the normal listing ignores files such as .profile.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p globs\ntouch globs/a.txt globs/b.txt globs/c.log globs/.hidden.txt\necho globs/*.txt\necho globs/?.log</code></pre>' +
      '<p>The first command prints two names, and the hidden file is not among them. The second matches the single-character name c.log.</p>' +
      '<h2>Brace expansion is textual</h2>' +
      '<p>Braces are a different mechanism. Bash expands <code>{a,b,c}</code> into three words, and the result does not depend on the file system. The command <code>echo {a,b}.txt</code> prints a.txt and b.txt even if neither exists. Brace expansion is also how you write sequences, such as <code>{1..5}</code> or <code>{a..e}</code>, and it can nest, so a single command can build a tree of directory names.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho {a,b}.txt\nmkdir -p backup/{2025,2026}/{jan,feb}\nls backup/2026</code></pre>' +
      '<p>Brace expansion happens first, which is why the command creates four directories in one step. Each combination becomes one path, and mkdir -p creates the missing parents.</p>' +
      '<h2>The order of expansions</h2>' +
      '<p>Bash performs several expansions in a fixed order: brace expansion, then tilde expansion, parameter and command substitution, arithmetic, word splitting, and pathname expansion, which is glob matching. Brace expansion happens before globbing, so <code>echo g{a,b}*</code> first becomes two patterns and then matches each. Word splitting happens before globbing as well, which is why an unquoted variable containing an asterisk is expanded into matches. Quoting a variable stops word splitting and globbing, and this is why quotes are essential around variables that hold names.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A glob that matches nothing is left as written by default. The command echo *.zip in an empty directory prints the literal string *.zip. Extended globs and nullglob, which the next unit covers, change this behavior.</p></div>' +
      '<h2>Sorting and locale</h2>' +
      '<p>Glob matches are sorted according to the collation of the current locale. In the C locale, uppercase letters sort before lowercase ones, and punctuation sorts by byte value. In a UTF-8 English locale, letters are compared more loosely, and the order of names that differ only in case or punctuation can change. A script that depends on order should set the locale or sort the output explicitly.</p>' +
      '<h2>Why a glob is not a regular expression</h2>' +
      '<p>Globs and regular expressions look similar, and they are different languages. A glob describes names and always matches a whole word, so the pattern <code>*.txt</code> means any name that ends in .txt. A regular expression describes text and can match anywhere in a line, so the same letters in grep mean something else. The question mark in a glob matches one character, while in a regular expression it makes the previous item optional. Mixing them is a frequent source of mistakes, especially in commands such as grep and find that take one or the other.</p>' +
      '<p>When you pass a glob to a command that expects a regular expression, the glob is expanded first by the shell. The command then receives the list of names, and the expression is applied to something it was not written for. Put patterns for grep in quotes so the shell does not expand them, and use find -name for glob matching on names.</p>' +
      '<h2>Building paths with braces and variables</h2>' +
      '<p>Brace expansion combines well with variables. The command <code>mkdir -p "$base"/{src,test,docs}</code> creates three directories under a base path, and the quotes keep the base intact when it contains spaces. Brace expansion runs before parameter expansion, so the list inside the braces is fixed text, and only the variable outside the braces is filled in later. Keep the list literal and the variable outside, as shown here, because a list stored in one string variable is a single word and is not split into the braces\' items.</p>' +
      '<p>Sequences are handy for numbered files. The expansion <code>file{1..3}.txt</code> gives three names, and <code>{01..10}</code> keeps the leading zeros, which matters for sorting. A step can be given as in <code>{0..10..2}</code>, which counts by twos. These forms make test data easy to generate without a loop.</p>' +
      '<h2>Globs in loops and conditions</h2>' +
      '<p>A glob is most often used in a for loop, as in <code>for f in *.log; do ...; done</code>. The loop receives each matching name in turn, and the shell does the directory read for you. Quote the variable inside the loop, as in "$f", so that a name with spaces remains one argument. A loop over a glob is the clearest way to process a small, known set of files, and it avoids the parsing hazards of ls.</p>' +
      '<p>The test command can check a glob too, but only through a loop or an array, because a glob that matches several names gives a test several words. The usual check is to see whether a pattern matched anything, which the nullglob unit covers in detail. Until you have that option, test the first match with the -e test, which is false when the literal pattern was returned.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a few files, matches them with a glob, and creates a set of directories with one brace expression. The checks compare the words the shell produced, so you can see exactly what the expansion gave.</p>' +
      '</div>',
    keyTakeaways: [
      "A glob is expanded by the shell against existing names before the program starts, and a pattern with no matches is passed through unchanged.",
      "Patterns do not match a leading dot unless the pattern starts with a dot, so hidden files are excluded by default.",
      "Brace expansion is textual and does not check the file system, so it can build paths for directories that do not exist yet.",
      "Expansion order matters: braces, then word splitting, then globbing, and quotes stop the last two."
    ],
    furtherReading: [
      { title: "Bash manual: Filename Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX Pattern Matching Notation", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },

  "extended-globs-dotglob-nullglob": {
    title: "Extended Globs, dotglob & nullglob",
    intuition: "<p>The default glob rules are simple, but they are not always what you need. Shell options let you match hidden files, change what happens when nothing matches, and write richer patterns with alternatives and repetition. Each option is off by default for a reason, and each one changes the meaning of the same text, so you should turn one on only inside a scope where you have thought about the result.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Shell options change expansion</h2>' +
      '<p>Bash controls several glob behaviors with options that you set with <code>shopt</code>. A setting applies to the current shell, and it is seen by every command you run after it. Changing an option in an interactive session affects everything that follows, so it is good practice to set options inside a subshell or a script, and to restore them when you finish. The command <code>shopt</code> with no arguments lists the options and their state.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p eg\ntouch eg/a.txt eg/b.txt eg/.secret eg/c.md\nshopt -s dotglob\necho eg/*\nshopt -u dotglob</code></pre>' +
      '<p>With dotglob on, the asterisk matches the hidden file .secret as well. Bash does not match the special entries . and .. in a glob by default, so the output lists only real names. The final command turns the option off again.</p>' +
      '<h2>dotglob: including hidden names on purpose</h2>' +
      '<p>The dotglob option makes the wildcard match names that start with a dot. It is useful for operations on everything in a directory, such as copying the contents of a configuration directory including its dotfiles. Be careful with commands that delete. A pattern such as <code>rm -r *</code> with dotglob on removes hidden files too, which is often more than you intended. The safer habit is to name the hidden files explicitly, such as <code>.[!.]*</code>, which matches dot names except the two special ones.</p>' +
      '<h2>extglob: richer patterns</h2>' +
      '<p>With the extglob option on, bash understands a set of patterns written with parentheses. The form <code>@(a|b)</code> matches exactly one of the alternatives, <code>?(x)</code> matches zero or one occurrence, <code>*(x)</code> matches zero or more, <code>+(x)</code> matches one or more, and <code>!(x)</code> matches anything except x. These patterns let you write a filter in one word, which is convenient for cleaning up a directory.</p>' +
      '<pre><code class="language-bash">cd /workspace\nshopt -s extglob\necho eg/@(a|b).txt\necho eg/!(*.txt)\nshopt -u extglob</code></pre>' +
      '<p>The first command matches a.txt and b.txt. The second matches every name in eg that does not end in .txt, which here is the Markdown file and the hidden file is excluded by the usual leading dot rule.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Extended patterns are a bash feature, not a POSIX one. A script that turns on extglob depends on bash, and a script run under another shell may treat the same text differently. Put a bash shebang on any script that uses them.</p></div>' +
      '<h2>nullglob: an empty result is an empty list</h2>' +
      '<p>By default, a pattern that matches nothing is passed through as the literal text. A loop over <code>*.zip</code> in a directory without zip files runs once, with the word *.zip, and the command then fails on a file that does not exist. The option <code>nullglob</code> changes this behavior so that a pattern with no matches expands to nothing. The loop body does not run, and the command has no arguments.</p>' +
      '<pre><code class="language-bash">cd /workspace\nshopt -s nullglob\necho eg/*.zip\nshopt -u nullglob\necho eg/*.zip</code></pre>' +
      '<p>With nullglob on, the first echo prints an empty line. With it off, the second echo prints the literal pattern.</p>' +
      '<h2>failglob and globstar</h2>' +
      '<p>The option <code>failglob</code> makes a pattern with no matches an error, which stops the command from running. It is a strict alternative to nullglob. The option <code>globstar</code> adds the double asterisk, which matches directories recursively, so <code>**/*.c</code> finds C files at any depth. Both options need care: globstar can descend into large trees and can follow directories you did not intend, and in a large tree find is usually the better tool.</p>' +
      '<h2>Guidance for scripts</h2>' +
      '<p>Set options as close to the place they matter as you can, and restore the previous state afterward. Prefer the default behavior when it is enough. When you need nullglob, write the option at the top of the loop, and test the loop on an empty directory as well as a full one, because the empty case is where most surprises are hiding.</p>' +
      '<h2>Choosing the right option for the job</h2>' +
      '<p>Most scripts need none of these options. The default glob, which skips hidden names and leaves unmatched patterns alone, is the safest choice for reading files. Add dotglob only when a loop must include hidden files, and add nullglob when a loop must do nothing for an empty match. Use extglob when a pattern with alternatives is clearer than two commands, and only in scripts that declare bash.</p>' +
      '<p>A useful test for any glob in a script is to run it in an empty directory and in a directory that contains a file with an unusual name. The empty case shows whether the loop body runs by accident, and the unusual name shows whether quoting is correct. Test both before you trust the script.</p>' +
      '<h2>Scoping shell options</h2>' +
      '<p>Options are shell state, so changing them in a script affects the rest of that script. Put the option change inside a function or a subshell when you need it for one block. The pattern <code>(shopt -s nullglob; for f in *.zip; do echo "$f"; done)</code> leaves the outer shell unchanged. This habit makes scripts easier to combine, because a function does not silently alter the behavior of the caller.</p>' +
      '<h2>Reading a glob before you run it</h2>' +
      '<p>A practical habit is to echo a glob before you use it with a destructive command. The echo shows exactly what the shell will pass, and it costs nothing. Shell options change that list, so echo the pattern again after changing an option. A pattern that looked safe with the default settings may match hidden files or fail silently once dotglob or nullglob is set, and the echo is the fastest way to notice.</p>' +
      '<p>Combine the habit with a count. The command <code>echo pattern | wc -w</code> tells you how many words the shell produced, and a number that is larger than expected is the earliest warning that a pattern is too broad.</p>' +
      '<h2>Reading a pattern before you run it</h2>' +
      '<p>A pattern in a script is easier to review when the expansion is visible. Put an echo in front of the command in a dry run, so the shell prints the words it would pass. With extended and hidden-file options, the printed list can differ from what you expect, and seeing it is the cheapest check you can make. A command that deletes should always get that dry run first.</p>' +
      '<p>Keep option changes close to the loop or command that needs them. A pattern that depends on three shell options is hard to read, and a reader may not notice that dotglob is on. Write a comment that names the option when you change it, so the next person knows the state of the shell.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab shows dotglob, extglob, and nullglob, and it saves the output of each in /workspace. The checks look at the words each option produced, so the results must match the behavior of the option you were asked to use.</p>' +
      '</div>',
    keyTakeaways: [
      "shopt -s dotglob makes wildcards match hidden names, which is convenient for reads and dangerous for deletes.",
      "extglob adds patterns such as @(a|b) and !(x), and it is a bash feature rather than a POSIX one.",
      "nullglob makes a pattern with no matches expand to nothing, which avoids loops that run once on a literal pattern.",
      "Shell options apply to the whole shell session, so change them in a subshell or restore them afterward."
    ],
    furtherReading: [
      { title: "Bash manual: The Shopt Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash manual: Pattern Matching", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },

  "finding-files-with-find": {
    title: "Finding Files with find: Tests & Actions",
    intuition: "<p><code>find</code> walks a directory tree and evaluates a small expression for every entry it meets. The expression is made of tests, which select entries by name, type, size, or time, and actions, which print, delete, or run something on each match. Once you understand that model, find becomes a precise tool, and the same expression works from a single directory to an entire disk.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The shape of a find command</h2>' +
      '<p>A find command has three parts: one or more starting points, then an expression, then nothing else. The starting points come first, and find walks each one in turn. The expression is read from left to right, and it is evaluated for each entry. If you omit the expression, find prints every name, which is the default action. Most of the power comes from combining tests with the operators and, or, and not.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p tree/src/lib tree/docs\ntouch tree/src/main.c tree/src/lib/util.c tree/docs/readme.md\nfind tree -name \'*.c\'</code></pre>' +
      '<p>The test <code>-name</code> matches the base name of each entry against a glob, and the quotes stop the shell from expanding the pattern before find sees it. The output lists the two C files, in the order the directory walk reaches them.</p>' +
      '<h2>Common tests</h2>' +
      '<p>The test <code>-type</code> selects an entry by its type, with f for a regular file, d for a directory, and l for a symbolic link. The test <code>-size</code> compares the size, and a suffix such as k or M gives the unit. The number is rounded up, so <code>-size +1k</code> selects entries of more than one kilobyte. The time tests <code>-mtime</code>, <code>-atime</code>, and <code>-ctime</code> count days, and <code>-newer</code> compares against another file. The test <code>-empty</code> selects empty files and empty directories.</p>' +
      '<p>The option <code>-maxdepth</code> limits how deep the walk goes, and <code>-mindepth</code> skips the shallower levels. These options are global, so they should appear before the tests. Use <code>-maxdepth 1</code> when you want the entries of a directory without the recursion.</p>' +
      '<h2>Actions and the default</h2>' +
      '<p>The action <code>-print</code> writes each matching name followed by a newline. The action <code>-print0</code> writes a NUL byte instead, which is safe for names that contain newlines. The action <code>-delete</code> removes each match, and <code>-exec</code> runs a command on each match. Adding an action changes the default: once you use -exec or -delete, the implicit print is off, so an expression with only a test prints the name and an expression with an action does what the action says.</p>' +
      '<pre><code class="language-bash">cd /workspace\nfind tree -type f -name \'*.md\'\nfind tree -type d -maxdepth 1</code></pre>' +
      '<p>The first command prints the Markdown file. The second lists the directories directly under tree, including tree itself as the starting point.</p>' +
      '<h2>Operators and grouping</h2>' +
      '<p>Tests combine with <code>-a</code> for and, <code>-o</code> for or, and <code>!</code> for not. The and operator is implied when you write two tests side by side. Parentheses group parts of the expression, and they must be escaped from the shell with a backslash or quotes, as in <code>\\( -name a -o -name b \\)</code>. Precedence matters: and binds more tightly than or. When a search returns surprising results, add parentheses to make your intent explicit.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Read a complicated find expression as a list of questions asked of each entry. Write the pieces separately, test them, and only then join them with operators.</p></div>' +
      '<h2>Pruning a directory</h2>' +
      '<p>The action <code>-prune</code> tells find not to descend into the directory that matched. It is the standard way to skip a large directory, such as a version control folder. The pattern is <code>find . -name .git -prune -o -type f -print</code>, which means: if the entry is .git, prune it and print nothing; otherwise, print regular files. The or operator is what makes the pruned branch produce no output.</p>' +
      '<h2>Time and size in practice</h2>' +
      '<p>Time tests are days, not seconds, and the rounding can surprise you. The test <code>-mtime 0</code> means within the last twenty-four hours, and <code>-mtime +7</code> means older than a week. Size tests are exact when you use bytes with c, so <code>-size 0c</code> is clearly empty. Use <code>-newer</code> with a reference file to compare modification times exactly, which is the most reliable option in scripts.</p>' +
      '<pre><code class="language-bash">cd /workspace\nhead -c 5000 /dev/zero &gt; tree/big.bin\nfind tree -type f -size +1k</code></pre>' +
      '<p>The output is the big file, because its size is more than one kilobyte. The empty and small files are not listed.</p>' +
      '<h2>Reading find output safely</h2>' +
      '<p>The default output of find is one name per line, which is fine when you read it yourself and dangerous when a program parses it. A name that contains a newline appears as two lines, and a name that begins with a dash may look like an option to the next command. Use -print0 when the output is consumed by a program, and use the -- marker or an explicit path such as ./name when you pass the names to a command.</p>' +
      '<p>Relative starting points are printed relative to what you typed. If you run find tree, the output begins with tree, and if you run find ./tree, the output begins with ./tree. Both name the same files, but a script that compares the output with a stored list must use the same form each time.</p>' +
      '<h2>Searching by time and owner</h2>' +
      '<p>The test <code>-newer</code> compares the modification time of each entry with a reference file, and it is precise because it uses full timestamps rather than whole days. A common backup check is find with -newer against a stamp file created at the end of the last backup, which lists exactly the files that changed since then. Create the stamp file after the backup finishes, not before, so that a file changed during the backup is not missed.</p>' +
      '<p>The test <code>-user</code> selects entries owned by a given user name, and <code>-group</code> selects by group. These tests are useful when cleaning up after a program that ran as a different account. Read the permissions chapter before you change ownership, because find shows you what owns a file but does not decide whether you are allowed to change it.</p>' +
      '<h2>find and the order of results</h2>' +
      '<p>find visits directory entries in the order the filesystem returns them, which is not sorted and can change after the directory is modified. A script that needs a stable order must sort the output, and the sort must be on the same field each time. Sorting also makes diffs between two runs meaningful, which is useful for checking that a cleanup did what it should.</p>' +
      '<p>Use find with -maxdepth to keep a walk bounded, and combine it with -xdev when you want to stay on one filesystem. A walk that crosses into a network mount or a large backup disk can take far longer than you expect, so decide the boundary before you start.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab builds a small tree and asks you to find C files, list the directories, and select the large file by size. Each result is saved, and the checker compares the sorted output so that the directory order does not matter.</p>' +
      '</div>',
    keyTakeaways: [
      "find takes starting points and an expression, and it evaluates the expression for every entry it visits.",
      "Tests such as -name, -type, -size and -mtime select entries, and -print0 makes output safe for names with newlines.",
      "Adding an action such as -exec or -delete turns off the implicit print, so the expression must do what you intend.",
      "Use -prune with -o to skip a directory, and parentheses to make the order of and and or explicit."
    ],
    furtherReading: [
      { title: "GNU findutils manual: find expressions", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" },
      { title: "find(1) manual on man7.org", url: "https://man7.org/linux/man-pages/man1/find.1.html" }
    ]
  },

  "find-exec-and-xargs": {
    title: "find -exec, xargs & Null-Delimited Pipelines",
    intuition: "<p>Once find has selected the files, you need a way to act on them. There are two standard routes: the action <code>-exec</code>, which runs a command for each match or for batches of matches, and the program <code>xargs</code>, which reads a list from standard input and runs a command with those names as arguments. Both must handle names with spaces and newlines correctly, and the NUL byte is what makes that possible.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The problem with newlines</h2>' +
      '<p>File names can contain any byte except the slash and NUL, including spaces, tabs, and newlines. A pipeline that passes names on separate lines breaks when a name contains a newline, because the receiver splits it in two. A pipeline that passes names separated by spaces breaks on any name with a space. The solution is to use the NUL byte as the separator, because it cannot appear in a name. The find action <code>-print0</code> and the xargs option <code>-0</code> work together for this purpose.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p batch\ntouch batch/one.log batch/two.log batch/three.txt\ntouch "batch/with space.txt"\nfind batch -type f -print0 | xargs -0 -n 1 basename | sort</code></pre>' +
      '<p>The output lists the four base names in sorted order, including the one with a space, which a newline-based pipeline would have broken into two words.</p>' +
      '<h2>find -exec with a semicolon</h2>' +
      '<p>The action <code>-exec command {} \\;</code> runs the command once for each match, with the match substituted for the two braces. The escaped semicolon ends the command. This form is simple and always correct, because each name is passed as one argument. Its cost is that it starts one process per file, which is slow for thousands of files.</p>' +
      '<p>The braces are replaced by the name as a single argument, even if the name contains spaces, so the expansion is safe. The command runs in the directory where find was started, and find prints nothing on its own, because the action has replaced the implicit print.</p>' +
      '<h2>find -exec with a plus sign</h2>' +
      '<p>The form <code>-exec command {} +</code> collects many names and passes them to the command in batches, the same way xargs does. It is much faster for large sets, and it is also safe with spaces, because the names are passed as separate arguments and not as a string. The batches may be split into several invocations, so a command that expects all the names at once must not rely on a single call.</p>' +
      '<pre><code class="language-bash">cd /workspace\nfind batch -name \'*.log\' -exec cat {} +\nfind batch -name \'*.log\' -exec echo would remove {} +</code></pre>' +
      '<p>The first command concatenates the log files. The second prints the names as a dry run before you delete anything, which is a good habit for any action that changes files.</p>' +
      '<h2>xargs as a separate tool</h2>' +
      '<p>The program xargs reads items from standard input, splits them according to the options, and runs the command you give with those items appended. The option <code>-0</code> tells it to split on NUL, which matches the output of find -print0. The option <code>-n</code> limits the number of arguments per call, and <code>-I</code> substitutes each item at a chosen place in the command. The option <code>-P</code> runs several commands in parallel, which can speed up independent work such as compressing many files.</p>' +
      '<p>Xargs is useful when the list comes from a program other than find, such as a list produced by grep or sort. The rule is the same: produce the list with NUL separators when the names may be unusual, and consume it with -0.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Without -0, xargs splits on whitespace and treats quotes and backslashes specially, which corrupts names. It is the most common source of files that were not found by a pipeline that appeared to work. Always pair -print0 with -0.</p></div>' +
      '<h2>Empty input</h2>' +
      '<p>If the input list is empty, xargs still runs the command once with no arguments by default. This can cause a surprise: a command such as rm would run with nothing, which is harmless, but some commands print a usage message or behave differently. The GNU option <code>--no-run-if-empty</code>, written as <code>-r</code>, stops the command from running when there is nothing to process.</p>' +
      '<h2>Choosing the right tool</h2>' +
      '<p>Use find with -exec and the plus sign when the action is a single command. Use find -print0 with xargs -0 when the action is a pipeline or when several stages must receive the same list. Use a loop with read -d with the NUL delimiter when the action needs shell logic. The ordering and safety rules are the same in all three cases.</p>' +
      '<h2>Choosing between the batch forms</h2>' +
      '<p>The batch form of -exec and xargs both pass names in groups, and they differ in one way that matters. The -exec form runs the command in the directory where find started, and it never reads standard input. The xargs form reads names from standard input, so the command inherits standard input from the pipeline and can be surprised by it. Commands that read from standard input when no file is given, such as cat without arguments, will wait for input if xargs passes none. The -r option avoids that case.</p>' +
      '<p>For a single action that must run in a specific directory, the simplest form is a subshell, as in <code>(cd dir &amp;&amp; find . -name pattern -exec command {} +)</code>. It keeps the path logic in one place and avoids passing absolute paths through every stage.</p>' +
      '<h2>Error handling in batch actions</h2>' +
      '<p>A batch action can fail on some of its names and succeed on others. With -exec and the semicolon form, each file gets its own status, and find itself returns nonzero when any command fails. With the plus form, a failing batch stops that batch, and the remaining batches still run. Check the exit status of the whole pipeline, and log the names that failed, so you can retry them.</p>' +
      '<p>Be careful with a pipeline that ends in xargs. The status of the pipeline is the status of the last command unless you set pipefail. Turn on pipefail in scripts that must notice failures in an early stage, and verify that the output of the batch is what you intended before you assume it succeeded.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab concatenates the log files with find -exec, lists base names through a NUL-separated pipeline, and prints a dry run of a removal. Each output is saved and checked in sorted form, so the checker does not depend on the order in which find visits the files.</p>' +
      '</div>',
    keyTakeaways: [
      "NUL is the only byte that cannot appear in a file name, so -print0 with xargs -0 is the safe way to pass names between programs.",
      "find -exec with a plus sign batches names as separate arguments and is much faster than one process per file.",
      "xargs -r stops the command from running when its input is empty.",
      "Run a dry run with echo before any action that deletes or changes files."
    ],
    furtherReading: [
      { title: "GNU findutils manual: xargs options", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" },
      { title: "GNU findutils manual: Running commands", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" }
    ]
  },

  "locating-commands-and-files": {
    title: "Locating Commands & Files: command -v, type & which",
    intuition: "<p>When you type a name, the shell has to decide what it means. It might be an alias, a function, a builtin, a reserved word, or a program found on the search path. Those kinds take precedence in a fixed order, and the tools <code>command -v</code>, <code>type</code>, and <code>which</code> each reveal a different part of that answer. Knowing how to ask the shell is the first step in debugging a command that runs the wrong program.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Lookup order inside bash</h2>' +
      '<p>When bash reads a simple command, it checks the name against a series of tables in order. In an interactive shell, aliases come first. Next come functions, then builtins, and then the program search along the directories in the PATH variable. Reserved words such as if and while are recognized earlier, when the parser reads the command. A name can exist in several tables, and the first match wins, which is why a function named ls changes the behavior of ls in your shell without changing the program on disk.</p>' +
      '<p>The search through PATH is cached in a hash table. The first time you run a program, bash remembers its full path. If you later install a new version in an earlier directory, the old path stays cached until you run hash -r or start a new shell.</p>' +
      '<h2>command -v: the name the shell would run</h2>' +
      '<p>The builtin <code>command -v</code> prints how a name would be interpreted. For an external program it prints the full path. For a builtin, a keyword, an alias, or a function, it prints the bare name or the definition. Its exit status is zero when the name is found, which makes it the right tool for an if test in a script. Use it in place of which, which may be missing on a minimal system.</p>' +
      '<pre><code class="language-bash">cd /workspace\ncommand -v printf\ncommand -v ls\ncommand -v no-such-command; echo "status: $?"</code></pre>' +
      '<p>The first command prints printf, because it is a builtin. The second prints the path of the ls program. The third prints nothing and reports a status of one.</p>' +
      '<h2>type: the kind and the detail</h2>' +
      '<p>The builtin <code>type</code> tells you more. It names the kind of each word, such as builtin, keyword, alias, function, or file. The option <code>-t</code> prints only the kind, which is convenient in a script. The option <code>-a</code> lists every match in lookup order, so you can see that a name exists as a builtin and as a program at the same time. The shell echo command is the classic example, and it is one of the most useful things to check when output looks odd.</p>' +
      '<pre><code class="language-bash">type -t cd\ntype -a echo</code></pre>' +
      '<p>The first command prints builtin. The second prints a line saying echo is a shell builtin and a line with the path of the external echo program, which shows that both exist.</p>' +
      '<h2>which: useful, but not always present</h2>' +
      '<p>The external program <code>which</code> searches the PATH and prints the first match. It does not know about aliases, functions, or builtins, so it can be misleading. It is also not part of the POSIX standard, and some minimal systems do not install it. For scripts, command -v is more reliable. For a quick human check on a system that has which, it is fine, provided you remember what it does not report.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab does not include man pages. When you want to know what a builtin does, use help name, such as help cd. For external programs, use the --help option.</p></div>' +
      '<h2>Finding files, not commands</h2>' +
      '<p>To locate a file by name rather than a command, use find. The command <code>find / -name passwd</code> is slow and noisy on a real system, so restrict the starting point and the type. A search of the PATH for a program is quicker with command -v. The two tools answer different questions: command -v asks what the shell will run, while find asks where a file with a given name exists.</p>' +
      '<h2>Debugging a wrong program</h2>' +
      '<p>When a command behaves unexpectedly, run type -a on its name. If you see an alias or a function that you forgot, the cause is in your shell configuration. If you see two programs, the first one in PATH is the one that runs. A common fix is to reorder PATH in the shell profile, and a second fix is to call the program by its full path, which bypasses every table.</p>' +
      '<h2>Hash tables and command caching</h2>' +
      '<p>The cache of program paths is a practical source of confusion. When you install a new version of a program in a directory that comes earlier in PATH, bash keeps using the old path until the cache is cleared. The builtin <code>hash</code> lists the cached paths, and <code>hash -r</code> clears them. Starting a new shell does the same thing. When a program seems to run an old version after an update, check hash before you change anything else.</p>' +
      '<p>The cache is only for external programs. Aliases, functions, and builtins are never cached in this way, because the shell looks them up each time from its own tables. This is why a function that replaces a program takes effect at once, while an updated program on disk may need a cache clear.</p>' +
      '<h2>Asking the shell about a name in a script</h2>' +
      '<p>A script that needs a tool should check for it before it uses it. The pattern <code>command -v tool &gt;/dev/null 2&gt;&amp;1 || { echo "tool is required" &gt;&amp;2; exit 1; }</code> fails early with a clear message. A check that uses type is also valid, but command -v is the form designed for tests, because it prints only the name or path and returns a clean status.</p>' +
      '<p>A quick way to see the whole lookup at once is to give the name to type with the -a option and read the list from top to bottom. The first line is the one that runs. If the first line is an alias, the program on PATH is ignored in your interactive shell, but a script that starts bash without your profile will still find the program. That difference explains many bugs that appear only in cron jobs or only in one terminal.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab uses command -v and type to answer three questions about names: whether printf is a builtin, whether cd is a builtin, and where echo lives. Each answer goes into a file so the checker can compare the text.</p>' +
      '</div>',
    keyTakeaways: [
      "Bash looks up a name as an alias, function, builtin, then program on PATH, and the first match runs.",
      "command -v prints how a name resolves and returns a status suitable for scripts.",
      "type -t prints the kind, and type -a lists every match in lookup order.",
      "which does not know about builtins, aliases, or functions, so command -v is the safer choice in scripts."
    ],
    furtherReading: [
      { title: "Bash manual: Command Search and Execution", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX command utility", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },

  "case-why-mv-is-atomic": {
    title: "System Deep-Dive: Why mv Within a Filesystem Is Atomic",
    intuition: "<p>Replacing a file safely is harder than it looks. A program that writes over a file in place can leave a half-written version if it crashes. The standard way out is to write the new content under a temporary name and then rename it over the old name. The rename system call makes that final step atomic inside one filesystem, and mv uses it. This case explains what atomic means here and where its guarantee stops.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What mv does when the names are on one filesystem</h2>' +
      '<p>When you run mv on two names inside one filesystem, the command calls the rename system call with the old and new paths. The kernel looks up both directories, removes the entry for the old name, and sets the entry for the new name to refer to the same inode. If the new name already existed, the old inode loses that name, and its link count drops. The data is not copied and not touched. The operation is a change to two directory tables.</p>' +
      '<p>The important property is atomicity. From the point of view of any other process, the directory change happens in one step. A process that opens the new name sees the complete old file or the complete new file, and never a mixture. The rename does not create a moment when the name is missing, which would be the case if the old file were deleted first and then written.</p>' +
      '<h2>The atomic replace pattern</h2>' +
      '<p>A program that updates a configuration file safely writes the new version to a temporary file in the same directory, flushes it to disk, and then renames it over the old name. Readers always find a complete file. The temporary file must be in the same filesystem, because a rename cannot cross filesystems. That is why editors and package managers often create their temporary files next to the target, not in /tmp.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho "version 1" &gt; config.txt\necho "version 2" &gt; config.txt.new\nmv config.txt.new config.txt\ncat config.txt</code></pre>' +
      '<p>The final cat shows version 2. Any reader that opened config.txt before the move keeps reading the old inode, which still exists until its descriptor is closed.</p>' +
      '<h2>Why the cross-filesystem case is different</h2>' +
      '<p>An inode belongs to one filesystem, and a directory entry cannot point at an inode on another. So when the source and destination are on different filesystems, mv must copy the data to a new inode on the destination, and then remove the source. The copy is not atomic. Another process may see a partial file, and an interruption leaves a copy that may be incomplete. The source is removed only after the copy finishes, so the data is not lost, but the destination can be in a bad state.</p>' +
      '<p>Attributes also change. A cross-filesystem move copies the mode, the owner where permitted, and the timestamps, but the inode number changes, and any hard links to the original are not carried across. These consequences are why the cheap rename is a valuable property, and why tools that rely on it should keep their temporary files on the same filesystem as the target.</p>' +
      '<h2>Durability is a separate question</h2>' +
      '<p>Atomicity means the change is all or nothing as seen by other processes. Durability means the change survives a crash. A rename can be atomic and still be lost after a power failure if the directory change has not reached the disk. Careful programs call fsync on the new file before the rename and on the directory after it. Without those calls, the file system may reorder writes in ways that leave the old name pointing at nothing or the new file empty.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Modern filesystems with journaling make many of these cases safer, but they do not remove the need for fsync when durability matters. A rename without a sync is fast and usually correct, and it is not a guarantee against a crash.</p></div>' +
      '<h2>Practical lessons</h2>' +
      '<p>When you write a file that others read, write it under a temporary name in the same directory and rename it into place. When you move files between disks, expect the move to take time and to be interruptible. When you need to know that a rename happened on disk, sync the directory. These habits cost little and prevent a whole class of half-written configuration problems.</p>' +
      '<p>You can see the rename system call with strace during a mv inside one directory. The trace shows a single rename with the two paths, and no read or write of the file data.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch atomic-demo.txt\nstrace -e trace=rename -o trace.txt mv atomic-demo.txt atomic-moved.txt\ncat trace.txt</code></pre>' +
      '<h2>What a crash does to a rename</h2>' +
      '<p>A crash can happen at any point in the sequence of an atomic replace. If it happens before the rename, the old file is still in place and the temporary file is left behind as debris. A cleanup step at startup can remove such leftovers, using a name pattern that identifies the temporary files. If the crash happens after the rename, the new file is in place and the old inode is freed when the system shuts down or the last descriptor closes.</p>' +
      '<p>The pattern therefore gives two clean outcomes and one cleanup case. A program that uses it does not need a journal of its own for the replace step, because the directory change is the commit point. The commit is only as durable as the directory sync, which is why the fsync call on the containing directory appears in careful programs after the rename.</p>' +
      '<h2>Comparing with editing in place</h2>' +
      '<p>An editor that writes into the existing inode keeps the name and the hard links, but a crash during the write can leave the file half updated. An editor that writes a new file and renames it keeps every reader on a consistent version, but it breaks hard links to the old inode and changes the inode number. Both designs are common. Know which one your tools use before you depend on links or on inode numbers.</p>' +
      '</div>',
    keyTakeaways: [
      "Within one filesystem, mv calls rename, which changes directory entries atomically without copying the data.",
      "The atomic replace pattern writes a temporary file next to the target and renames it over the old name.",
      "Across filesystems, mv copies and deletes, which is not atomic and can leave an incomplete destination after an interruption.",
      "Atomicity is not durability; fsync is needed to guarantee the change survives a crash."
    ],
    furtherReading: [
      { title: "rename(2): change the name or location of a file", url: "https://man7.org/linux/man-pages/man2/rename.2.html" },
      { title: "fsync(2): synchronize a file's in-core state with storage", url: "https://man7.org/linux/man-pages/man2/fsync.2.html" }
    ]
  },

  "build-duplicate-file-finder": {
    title: "Build: A Duplicate File Finder",
    intuition: "<p>Finding duplicates is a classic task that combines find, checksums, associative arrays, and careful handling of file names. In this build you write <code>dupes.sh</code>, a script that prints every file whose content matches an earlier file in a directory. The reference solution uses a checksum to compare contents and a NUL-separated pipeline to handle any file name.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>/workspace/dupes.sh</code>. It takes one argument, a directory. It walks every regular file under that directory in sorted path order. For each file, it computes a checksum of the contents. The first file with a given checksum is the original and is not printed. Every later file with the same checksum is printed, one path per line, using the path as find reports it under the argument. If the number of arguments is wrong, it prints a usage line to standard error and exits with status 2.</p>' +
      '<p>For the sample directory that the lab creates, the expected output is two lines: the duplicate of a.txt in the top level, and the duplicate in a subdirectory. The checker compares the output exactly, so the paths and their order must match.</p>' +
      '<h2>Why a checksum and not a name</h2>' +
      '<p>Two files with the same name in different directories are not duplicates, and two files with different names can hold identical bytes. The only reliable way to decide that two files are the same is to compare their contents. Comparing every pair directly is slow for a large directory. A checksum reduces each file to a short fixed value, so you only compare values, and then you can confirm a match with cmp when the stakes are high. For this build, a checksum is accurate enough, because a collision between two different files is extremely unlikely with a strong digest.</p>' +
      '<h2>Collect the files safely</h2>' +
      '<p>Use find with -type f and -print0, and sort the NUL-separated list with sort -z, which GNU sort supports. Reading the list with read -d and an empty delimiter keeps names with spaces and newlines intact. The loop must never split a path on whitespace, which is the reason the NUL delimiter is essential.</p>' +
      '<h2>Track the first file of each checksum</h2>' +
      '<p>An associative array keyed by the checksum is the natural structure. Bash supports associative arrays with declare -A. When a checksum is new, store the path as the original. When it already exists, print the current path. The array must be declared before the loop, and it must be declared once, because re-declaring it would clear the map.</p>' +
      '<h2>Checking your work</h2>' +
      '<p>Create the sample tree in the first lab step. Run the script on the directory. If it prints the original as well as the duplicate, check the order of the first checksum test. If it prints nothing, check that find finds files and that the checksum field is correct. The checksum tool prints the digest and the name, so take only the first field.</p>' +
      '<h2>Design choices in the reference</h2>' +
      '<p>The reference reads the whole list before it prints anything, because sort -z is a separate stage in the pipeline. For a directory with millions of files, that means the sort holds the full list in memory or on disk, and the first duplicate appears late. A streaming design would print matches as they are found, but then it could not report the first file of a group in sorted order. The trade-off is visible in the code, and a good build report explains which side of it you chose.</p>' +
      '<p>The reference computes a checksum for every file, including files whose sizes are unique. A common optimization groups files by size first and checksums only the groups with two or more members. You can add that step as an extension, and the output must stay the same, which makes it a good test of understanding.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference solution is short. It validates its argument, walks the sorted list of files, and uses an associative array to recognize repeated checksums. Read it after your own attempt, and compare the choices for the NUL handling and for the checksum field.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# dupes.sh DIR: print each file whose content matches an earlier file\nset -eu\n[ $# -eq 1 ] || { echo "usage: dupes.sh DIR" &gt;&amp;2; exit 2; }\ndeclare -A first=()\nwhile IFS= read -r -d \'\' f; do\n  sum=$(md5sum "$f")\n  sum=${sum%% *}\n  if [ -n "${first[$sum]:-}" ]; then\n    printf \'%s\\n\' "$f"\n  else\n    first[$sum]=$f\n  fi\ndone &lt; &lt;(find "$1" -type f -print0 | sort -z)</code></pre>' +
      '<p>The loop reads each path with the NUL delimiter and computes its digest. The parameter expansion removes everything after the first space, which leaves the digest. The process substitution feeds the sorted list to the loop without a subshell, so the array keeps its contents.</p>' +
      '<h2>Common mistakes to watch for</h2>' +
      '<p>The first mistake is reading the checksum output without stripping the name, which makes every file look unique. The second is putting the pipeline on the left of the loop, which runs the loop in a subshell and loses the array. The third is printing the original as well as the duplicates. The fourth is using a name-based test instead of a content test. Run the script on a tree where two files share a name but differ in content, and confirm that it prints nothing for that pair.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Add an option that prints the group of identical files together, or add a check with cmp to confirm each match before printing. Each extension teaches a different skill. Keep the script readable, and use the checker output as the guide for every change.</p>' +
      '</div>',
    keyTakeaways: [
      "Compare file contents with a checksum rather than names, and confirm important matches with cmp.",
      "Use find -print0, sort -z, and read -d with a NUL delimiter so that every file name survives the pipeline.",
      "Keep the associative array outside any subshell, which is why the reference uses process substitution.",
      "Strip the file name from the checksum output before using it as a key."
    ],
    furtherReading: [
      { title: "Bash manual: Arrays", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU coreutils manual: md5sum invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  }
});
