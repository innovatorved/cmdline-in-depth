window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["users-groups-uids-gids"] = [
  { id: "users-groups-uids-gids-q1", type: "mcq", difficulty: "recall", title: "What the kernel compares",
    prompt: "When a process asks to access a file, what does the kernel compare to decide the outcome?",
    question: "When a process asks to access a file, what does the kernel compare to decide the outcome?",
    options: ["The shell prompt against the file path", "The process UID and GIDs against the file owner UID and group GID", "The login name in the prompt against the owner name", "The file size against the process memory limit"],
    answer: 1,
    explanation: "The kernel compares numbers: the UID and GIDs carried by the process, against the owner and group recorded on the file. Names are looked up in user space, and the owner name shown by ls is never the thing the kernel checks."
  },
  { id: "users-groups-uids-gids-q2", type: "mcq", difficulty: "apply", title: "Numeric group IDs only",
    prompt: "Which command prints only the numeric group IDs carried by the current process?",
    question: "Which command prints only the numeric group IDs carried by the current process?",
    options: ["id -un", "groups", "stat -c %U notes.txt", "id -G"],
    answer: 3,
    explanation: "The -G option of id prints every group number on one line. The groups command prints names instead of numbers, and id -un prints only the user name."
  },
  { id: "users-groups-uids-gids-q3", type: "mcq", difficulty: "apply", title: "Reading a group file line",
    prompt: "A line in /etc/group reads docs:x:1005:alice,bob. Which statement is correct?",
    question: "A line in /etc/group reads docs:x:1005:alice,bob. Which statement is correct?",
    options: ["alice and bob are the owners of the user docs", "The group docs has GID 1005, and alice and bob are members", "The password of the group docs is alice", "The user docs has UID 1005"],
    answer: 1,
    explanation: "The fields are the group name, a placeholder, the GID, and the member list, so docs is the group, 1005 is its GID, and alice and bob are members. The file describes groups only, so the other options confuse it with the password file or with user accounts."
  },
  { id: "users-groups-uids-gids-q4", type: "mcq", difficulty: "analyze", title: "Group change in an open shell",
    prompt: "An administrator adds you to the docs group while your shell is already open. What does that open shell see?",
    question: "An administrator adds you to the docs group while your shell is already open. What does that open shell see?",
    options: ["The docs group at once, because the file is updated", "Nothing changes until the machine reboots", "Its group list stays the same until a new login session starts", "The shell exits with an error"],
    answer: 2,
    explanation: "A process reads its group list when the login session starts, so an open shell keeps the old list. Only a new login session carries the new membership, which is why a fresh session is the first test when a new group does not seem to work."
  }
];

window.QUESTION_BANK["reading-permission-bits"] = [
  { id: "reading-permission-bits-q1", type: "mcq", difficulty: "recall", title: "The first character",
    prompt: "In the ls -l line -rwxr-x---, what does the first character tell you?",
    question: "In the ls -l line -rwxr-x---, what does the first character tell you?",
    options: ["The file is executable by everyone", "It is a regular file", "The owner has write permission", "The file is a symbolic link"],
    answer: 1,
    explanation: "A hyphen in the first position marks a regular file, while d marks a directory and l marks a symbolic link. The execute letters are in the permission triplets, not in the first character."
  },
  { id: "reading-permission-bits-q2", type: "mcq", difficulty: "apply", title: "Mode 640 for a stranger",
    prompt: "A file has mode 640. You are neither its owner nor a member of its group. What can you do with it?",
    question: "A file has mode 640. You are neither its owner nor a member of its group. What can you do with it?",
    options: ["Read it, because the other triplet has at least r", "Read and write it", "Nothing, because the other triplet is empty", "Execute it"],
    answer: 2,
    explanation: "The octal digit 0 in the last place is the other triplet, so no bits apply to a stranger. The kernel picks the other triplet for you in this case and finds nothing, which denies every access."
  },
  { id: "reading-permission-bits-q3", type: "mcq", difficulty: "apply", title: "Symbolic to octal",
    prompt: "Which octal value matches the symbolic mode -rwxr-xr--?",
    question: "Which octal value matches the symbolic mode -rwxr-xr--?",
    options: ["745", "764", "754", "475"],
    answer: 2,
    explanation: "The owner rwx is 7, the group r-x is 5, and the other r-- is 4, which gives 754. The tempting 745 swaps the group and other digits, so it describes a different file."
  },
  { id: "reading-permission-bits-q4", type: "mcq", difficulty: "analyze", title: "Write on a read-only file you own",
    prompt: "You own a file with mode -r--r--r--, and you run echo hi > file as an ordinary user. What happens?",
    question: "You own a file with mode -r--r--r--, and you run echo hi > file as an ordinary user. What happens?",
    options: ["It succeeds because you own the file", "It fails with Permission denied, because the owner triplet has no write bit", "It succeeds only if the group has write", "It fails with a syntax error"],
    answer: 1,
    explanation: "Ownership selects the owner triplet, and that triplet has no w bit, so the kernel denies the write for a normal account. The fix is chmod to add the bit, not a claim that ownership overrides the mode."
  }
];

