window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m05"] = Object.assign(window.MODULE_CONTENT["m05"] || {}, {
  "users-groups-uids-gids": {
    title: "Users, Groups, UIDs & GIDs",
    intuition: "<p>Linux does not identify you by name. It identifies you by a number, the user ID, and every permission check compares numbers. Names such as <code>user</code> are labels that tools translate for people. Once you know which number belongs to your session, and which groups that number carries, most &quot;permission denied&quot; messages become easy to explain.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Users are numbers with names attached</h2>' +
      '<p>Every process on Linux carries a user ID, usually written UID, and every file records the UID of its owner. When a process asks to read or write a file, the kernel compares the process UID with the owner recorded on the file. The kernel never compares names. The name you see in your prompt is a label that libraries and tools look up from the number, and that lookup happens in user space, outside the kernel.</p>' +
      '<p>UID 0 belongs to the superuser, which is called root. The kernel gives root a special status: root bypasses most of the permission checks that this module describes. Every other UID is an ordinary account. System services usually run under their own UIDs with no login shell, so a flaw in one service cannot quietly change the files that belong to another account. Keeping accounts separate is the basic reason the permission system exists.</p>' +
      '<p>Groups follow the same pattern. Each group has a numeric group ID, or GID. A file has one owner and one group. A running process has an effective GID, plus a list of supplementary group IDs. When the kernel checks the group bits of a file, it compares them against all of those values, so membership in a group can grant access even when the group is not your primary group.</p>' +
      '<h2>The password and group files</h2>' +
      '<p>On a traditional Linux system, the mapping between names and numbers lives in two plain text files. The file <code>/etc/passwd</code> has one line per account, with seven colon-separated fields: the login name, a placeholder for the password, the UID, the primary GID, a comment, the home directory, and the login shell. The password hash itself is kept in a separate file that only root can read, which is why the second field usually contains only an x.</p>' +
      '<p>The file <code>/etc/group</code> has one line per group, with four fields: the group name, a placeholder, the GID, and a comma-separated list of member names. Membership in that list is what makes a group supplementary. The primary group is the one named in the passwd file, and it is the group that new files usually receive. Reading the two files is harmless, and it is the quickest way to see how a name turns into a number.</p>' +
      '<pre><code class="language-bash">grep "^root:" /etc/passwd</code></pre>' +
      '<p>On most systems the line for root begins with <code>root:x:0:0</code>. That shows the name root maps to UID 0 and GID 0. The two zeros are the reason root is special: the kernel only needs the number to decide what the process may do.</p>' +
      '<h2>Asking the shell who you are</h2>' +
      '<p>The <code>id</code> command prints your identity on one line. Each number is followed by its name in parentheses. The format is always the same, which makes the output easy to scan in a script or in a bug report. The fields are <code>uid</code> for your real and effective user, <code>gid</code> for your effective primary group, and <code>groups</code> for every group the process carries.</p>' +
      '<pre><code class="language-bash">id\nid -u\nid -un\nid -G</code></pre>' +
      '<p>The first command prints the full line. The next three print only parts of it. The <code>-u</code> option prints the numeric UID, <code>-un</code> prints the user name, and <code>-G</code> prints every group number on one line. Scripts usually use the numeric form, because a name can be ambiguous when two directories disagree, while a number is what the kernel actually checks.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab has no man pages installed. Use <code>id --help</code> to see the options of this command, and the online pages at man7.org for the system calls that the kernel uses to report identity.</p></div>' +
      '<h2>Groups and shared access</h2>' +
      '<p>Groups let several accounts share files without giving everyone full access. Suppose a team keeps a directory of documents. The owner can be a team lead, the group can be called docs, and the group bits can allow read and write. Each member who is listed in the group file receives those bits without any change to the files themselves. Adding a person to the team becomes one line in <code>/etc/group</code> instead of an edit to every file.</p>' +
      '<p>Membership is read when a login session starts. A shell that was already open before a membership change keeps its old group list, and the new group does not appear in that shell until you log in again. This surprises many people, and it is the first thing to check when a new group does not seem to work. The new list is visible in a fresh session with <code>id -Gn</code>.</p>' +
      '<p>Only root can change memberships, because only root can edit <code>/etc/group</code>. As an ordinary user you can list your groups and check which group a file belongs to, but you cannot grant yourself a new one. That limit is deliberate, because group membership grants access to files.</p>' +
      '<h2>What a new file receives</h2>' +
      '<p>When a process creates a file, the kernel sets the owner of the new file to the effective UID of the process. The group is set to the effective GID, unless the parent directory has the setgid bit set, a case covered in a later unit of this module. For now the rule is simple: your new files belong to you and to your primary group.</p>' +
      '<pre><code class="language-bash">touch demo.txt\nstat -c "%U %G %u %g" demo.txt</code></pre>' +
      '<p>The format string prints the owner name, the group name, the owner UID, and the group GID. Read the four values in order, and check that the names match the ones <code>id</code> printed earlier. If the names match but the numbers look unfamiliar, that is normal, because the numbers are assigned when the account is created.</p>' +
      '<h2>Why the numbers matter</h2>' +
      '<p>Because the kernel only uses numbers, a name in a file is never proof of anything by itself. Scripts that compare owner names are fine for reports, but security decisions should compare numeric IDs. The <code>stat</code> command with the <code>%u</code> and <code>%g</code> formats gives you those numbers directly.</p>' +
      '<p>Root is the one account the rest of the system treats as trusted with everything. A later unit explains how an ordinary account reaches root through <code>su</code> and <code>sudo</code>. The safe habit, which that unit describes, is to run one command as root when it is needed, rather than to work in a root shell all day. Knowing that the kernel sees only numbers is what makes that habit make sense.</p>' +
      '<h2>Hands-on: read your own identity</h2>' +
      '<p>Run <code>id</code>, then run <code>stat</code> on a file you create. Compare the owner and group values with the output of <code>id</code>. Then find the line for root in <code>/etc/passwd</code> and confirm that its UID is 0. The labs at the end of this unit ask you to save these values in files in your workspace, so the checks can confirm each step.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel checks numeric UIDs and GIDs, and names are only labels that tools look up from /etc/passwd and /etc/group.",
      "UID 0 is root, and the kernel lets root bypass most permission checks, so ordinary work should run under a normal account.",
      "A new file belongs to your effective UID and effective GID, and group membership is read when a login session starts.",
      "Use id, id -u, id -un, id -G, and stat -c with %U, %G, %u, and %g to read identity values directly."
    ],
    furtherReading: [
      { title: "credentials(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "reading-permission-bits": {
    title: "Reading Permission Bits",
    intuition: "<p>Every file carries a short block of permission bits that says what its owner, its group, and everyone else may do with it. The ls -l output shows those bits as ten characters, and stat shows them as a number. Reading them quickly is the first skill in this module, because every later unit changes these bits or explains why they block you.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The ten characters in ls -l</h2>' +
      '<p>When you run <code>ls -l</code>, each line begins with ten characters. The first character is the file type. A hyphen means a regular file, a letter d means a directory, and an l means a symbolic link. The remaining nine characters are three groups of three, and each group describes one class of user. The first group applies to the owner of the file, the second to the group, and the third to everyone else.</p>' +
      '<p>Inside each group, the letters stand for read, write, and execute, in that order. The letter r means read, w means write, and x means execute. A hyphen in the place of a letter means that permission is missing. So a mode such as <code>-rw-r-----</code> says that the owner can read and write, the group can only read, and everyone else has no access at all.</p>' +
      '<pre><code class="language-bash">ls -l /workspace</code></pre>' +
      '<p>The listing shows the mode first, then the link count, the owner name, the group name, the size, the modification time, and the name. Only the first ten characters are the permission bits, but the owner and group columns tell you whose bits apply to you. The link count is a different matter and is covered in the filesystem module.</p>' +
      '<h2>Which class applies to you</h2>' +
      '<p>The kernel does not combine the three classes. It picks exactly one of them for each access. If your UID matches the file owner, only the owner triplet is checked, even when the group or the other triplet would allow the access. If your UID does not match but one of your group IDs matches the file group, only the group triplet is checked. Otherwise the other triplet decides.</p>' +
      '<p>This rule surprises people who expect permissions to add up. Take a file with mode <code>----rwx</code> that you own. The owner triplet is empty, so you cannot read, write, or run it, even though the other triplet would let everyone do all three. Being the owner does not borrow bits from the other classes. The owner triplet is the only one that applies to you.</p>' +
      '<h2>Octal notation</h2>' +
      '<p>The same nine bits can be written as one octal digit per triplet. Read permission is worth 4, write is worth 2, and execute is worth 1. You add the values inside each triplet. So <code>rwx</code> is 7, <code>r-x</code> is 5, <code>r--</code> is 4, and <code>---</code> is 0. A mode of <code>rw-r-----</code> becomes 6, 4, 0, which is written as 640.</p>' +
      '<p>Octal is shorter and easier to type, which is why it appears in scripts and in documentation. Symbolic notation is easier to read when you change one bit at a time. You will use both forms in the next unit. The important habit is to be able to translate between them in your head, because a command that changes the wrong digit is one of the most common ways to break a file.</p>' +
      '<h2>Reading stat output</h2>' +
      '<p>The <code>stat</code> command reports the mode directly, and you choose the format with <code>-c</code>. The <code>%A</code> format gives the symbolic mode, <code>%a</code> gives the octal mode, and <code>%n</code> gives the file name. Using <code>stat</code> is more reliable than counting characters in <code>ls</code> output, especially when you need the octal value for a script.</p>' +
      '<pre><code class="language-bash">touch notes.txt\nchmod 640 notes.txt\nstat -c "%A %a %n" notes.txt</code></pre>' +
      '<p>The output is one line with the symbolic mode, the octal mode, and the name. For a file set to 640, the line reads <code>-rw-r----- 640 notes.txt</code>. The command <code>chmod</code> is explained in the next unit, so for now you only need to recognize the result it prints.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When a permission problem puzzles you, print the symbolic mode, the octal mode, and the owner and group. Then ask which triplet the kernel would use for your UID. Nine times out of ten the answer is visible in that output.</p></div>' +
      '<h2>Common mistakes when reading modes</h2>' +
      '<p>The most frequent mistake is reading the owner triplet as if it described your own access. The owner triplet describes what the owner can do, and it applies to you only when your UID matches the owner. Many people look at a file owned by someone else, see that the owner has no write bit, and conclude that nobody can write it. The group or other triplet may still allow the access, and the kernel uses whichever one matches your identity.</p>' +
      '<p>A second mistake is confusing the link count with a permission. In <code>ls -l</code> the column after the mode is the number of hard links, and a directory usually shows at least two. That number is not a permission, and it does not change how the kernel checks access. Keep the mode, owner, and group in mind when you read a listing, and treat the other columns as context.</p>' +
      '<p>The third mistake is applying file meanings to directories. On a directory, the x letter means search, not run. A directory with mode <code>rw-r--r--</code> is readable but not searchable, and that combination produces the strange behavior described in the directory unit. Read the letters in the same order for files and directories, but remember what each letter means for each type.</p>' +
      '<p>Symbolic links are a special case. On Linux a symbolic link always shows the mode <code>lrwxrwxrwx</code>, and that value is not used for any check. The permissions that matter belong to the target file, so you must read the target with stat to learn what you may do with it.</p>' +
      '<p>Practice reading modes on purpose. Create a few files with different modes, and for each one predict who may read and who may write before you check with stat. The prediction takes a few seconds, and it is the fastest way to build the habit that the later units rely on.</p>' +
      '<h2>Hands-on: read the bits of a file you own</h2>' +
      '<p>Create a file, set its mode to 640, and read the result with <code>stat</code>. Then read the same file with <code>ls -l</code> and check that the two views agree. The labs for this unit ask you to record the symbolic and octal forms in a file, and to split the mode of a script into its three triplets. Those are the two skills that every later unit depends on.</p>' +
      '</div>',
    keyTakeaways: [
      "The first character of ls -l is the file type, and the next nine characters are owner, group, and other triplets of r, w, and x.",
      "The kernel picks one class, owner, group, or other, for each access, and it does not add the classes together.",
      "Each triplet is one octal digit, with r worth 4, w worth 2, and x worth 1, so rw-r----- is 640.",
      "stat -c with %A and %a prints the symbolic and octal modes directly, which is more reliable than reading ls output by eye."
    ],
    furtherReading: [
      { title: "stat(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/stat.2.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "chmod-symbolic-and-octal": {
    title: "chmod: Symbolic and Octal Modes",
    intuition: "<p>chmod changes the permission bits of a file, and it accepts two notations for the same job. Octal names every bit at once, which suits a fixed target. Symbolic notation names one change, such as adding execute for the owner, which suits a small adjustment. Choosing the right notation keeps you from changing bits you did not mean to touch.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Who may change a mode</h2>' +
      '<p>Only the owner of a file, or root, may change its permission bits. The kernel checks the UID of the process against the owner of the file before it allows a change. This rule is separate from the read, write, and execute bits themselves. A file can be read-only for you and still be yours, and you can change its mode because you own it.</p>' +
      '<p>That is why the labs in this module work on files that you own. You can change the mode of a file that you own, but you cannot change a file that belongs to another account. The same restriction applies to the owner and the group, which the next unit covers.</p>' +
      '<h2>Symbolic mode</h2>' +
      '<p>A symbolic mode has three parts: who, the operation, and the permission. The who part is a combination of <code>u</code> for the owner, <code>g</code> for the group, <code>o</code> for other, and <code>a</code> for all three. If you leave it out, chmod acts on all three classes, but only the bits that are allowed by the umask, which the umask unit explains. The operation is <code>+</code> to add bits, <code>-</code> to remove them, or <code>=</code> to set them exactly. The permission part is any of <code>r</code>, <code>w</code>, <code>x</code>, and in later units <code>s</code> and <code>t</code>.</p>' +
      '<pre><code class="language-bash">touch tool.sh\nchmod u+x tool.sh\nstat -c "%A %a %n" tool.sh</code></pre>' +
      '<p>The first command creates the file, which starts with a default mode. The second adds execute for the owner only. The third prints the result, which shows the owner triplet with an x and leaves the group and other triplets alone. This is the safest kind of change, because it names exactly the class you mean.</p>' +
      '<p>The equals operator is different. The command <code>chmod u=rw tool.sh</code> sets the owner triplet to exactly read and write, and it clears execute if it was present. Use equals when you want to know the final state of a class, and use plus or minus when you want to change one bit and leave the rest alone.</p>' +
      '<h2>Octal mode</h2>' +
      '<p>An octal mode sets all nine bits at once. The three digits are the owner, the group, and other, in that order, and each digit is the sum of read as 4, write as 2, and execute as 1. The command <code>chmod 640 notes.txt</code> sets the owner to read and write, the group to read, and other to nothing. The command <code>chmod 755 run.sh</code> gives the owner full access and everyone else read and execute.</p>' +
      '<table><thead><tr><th>Digit</th><th>Owner</th><th>Group</th><th>Other</th></tr></thead><tbody>' +
      '<tr><td>7</td><td>rwx</td><td>rwx</td><td>rwx</td></tr>' +
      '<tr><td>6</td><td>rw-</td><td>rw-</td><td>rw-</td></tr>' +
      '<tr><td>5</td><td>r-x</td><td>r-x</td><td>r-x</td></tr>' +
      '<tr><td>4</td><td>r--</td><td>r--</td><td>r--</td></tr>' +
      '<tr><td>0</td><td>---</td><td>---</td><td>---</td></tr>' +
      '</tbody></table>' +
      '<p>The table shows the digits that appear most often. An octal mode is a complete statement, so it is the right choice when a script must produce a known result, and it is the wrong choice when you only want to add one bit to a file whose other bits you have not checked.</p>' +
      '<h2>Recursive changes are dangerous</h2>' +
      '<p>The <code>-R</code> option applies the change to a directory and everything inside it. It is convenient, but it is easy to set execute bits on ordinary data files, or to remove the owner write bit from a directory that you need to change later. Before you use <code>-R</code>, list the files with <code>find</code> and check which ones the change would touch. A capital X in a symbolic mode is useful here, because it adds execute only to directories and to files that already have some execute bit.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Never set mode 777 on a file to make a permission error go away. That gives every account on the system write access, which is usually the real problem. Find the class that is missing the bit, and add only that bit.</p></div>' +
      '<h2>Choosing a notation</h2>' +
      '<p>Pick the notation that matches the question you are answering. If you are asking what a file should look like after the change, octal is clearer, because the whole mode is visible in three digits. If you are asking how to add one capability to a file you already have, symbolic is clearer, because the command names only the bit you want. Scripts usually prefer octal, because a script that says 644 produces the same result on every machine, while a script that says g-w depends on the current mode.</p>' +
      '<p>A common compromise is to use symbolic mode in an interactive shell and octal mode in a script that is meant to run again. An interactive change is quick to check by eye. A repeated script must set a known state, and an octal value is that state written down.</p>' +
      '<p>Symbolic modes can combine several operations in one command. The expression <code>u+x,go-w</code> adds execute for the owner and removes write for the group and other classes. Commas separate the clauses, and each clause is applied to the result of the one before it. Read the expression from left to right, the same way the kernel and the chmod program apply it.</p>' +
      '<p>The chmod command also accepts a reference file. The option <code>--reference=FILE</code> copies the mode of another file, which is useful when two files should match. That option is less common, but it removes the need to retype octal digits by hand, and it avoids the arithmetic mistakes that appear when a mode is written from memory.</p>' +
      '<h2>Hands-on: change modes on your own files</h2>' +
      '<p>Create a file, then change it with a symbolic mode, and check the result with <code>stat -c %a</code>. Repeat the work with an octal mode and compare the two. The labs for this unit ask you to add execute for the owner, to set a file to 640 with octal, and to remove write for the group and other classes with a symbolic command. Each check confirms the final mode, so you can see whether the notation did what you intended.</p>' +
      '</div>',
    keyTakeaways: [
      "A symbolic mode names who, the operation, and the permission, such as u+x, go-w, or u=rw.",
      "An octal mode sets all nine bits at once, with each digit equal to the sum of 4 for read, 2 for write, and 1 for execute.",
      "Use plus or minus to change one bit and leave the rest, and use equals or octal when you need the exact final state.",
      "Check recursive changes with find first, and never use mode 777 to fix a permission error."
    ],
    furtherReading: [
      { title: "chmod(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "chown-and-chgrp": {
    title: "Ownership: chown & chgrp",
    intuition: "<p>Every file has one owner and one group, and both are stored as numbers. chown changes the owner, and chgrp changes the group. The kernel allows an ordinary user to hand a file to a group they belong to, but it does not allow handing a file to another user, which is the safeguard that keeps accounts separate.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Owner and group are separate fields</h2>' +
      '<p>The mode tells the kernel what the owner, the group, and everyone else may do. The owner and group tell the kernel which triplet applies to you. The owner is a numeric UID, and the group is a numeric GID. Changing either one changes which class of bits applies to a given process, even when the mode itself stays the same.</p>' +
      '<p>This is why a file that you can read today might become unreadable after someone changes its group. The mode did not change, but the group the kernel compares against did. When a permission problem appears after a change of ownership, check the owner and group before you change the mode.</p>' +
      '<h2>Why chown needs root</h2>' +
      '<p>Changing the owner of a file to another user is a privileged operation. On Linux, only root can give a file to a different UID. The reason is practical. If an ordinary user could hand a file to someone else, the recipient could be filled with large files that the sender could no longer remove, and quotas and accounting would stop meaning anything. The kernel therefore refuses the change for normal accounts.</p>' +
      '<pre><code class="language-bash">chown root notes.txt</code></pre>' +
      '<p>As an ordinary user, that command fails with an error such as <code>Operation not permitted</code>, and the exit status is non-zero. The file keeps its owner. The error is not a bug in your command. It is the kernel enforcing the rule, and the answer is never to try a different program with the same effect.</p>' +
      '<h2>chgrp to a group you belong to</h2>' +
      '<p>The group is handled differently. The owner of a file may change its group to any group that the owner belongs to. The kernel checks the list of supplementary groups of the process, so you can move a file to a group you are a member of, but not to a group you are not in. This rule lets you share a file with a team without asking root for each change.</p>' +
      '<pre><code class="language-bash">id -G\nchgrp "$(id -g)" notes.txt</code></pre>' +
      '<p>The first command lists your group numbers. The second changes the group of a file to your primary group, which is always allowed. Trying to set a group you do not belong to fails in the same way as the owner change above. The chgrp command is the one to use when you want to share a file, because it leaves the owner in place.</p>' +
      '<h2>Reading ownership with ls -ln and stat</h2>' +
      '<p>The <code>ls -l</code> command shows owner and group names, which are looked up from the password and group files. The <code>-n</code> option shows the numbers instead, which is the form the kernel actually stores. The two forms can disagree when a name is missing from the database, so the numeric form is the safe one to check when something looks wrong.</p>' +
      '<pre><code class="language-bash">touch owned.txt\nls -l owned.txt\nls -ln owned.txt\nstat -c "%U %u %G %g %n" owned.txt</code></pre>' +
      '<p>The <code>stat</code> format above prints the owner name and number, and the group name and number, followed by the file name. Use it when you need the exact values for a script. A file you just created shows your own UID and your primary GID, because the kernel copied them from the process that created it.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Commands such as chown -R and chgrp -R apply the change to a whole tree, and they fail for most of the files you do not own. Read the error messages carefully, because a partial change can leave a tree in a mixed state.</p></div>' +
      '<h2>Group changes and the primary group</h2>' +
      '<p>A process has one effective group and a list of supplementary groups. The effective group is the one that new files inherit, and it is normally the primary group named in the password file. When you change the group of a file you own, you choose one of the groups in your list, and the chgrp command checks that list before it makes the change.</p>' +
      '<p>The primary group is a convenient target because it is always in your list. A command such as <code>chgrp "$(id -g)" file</code> gives the file your primary group without typing a name. The same command fails for a group that you are not in, which is the behavior that stops a user from moving a file into a group that the user does not belong to.</p>' +
      '<h2>Ownership problems in shared places</h2>' +
      '<p>Ownership explains a family of failures on shared systems. A file copied from another account, or extracted from an archive made by someone else, keeps the owner number recorded in the source. If that number is not yours, you may be unable to change the mode, even when the group bits look generous, because the owner check comes first. The practical fix is to copy the file again so that your account becomes the owner, rather than to fight the owner number with more chmod calls.</p>' +
      '<p>The setgid bit on a shared directory removes much of this friction. A new file created in that directory takes the group of the directory, so the group is correct from the start, and the chgrp step is unnecessary. The setuid and setgid unit describes the directory form of the bit in more detail.</p>' +
      '<h2>Hands-on: see the numeric owner</h2>' +
      '<p>Create a file, then print its numeric owner with <code>stat -c %u</code>. Compare that number with <code>id -u</code>. Then try <code>chown root</code> on the file, and check the exit status with <code>echo $?</code>. The lab for this unit asks you to save the owner UID in a file, and to record the exit status of a failed attempt to give the file to root. Both checks read the real state of the file, so you cannot pass them by typing values from memory.</p>' +
      '</div>',
    keyTakeaways: [
      "The owner and group are numeric fields, and they decide which mode class applies to a process.",
      "Only root can give a file to another user, so chown root fails for an ordinary account with Operation not permitted.",
      "The owner can change a file's group to any group the owner belongs to, which is how files are shared with a team.",
      "Use stat -c with %u and %g, or ls -ln, to read the numeric owner and group when names are ambiguous."
    ],
    furtherReading: [
      { title: "chown(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chown.2.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "umask-and-default-permissions": {
    title: "umask & Default Permissions",
    intuition: "<p>When a program creates a file, it asks for a default mode, and the umask removes bits from that default. The umask is a per-process setting that the shell inherits, so you can change what your new files look like without touching any file that already exists. Understanding the arithmetic explains why new files are not executable and why new directories are searchable.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Default modes are not zero</h2>' +
      '<p>When a program creates a regular file with the <code>open</code> system call, it passes a requested mode. For a new file the usual request is 0666, which means read and write for all three classes. For a new directory the usual request is 0777. The kernel does not use those values as they are. It first removes the bits that are set in the umask of the process. The result is the mode that the file actually gets.</p>' +
      '<p>This means the programs you run do not decide the final mode on their own. The request is a starting point, and the umask is the filter. Two users running the same program can end up with different modes for the same kind of file, because their shells have different umasks.</p>' +
      '<h2>The arithmetic</h2>' +
      '<p>The umask is an octal number with the same layout as a mode. A bit that is set in the umask is removed from the requested mode. The operation is a bitwise and with the complement of the umask. In practice you can subtract each digit. For a file requested at 666, a umask of 022 leaves 644. For a directory requested at 777, the same umask leaves 755.</p>' +
      '<table><thead><tr><th>umask</th><th>New file (from 666)</th><th>New directory (from 777)</th></tr></thead><tbody>' +
      '<tr><td>022</td><td>644</td><td>755</td></tr>' +
      '<tr><td>027</td><td>640</td><td>750</td></tr>' +
      '<tr><td>077</td><td>600</td><td>700</td></tr>' +
      '</tbody></table>' +
      '<p>The table covers the three umasks that you will meet most often. A umask of 022 is common on desktop systems, because the owner gets full control and everyone else can read. A umask of 027 keeps group members able to read but blocks everyone else. A umask of 077 makes every new file and directory private to the owner.</p>' +
      '<h2>Why new files are not executable</h2>' +
      '<p>The default request for a file is 0666, which contains no execute bits at all. The umask can only remove bits, and it cannot add them. So a new regular file is never executable, even with a umask of 000. You must add execute with chmod, which is the reason a freshly written script fails with Permission denied until you change its mode. Directories are different, because their default request includes execute, so a new directory is searchable by default.</p>' +
      '<h2>Setting the umask</h2>' +
      '<p>The <code>umask</code> builtin prints the current value, and it can set a new one for the current shell and every program that shell starts afterward. Typing <code>umask</code> alone shows the value in octal. Typing <code>umask 027</code> changes it for the rest of that shell session. Because the setting is per process, it does not change any file that already exists, and it does not affect other terminals.</p>' +
      '<pre><code class="language-bash">umask\numask 027\numask</code></pre>' +
      '<p>The first command shows the current value. The second sets a stricter one, and the third shows the new value. The change lasts until the shell exits. A permanent setting belongs in a startup file, which later modules cover, but for experiments the builtin is enough.</p>' +
      '<h2>Testing with a subshell</h2>' +
      '<p>A subshell lets you try a umask without changing your own shell. Parentheses run the enclosed commands in a child shell that inherits the current settings and then exits. Any umask change made inside the parentheses disappears when the subshell ends, so your prompt keeps its normal value.</p>' +
      '<pre><code class="language-bash">(umask 077; touch private.txt)\nstat -c "%a %n" private.txt</code></pre>' +
      '<p>The file is created with mode 600, and the outer shell still has its original umask. This pattern is useful in scripts that must create sensitive files, and it is the pattern the lab for this unit uses when it checks the results.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>If a file you create has the wrong mode, do not reach for chmod 777. Check the umask with the umask builtin first. Most surprises come from a umask that was set in a startup file, not from the program that created the file.</p></div>' +
      '<h2>Umask for groups and for other accounts</h2>' +
      '<p>The usual umask values show different trade-offs. A umask of 022 leaves group and others with read access to what you create, which suits a public document folder. A umask of 002 also gives group write access, which is common in team setups where every member of a shared group must edit the same files. The value 007 is a strict choice for a group-only area, because it removes every right from others while keeping the owner and group.</p>' +
      '<p>Choose the umask once, at the level where it belongs, and then leave it alone. Changing it in the middle of a session makes it hard to predict the result of a later command, and it is easy to forget that a subshell change ended. Most surprises come from two different umask values in use at the same time, such as one value in an open terminal and a different value inside a script that runs later.</p>' +
      '<h2>Programs that request their own modes</h2>' +
      '<p>Not every program leaves the mode entirely to the umask. Some programs request an explicit mode, such as 0600 for a private key, and the umask still removes its bits from that request. A umask can make a file more private than the program asked for, but it can never make the file less private than the request. So a restrictive umask also protects files created by programs that request permissive modes without thinking about privacy.</p>' +
      '<p>Programs that create temporary or secret files usually request 0600 directly, and they rely on the umask only as a second layer. That design is sound, because a careless umask cannot expose the file, and a careless request cannot expose it either. When you write your own script, do the same: ask for the mode you want, and let the umask narrow it further if you choose.</p>' +
      '<h2>Hands-on: predict and check</h2>' +
      '<p>Before you run anything, predict the mode of a new file under umask 027. Then create the file inside a subshell and check the mode with stat. The lab for this unit asks you to create one file and one directory under umask 027, record their modes, and then create a private file under umask 077. The checks read the real modes, so the values must come from the umask arithmetic and not from typing numbers that you expect.</p>' +
      '</div>',
    keyTakeaways: [
      "A program requests a default mode, usually 0666 for files and 0777 for directories, and the umask removes its set bits from that request.",
      "The umask can only remove bits, so new regular files never get execute bits by default.",
      "Use the umask builtin to view or change the value, and run (umask 077; command) in a subshell to test a setting without changing your shell.",
      "The umask affects only files created after the change, and it does not change any existing file."
    ],
    furtherReading: [
      { title: "umask(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/umask.2.html" },
      { title: "open(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/open.2.html" },
      { title: "Bash Reference Manual: Bourne Shell Builtins", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "directory-permissions": {
    title: "Directory Permissions: What x Means on a Folder",
    intuition: "<p>A directory is a list of names that point to files, and its permission bits control how you use that list. Read lets you see the names, write lets you add or remove names, and execute lets you pass through the directory to reach what is inside. Most confusing permission errors in directories come from mixing up these three meanings.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A directory stores names</h2>' +
      '<p>A directory is a special kind of file. Its contents are a table that maps each name to an inode, which is the object that holds the data and the mode of a file. The permission bits of the directory do not control the files in it. They control what you may do with the table itself. A file deep in a tree is reached by walking the table one name at a time, and each step needs the right bits on the directory it passes through.</p>' +
      '<p>This is the reason directory permissions behave differently from file permissions. A file with mode 000 can still be deleted by its owner, if the directory allows the owner to change the table. A file with a perfect mode can be unreachable, if one directory on its path blocks the walk. When you debug a permission error, check every directory from the top of the path down to the file.</p>' +
      '<h2>Read means list the names</h2>' +
      '<p>The read bit on a directory lets you read the table, which means you can list the names it contains. The <code>ls</code> command depends on this bit to print the names. Without read, a plain <code>ls</code> fails with Permission denied, even though the files inside might be perfectly readable.</p>' +
      '<p>Read alone is not enough to use the files. Listing a name tells you that a file exists, but it does not let you open it. Opening it requires the execute bit on the directory, which is the next meaning.</p>' +
      '<h2>Execute means enter the directory</h2>' +
      '<p>On a directory, the execute bit means search. It lets the kernel look up a name in the table and reach the inode behind it. You need search permission to <code>cd</code> into the directory, to open a file by its path, and to run <code>stat</code> on an entry. A directory with read but without execute lets you see names that you can never reach, which is a common source of confusion.</p>' +
      '<pre><code class="language-bash">mkdir -p demo/inner\necho note &gt; demo/inner/file.txt\nchmod 644 demo\nls demo\nls -l demo</code></pre>' +
      '<p>The directory <code>demo</code> has mode 644, which gives the owner read and write but no execute. The plain <code>ls demo</code> lists the name <code>inner</code>, because reading the table is allowed. The long form <code>ls -l demo</code> fails for the entries, because it must stat each name, and stat needs search permission. You can see the same effect by trying to read the file through the path.</p>' +
      '<h2>Write means change the names</h2>' +
      '<p>On a directory, the write bit lets you add entries, remove them, and rename them. Creating a file, deleting a file, and moving one within the tree all need write on the directory that contains the name. The permission bits of the file itself do not decide whether you may delete it. The directory decides.</p>' +
      '<p>This rule is the reason a read-only file can still be deleted. The command <code>rm</code> on a file with mode 444 succeeds when the parent directory is writable by you, and it fails when the directory is not. Many people find this surprising the first time, and it is one of the most useful things to know about the system.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Write on a directory lets you remove any name in it, including files that belong to someone else. Give write on a shared directory only when every user should be able to change its contents. The sticky bit, in a later unit, is the usual way to prevent that.</p></div>' +
      '<h2>Creating and removing entries</h2>' +
      '<p>Creating a file in a directory needs write and search on that directory. Creating a subdirectory needs the same, because the new directory is an entry in its parent. The mode of the new object is set by the umask, as the umask unit explains, but whether the create succeeds at all depends only on the bits of the directory.</p>' +
      '<p>Removing an entry follows the same rule. You need write and search on the directory that contains the entry. The entry itself can have any mode, and it can belong to another user. When you run rm on a file that you cannot write, an interactive shell may ask for confirmation, but the answer does not change the directory check. The directory decides first, and the file mode comes into play only in the confirmation step.</p>' +
      '<p>Renaming works the same way, and so does moving a file between two directories. Moving a file from one directory to another needs write on both directories, because the move removes a name from one table and adds it to the other. This is why a move that works inside a single directory can fail across two directories with different permissions.</p>' +
      '<h2>Why the parent matters for a path</h2>' +
      '<p>The kernel checks the search bit on every directory in a path, from the top down. Your permission to read a file therefore depends on the whole path, not only on the file and its parent. A common surprise is a deep file in a directory you own, sitting under a parent that you cannot search. The file is unreachable, and changing the file mode does nothing, because the blocking step is higher in the tree.</p>' +
      '<p>When a command fails and the file itself looks fine, run stat on each parent directory in turn. The first directory without search permission for you is the culprit, and that is the directory whose mode, or whose owner, needs to change. This walk up the tree is a short and reliable procedure, and it avoids the trial and error of changing modes at random.</p>' +
      '<h2>Hands-on: see the three meanings</h2>' +
      '<p>Make a directory, then remove the owner execute bit and try to reach a file inside it. The lab for this unit does exactly that and checks the final mode. The second step makes a directory read-only and asks you to remove a file from it, which is the case where the directory write bit decides the outcome. Work through both, and notice that each check depends on a different bit.</p>' +
      '</div>',
    keyTakeaways: [
      "Read on a directory lets you list its names, and execute lets you search and reach entries by name.",
      "Write on a directory lets you add, remove, and rename entries, and the directory decides whether a file can be deleted.",
      "A directory with read but no execute shows names that you cannot open or stat.",
      "When a path fails, check execute on every directory from the top of the path down to the file."
    ],
    furtherReading: [
      { title: "inode(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/inode.7.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "setuid-setgid-sticky-bit": {
    title: "setuid, setgid & the Sticky Bit",
    intuition: "<p>Three extra bits change how the kernel treats a file or a directory. The setuid and setgid bits make a program run with the identity of its owner or group, and the sticky bit on a directory limits who may delete entries in it. These bits are why programs such as passwd can update a file that ordinary users cannot write, and why /tmp is safe to share.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Three bits above the nine</h2>' +
      '<p>The mode has room for three more bits above the nine permission bits. In octal they are written as a leading digit. The value 4 is setuid, 2 is setgid, and 1 is the sticky bit. A mode such as 4755 combines setuid with rwxr-xr-x. In <code>ls -l</code> the bits appear in place of an execute letter, as an s for setuid or setgid and as a t for the sticky bit. A capital S or T means the bit is set but the execute bit is not, which is usually a mistake.</p>' +
      '<h2>Setuid on executable files</h2>' +
      '<p>When a program file has the setuid bit set, the kernel gives the new process an effective UID equal to the owner of the file, instead of the UID of the user who started it. The real UID stays the same, so the program knows who started it. This is how an ordinary user can run passwd, which must write to a file that only root may change. The program runs as root for the duration of its work.</p>' +
      '<p>The effective UID is the identity the kernel uses for permission checks. For a setuid program, that identity is the owner of the file. For every other program, the effective UID equals the real UID. The setgid bit does the same job for the group. It sets the effective GID of the new process to the group of the file.</p>' +
      '<p>Setuid is powerful, and it is also a common source of security bugs. A setuid root program that trusts its input or its environment can be tricked into doing things its author never intended. That is why the set of setuid files on a system is kept small, and why you should never set the bit on a script that you wrote yourself.</p>' +
      '<h2>Setgid on directories</h2>' +
      '<p>On a directory, the setgid bit has a different effect. New files and subdirectories created inside it take the group of the directory, instead of the primary group of the creator. This is useful for a shared project, because every file lands in the project group without anyone having to run chgrp. New subdirectories also inherit the setgid bit, so the rule continues down the tree.</p>' +
      '<pre><code class="language-bash">mkdir shared\nchmod 2775 shared\nls -ld shared</code></pre>' +
      '<p>The mode 2775 gives the directory setgid plus full access for the owner and group, and read and execute for others. The <code>ls -ld</code> line shows an s in the group execute position. The lab in this unit checks the sticky bit, and a later unit covers the setgid bit on directories in more depth.</p>' +
      '<h2>The sticky bit on directories</h2>' +
      '<p>The sticky bit on a directory restricts deletion. A directory that is writable by everyone, such as /tmp, would otherwise let any user remove any file in it. With the sticky bit set, a user may remove or rename an entry only if the user owns the entry, owns the directory, or is root. The mode of /tmp is 1777, which is the sticky bit on top of full access for everyone.</p>' +
      '<pre><code class="language-bash">mkdir drop\nchmod 1777 drop\nstat -c "%A %a %n" drop</code></pre>' +
      '<p>The output shows <code>drwxrwxrwt</code> and the octal value 1777. The t in the last position marks the sticky bit. Setting the bit on a directory you own is a safe experiment, because it only changes who may delete entries inside it.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The sticky bit has a different meaning on regular files on some older systems. On Linux it has no effect on regular files, and you should treat it as a directory-only bit.</p></div>' +
      '<h2>Finding special bits with find</h2>' +
      '<p>The <code>find</code> command can search by mode. The expression <code>-perm -4000</code> matches files that have every bit in 4000 set, which means setuid. The expression <code>-perm -2000</code> matches setgid files. Using a minus sign means at least these bits, rather than exactly these bits.</p>' +
      '<pre><code class="language-bash">find /usr/bin -perm -4000 -type f 2&gt;/dev/null | head</code></pre>' +
      '<p>The output varies from one system to another, and in the lab it depends on which programs are installed. The point of the search is to know which programs elevate their privilege, and to review them when you audit a machine. A short list is normal, and a long unexpected list deserves a closer look.</p>' +
      '<p>The sticky bit combines with the other bits in a predictable way. A directory with mode 1777 accepts new entries from anyone, and it protects the entries that others create. A directory with mode 1755 lets only its owner create entries, so the sticky bit adds nothing there. The bit by itself never grants new access. It only narrows who may delete or rename entries.</p>' +
      '<p>Setuid and setgid should be audited, not assumed. A program with the setuid bit that appears on a system without a deliberate install is worth reviewing. The find command in this unit gives you the list, and stat gives you the owner, so the two together show what a program is and who it runs as.</p>' +
      '<p>Copying a setuid program with cp does not keep the bit unless you ask for it with the preserve option. That default is a protection, because it stops an ordinary copy from silently creating a new privileged program. The bit has to be set on purpose, which is the behavior you want for any mechanism that grants elevated rights.</p>' +
      '<h2>Hands-on: set and find the bits</h2>' +
      '<p>Set the sticky bit on a directory you own, then search a directory of your own for files with setuid and setgid bits. The labs for this unit ask you to build exactly that setup, using files you create, and to record the list that find prints. The checks compare the recorded output with the modes you set, so you can see how find matches the bit.</p>' +
      '</div>',
    keyTakeaways: [
      "The setuid bit, value 4, makes a program run with the effective UID of the file owner, and the setgid bit, value 2, does the same for the group.",
      "On a directory, setgid makes new entries inherit the directory group, and the sticky bit, value 1, lets only the owner of an entry, the owner of the directory, or root delete it.",
      "The mode 1777 on /tmp combines the sticky bit with write access for everyone.",
      "Use find with -perm -4000 or -perm -2000 to list setuid and setgid files, and review the list when you audit a system."
    ],
    furtherReading: [
      { title: "credentials(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" },
      { title: "chmod(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" }
    ]
  },
  "sudo-su-and-root": {
    title: "sudo, su & Working as Root Safely",
    intuition: "<p>Root can do anything on the system, so the safest habit is to avoid being root most of the time. su switches to another account after asking for that account password, and sudo runs one command as root after asking for your own password. Both exist so that root power can be used briefly, on purpose, and with a record of what happened.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Root is UID 0, not a special login</h2>' +
      '<p>Root is an account with UID 0. It is not a separate kind of system, and it has no special login path that bypasses the kernel. Its power comes from the kernel rule that UID 0 bypasses the discretionary permission checks described in this module. A process running as UID 0 may read any file, write any file, and change ownership of any file, regardless of the mode bits.</p>' +
      '<p>Because the power comes from the UID, the danger comes from the UID as well. A shell that runs as root will carry out any command you type, including a mistyped one. A single wrong path in a recursive removal can delete a system. That is why most administrators avoid working as root, and why the tools in this unit exist.</p>' +
      '<h2>su: become another user</h2>' +
      '<p>The <code>su</code> command starts a shell as another user. Without arguments it asks for the password of root and starts a root shell. With a name, such as <code>su alice</code>, it asks for alice password. The option <code>-</code> starts a login shell with that account environment. The new shell has the full power of the target account until you exit it.</p>' +
      '<p>Because su asks for the target password, it is useful when no other method is available, such as on a minimal system where sudo is not installed. The drawback is that the shell lasts as long as you let it run, and everything you do in it runs with that identity. Typing exit returns you to your own account.</p>' +
      '<h2>sudo: run one command as root</h2>' +
      '<p>The <code>sudo</code> command runs a single command as another user, and by default that user is root. It asks for your own password, not the password of the target account. It checks a policy file that says whether your account may run that command, and it records the command in the system log. When the command finishes, you are back in your own account.</p>' +
      '<pre><code class="language-bash">sudo systemctl restart ssh\nsudo -l</code></pre>' +
      '<p>The first line is an example of a single privileged action. The second, <code>sudo -l</code>, lists the commands that the policy allows your account to run, without running them. Checking that list before you need it saves time and avoids a surprise. Neither line is runnable in this lab, because sudo is not installed here. The point is the pattern, not the particular service.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Prefer sudo over su on a system that has it. Each sudo call is logged and limited to one command, so the audit trail shows exactly what was run with elevated rights.</p></div>' +
      '<h2>sudoers and visudo</h2>' +
      '<p>The sudo policy lives in a file called sudoers, usually at /etc/sudoers, plus optional files in a directory alongside it. Entries say which users or groups may run which commands, and whether a password is needed. The file is read by root only. Editing it with an ordinary text editor is risky, because a syntax error can lock every administrator out of sudo.</p>' +
      '<p>The <code>visudo</code> command edits the policy file safely. It locks the file during the edit and checks the syntax before saving. If the check fails, it warns you and lets you fix the mistake. Always use visudo for sudoers changes, and never write the file directly.</p>' +
      '<h2>Working safely</h2>' +
      '<p>A few habits prevent most damage. Run a single command with sudo instead of opening a root shell. Read the full command before you press Enter, and check every path in it, because a wrong path with sudo runs as root and cannot be undone by the permission system. Avoid giving broad access to make an error go away, such as recursive chmod 777, because that replaces one problem with a larger one.</p>' +
      '<p>Ask whether the task needs root at all. Many tasks that seem to require root, such as editing a file in your home directory, only need the correct owner or group. The earlier units give you the tools to check that. Root is for the few tasks that truly need it, and those are the tasks that deserve the extra care.</p>' +
      '<p>Setuid programs reach root in a controlled way. Programs such as passwd and sudo are setuid root, so they can perform a narrow job as root and then return control to you. The narrowness is the important part. A program that does one thing and checks its input is safer than a shell that does everything.</p>' +
      '<p>The sudo policy can also limit which environment variables a command receives and which directory it runs in. Those options matter for scripts that run as root, because a variable that a normal user controls can change how a tool behaves. The safest policy names exact commands and exact arguments, and it avoids granting a shell or an editor, since those can run any other command on request.</p>' +
      '<p>Some administrators put sudo rights on a group rather than on single accounts. Members of the group may run the allowed commands after entering their own password, and other users cannot. The grant lives in the policy file, so removing a user from the group takes the right away the next time that user runs sudo. Keep the membership list short, and review it when people change roles.</p>' +
      '<h2>Hands-on: check where you stand</h2>' +
      '<p>Run <code>id -u</code> to confirm that your process is not UID 0. Then check whether sudo is installed with <code>command -v sudo</code>. The lab for this unit asks you to record both results in files in your workspace. The checks read the actual state of the shell, so the answers match this environment, which has no sudo and no root access.</p>' +
      '</div>',
    keyTakeaways: [
      "Root is UID 0, and the kernel lets it bypass the normal permission checks, so every root command carries full risk.",
      "su asks for the target account password and gives a shell that lasts until you exit, while sudo asks for your own password and runs one command.",
      "Edit sudoers only with visudo, because it checks the syntax before saving and protects against a lockout.",
      "Prefer single commands under sudo, read every path first, and never fix a permission error with mode 777."
    ],
    furtherReading: [
      { title: "su(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/su.1.html" },
      { title: "credentials(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" },
      { title: "Sudo project home page", url: "https://www.sudo.ws/" }
    ]
  },
  "case-how-the-kernel-checks-permissions": {
    title: "System Deep-Dive: How the Kernel Checks Permissions",
    intuition: "<p>Every file access is a short, fixed sequence of checks inside the kernel. The kernel walks the path one component at a time, checks search permission on each directory, picks one of the three classes for the final file, and allows or refuses the access. Reading that sequence explains almost every permission error, and it explains which fix will actually work.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The question the kernel answers</h2>' +
      '<p>When a process calls <code>open</code> on a path, the kernel must answer one question: may this process perform this access on this object? The answer depends on the identity of the process, the owner and group and mode of every object on the path, and a few special rules. The kernel does not ask the program whether it is allowed. It makes the check itself, on every call, so a program cannot skip it.</p>' +
      '<p>The check is called discretionary access control, because the owner of an object decides, through its mode, who may access it. The rest of this unit describes the classic algorithm. Modern systems can add stricter layers on top, but the classic algorithm is the one that explains the everyday errors you will see.</p>' +
      '<h2>Step one: walk the path</h2>' +
      '<p>A path such as <code>/workspace/project/src/main.c</code> is resolved one component at a time. The kernel starts at the root directory, looks up <code>workspace</code>, and then needs search permission on the directory it is in before it can look up the next name. It repeats this for each step. Any directory on the path that blocks search stops the whole walk, even when the final file is perfectly readable.</p>' +
      '<pre><code class="language-bash">stat -c "%A %a %n" / /workspace /tmp</code></pre>' +
      '<p>The output shows the mode of each directory on a short path. Each of them must carry execute for you, or for a class that includes you, before a deeper name can be reached. The check is made directory by directory, so a single mode of 700 owned by another account can make the entire subtree unreachable to you.</p>' +
      '<h2>Step two: choose one class</h2>' +
      '<p>Once the kernel has reached the final object, it compares the process identity with the object owner. If the effective UID equals the owner UID, the kernel uses the owner triplet and stops. If the UID does not match, the kernel checks whether the effective GID or any supplementary group equals the file group. If one matches, it uses the group triplet and stops. Only if neither matches does it use the other triplet.</p>' +
      '<p>The algorithm stops at the first match. That is why owner bits can deny an access that the group bits would allow. If you are the owner and the owner triplet is empty, the group triplet is never consulted for you, even when you are a member of the group. This rule is the most common cause of a surprising denial.</p>' +
      '<h2>Step three: root and capabilities</h2>' +
      '<p>A process with effective UID 0 skips the check for most access. In the modern model this bypass is a capability, named CAP_DAC_OVERRIDE for writing and reading, together with CAP_DAC_READ_SEARCH for reading and searching. A process that holds the capabilities acts as root for these checks even when its UID is not zero. Root has them all, and a normal account has none of them. Some operations still require specific capabilities, such as changing the owner of a file.</p>' +
      '<p>This model explains the earlier rule that only root may give a file to another user. Changing the owner requires a capability that an ordinary account does not hold. The kernel checks for the capability, finds it missing, and returns an error. No mode change can fix that, because it is a different check from the mode.</p>' +
      '<h2>Extra layers that change the answer</h2>' +
      '<p>Two extra layers can change the result. Access control lists, or ACLs, add named user and named group entries to a file, so a single file can grant access to a particular account without changing the owner or group. A file with an ACL still has the classic mode bits, and the ACL entries are checked as well. The second layer is the sticky bit on a directory, which restricts deletion as described in the previous unit.</p>' +
      '<p>Mount options can also change the answer. A file system mounted read-only refuses writes for everyone, including root, and a file system mounted with noexec refuses to run programs from it. These checks happen before the mode is even considered. When a file looks correct but still fails, check the mount options with the mount command, and check the mode second.</p>' +
      '<h2>Reading a denial in practice</h2>' +
      '<p>When an access fails, work through the same sequence in order. First check search permission on every directory from the top down to the file. Second, find out whether your effective UID owns the file, and if not, whether any of your group IDs match its group. Third, read the matching triplet and see which bit is missing. Finally, check whether the file system is mounted read-only. Following these four steps finds the real cause, and it stops you from changing the mode of the file when the actual problem is a directory above it.</p>' +
      '<pre><code class="language-bash">id\nstat -c "%A %u %g %n" /workspace</code></pre>' +
      '<p>The first command gives your identity, and the second gives the owner and group of a directory on the path. Together they answer the first two steps for that directory. Repeat the pattern up the tree, and the place where the answer changes is the place to fix.</p>' +
      '<h2>Why the order matters</h2>' +
      '<p>The order of the checks explains why some fixes work and others do not. Making a file writable does nothing if its directory blocks search, because the kernel never reaches the file. Adding a user to a group does nothing for a process that was started before the change, because its group list was fixed at login. Knowing the order lets you choose the one change that the kernel will actually use.</p>' +
      '</div>',
    keyTakeaways: [
      "The kernel walks the path and needs search permission on each directory before it looks up the next name.",
      "For the final object, the kernel picks the owner, group, or other triplet by the first match, and it does not combine them.",
      "Effective UID 0, or the matching capabilities, bypasses most of the discretionary checks, and chown needs a capability that normal accounts lack.",
      "When an access fails, check the path, then the identity and class, then the missing bit, and finally the mount options."
    ],
    furtherReading: [
      { title: "credentials(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/credentials.7.html" },
      { title: "path_resolution(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/path_resolution.7.html" },
      { title: "open(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/open.2.html" }
    ]
  },
  "build-permission-auditor": {
    title: "Build: A World-Writable File Auditor",
    intuition: "<p>A world-writable file lets every account on the system change its contents, which is one of the most common findings in a security review. In this build you write a small script that lists those files under a directory, and then extend it with a mode that prints the fix without applying it. The script is short, but it uses every idea from this module.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The job</h2>' +
      '<p>A world-writable file has the other-write bit set, which is the value 2 in the last octal digit of its mode. Any account on the system may change such a file, regardless of its owner or group. Some are intentional, such as a shared scratch area, and most are mistakes. An auditor finds them so that a person can decide which ones are wrong.</p>' +
      '<p>The auditor you build accepts a directory argument and prints one path per line for each regular file under that directory whose mode includes the other-write bit. It should print nothing for a clean tree, and it should exit with a clear status when the argument is missing or is not a directory. The second version adds a fix mode that prints the chmod command for each file, so a reviewer can read the change before anything is modified.</p>' +
      '<h2>Requirements</h2>' +
      '<ul>' +
      '<li>Accept one directory argument, and print matching paths relative to that argument, one per line.</li>' +
      '<li>Match regular files only, so directories with the write bit are not reported.</li>' +
      '<li>Print the paths in sorted order, so that two runs give identical output.</li>' +
      '<li>With the --fix option, print one chmod o-w command per file, and do not change any mode.</li>' +
      '<li>Exit with status 2 and a usage message when the directory is missing.</li>' +
      '</ul>' +
      '<h2>Finding the other-write bit</h2>' +
      '<p>The <code>find</code> command can match on mode. The expression <code>-perm -002</code> matches files where the other-write bit is set, and the minus sign means at least this bit, so the owner and group bits do not matter. Adding <code>-type f</code> restricts the match to regular files. The output is not guaranteed to be in any particular order, so pipe it through <code>sort</code> before printing.</p>' +
      '<p>Use the directory argument as the starting point of the search, and print paths exactly as find returns them. That way the output is relative to the argument you gave, which makes the results easy to compare in a test.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The script below meets every requirement. It parses the optional flag, checks the directory, runs find, and prints either the path or the chmod line for each match. It fits in one short file that you can keep in a repository.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\n# audit.sh: list world-writable regular files under a directory.\n# Usage: audit.sh [--fix] DIR\nfix=0\nif [ "$1" = "--fix" ]; then\n  fix=1\n  shift\nfi\ndir=$1\nif [ -z "$dir" ] || [ ! -d "$dir" ]; then\n  echo "usage: audit.sh [--fix] DIR" &gt;&amp;2\n  exit 2\nfi\nfind "$dir" -type f -perm -002 | sort | while IFS= read -r path; do\n  if [ "$fix" -eq 1 ]; then\n    echo "chmod o-w $path"\n  else\n    echo "$path"\n  fi\ndone</code></pre>' +
      '<p>Look at the structure first. The flag is consumed by a shift, so the directory is always in <code>$1</code> afterward. The find output is piped through sort, and the loop reads each path with <code>IFS= read -r</code>, which keeps spaces and backslashes intact in the names.</p>' +
      '<h2>Testing it</h2>' +
      '<p>Build a small tree with a known set of modes, then run the script on it. Expected output is the list of paths you set to world-writable, and nothing for files with a clean mode. The exit status for a missing argument should be 2. Testing the boundary cases is more important than testing the happy path, because a tool that silently prints nothing on a typo gives false comfort.</p>' +
      '<pre><code class="language-bash">mkdir -p proj/src\necho a &gt; proj/src/open.sh\nchmod 777 proj/src/open.sh\nbash audit.sh proj\nbash audit.sh --fix proj</code></pre>' +
      '<p>The first run prints <code>proj/src/open.sh</code>. The second prints the chmod line for the same file, and the mode stays at 777 until you run that command yourself. Check the mode after each run with <code>stat -c %a</code>, to confirm that the auditor never changed it.</p>' +
      '<p>Keep the script small and readable. A reviewer should be able to read the whole file in a minute and check each line against the requirements list. Long scripts hide mistakes, and an auditor that hides a mistake is worse than no auditor, because people will trust its silence.</p>' +
      '<p>Test the auditor against a tree that contains one known bad file and one known good file, and check that the output contains only the bad file. Then run it against a tree with no bad files, and confirm that the output is empty. Both results matter, because a tool that always prints something is as useless as one that never prints anything.</p>' +
      '<h2>Design notes</h2>' +
      '<p>The auditor reports, and it does not repair. That separation is deliberate. A tool that changes modes on its own can break a shared directory that someone meant to leave open, and the printed command gives the reviewer a chance to reject the change. The fix mode also makes the output usable in a review, because the lines can be pasted into a change request.</p>' +
      '<p>The script trusts the find expression, and it does not parse the output in any clever way. Paths that contain newlines would confuse the loop, which is an accepted limit for a short tool. For a production audit, you would use find with -print0 and a null-separated loop. The limit is worth stating in the documentation, so a reader knows where the tool stops.</p>' +
      '</div>',
    keyTakeaways: [
      "A world-writable file has the other-write bit set, so the auditor matches with find -perm -002 and -type f.",
      "Sorting the output makes the result repeatable, because find does not promise an order.",
      "The fix mode prints chmod commands for review, and the auditor itself never changes a mode.",
      "Test with a tree whose modes you chose, and check the mode after each run to prove the script did not modify files."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "chmod(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/chmod.2.html" }
    ]
  }
});
