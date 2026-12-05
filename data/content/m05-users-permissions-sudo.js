window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m05"] = Object.assign(window.MODULE_CONTENT["m05"] || {}, {
  "users-groups-uids-gids": {
    title: "Users, Groups, UIDs & GIDs",
    intuition: "<p>The kernel does not know about usernames. It knows numbers: a user ID for every process and every file owner, and a group ID for each group. The names you see in <code>ls -l</code> and in <code>id</code> are a lookup from those numbers through the account database. Every permission check the kernel makes compares numbers, so understanding the numeric identity of a process explains every access decision you will meet in this module.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Identity is a number</h2>' +
      '<p>Each process runs with a set of credentials. The most important are the real user ID, the effective user ID, the real group ID, the effective group ID, and a list of supplementary group IDs. The effective user ID is the one the kernel checks when a process opens a file or sends a signal. The real ID records who started the process. Most of the time they are equal, but a program with the setuid bit, covered later in this module, can run with an effective ID that differs from the real one.</p>' +
      '<p>Files also carry numbers. The inode stores the owner user ID and the group ID. When you run <code>ls -l</code>, the program turns those numbers into names by reading the account database. If a number has no entry, ls prints the number itself. That is why a file copied from a machine with different accounts can show an odd owner name, while its permissions and owner number remain exactly the same.</p>' +
      '<pre><code class="language-bash">cd /workspace\nid\nid -u\nid -un</code></pre>' +
      '<p>The first line lists your user and groups with both numbers and names. The second prints only the numeric user ID, and the third prints the name. Every one of these values comes from the same process credentials.</p>' +
      '<h2>Where the names live</h2>' +
      '<p>The file <code>/etc/passwd</code> holds one line per account. Each line has a name, a placeholder for the password, the numeric user ID, the primary group ID, a comment field, the home directory, and the login shell. The password field is traditionally a placeholder, because the real password hash lives in <code>/etc/shadow</code>, which ordinary users cannot read. The file <code>/etc/group</code> lists each group with its numeric ID and its members.</p>' +
      '<p>Reading these files is a good way to understand the database. Use <code>cut</code> to pull out the name and the user ID, and notice that the root account has user ID zero. Zero is the only number the kernel treats specially in the permission checks, because it is the superuser, which the last units of this module cover.</p>' +
      '<pre><code class="language-bash">cut -d: -f1,3 /etc/passwd | head -n 5\ngrep "^root:" /etc/group</code></pre>' +
      '<h2>Primary and supplementary groups</h2>' +
      '<p>Every user has one primary group, which is used for new files and directories that the user creates, unless the directory has the setgid bit. A user may also belong to several supplementary groups. Membership in those groups is granted by the account database, and the kernel checks it when a process tries to access a file owned by one of them. The command <code>id -G</code> prints the numeric IDs of all groups the process has, and <code>id -Gn</code> prints their names.</p>' +
      '<p>Group membership is read when a login session starts. If an administrator adds you to a group, your current shell does not see the change until you start a new login session. Running <code>newgrp</code> or logging out and back in makes the change take effect. This surprises many people, and it is a common reason a permission seems to be ignored.</p>' +
      '<h2>Creating a file: which group owns it</h2>' +
      '<p>A new file belongs to the effective user ID of the creating process. Its group is normally the process effective group ID. On a directory with the setgid bit, the new file takes the group of the directory instead. Teams that share a project directory use that setting so every file in the project has the same group, and the next unit shows how to set it. The rule is simple once you know where to look, and you can check it with <code>stat</code> on the file you just made.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch made-by-me.txt\nstat -c \'%U %G %n\' made-by-me.txt\nid -un; id -gn</code></pre>' +
      '<p>The first line of output names the file owner and group, which should match the two lines printed by id -un and id -gn.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab account is named user, and its home and working directory is /workspace. The numbers are assigned by the image, so the checks in this unit compare the names and the numbers that your own session reports, not fixed values.</p></div>' +
      '<h2>The superuser and system accounts</h2>' +
      '<p>User ID zero is root. Other low numbers are usually system accounts for daemons, such as the web server or the logging service. Those accounts have no login shell and cannot be used to sign in. Running a service as its own account limits the damage if the service is compromised, because the account can touch only the files its job needs. This is the principle of least privilege, and it appears throughout the rest of this module.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab asks you to record your numeric user ID, your user name, and the name of your primary group. The checks compare what you saved with what the session reports, so the answers are specific to your account.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel checks numeric user and group IDs, and names are a lookup in /etc/passwd and /etc/group.",
      "Each process has an effective user ID and group IDs, and the effective ID decides most access checks.",
      "Group membership is read at login, so a new group takes effect in a new session.",
      "User ID zero is root, and system accounts run services with the least privilege they need."
    ],
    furtherReading: [
      { title: "credentials(7): process identifiers and credentials", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" },
      { title: "passwd(5): the password file format", url: "https://man7.org/linux/man-pages/man5/passwd.5.html" }
    ]
  },

  "reading-permission-bits": {
    title: "Reading Permission Bits",
    intuition: "<p>Every file and directory has nine permission bits, split into three classes: the owner, the group, and everyone else. Each class has read, write, and execute. The kernel picks one class for each process, then checks only that class. Reading the string in <code>ls -l</code> and the octal number from <code>stat</code> is the basic skill of this module, and it is worth learning until it is automatic.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The ten-character string</h2>' +
      '<p>The first column of a long listing has ten characters. The first is the file type, which the earlier module described. The next nine are the permission bits, read in three groups of three. The first triple belongs to the owner, the second to the group, and the third to others. In each triple the positions are read, write, and execute. A letter means the bit is set, and a hyphen means it is clear. The string <code>rw-r-----</code> means that the owner can read and write, the group can read, and others have no access.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch sample.txt\nchmod 640 sample.txt\nls -l sample.txt</code></pre>' +
      '<p>The listing shows <code>-rw-r-----</code>. The number 640 is the same information in octal. Each triple becomes one digit: read is four, write is two, and execute is one, and a digit is the sum of the bits set. Owner read and write is six, the group read is four, and others get zero.</p>' +
      '<h2>Octal is the compact form</h2>' +
      '<p>Octal is the usual way to write permissions in scripts and in documentation, because one digit describes one triple exactly. The table below shows the common values and their meanings for a regular file.</p>' +
      '<table><thead><tr><th>Octal</th><th>Symbolic</th><th>Typical use</th></tr></thead><tbody>' +
      '<tr><td>644</td><td>rw-r--r--</td><td>Ordinary shared file: owner writes, everyone reads</td></tr>' +
      '<tr><td>600</td><td>rw-------</td><td>Private file, such as a key or a token</td></tr>' +
      '<tr><td>755</td><td>rwxr-xr-x</td><td>Program or directory that everyone may enter and run</td></tr>' +
      '<tr><td>700</td><td>rwx------</td><td>Private program or directory</td></tr>' +
      '<tr><td>444</td><td>r--r--r--</td><td>Read-only for everyone, including the owner</td></tr>' +
      '</tbody></table>' +
      '<p>The table makes it clear that the owner can have fewer rights than the group or others. The owner class is checked for the owner, and the owner is not automatically allowed everything. A file that the owner made read-only can still be deleted by the owner if the directory allows it, which is a separate question covered later.</p>' +
      '<h2>Which class applies</h2>' +
      '<p>The kernel makes one choice. If the process effective user ID equals the file owner, the owner triple is used and nothing else is checked. If it does not match, but the process belongs to the file group, the group triple is used. If neither matches, the others triple is used. The classes are not added together. A file with mode 060 gives the group read and write, and an owner who is not in the group gets no access at all, even though the owner triple is more permissive than others. The owner class is chosen first and is final.</p>' +
      '<p>This rule surprises people and causes real problems. A file that is owned by you with mode 0 is unreadable to you, and a file with mode 777 owned by someone else is writable by everyone. Read the owner, then the group, then the others, and stop at the first class that matches.</p>' +
      '<pre><code class="language-bash">cd /workspace\nstat -c \'%a %A %U:%G %n\' sample.txt</code></pre>' +
      '<p>The output shows the octal mode, the symbolic mode, the owner and group, and the name in one line. Use this format when you need to read a file\'s permissions precisely.</p>' +
      '<h2>Permissions for files and directories</h2>' +
      '<p>The bits mean slightly different things for a regular file and for a directory. For a file, read allows reading the contents, write allows changing them, and execute allows running it as a program. For a directory, read allows listing the names, write allows adding, removing, or renaming entries, and execute allows entering the directory and accessing the entries inside it. The directory meanings are the most often misunderstood, and the directory permissions unit explains them fully. For now, note that the same three letters carry different rights depending on what the inode is.</p>' +
      '<h2>Reading a permission problem</h2>' +
      '<p>When a command fails with permission denied, the first question is which class applied. Check the owner and group with stat, check your identity with id, and then compare. If you are the owner and the owner bits lack the right you need, the group bits do not help. If you are not the owner but you are in the group, the group bits decide. The error is rarely a mystery once you walk the classes in order.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When you see a permission you did not expect, print the octal mode, the owner, the group, and your id together. Four pieces of information answer almost every permission question.</p></div>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a file with a known mode, reads its octal and symbolic forms, and reads the mode of a directory. The checks compare the output with the expected strings, so you can see how the bits map onto the text.</p>' +
      '</div>',
    keyTakeaways: [
      "The ten-character listing is the file type followed by three triples for owner, group, and others, each read as rwx.",
      "Octal digits are sums: read is 4, write is 2, and execute is 1, so 640 means rw- r-- ---.",
      "The kernel chooses one class, owner then group then others, and does not add the classes together.",
      "For directories, the same letters mean list, change entries, and enter, which differs from their meaning on files."
    ],
    furtherReading: [
      { title: "stat(2): get file status, including the mode", url: "https://man7.org/linux/man-pages/man2/stat.2.html" },
      { title: "GNU coreutils manual: File permissions", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "chmod-symbolic-and-octal": {
    title: "chmod: Symbolic and Octal Modes",
    intuition: "<p><code>chmod</code> changes the permission bits of a file. It accepts two notations, the octal form that sets every bit at once and the symbolic form that adds or removes specific bits for specific classes. Both write the same inode field, so choosing between them is about readability: octal is exact and symbolic is safe for a change to one bit while leaving the rest alone.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What chmod changes</h2>' +
      '<p>The command <code>chmod</code> calls the chmod system call, which replaces the permission bits of an inode. It changes the owner-only bits, the group bits, and the other bits, and it can also set the special bits for setuid, setgid, and the sticky bit, which the setuid unit explains. It does not change the file type, the owner, or the group. Only the owner of a file, or root, may change its mode, which is the first rule of permission management.</p>' +
      '<p>The change takes effect immediately for every process that checks the file afterward. An open file keeps the permissions it had when it was opened, because the kernel checked them at that time, so a process that already has a descriptor may continue to read or write after a chmod.</p>' +
      '<h2>Octal mode: set every bit at once</h2>' +
      '<p>The octal form gives three digits, one for each class, and sets the mode exactly. The command <code>chmod 640 file</code> makes the owner read and write, the group read, and others nothing, no matter what the previous mode was. Because the whole mode is replaced, octal is clear and repeatable, and it is the right choice for scripts that must produce a known result. A leading fourth digit sets the special bits when you need them.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch tool.sh\nchmod 700 tool.sh\nstat -c \'%a %A\' tool.sh</code></pre>' +
      '<p>The output shows 700 and rwx------, which is what the octal digits say.</p>' +
      '<h2>Symbolic mode: change only what you name</h2>' +
      '<p>The symbolic form has three parts: the class, the operator, and the permission. The classes are u for the user, g for the group, o for others, and a for all three. The operators are plus to add, minus to remove, and equals to set exactly. The permissions are r, w, and x, and also the special letters s and t. The command <code>chmod g+w file</code> adds write for the group and leaves every other bit as it was. The command <code>chmod o-rwx file</code> removes all access for others.</p>' +
      '<pre><code class="language-bash">cd /workspace\nchmod u+x tool.sh\nchmod go-w tool.sh\nstat -c \'%a %A\' tool.sh</code></pre>' +
      '<p>The first line adds execute for the owner, and the second removes write from the group and others. The result is the same as the octal value you would write by hand, but the symbolic form states the intent: add execute for the owner, and take write away from the others.</p>' +
      '<h2>Choosing the form</h2>' +
      '<p>Use symbolic mode when you want a small change and you do not want to compute the whole value. Use octal when you want a specific, complete mode, such as a script that installs a file with 755. Symbolic changes depend on the current mode, so the same command can produce different results on different files. Octal does not depend on the starting point. That difference is the reason configuration management tools prefer octal.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Avoid chmod -R 777 on a tree. Recursive changes apply the same bits to every file and directory, and a world-writable tree is an invitation to tampering. Use chmod -R with a symbolic change, or use find with -type to change files and directories separately.</p></div>' +
      '<h2>The X form and directories</h2>' +
      '<p>The capital letter X in symbolic mode adds execute only where it already makes sense: on directories, and on files that already have execute for some class. That makes <code>chmod -R u+rwX tree</code> a safe way to give the owner access to every directory in a tree while leaving non-program files non-executable. It is one of the most useful forms in day-to-day administration, and it avoids the classic mistake of marking data files as programs.</p>' +
      '<h2>chmod with a reference file</h2>' +
      '<p>The option <code>--reference=file</code> copies the mode of another file. It is the safest way to match a mode without computing it, and it is clear in a script about what the target should look like. Combined with a known template file, it turns a permission requirement into a simple command.</p>' +
      '<pre><code class="language-bash">cd /workspace\nchmod --reference=tool.sh other.sh 2&gt;/dev/null || echo "other.sh is not created yet"</code></pre>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab sets a file to an octal mode, then changes it with two symbolic steps, and records the result after each one. The checks compare the octal output, so the symbolic changes must produce exactly the expected values.</p>' +
      '</div>',
    keyTakeaways: [
      "chmod replaces the permission bits of an inode, and only the owner or root may run it on a file.",
      "Octal sets all bits at once and is repeatable, while symbolic changes only the classes and bits you name.",
      "chmod u+rwX applies execute to directories and to files that already have it, which avoids marking data as programs.",
      "An open file keeps the permissions it had when it was opened, so a chmod does not revoke an existing descriptor."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: chmod invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "chmod(2): change permissions of a file", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" }
    ]
  },

  "chown-and-chgrp": {
    title: "Ownership: chown & chgrp",
    intuition: "<p>Ownership is the second half of the permission model. Every inode has one owner user and one group, and those two numbers decide which class of bits applies to each process. <code>chown</code> changes the owner and the group, and <code>chgrp</code> changes only the group. Giving a file away is a privileged act, so an ordinary user can change the group only to a group they belong to.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two numbers on every inode</h2>' +
      '<p>An inode stores the owner user ID and the group ID. These two numbers are checked against the process credentials whenever the file is accessed. The owner is the person who created the file, or the person who was later given it. The group is the group that the file belongs to for permission purposes. Ownership does not change the contents of the file, but it changes who can do what with it, which makes it a lever with real consequences.</p>' +
      '<p>Changing ownership does not change the mode bits. A file that was 644 and owned by one user is still 644 after it is given to another user. The new owner class then applies to that user, so the rights shift without any visible change in the listing.</p>' +
      '<h2>chown: the owner and the group together</h2>' +
      '<p>The command <code>chown</code> takes a new owner, optionally followed by a colon and a group, and applies it to each file. The form <code>chown user:group file</code> changes both, and <code>chown user file</code> changes only the owner. The form <code>chown :group file</code> changes only the group, which is equivalent to chgrp. The option <code>-R</code> applies the change to a whole tree, and <code>-c</code> reports only the files that actually changed.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntouch owned.txt\nstat -c \'%U:%G %n\' owned.txt\nchown "$(id -un):$(id -gn)" owned.txt\nstat -c \'%U:%G %n\' owned.txt</code></pre>' +
      '<p>The command sets the owner and group to the values already in place, so the listing does not change. It shows the form, and it is a safe way to check that a chown command is accepted before you use it on real data.</p>' +
      '<h2>What an ordinary user may do</h2>' +
      '<p>An unprivileged user cannot give a file to another user. The kernel refuses the change with the error Operation not permitted, even when the user owns the file. This rule protects quotas and accounting: if you could give away a large file, you could move its cost to someone else. The same logic prevents a user from making a setuid program owned by someone else.</p>' +
      '<p>An unprivileged user may change the group of a file they own, but only to a group that they belong to. The kernel checks the membership of the process supplementary groups. Attempting a group you do not belong to fails with the same kind of error. These limits explain why chgrp is a common and safe operation for project files, while chown is generally reserved for administrators.</p>' +
      '<h2>chgrp and the group a file belongs to</h2>' +
      '<p>The command <code>chgrp</code> changes only the group, with the same rules as the group form of chown. A typical use is to put a shared file into the project group, so that the group bits give the team access. The option <code>--reference</code> copies the group of another file, which is convenient when a set of files must match a template.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>When a file is changed by root, the kernel clears the setuid and setgid bits in many cases, because a change of owner could otherwise hand a privileged program to someone else. An ordinary user who changes a file they own also has the bits cleared on some systems. Check the mode after an ownership change if the file is a program.</p></div>' +
      '<h2>Ownership of a directory tree</h2>' +
      '<p>When you hand a project to another user, the recursive option changes every file and directory in one command. Be careful that the command runs with the right user and that the path is correct, because a recursive change applied to /usr or to a home directory of another account is a serious mistake. The safer way is to list the entries that will change with find before running the chown, and to use -c so the output shows what actually changed.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p project\ntouch project/a.txt project/b.txt\nfind project -exec stat -c \'%U:%G %n\' {} +</code></pre>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab records the owner and group of a file, tries to give the file to root, which an ordinary user cannot do, and saves the failure status. The checks compare the recorded strings and the status with the values an ordinary account produces.</p>' +
      '</div>',
    keyTakeaways: [
      "An inode stores one owner user ID and one group ID, and those numbers select the class of bits that applies.",
      "chown changes the owner and group, chgrp changes only the group, and both leave the mode bits alone.",
      "An ordinary user cannot give a file to another user, and may change the group only to a group they belong to.",
      "Changing ownership of a setuid program can clear its special bits, so check the mode after the change."
    ],
    furtherReading: [
      { title: "chown(2): change ownership of a file", url: "https://man7.org/linux/man-pages/man2/chown.2.html" },
      { title: "GNU coreutils manual: chown invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "umask-and-default-permissions": {
    title: "umask & Default Permissions",
    intuition: "<p>Most files are not given permissions by hand. A program asks the kernel to create a file with a default mode, and the umask removes bits from that default. The umask is a per-process value, inherited by children, and it explains why two files created by the same command can differ after they are made. Setting it is the simplest way to make every file your session creates private by default.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The default before the umask</h2>' +
      '<p>When a program creates a regular file, it asks for mode 666, which means read and write for everyone. When it creates a directory, it asks for mode 777. These are requests, not results. The kernel then removes the bits that the process umask names. The final mode is the requested mode with the umask bits cleared. This happens for file creation, and it does not happen when you run chmod, which sets the mode exactly as you ask.</p>' +
      '<p>The umask is written as an octal number, usually 022 on desktop and server systems. It is a mask of bits to remove, so a 1 digit clears the corresponding permission. A umask of 022 removes write for the group and for others, which turns a file default of 666 into 644, and a directory default of 777 into 755.</p>' +
      '<pre><code class="language-bash">cd /workspace\numask\ntouch default.txt\nstat -c \'%a %n\' default.txt</code></pre>' +
      '<p>The first line shows the current umask. The file mode depends on it, and the lab account may use a different value from a desktop system, so the checks in this unit read the umask rather than assuming it.</p>' +
      '<h2>Reading the umask in symbolic form</h2>' +
      '<p>The option <code>-S</code> prints the umask in symbolic form, which lists the permissions that will be allowed rather than the ones removed. A umask of 022 shows as u=rwx,g=rx,o=rx, which is the same as saying that the default file mode is 644. Reading the symbolic form is often clearer than translating octal in your head, especially when the umask is unusual.</p>' +
      '<h2>Changing the umask</h2>' +
      '<p>The builtin <code>umask</code> sets the value for the current shell, and programs started from it inherit the value. To make the change only for a few commands, put them in a subshell, as in <code>(umask 077; touch private.txt)</code>. The file is created with the restricted mode, and the outer shell keeps its own umask. This is the form to use in a script that handles sensitive data.</p>' +
      '<pre><code class="language-bash">cd /workspace\n(umask 077; touch private.txt)\nstat -c \'%a %n\' private.txt</code></pre>' +
      '<p>The file is created with mode 600, because the umask 077 removes every bit for the group and others, and the outer shell is unaffected.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A umask does not change files that already exist. Changing the umask does not fix a file that was created too open. Use chmod on existing files, and use the umask to control the files that a process will create in the future.</p></div>' +
      '<h2>The umask and directories</h2>' +
      '<p>The same mask applies to directories, with one difference: the default is 777, and the umask removes bits from that. A umask of 077 produces a directory with mode 700. A directory needs execute permission to be entered, and the umask removes execute only when you ask it to. Because the mask removes the same bits from both, a umask that is safe for files is safe for directories too.</p>' +
      '<h2>Choosing a sensible umask</h2>' +
      '<p>Use 022 for shared directories where others should read the files you create, and 077 for personal work that nobody else should see. A group-writable project needs 002 so that the team can write to the files. The umask is a policy, and it should match the purpose of the files that a session produces. Set it in the shell profile for a personal default, and override it in scripts that produce sensitive output.</p>' +
      '<p>A common mistake is to set the umask in a script and expect the change to affect the calling shell. It does not, because a child process cannot change its parent state. Use a subshell or set the umask in the shell that runs the command.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab reads the current umask, creates a private file inside a subshell with a restricted umask, and saves the resulting mode. The checks compare the mode with the value that the umask predicts, and they do not require any particular starting umask.</p>' +
      '</div>',
    keyTakeaways: [
      "Files are requested with mode 666 and directories with 777, and the umask removes bits from those defaults.",
      "The umask does not affect chmod, and it does not change files that already exist.",
      "A subshell lets you create private files with umask 077 without changing the umask of your interactive shell.",
      "A child process cannot change its parent umask, so set it in the shell that runs the commands."
    ],
    furtherReading: [
      { title: "umask(2): set file mode creation mask", url: "https://man7.org/linux/man-pages/man2/umask.2.html" },
      { title: "Bash manual: the umask builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },

  "directory-permissions": {
    title: "Directory Permissions: What x Means on a Folder",
    intuition: "<p>A directory is a table of names, and its permissions control three different actions: reading the table, changing the table, and passing through it to the entries inside. The execute bit on a directory is not about running anything. It decides whether you can reach an inode through that directory at all. Most surprising permission errors come from misreading one of those three meanings.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Three rights, not three letters</h2>' +
      '<p>For a directory, read permission allows you to list its names. Write permission allows you to create, delete, and rename entries, because those operations change the table. Execute permission allows you to look up a name in the directory and to pass through it to the inode the name refers to. The letter x is confusing because it is not about running a program. A directory with mode 644 lets you list its names, but you cannot enter it, and you cannot open any file inside it, because you cannot pass through.</p>' +
      '<p>The distinction is between seeing the names and reaching the contents. Read gives you the first, and execute gives you the second. A common setup for a shared folder that people should be able to read by name but not browse is a directory with read and no execute, which is rarely used but demonstrates the logic clearly.</p>' +
      '<h2>Read without execute</h2>' +
      '<p>Create a directory with mode 644 and put a file inside it. Listing the directory works, because read is present. Reading the file by its path fails, because the path must pass through the directory, and execute is missing. The error is Permission denied, even though the file itself has permissions that would allow reading.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p lockdir\necho hi &gt; lockdir/note.txt\nchmod 644 lockdir\nls lockdir\ncat lockdir/note.txt</code></pre>' +
      '<p>The listing shows the name, and the cat command fails. Restoring execute with chmod u+x lockdir makes the file readable again. The file has not changed; only the path to it has changed.</p>' +
      '<h2>Write controls deletion, not the file</h2>' +
      '<p>Deleting a file does not require write permission on the file itself. It requires write and execute permission on the directory that holds the name, because the deletion changes the directory table. A file with mode 000 owned by you can still be removed if the directory allows it. This is the reason a read-only file in a writable directory is not protected from deletion, and it is the reason the sticky bit exists for shared directories.</p>' +
      '<p>The same rule applies to renaming. Moving a file inside a directory requires write on that directory, and moving it between two directories requires write on both. This is why a directory without write permission freezes its contents even when every file in it is writable.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p guarded\ntouch guarded/item.txt\nchmod 555 guarded\nrm guarded/item.txt 2&gt;&amp;1 || echo "delete refused"\nchmod 755 guarded</code></pre>' +
      '<p>The directory is read-only, so the deletion fails. The chmod at the end restores write so that the directory can be cleaned up.</p>' +
      '<h2>Traversal: why execute matters for every path</h2>' +
      '<p>The kernel checks execute on every directory along a path, not just the last one. To read /workspace/a/b/c.txt, you need execute on /workspace, on a, and on b, and then read on c.txt. A single directory on the path that denies execute blocks everything under it. Administrators sometimes use this to hide a subtree, and it is also a common cause of an access error that appears only for a deep file.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a deep path is refused, check execute on every directory from the start to the file. A short loop with stat over the path components finds the one that denies you.</p></div>' +
      '<h2>Default permissions for new directories</h2>' +
      '<p>New directories are created with mode 777 minus the umask, which is usually 755. Because the default includes execute, the owner can always enter a directory they made. Changing the umask to a restrictive value can produce a directory without execute, so be careful when you set a strict umask in a shared environment. The umask unit covers the mechanics.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a directory, removes execute from it, shows that listing works while reading a file through it fails, and then restores the bit. The checks record the failure status and confirm that the mode is correct after the restore.</p>' +
      '</div>',
    keyTakeaways: [
      "Directory read lists names, write adds or removes names, and execute passes through the directory to reach its entries.",
      "Deleting a file needs write and execute on the containing directory, not write on the file.",
      "The kernel checks execute on every directory along a path, so one blocked directory denies everything beneath it.",
      "A directory with read but no execute shows the names but refuses access to the files inside."
    ],
    furtherReading: [
      { title: "path_resolution(7): how pathnames are resolved", url: "https://man7.org/linux/man-pages/man7/path_resolution.7.html" },
      { title: "chmod(2): change permissions of a file", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" }
    ]
  },

  "setuid-setgid-sticky-bit": {
    title: "setuid, setgid & the Sticky Bit",
    intuition: "<p>Three special bits extend the permission model. The setuid bit makes an executable run with its owner's effective user ID, the setgid bit does the same for groups, and on a directory it makes new files inherit the directory group. The sticky bit on a shared directory prevents users from deleting each other's files. Each bit is powerful, and each one is a common source of security issues when it is set carelessly.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Where the special bits live</h2>' +
      '<p>The permission field of an inode has room for three more bits above the nine ordinary ones. In octal they form a leading digit: 4 for setuid, 2 for setgid, and 1 for the sticky bit. A mode of 4755 means setuid with rwxr-xr-x. In the symbolic listing, the special bits replace the execute letter of their class with s or t. The letter s appears in the owner position for setuid and in the group position for setgid, and t appears in the others position for the sticky bit.</p>' +
      '<pre><code class="language-bash">cd /workspace\ncp "$(command -v true)" my-tool\nchmod u+s my-tool\nstat -c \'%a %A %n\' my-tool</code></pre>' +
      '<p>The listing shows an s where the owner execute bit would be. The octal form has a leading 4. The copy belongs to you, so you may set the bit on it. The copy is only a demonstration in the lab; it does nothing harmful.</p>' +
      '<h2>Setuid: run as the owner</h2>' +
      '<p>When the kernel executes a program with the setuid bit set, the effective user ID of the new process becomes the owner of the file. The real user ID stays the same, and the program can use the difference to decide what it is allowed to do. The passwd command is the classic example: it must write to a protected file, so it runs with root as its effective user while the real user is the person who typed the command.</p>' +
      '<p>Setuid is dangerous because every bug in the program becomes a bug with the owner rights. A setuid program that trusts its environment, its arguments, or its working directory can be tricked into doing something the caller could not do. For that reason the bit should appear only on programs that are small, carefully reviewed, and necessary. On Linux, the kernel ignores the setuid bit on interpreted scripts, which removes one class of problems, but compiled programs still need care.</p>' +
      '<h2>Setgid on files and directories</h2>' +
      '<p>On an executable, setgid runs the program with the file group as its effective group. On a directory, the setgid bit changes how new files are made: a file created in the directory takes the directory group, not the group of the creating process. Subdirectories created inside it also inherit the setgid bit. This is the standard way to make a shared project directory give every new file the team group, and it works with the group bits and umask to produce consistent access.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p proj\nchmod 2775 proj\nstat -c \'%a %A %n\' proj</code></pre>' +
      '<p>The output shows 2775 and rwxrwsr-x, with s in the group execute position. Any file created in proj will take proj group.</p>' +
      '<h2>The sticky bit: protect shared directories</h2>' +
      '<p>A directory that is writable by everyone, such as /tmp, is dangerous without a rule about deletion, because any user could delete any other user files. The sticky bit adds that rule. In a sticky directory, a user may delete or rename an entry only if the user owns the entry, owns the directory, or is root. The bit is shown as t in the others execute position, and the usual mode for /tmp is 1777.</p>' +
      '<pre><code class="language-bash">cd /workspace\nmkdir -p shared\nchmod 1777 shared\nstat -c \'%a %A %n\' shared</code></pre>' +
      '<p>The output is 1777 and drwxrwxrwt. Anyone may create entries in shared, but only the owner of an entry may remove it.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Never leave a setuid root program writable by ordinary users, and never set the setuid bit on a program you did not build or review. Use find with -perm -4000 to list setuid files on a system, and treat every unfamiliar entry as a reason to investigate.</p></div>' +
      '<h2>Checking for the bits</h2>' +
      '<p>To list the setuid and setgid files under a directory, use find with the -perm test and a mask, such as <code>find dir -perm -4000</code>, which matches files where the setuid bit is set. The lab build uses this approach for its audit. Reviewing these lists regularly is one of the simplest ways to notice an unexpected privilege.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab sets the setuid bit on a copy, creates a sticky directory and a setgid directory, and saves the mode of each. The checks compare the octal and symbolic forms, which show exactly where each special bit appears.</p>' +
      '</div>',
    keyTakeaways: [
      "Setuid runs an executable with its owner effective user ID, and setgid does the same for the group.",
      "On a directory, setgid makes new files inherit the directory group, which suits shared project folders.",
      "The sticky bit lets a user delete only entries they own in a shared directory, as /tmp does with mode 1777.",
      "Special bits are powerful and need review, because a bug in a setuid program runs with the owner rights."
    ],
    furtherReading: [
      { title: "chmod(2): change permissions, including special bits", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" },
      { title: "credentials(7): effective and real IDs", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" }
    ]
  },

  "sudo-su-and-root": {
    title: "sudo, su & Working as Root Safely",
    intuition: "<p>Root is user ID zero, and the kernel grants it the power to bypass most permission checks. Working as root is sometimes necessary, but it removes the protection that the permission model gives you. <code>sudo</code> and <code>su</code> are two ways to act with elevated rights for a single command or a single session, and the safe habit is to elevate only for the command that needs it. This lab has no sudo, so the unit explains the ideas and the lab shows what happens without it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What root can do</h2>' +
      '<p>User ID zero is not just another account. The kernel grants root a set of capabilities, which are fine-grained rights such as overriding file permissions, changing the owner of a file, binding to low network ports, and loading kernel modules. A process with the right capability can bypass the normal checks for the affected operation. This is why a root shell can read any file and why a mistake made as root can damage the whole system.</p>' +
      '<p>Capabilities are finer than full root, and modern systems can grant a single capability to a program without giving it everything. The administrator still needs to think about each grant, because the capabilities that matter most for file access are often the ones that bypass permissions entirely.</p>' +
      '<h2>su: become another user</h2>' +
      '<p>The command <code>su</code> starts a shell as another user. With no argument it starts a shell as root, and it asks for the root password. The resulting shell has the new user ID, and everything it runs is done as that user until the shell exits. Because the password is typed directly, su is a complete change of identity, and it is a blunt tool when you need one command.</p>' +
      '<p>Use su when you need a full session as another account, such as to test how a service sees the system. Avoid it for routine administration, because a root shell is always one typo away from a destructive command.</p>' +
      '<h2>sudo: elevate one command</h2>' +
      '<p>The command <code>sudo</code> runs one command with the rights that the sudoers policy grants to you. It asks for your own password, not the root password, and it logs the command it ran. The policy is written in /etc/sudoers and in files under /etc/sudoers.d, and it can limit the command, the target user, and the arguments. A good policy grants the smallest set of commands that a person needs, and the log records each use.</p>' +
      '<p>The advantage of sudo is that the elevation is short and visible. The command you type is the command that runs, and the session stays unprivileged. Most administrators prefer sudo for that reason, and most modern distributions use it by default for their administrators.</p>' +
      '<h2>Why the lab has no sudo</h2>' +
      '<p>The lab runs as the ordinary user named user, and it does not include sudo. That is deliberate: you can practice permissions in a setting where you cannot escape them. Commands that need root will fail with a permission error, and that error is the lesson. Some commands, such as ls of the root account directory, show the behavior clearly, because the directory is private to root.</p>' +
      '<pre><code class="language-bash">cd /workspace\ncommand -v sudo; echo "sudo status: $?"\nls /root; echo "ls status: $?"</code></pre>' +
      '<p>The first line reports that sudo is not present, with a status of one. The second shows that the root directory cannot be listed by the ordinary user, and the status is nonzero.</p>' +
      '<h2>Good habits for elevated work</h2>' +
      '<p>Elevate only for the command that needs it, and check the command before you press Enter. Prefer a copy of a configuration file to editing the original, and use the validation tool a service provides before you restart it. Never run a downloaded script as root without reading it first. Each habit costs seconds, and each one prevents a class of outage that is expensive to fix.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A shell started as root keeps the rights for every command you type in it. Mistakes such as a stray rm with a wrong variable are then catastrophic, because nothing stops them. Use sudo for single commands, and close a root shell as soon as the task is finished.</p></div>' +
      '<h2>Permission errors as information</h2>' +
      '<p>A permission denied error tells you that a class check failed. It does not tell you what to change. The right response is to find out which user you are, which owner and group the target has, and which rights your class has. Only then decide whether elevation is justified. Reaching for root first is the wrong reflex, because it hides the cause and makes the next error worse.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab records the status of a missing sudo command and the status of an attempted listing of the root directory. The checks compare those statuses, which shows the boundary the lab account is placed behind.</p>' +
      '</div>',
    keyTakeaways: [
      "Root, user ID zero, bypasses most permission checks through capabilities, so mistakes as root are severe.",
      "su starts a shell as another user and asks for that account password, while sudo runs one command under the sudoers policy.",
      "sudo logs each command and asks for your own password, which keeps elevation short and visible.",
      "A permission error describes a failed class check, so find the owner, group, and your identity before elevating."
    ],
    furtherReading: [
      { title: "capabilities(7): divide root privileges into distinct units", url: "https://man7.org/linux/man-pages/man7/capabilities.7.html" },
      { title: "credentials(7): process identifiers", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" }
    ]
  },

  "case-how-the-kernel-checks-permissions": {
    title: "System Deep-Dive: How the Kernel Checks Permissions",
    intuition: "<p>Every system call that touches a file runs the same permission logic: resolve the path with execute checks on each directory, pick one class of the inode mode bits, and then compare the requested access. The rule is short, but its details explain the errors you meet. This case follows the path of one open call through the kernel, and it shows why each layer of the model exists.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The request starts with a path</h2>' +
      '<p>When a program opens a file, it calls the openat system call with a path and a set of flags, such as read only or read and write. The kernel first resolves the path one component at a time, starting from the root or from the directory descriptor. For each intermediate directory it checks search permission, which is execute in the mode. If any check fails, the lookup stops and the call returns the error. This is the first place a permission error can come from, and it is the reason deep paths fail in ways that are hard to see from the final file.</p>' +
      '<p>The path resolution also follows symbolic links, and each link target is resolved in the same way. A link does not bypass a check, because the target is walked from its own starting point with its own directory checks.</p>' +
      '<h2>Choosing the class</h2>' +
      '<p>When the path has been resolved to the inode, the kernel decides which class of mode bits applies. The generic permission function compares the process effective user ID with the inode owner. If they match, the owner bits are used, and the check ends there. If the user does not match, the function checks whether the group ID of the inode is among the process groups. If it is, the group bits are used. Otherwise the others bits apply. The first matching class is the only one consulted.</p>' +
      '<p>Only after this step are the requested rights compared with the chosen bits. Read is compared with the read bit, write with the write bit, and execute with the execute bit. If the requested rights are all present in the chosen class, the call proceeds. If any are missing, the call fails with the permission error unless a capability overrides the check.</p>' +
      '<h2>Capabilities and the root exception</h2>' +
      '<p>Root bypasses many checks through capabilities. The capability CAP_DAC_OVERRIDE lets a process ignore read, write, and execute checks on files, subject to narrower rules for execute. The capability CAP_DAC_READ_SEARCH covers reads and directory search. These checks are applied after the normal path, so a root process still goes through the same resolution, but the final comparison is granted regardless of the bits. That is why root sees files with mode 000, and why root can be locked out only by removing capabilities from the process.</p>' +
      '<p>The distinction matters in containers and in services. A process that runs as root inside a container may have a reduced set of capabilities, which limits what it can bypass even though its user ID is zero.</p>' +
      '<h2>Access control lists extend the model</h2>' +
      '<p>Some filesystems store extended access control lists, which give named users and groups rights beyond the three classes. When an ACL exists, the kernel consults it, and the mask in the ACL limits the group class. A file with an ACL can look restricted in ls -l while still granting access to a named user. The string in the listing shows a plus sign when an ACL is present, which is a hint to look further with the getfacl tool, if it is installed.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>An ACL is checked in addition to the mode bits, not instead of them. A named user entry can grant access that the other class would deny, and the mask limits what the group and named entries may grant. Read the ACL before you assume the mode is the whole story.</p></div>' +
      '<h2>Why the first matching class wins</h2>' +
      '<p>The first-match rule is a design choice that keeps the model simple and predictable. A file that gives others more rights than the owner has is unusual but valid, and the rule means the owner does not gain rights from the others bits. The design also means a user who is not the owner cannot be granted rights by the owner bits, which would be a security problem. The kernel never adds classes, and it never falls through a denied class to the next one.</p>' +
      '<h2>What to take from the path</h2>' +
      '<p>When you debug a permission problem, follow the same order as the kernel. Check every directory on the path for execute. Find the owner and group of the inode. Determine your effective user and your groups. Choose the class, then compare the rights. If the target is an ACL file, read the ACL. This sequence explains nearly every error you will meet, and it is short enough to remember under pressure.</p>' +
      '<p>You can observe the call in the lab with strace. The trace shows the openat call and its result, which is the decision the kernel made for your process.</p>' +
      '<pre><code class="language-bash">cd /workspace\necho data &gt; observed.txt\nstrace -e trace=openat -o open-trace.txt cat observed.txt &gt; /dev/null\ngrep observed open-trace.txt</code></pre>' +
      '</div>',
    keyTakeaways: [
      "The kernel checks search permission on every directory in a path before it reaches the inode.",
      "The first matching class of owner, group, or others decides the rights, and the classes are never added together.",
      "Capabilities such as CAP_DAC_OVERRIDE let root bypass the normal checks, so a root process still follows the same path walk.",
      "Access control lists add named entries on top of the mode bits, so read the ACL when the mode seems incomplete."
    ],
    furtherReading: [
      { title: "path_resolution(7): how pathnames are resolved", url: "https://man7.org/linux/man-pages/man7/path_resolution.7.html" },
      { title: "capabilities(7): divide root privileges into distinct units", url: "https://man7.org/linux/man-pages/man7/capabilities.7.html" }
    ]
  },

  "build-permission-auditor": {
    title: "Build: A World-Writable File Auditor",
    intuition: "<p>An auditor is a small tool that walks a tree and reports entries whose permissions deserve a second look. In this build you write <code>audit.sh</code>, a script that lists every entry under a directory that is world-writable or carries a setuid or setgid bit. The task combines find with the permission tests from this module, and it asks you to format the output in a stable way.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>/workspace/audit.sh</code>. It takes one argument, a directory. It prints one line for each entry under that directory, including the directory itself, that has the other-write bit set or has the setuid or setgid bit set. Each line holds the octal mode of the entry, a single space, and the path as find reports it. The lines are sorted by path. If the number of arguments is not one, the script prints a usage line to standard error and exits with status 2.</p>' +
      '<p>The lab creates a sample tree with four entries of interest, and the checker compares the output exactly. The expected output has three lines: the public file, the shared sticky directory, and the setuid tool. The private file and the ordinary directory are not reported.</p>' +
      '<h2>Use find with permission tests</h2>' +
      '<p>The find test <code>-perm -o+w</code> matches entries where the other-write bit is set, regardless of the other bits. The test <code>-perm -4000</code> matches entries with the setuid bit, and <code>-perm -2000</code> matches the setgid bit. Combine them with -o, the or operator, and group them with escaped parentheses. The -perm test with a leading minus means all of the listed bits are set, which is what you want for an audit, because you want to catch any entry that has the bit.</p>' +
      '<pre><code class="language-bash">cd /workspace\nfind audit \\( -perm -o+w -o -perm -4000 -o -perm -2000 \\) -print</code></pre>' +
      '<p>The command prints the matching paths without their modes. Adding the mode in front of each line is the next step, and it uses stat with the -c option.</p>' +
      '<h2>Sort in a stable way</h2>' +
      '<p>The output of find is not sorted, and it can vary from one run to the next. Use the null-separated form with sort -z so that every path survives the pipeline, even one with a newline in its name. A stable order makes the output comparable across runs and is the reason the checker can compare the text exactly.</p>' +
      '<h2>Get the mode for each entry</h2>' +
      '<p>For each matching path, call stat with the format directive %a to print the octal mode. A loop that reads NUL-separated paths is the clearest structure. Quote the path in every command, and use printf rather than echo when you want an exact format. Do not parse the output of ls to get the mode, because ls is for people and its format can change.</p>' +
      '<h2>Checking your work</h2>' +
      '<p>Create the sample tree in the first lab step, with the modes given in the instructions. Run the script on that tree and compare the three lines with the expected output. If the sticky directory is missing, check that find includes directories, which it does by default. If the setuid tool is missing, check the octal test. If an entry appears that should not, check whether the mode you expected was actually set with chmod.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference below is short. It uses find with the three permission tests, sorts the paths with a NUL separator, and prints each mode with its path. Read it after your own version, and compare the handling of the argument check and the sort.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# audit.sh DIR: list world-writable and setuid/setgid entries under DIR\nset -eu\n[ $# -eq 1 ] || { echo "usage: audit.sh DIR" &gt;&amp;2; exit 2; }\nfind "$1" \\( -perm -o+w -o -perm -4000 -o -perm -2000 \\) -print0 | sort -z |\nwhile IFS= read -r -d \'\' p; do\n  printf \'%s %s\\n\' "$(stat -c %a "$p")" "$p"\ndone</code></pre>' +
      '<p>The pipeline ends in a loop that prints each octal mode with its path. Because sort -z runs before the loop, the loop receives the entries in the required order. The loop is not in a subshell in a way that matters here, because it only prints.</p>' +
      '<h2>Common mistakes to avoid</h2>' +
      '<p>The first mistake is testing with -perm 0777 when you mean any world-writable bit. An exact match misses entries with other bits set. The second is forgetting that the sticky bit also sets other-write in the directory mode, so a sticky directory such as 1777 is reported by the write test. That is correct for the audit, because a world-writable sticky directory still deserves attention. The third is using ls -l to read the mode, which is fine for a person and wrong for a script. The fourth is checking the directory itself and forgetting to include it in the find, which find does by default.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Add an option that also reports entries owned by root with the setuid bit, or print the owner and group in the output line. Each extension tests your understanding of the permission model, and it is a useful habit to write an audit that a reviewer can read in one pass.</p>' +
      '</div>',
    keyTakeaways: [
      "Combine find tests with -o and escaped parentheses to report entries that match any of several permission conditions.",
      "Use -print0 with sort -z so that every path survives the pipeline in a stable order.",
      "Read the octal mode with stat -c %a rather than parsing ls output.",
      "A sticky directory with mode 1777 is world-writable, so an audit should report it and a reviewer should judge it."
    ],
    furtherReading: [
      { title: "GNU findutils manual: find expressions and -perm", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" },
      { title: "stat(2): get file status, including the mode", url: "https://man7.org/linux/man-pages/man2/stat.2.html" }
    ]
  }
});