window.QUESTION_BANK["chmod-symbolic-and-octal"] = [
  { id: "chmod-symbolic-and-octal-q1", type: "mcq", difficulty: "recall", title: "Owner execute only",
    prompt: "Which command adds execute permission for the owner only?",
    question: "Which command adds execute permission for the owner only?",
    options: ["chmod o+x file", "chmod a=x file", "chmod u+x file", "chmod 001 file"],
    answer: 2,
    explanation: "The u in u+x names the owner class and + adds only the execute bit. The a=x form sets every class to execute only, which removes read and write, and 001 sets only the execute bit for other."
  },
  { id: "chmod-symbolic-and-octal-q2", type: "mcq", difficulty: "apply", title: "Adding read for group and other",
    prompt: "A file has mode 600. Which command gives group and other read access and changes nothing else?",
    question: "A file has mode 600. Which command gives group and other read access and changes nothing else?",
    options: ["chmod g+r file", "chmod a=r file", "chmod 666 file", "chmod go+r file"],
    answer: 3,
    explanation: "The go+r form adds read to both the group and other classes, which gives 644 and leaves the owner bits alone. The g+r form adds read only for the group, and a=r removes the owner write bit."
  },
  { id: "chmod-symbolic-and-octal-q3", type: "mcq", difficulty: "apply", title: "Octal for rw-r-----",
    prompt: "Which command sets a file to rw-r----- exactly?",
    question: "Which command sets a file to rw-r----- exactly?",
    options: ["chmod 640 file", "chmod 460 file", "chmod 604 file", "chmod 644 file"],
    answer: 0,
    explanation: "The owner rw- is 6, the group r-- is 4, and the other --- is 0, so the mode is 640. The option 460 gives the owner read only, and 644 gives the group write as well as read."
  },
  { id: "chmod-symbolic-and-octal-q4", type: "mcq", difficulty: "analyze", title: "Equals operator on the owner",
    prompt: "A file has mode 755. You run chmod u=rw file. What is the new mode?",
    question: "A file has mode 755. You run chmod u=rw file. What is the new mode?",
    options: ["755", "655", "600", "645"],
    answer: 1,
    explanation: "The equals operator sets the owner triplet to exactly rw-, which is 6, and it clears execute. The group and other triplets keep r-x, so the result is 655. The tempting 600 would result from clearing the group and other bits too."
  }
];

window.QUESTION_BANK["chown-and-chgrp"] = [
  { id: "chown-and-chgrp-q1", type: "mcq", difficulty: "recall", title: "Two fields that change",
    prompt: "Which two properties does chown change?",
    question: "Which two properties does chown change?",
    options: ["The mode and the size", "The owner and the group", "The group and the modification time", "The name and the UID"],
    answer: 1,
    explanation: "chown changes the owner, and when given a colon, it also changes the group. The mode, size, and modification time are not changed by ownership commands."
  },
  { id: "chown-and-chgrp-q2", type: "mcq", difficulty: "apply", title: "Change group as an ordinary user",
    prompt: "As an ordinary user, which command succeeds on a file you own?",
    question: "As an ordinary user, which command succeeds on a file you own?",
    options: ["chown root notes.txt", "chown bob notes.txt", "chgrp docs notes.txt, when you are a member of docs", "chown root:root notes.txt"],
    answer: 2,
    explanation: "An owner may move a file to any group the owner belongs to. The three chown forms all try to hand the file to another account, which requires root and fails with Operation not permitted."
  },
  { id: "chown-and-chgrp-q3", type: "mcq", difficulty: "apply", title: "Numeric owner in ls -ln",
    prompt: "ls -ln shows 1000 in the owner column. What does that number mean?",
    question: "ls -ln shows 1000 in the owner column. What does that number mean?",
    options: ["The file is 1000 bytes long", "The owner has UID 1000", "The mode of the file is 1000", "The group of the file is named root"],
    answer: 1,
    explanation: "The -n option prints numeric IDs instead of names, so the owner column shows the UID. The size, mode, and group are shown in other columns and are not affected by this option."
  },
  { id: "chown-and-chgrp-q4", type: "mcq", difficulty: "analyze", title: "Why chown root fails",
    prompt: "A script runs chown root:root notes.txt as an ordinary user and gets Operation not permitted. What is the reason?",
    question: "A script runs chown root:root notes.txt as an ordinary user and gets Operation not permitted. What is the reason?",
    options: ["Files cannot be owned by root", "chown requires the -R flag before it works", "root is not a valid name in /etc/passwd", "Only root may give a file to another UID, and ordinary accounts lack that capability"],
    answer: 3,
    explanation: "Handing a file to another UID is a privileged change, so the kernel checks for a capability that an ordinary account does not hold. Adding -R or renaming the user would not help, because the refusal comes from the owner change itself."
  }
];

window.QUESTION_BANK["umask-and-default-permissions"] = [
  { id: "umask-and-default-permissions-q1", type: "mcq", difficulty: "recall", title: "What the umask does",
    prompt: "What does the umask do?",
    question: "What does the umask do?",
    options: ["Sets the owner of new files", "Removes bits from the default mode a program requests for new files", "Adds execute bits to all new files", "Changes the mode of files that already exist"],
    answer: 1,
    explanation: "The umask is subtracted from the requested mode when a file or directory is created. It does not change owners, it does not add bits, and it does not affect existing files."
  },
  { id: "umask-and-default-permissions-q2", type: "mcq", difficulty: "apply", title: "New file under umask 027",
    prompt: "You run umask 027 and then create a regular file with touch. What mode does the file get?",
    question: "You run umask 027 and then create a regular file with touch. What mode does the file get?",
    options: ["644", "640", "750", "600"],
    answer: 1,
    explanation: "A file requests 666, and removing the bits of 027 leaves 640. The 750 value is the mode of a new directory under the same umask, so it is the tempting answer for the wrong object type."
  },
  { id: "umask-and-default-permissions-q3", type: "mcq", difficulty: "apply", title: "New directory under umask 022",
    prompt: "With umask 022, mkdir creates a new directory with which mode?",
    question: "With umask 022, mkdir creates a new directory with which mode?",
    options: ["644", "777", "700", "755"],
    answer: 3,
    explanation: "A directory requests 777, and the umask 022 removes write for group and other, which leaves 755. The 644 value is the file result, so it is the wrong object type."
  },
  { id: "umask-and-default-permissions-q4", type: "mcq", difficulty: "analyze", title: "No execute bit on new files",
    prompt: "Why is a new regular file not executable, even when the umask is 000?",
    question: "Why is a new regular file not executable, even when the umask is 000?",
    options: ["touch always clears the execute bit", "The default request is 0666, which has no execute bits, and the umask can only remove bits", "umask 000 is an invalid value", "The kernel removes execute from every file on disk"],
    answer: 1,
    explanation: "Programs request 0666 for new regular files, and a umask can only remove bits from that request. Execute must be added later with chmod, which is why a new script needs a mode change before it runs."
  }
];

window.QUESTION_BANK["directory-permissions"] = [
  { id: "directory-permissions-q1", type: "mcq", difficulty: "recall", title: "Entering a directory",
    prompt: "Which permission on a directory lets you reach its entries by name, for example with cd?",
    question: "Which permission on a directory lets you reach its entries by name, for example with cd?",
    options: ["Read", "Write", "Execute, which means search", "Execute on each file inside it"],
    answer: 2,
    explanation: "On a directory, the execute bit means search, and it is required to pass through the directory. Read lets you list names, and execute on the files inside has no effect on reaching them through this directory."
  },
  { id: "directory-permissions-q2", type: "mcq", difficulty: "apply", title: "Listing without search",
    prompt: "You own a directory whose mode is 644. What does ls -l dir do?",
    question: "You own a directory whose mode is 644. What does ls -l dir do?",
    options: ["It works fully, because you own the directory", "It lists the names, but the long entries fail because stat needs search permission", "It fails completely, because the owner needs read", "It works, because the owner always has search"],
    answer: 1,
    explanation: "The read bit lets ls read the names, but the long format must stat each entry, and that needs search on the directory. The owner does not get search for free, because the owner triplet is rw- and has no x."
  },
  { id: "directory-permissions-q3", type: "mcq", difficulty: "apply", title: "Deleting a read-only file",
    prompt: "You own a file with mode 444 that sits in a directory owned by someone else, with mode 755. You have no write permission on that directory. Can you delete the file with rm?",
    question: "You own a file with mode 444 that sits in a directory owned by someone else, with mode 755. You have no write permission on that directory. Can you delete the file with rm?",
    options: ["Yes, because you own the file", "Yes, because the file is read-only anyway", "No, deleting needs write permission on the directory", "Only if you are in the directory group"],
    answer: 2,
    explanation: "Removing a name changes the directory table, so the directory needs write for you. The file mode and ownership do not decide the outcome, and the directory is the check that fails here."
  },
  { id: "directory-permissions-q4", type: "mcq", difficulty: "analyze", title: "Mode 300 on a directory",
    prompt: "A directory you own has mode 300. What can you do with it?",
    question: "A directory you own has mode 300. What can you do with it?",
    options: ["List its names with ls", "Create files and enter the directory, but you cannot list the names", "Nothing, because execute alone is never enough", "Read the names with ls -l"],
    answer: 1,
    explanation: "Mode 300 gives the owner write and search, but not read. You can create entries and pass through the directory, yet you cannot list the names, because reading the table needs the read bit."
  }
];

window.QUESTION_BANK["setuid-setgid-sticky-bit"] = [
  { id: "setuid-setgid-sticky-bit-q1", type: "mcq", difficulty: "recall", title: "Setuid digit",
    prompt: "Which octal digit sets the setuid bit in a mode such as 4755?",
    question: "Which octal digit sets the setuid bit in a mode such as 4755?",
    options: ["1", "2", "4", "7"],
    answer: 2,
    explanation: "The setuid bit has the value 4 in the leading digit, while 2 is setgid and 1 is the sticky bit. The digit 7 is full read, write, and execute for the owner, not a special bit."
  },
  { id: "setuid-setgid-sticky-bit-q2", type: "mcq", difficulty: "apply", title: "Sticky bit on a shared directory",
    prompt: "What does the sticky bit on a directory such as /tmp do?",
    question: "What does the sticky bit on a directory such as /tmp do?",
    options: ["Anyone can delete any entry in it", "Only the entry owner, the directory owner, or root can delete or rename an entry", "Files in it cannot be read by anyone", "Only root can create entries in it"],
    answer: 1,
    explanation: "The sticky bit restricts deletion and renaming in a writable directory to the entry owner, the directory owner, or root. It does not block creation or reading, so the other options describe unrelated restrictions."
  },
  { id: "setuid-setgid-sticky-bit-q3", type: "mcq", difficulty: "apply", title: "Effective UID of a setuid program",
    prompt: "A setuid root program is started by alice. What effective UID does the running process have?",
    question: "A setuid root program is started by alice. What effective UID does the running process have?",
    options: ["The UID of alice", "0, the UID of root", "The UID of the parent shell", "The UID of the file group"],
    answer: 1,
    explanation: "The kernel sets the effective UID of a setuid program to the owner of the file, which is root here. The real UID remains alice, so the program still knows who started it."
  },
  { id: "setuid-setgid-sticky-bit-q4", type: "mcq", difficulty: "analyze", title: "Setgid directory and new files",
    prompt: "A directory has the setgid bit and belongs to group docs. Alice, whose primary group is staff, creates a file inside it. What group does the new file get?",
    question: "A directory has the setgid bit and belongs to group docs. Alice, whose primary group is staff, creates a file inside it. What group does the new file get?",
    options: ["docs", "staff, her primary group", "root", "nogroup, always"],
    answer: 0,
    explanation: "A setgid directory passes its own group to new entries, so the file belongs to docs even though Alice's primary group is staff. Without the setgid bit, the file would get staff."
  }
];

window.QUESTION_BANK["sudo-su-and-root"] = [
  { id: "sudo-su-and-root-q1", type: "mcq", difficulty: "recall", title: "The root UID",
    prompt: "Which UID does the root account have?",
    question: "Which UID does the root account have?",
    options: ["100", "1000", "0", "1"],
    answer: 2,
    explanation: "Root is UID 0, and the kernel uses that number to grant the bypass of normal checks. Ordinary accounts usually start at 1000, so 1000 is a common user number and not root."
  },
  { id: "sudo-su-and-root-q2", type: "mcq", difficulty: "apply", title: "Running one command as root",
    prompt: "Which command runs one command as root after asking for your own password?",
    question: "Which command runs one command as root after asking for your own password?",
    options: ["su root -c", "sudo command", "chmod root command", "id -u"],
    answer: 1,
    explanation: "sudo checks your own password against the policy and runs the command as root, then returns you to your account. The su form asks for the target password, and id -u does not elevate anything."
  },
  { id: "sudo-su-and-root-q3", type: "mcq", difficulty: "apply", title: "Whose password is asked",
    prompt: "By default, which command asks for the password of the target account rather than your own?",
    question: "By default, which command asks for the password of the target account rather than your own?",
    options: ["sudo, with your own password", "su, with the password of the target account such as root", "Both ask only for your password", "Neither asks for any password"],
    answer: 1,
    explanation: "su asks for the password of the account it switches to, which is root by default. sudo asks for your own password, so the two commands differ in whose credential is checked."
  },
  { id: "sudo-su-and-root-q4", type: "mcq", difficulty: "analyze", title: "Why use visudo",
    prompt: "Why should the sudoers file be edited with visudo?",
    question: "Why should the sudoers file be edited with visudo?",
    options: ["It makes sudo run faster", "It checks the syntax before saving, so a typo cannot lock every administrator out of sudo", "It removes the need for passwords", "It is required before su works"],
    answer: 1,
    explanation: "visudo locks the file during the edit and checks the syntax before it is saved, which protects against a broken policy. The other options describe effects that visudo does not have."
  }
];

window.QUESTION_BANK["case-how-the-kernel-checks-permissions"] = [
  { id: "case-how-the-kernel-checks-permissions-q1", type: "mcq", difficulty: "recall", title: "Bypassing the checks",
    prompt: "Which effective UID bypasses most discretionary permission checks?",
    question: "Which effective UID bypasses most discretionary permission checks?",
    options: ["Any UID above 1000", "UID 0", "The owner of the directory", "The first group in the list"],
    answer: 1,
    explanation: "UID 0 carries the capabilities that skip the owner, group, and other checks for most accesses. Owning a directory or belonging to a group does not bypass the checks, and UIDs above 1000 are ordinary accounts."
  },
  { id: "case-how-the-kernel-checks-permissions-q2", type: "mcq", difficulty: "apply", title: "Checks along a path",
    prompt: "Which permission checks apply when the kernel opens /a/b/c.txt for reading?",
    question: "Which permission checks apply when the kernel opens /a/b/c.txt for reading?",
    options: ["Only the mode of c.txt", "Search on /, /a, and /a/b, plus the read bit that applies to c.txt", "Only write on /a", "Only the group of /"],
    answer: 1,
    explanation: "The kernel walks the path, so it needs search on every directory it passes through, and then it checks the access on the final file. A correct mode on c.txt does not help when a directory above it blocks search."
  },
  { id: "case-how-the-kernel-checks-permissions-q3", type: "mcq", difficulty: "apply", title: "First matching class",
    prompt: "You own a file with mode 060, and your group matches the file group. Can you read the file?",
    question: "You own a file with mode 060, and your group matches the file group. Can you read the file?",
    options: ["Yes, the group bits grant read", "No, the owner triplet applies, and it has no read bit", "Yes, the other triplet grants read", "Only if you are root"],
    answer: 1,
    explanation: "The kernel stops at the first matching class, and since you are the owner, only the owner triplet applies. It is empty in this mode, so the group bits that would allow reading are never consulted."
  },
  { id: "case-how-the-kernel-checks-permissions-q4", type: "mcq", difficulty: "analyze", title: "What ACLs add",
    prompt: "Which statement about access control lists on Linux is correct?",
    question: "Which statement about access control lists on Linux is correct?",
    options: ["ACLs are ignored when mode bits are present", "ACLs add named user and group entries beyond the three classes", "ACLs replace the umask", "ACLs apply only to root"],
    answer: 1,
    explanation: "An ACL can grant access to a named user or group that is not the owner or the file group, which extends the classic three classes. ACLs do not turn off the mode bits, and they do not replace the umask."
  }
];

window.QUESTION_BANK["build-permission-auditor"] = [
  { id: "build-permission-auditor-q1", type: "mcq", difficulty: "recall", title: "Finding the other-write bit",
    prompt: "Which find expression matches files whose other-write bit is set?",
    question: "Which find expression matches files whose other-write bit is set?",
    options: ["find . -perm -002", "find . -perm -200", "find . -perm 777", "find . -type w"],
    answer: 0,
    explanation: "The digit 2 in the last place is the other-write bit, and the minus sign means at least that bit. The -200 form tests the owner write bit, and -type w is not a valid type test."
  },
  { id: "build-permission-auditor-q2", type: "mcq", difficulty: "apply", title: "Why -type f",
    prompt: "Why does the auditor add -type f to the find expression?",
    question: "Why does the auditor add -type f to the find expression?",
    options: ["To include directories in the report", "To skip directories, which can also carry the write bit but are not the files being audited", "Because find needs it before -perm", "To print symbolic links only"],
    answer: 1,
    explanation: "Directories often carry the write bit, and they would appear in the report without the type filter. The requirement asks for regular files, so the type test keeps the output to the files that matter."
  },
  { id: "build-permission-auditor-q3", type: "mcq", difficulty: "apply", title: "Why sort the output",
    prompt: "Why does the script pipe the find output through sort?",
    question: "Why does the script pipe the find output through sort?",
    options: ["find does not guarantee an order, so sorting makes runs repeatable", "sort removes duplicate permissions", "sort converts the modes to octal", "while loops require sorted input"],
    answer: 0,
    explanation: "The order of find results is not guaranteed, so two runs on the same tree could differ. Sorting gives a stable result that a test can compare directly."
  },
  { id: "build-permission-auditor-q4", type: "mcq", difficulty: "analyze", title: "Why the fix mode prints",
    prompt: "Why is a --fix mode that prints chmod commands safer than one that runs them directly?",
    question: "Why is a --fix mode that prints chmod commands safer than one that runs them directly?",
    options: ["chmod cannot run from bash", "A reviewer sees the exact change first, and the auditor never edits modes itself", "The printed output is shorter", "chmod o-w is faster than running find"],
    answer: 1,
    explanation: "Printing the command lets a reviewer reject a change that would break a shared directory, and the auditor stays read-only. Running chmod directly would apply changes before anyone reads them."
  }
];
