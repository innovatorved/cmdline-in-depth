window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["creating-files-and-directories"] = [
  { id: "creating-files-and-directories-q1", type: "mcq", difficulty: "recall", title: "mkdir -p on an existing directory",
    prompt: "What does mkdir -p do when the directory already exists?",
    question: "What does mkdir -p do when the directory already exists?",
    options: ["Fails with an error", "Succeeds without an error", "Deletes the directory and recreates it", "Creates a second directory with a number in its name"],
    answer: 1,
    explanation: "The -p option makes mkdir succeed when the directory is already there, and it still creates any missing parents. Without -p, mkdir reports that the directory exists and returns a failure."
  },
  { id: "creating-files-and-directories-q2", type: "mcq", difficulty: "apply", title: "touch keeps the contents",
    prompt: "A file contains the text x and a newline, so its size is 2. You then run touch on it. What is the size afterward?",
    question: "A file contains the text x and a newline, so its size is 2. You then run touch on it. What is the size afterward?",
    options: ["0", "2", "1", "It depends on the umask"],
    answer: 1,
    explanation: "touch on an existing file updates only the times, and it leaves the data alone. The size stays at two bytes. The umask applies to new files and does not change the size of an existing one."
  },
  { id: "creating-files-and-directories-q3", type: "mcq", difficulty: "apply", title: "A name that starts with a dash",
    prompt: "Which command creates a file named -notes in the current directory?",
    question: "Which command creates a file named -notes in the current directory?",
    options: ["touch -notes", "touch -- -notes", "touch -c -notes", "mkdir -notes"],
    answer: 1,
    explanation: "The double dash ends option parsing, so -notes is read as a file name. touch -notes would read -n as an option, and mkdir creates a directory rather than a file."
  },
  { id: "creating-files-and-directories-q4", type: "mcq", difficulty: "analyze", title: "Check then create",
    prompt: "Two copies of a script run at the same time and each runs: if [ ! -d out ]; then mkdir out; fi. What is the problem, and what is the better fix?",
    question: "Two copies of a script run at the same time and each runs: if [ ! -d out ]; then mkdir out; fi. What is the problem, and what is the better fix?",
    options: ["Both can pass the test before either creates the directory; mkdir -p, which succeeds when the directory exists, avoids the gap", "There is no problem, because the test is atomic", "mkdir cannot run in parallel", "The script will delete out"],
    answer: 0,
    explanation: "The test and the creation are two separate steps, and another process can act between them. mkdir -p performs the check and the creation in one call, so both processes succeed without an error."
  }
];

window.QUESTION_BANK["copy-move-and-rename"] = [
  { id: "copy-move-and-rename-q1", type: "mcq", difficulty: "recall", title: "System call for mv",
    prompt: "Inside one filesystem, which system call does mv use to move or rename a file?",
    question: "Inside one filesystem, which system call does mv use to move or rename a file?",
    options: ["rename", "unlink", "fork", "read"],
    answer: 0,
    explanation: "rename changes directory entries and is atomic inside one filesystem. unlink removes a name, fork creates a process, and read copies data."
  },
  { id: "copy-move-and-rename-q2", type: "mcq", difficulty: "apply", title: "Copying into an existing directory",
    prompt: "The directory dest already exists. What does cp -r src dest create?",
    question: "The directory dest already exists. What does cp -r src dest create?",
    options: ["dest/src, a copy of src inside dest", "src replaced by dest", "dest only, with the contents of src", "An error, every time"],
    answer: 0,
    explanation: "When the destination is an existing directory, cp places the copy inside it, so the result is dest/src. The copy becomes dest itself only when dest does not exist."
  },
  { id: "copy-move-and-rename-q3", type: "mcq", difficulty: "apply", title: "Moving onto an existing file",
    prompt: "mv a b runs, and b already exists as a regular file. What happens?",
    question: "mv a b runs, and b already exists as a regular file. What happens?",
    options: ["b is replaced by a, and its old contents are lost", "a and b are merged line by line", "b becomes a directory", "The command stops and asks you to run it with -f"],
    answer: 0,
    explanation: "mv replaces an existing file by default, and the old contents are gone unless you have a copy. The -i option asks first, and -n refuses to overwrite."
  },
  { id: "copy-move-and-rename-q4", type: "mcq", difficulty: "analyze", title: "Slow move to a USB drive",
    prompt: "Moving a 10 GB file within /home takes milliseconds, but moving it to a USB drive takes minutes. Why?",
    question: "Moving a 10 GB file within /home takes milliseconds, but moving it to a USB drive takes minutes. Why?",
    options: ["Across filesystems mv must copy the data and then delete the source, while within one filesystem it only renames the entry", "mv uses a slower network protocol", "Files on USB drives are always compressed", "mv skips large files when the destination is a different device"],
    answer: 0,
    explanation: "The inode and its data blocks belong to one filesystem, so moving to another device requires a full copy. A rename inside one filesystem changes only directory entries, which is why it is fast."
  }
];

window.QUESTION_BANK["deleting-safely-with-rm"] = [
  { id: "deleting-safely-with-rm-q1", type: "mcq", difficulty: "recall", title: "Removing only empty directories",
    prompt: "Which command removes a directory only when it is empty?",
    question: "Which command removes a directory only when it is empty?",
    options: ["rm -r", "rmdir", "rm -f", "unlink -r"],
    answer: 1,
    explanation: "rmdir refuses to remove a directory that contains any entry. rm -r removes contents too, and rm -f suppresses errors without changing that behavior."
  },
  { id: "deleting-safely-with-rm-q2", type: "mcq", difficulty: "apply", title: "When space is freed",
    prompt: "A program has a file open, and rm removes its name. When is the disk space freed?",
    question: "A program has a file open, and rm removes its name. When is the disk space freed?",
    options: ["Immediately, always", "When the link count is zero and no process holds the file open", "When the disk is defragmented", "After thirty days in a trash folder"],
    answer: 1,
    explanation: "rm removes one name. The kernel frees the inode and its blocks only when no name refers to it and no process has it open. The program can keep using the file until it closes it."
  },
  { id: "deleting-safely-with-rm-q3", type: "mcq", difficulty: "apply", title: "Why rmdir refuses",
    prompt: "A script runs rmdir trash/full and gets Directory not empty. What does this protect against?",
    question: "A script runs rmdir trash/full and gets Directory not empty. What does this protect against?",
    options: ["Deleting files inside the directory that the script did not intend to remove", "Filesystem corruption", "A change of permissions", "A slow disk"],
    answer: 0,
    explanation: "Because rmdir never removes contents, a script that uses it cannot delete a tree it does not know about. The error is the safety net, and it is the reason rmdir is the right tool for removing directories the script created empty."
  },
  { id: "deleting-safely-with-rm-q4", type: "mcq", difficulty: "analyze", title: "Empty variable in a path",
    prompt: "A variable DIR is empty, and a script runs rm -rf \"$DIR/\"*. What is the danger?",
    question: "A variable DIR is empty, and a script runs rm -rf \"$DIR/\"*. What is the danger?",
    options: ["The path becomes /* and the glob matches the top-level entries, so the command can delete far more than intended", "Nothing, because the glob matches no names", "rm refuses to run with an empty variable", "Only hidden files are deleted"],
    answer: 0,
    explanation: "With DIR empty, the word is /* rather than a directory inside DIR. The glob expands to the top-level entries of the filesystem. GNU rm protects the root directory itself, but the contents are still at risk, which is why variables must be checked before deletion."
  }
];

window.QUESTION_BANK["glob-patterns-and-brace-expansion"] = [
  { id: "glob-patterns-and-brace-expansion-q1", type: "mcq", difficulty: "recall", title: "Matching one character",
    prompt: "Which glob character matches exactly one character?",
    question: "Which glob character matches exactly one character?",
    options: ["*", "?", "+", "^"],
    answer: 1,
    explanation: "The question mark matches one character. The asterisk matches any string, including the empty string."
  },
  { id: "glob-patterns-and-brace-expansion-q2", type: "mcq", difficulty: "apply", title: "Hidden files and globs",
    prompt: "A directory holds a.txt, b.txt, and the hidden file .secret. What does echo *.txt print?",
    question: "A directory holds a.txt, b.txt, and the hidden file .secret. What does echo *.txt print?",
    options: ["a.txt b.txt", ".secret a.txt b.txt", "*.txt", "a.txt b.txt .secret"],
    answer: 0,
    explanation: "The pattern does not begin with a dot, so it does not match hidden names. The shell passes the two matching names to echo, and the pattern itself is not printed."
  },
  { id: "glob-patterns-and-brace-expansion-q3", type: "mcq", difficulty: "apply", title: "Braces need no files",
    prompt: "In an empty directory, what does echo {x,y}.log print?",
    question: "In an empty directory, what does echo {x,y}.log print?",
    options: ["x.log y.log", "An error that no such file exists", "{x,y}.log", "Nothing"],
    answer: 0,
    explanation: "Brace expansion is textual, so it produces two words whether or not the files exist. Globs are the part that depends on the directory contents."
  },
  { id: "glob-patterns-and-brace-expansion-q4", type: "mcq", difficulty: "analyze", title: "Unmatched pattern",
    prompt: "In a directory with no zip files, echo *.zip prints the literal *.zip. What does nullglob change?",
    question: "In a directory with no zip files, echo *.zip prints the literal *.zip. What does nullglob change?",
    options: ["A pattern with no matches expands to nothing instead of staying literal", "Every glob starts to fail with an error", "The pattern starts to match all files", "Quoting becomes unnecessary"],
    answer: 0,
    explanation: "By default an unmatched pattern is passed through unchanged. With nullglob on, it expands to no words, so a loop over it does not run at all."
  }
];

window.QUESTION_BANK["extended-globs-dotglob-nullglob"] = [
  { id: "extended-globs-dotglob-nullglob-q1", type: "mcq", difficulty: "recall", title: "Hidden names in a glob",
    prompt: "Which shell option makes wildcards match names that start with a dot?",
    question: "Which shell option makes wildcards match names that start with a dot?",
    options: ["extglob", "dotglob", "nullglob", "failglob"],
    answer: 1,
    explanation: "dotglob includes hidden names in wildcard matches. extglob adds richer patterns, nullglob changes empty matches, and failglob turns a failed match into an error."
  },
  { id: "extended-globs-dotglob-nullglob-q2", type: "mcq", difficulty: "apply", title: "Alternatives with extglob",
    prompt: "With extglob on, what does echo @(a|b).txt print in a directory that holds a.txt, b.txt, and c.txt?",
    question: "With extglob on, what does echo @(a|b).txt print in a directory that holds a.txt, b.txt, and c.txt?",
    options: ["a.txt b.txt", "a.txt b.txt c.txt", "@(a|b).txt", "c.txt"],
    answer: 0,
    explanation: "@(a|b) matches exactly one of the alternatives, so the pattern matches a.txt and b.txt and skips c.txt."
  },
  { id: "extended-globs-dotglob-nullglob-q3", type: "mcq", difficulty: "apply", title: "nullglob with no match",
    prompt: "nullglob is on, and no file matches nomatch*. What does echo nomatch* print?",
    question: "nullglob is on, and no file matches nomatch*. What does echo nomatch* print?",
    options: ["nomatch*", "An empty line", "An error message", "nomatch"],
    answer: 1,
    explanation: "With nullglob, the pattern expands to no words, so echo receives no arguments and prints an empty line. Without nullglob the literal nomatch* would be printed."
  },
  { id: "extended-globs-dotglob-nullglob-q4", type: "mcq", difficulty: "analyze", title: "Dotglob with a delete",
    prompt: "A script runs rm -r * with dotglob on, in a project directory that contains a .git folder. What happens to .git?",
    question: "A script runs rm -r * with dotglob on, in a project directory that contains a .git folder. What happens to .git?",
    options: ["It is matched by the wildcard and removed as well", "It is skipped, because rm never removes hidden names", "rm refuses to remove .git", "Only the directories are skipped"],
    answer: 0,
    explanation: "With dotglob on, the asterisk matches hidden names, so .git is one of the words that rm receives. This is why dotglob is risky with delete commands."
  }
];

window.QUESTION_BANK["finding-files-with-find"] = [
  { id: "finding-files-with-find-q1", type: "mcq", difficulty: "recall", title: "Regular files",
    prompt: "Which find test selects regular files?",
    question: "Which find test selects regular files?",
    options: ["-type d", "-type f", "-name f", "-size f"],
    answer: 1,
    explanation: "-type f selects regular files. -type d selects directories, and -name and -size test names and sizes rather than types."
  },
  { id: "finding-files-with-find-q2", type: "mcq", difficulty: "apply", title: "Why quote the pattern",
    prompt: "In find tree -type f -name '*.c', what does the quoting prevent?",
    question: "In find tree -type f -name '*.c', what does the quoting prevent?",
    options: ["The shell expanding the pattern before find runs", "find from searching subdirectories", "The file from being printed", "The -type test from applying"],
    answer: 0,
    explanation: "Without quotes, the shell would expand *.c in the current directory before find starts, and find would receive the wrong arguments. The quotes pass the pattern to find unchanged."
  },
  { id: "finding-files-with-find-q3", type: "mcq", difficulty: "apply", title: "Size test",
    prompt: "Which test selects entries of more than one kilobyte?",
    question: "Which test selects entries of more than one kilobyte?",
    options: ["-size +1k", "-size -1k", "-mtime +1k", "-newer 1k"],
    answer: 0,
    explanation: "A plus sign with -size means larger than the given size, and k is the unit. A minus sign means smaller. -mtime tests modification time in days, and -newer compares with a file."
  },
  { id: "finding-files-with-find-q4", type: "mcq", difficulty: "analyze", title: "Pruning a directory",
    prompt: "What does the find expression . -name .git -prune -o -type f -print do with the .git directory?",
    question: "What does the find expression . -name .git -prune -o -type f -print do with the .git directory?",
    options: ["It stops find from descending into .git and prints nothing from it", "It deletes .git", "It prints .git as a file", "It prunes only empty directories"],
    answer: 0,
    explanation: "When the first branch matches .git, -prune tells find not to descend, and the or operator means the print branch is not evaluated for that entry. Everything else is handled by the print branch."
  }
];

window.QUESTION_BANK["find-exec-and-xargs"] = [
  { id: "find-exec-and-xargs-q1", type: "mcq", difficulty: "recall", title: "NUL-separated output",
    prompt: "Which find action writes each name followed by a NUL byte instead of a newline?",
    question: "Which find action writes each name followed by a NUL byte instead of a newline?",
    options: ["-print", "-print0", "-ls", "-fprint"],
    answer: 1,
    explanation: "-print0 writes NUL-terminated names, which pairs with xargs -0. -print writes newlines, and -ls prints a long listing."
  },
  { id: "find-exec-and-xargs-q2", type: "mcq", difficulty: "apply", title: "Safe pipeline",
    prompt: "Which pipeline removes files found under the current directory safely, even when names contain spaces?",
    question: "Which pipeline removes files found under the current directory safely, even when names contain spaces?",
    options: ["find . | xargs rm", "find . -print0 | xargs -0 rm", "ls | xargs rm", "find . | rm"],
    answer: 1,
    explanation: "The NUL separator keeps each name intact, and xargs -0 reads that format. Splitting on newlines or spaces would break names that contain them."
  },
  { id: "find-exec-and-xargs-q3", type: "mcq", difficulty: "apply", title: "Batching names",
    prompt: "Which form runs rm once per batch of names, rather than once per file?",
    question: "Which form runs rm once per batch of names, rather than once per file?",
    options: ["find . -exec rm {} \\;", "find . -exec rm {} +", "find . -delete -exec rm", "find . -exec rm"],
    answer: 1,
    explanation: "The plus sign at the end of -exec passes many names to one command. The escaped semicolon runs the command once per file, and the last option has no placeholder for the name."
  },
  { id: "find-exec-and-xargs-q4", type: "mcq", difficulty: "analyze", title: "Empty input to xargs",
    prompt: "An upstream command produces no output, and it is piped into xargs rm without -r. What happens?",
    question: "An upstream command produces no output, and it is piped into xargs rm without -r. What happens?",
    options: ["xargs still runs rm once with no arguments, unless -r is given", "xargs waits forever for input", "xargs removes the current directory", "xargs refuses to run without input"],
    answer: 0,
    explanation: "By default GNU xargs runs the command once even when the input is empty. The -r option, also written --no-run-if-empty, prevents that run."
  }
];

window.QUESTION_BANK["locating-commands-and-files"] = [
  { id: "locating-commands-and-files-q1", type: "mcq", difficulty: "recall", title: "Kind of a name",
    prompt: "Which command prints one word that names the kind of a name, such as builtin?",
    question: "Which command prints one word that names the kind of a name, such as builtin?",
    options: ["type -t", "which -a", "hash -r", "help -t"],
    answer: 0,
    explanation: "type -t prints the kind alone, such as alias, keyword, function, builtin, or file. hash -r clears the path cache, and which does not report builtins."
  },
  { id: "locating-commands-and-files-q2", type: "mcq", difficulty: "apply", title: "command -v on a builtin",
    prompt: "What does command -v printf print in bash?",
    question: "What does command -v printf print in bash?",
    options: ["printf", "/usr/bin/printf", "printf is a shell builtin", "An error"],
    answer: 0,
    explanation: "For a builtin, command -v prints the bare name. The phrase printf is a shell builtin comes from type, not from command -v."
  },
  { id: "locating-commands-and-files-q3", type: "mcq", difficulty: "apply", title: "Every match",
    prompt: "Which command lists every match for echo in lookup order?",
    question: "Which command lists every match for echo in lookup order?",
    options: ["type -a echo", "type -t echo", "command -v echo", "which echo"],
    answer: 0,
    explanation: "type -a lists every interpretation, such as the builtin and the external program. The other commands show only one answer."
  },
  { id: "locating-commands-and-files-q4", type: "mcq", difficulty: "analyze", title: "Old version still runs",
    prompt: "You install a new version of a program in an earlier PATH directory, and bash still runs the old one. What explains this, and what fixes it?",
    question: "You install a new version of a program in an earlier PATH directory, and bash still runs the old one. What explains this, and what fixes it?",
    options: ["bash cached the old path; hash -r or a new shell clears the cache", "PATH cannot change while a shell runs", "The old version is an alias that cannot be removed", "bash reads PATH only at installation, so bash must be reinstalled"],
    answer: 0,
    explanation: "bash remembers the full path of each external program after its first run. Clearing the hash table, or starting a new shell, makes the lookup happen again."
  }
];

window.QUESTION_BANK["case-why-mv-is-atomic"] = [
  { id: "case-why-mv-is-atomic-q1", type: "mcq", difficulty: "recall", title: "The rename system call",
    prompt: "Which system call does mv use when the source and destination are on one filesystem?",
    question: "Which system call does mv use when the source and destination are on one filesystem?",
    options: ["rename", "fsync", "lseek", "getdents64"],
    answer: 0,
    explanation: "rename changes directory entries as one operation. fsync flushes data, lseek moves a file position, and getdents64 reads directory entries."
  },
  { id: "case-why-mv-is-atomic-q2", type: "mcq", difficulty: "apply", title: "Temporary file location",
    prompt: "In the atomic replace pattern, why is the temporary file created in the same directory as the target?",
    question: "In the atomic replace pattern, why is the temporary file created in the same directory as the target?",
    options: ["A rename across filesystems is not atomic, so the temporary file must share the target's filesystem", "Directories must contain temporary files", "Reading is faster from the same directory", "The name must be shorter"],
    answer: 0,
    explanation: "The atomic rename works only inside one filesystem. Putting the temporary file on the same filesystem keeps the final step a single directory change."
  },
  { id: "case-why-mv-is-atomic-q3", type: "mcq", difficulty: "apply", title: "Durability",
    prompt: "Which step makes a replace survive a crash, beyond the atomic rename itself?",
    question: "Which step makes a replace survive a crash, beyond the atomic rename itself?",
    options: ["fsync on the new file and on the containing directory", "chmod 777 on the target", "creating a symbolic link to the target", "running cp -r on the directory"],
    answer: 0,
    explanation: "Atomicity hides the change from other processes, but durability requires the data and the directory entry to reach storage, which fsync requests."
  },
  { id: "case-why-mv-is-atomic-q4", type: "mcq", difficulty: "analyze", title: "Reader during a replace",
    prompt: "A reader opened config.txt before mv replaced it with a new file. What does the reader see?",
    question: "A reader opened config.txt before mv replaced it with a new file. What does the reader see?",
    options: ["The old contents, because its descriptor refers to the old inode", "A mixture of old and new contents", "An error on every read", "The new contents only after a reboot"],
    answer: 0,
    explanation: "An open descriptor keeps the old inode alive, so the reader sees a complete old file. New opens after the rename see the new file, and no reader ever sees a partial state."
  }
];

window.QUESTION_BANK["build-duplicate-file-finder"] = [
  { id: "build-duplicate-file-finder-q1", type: "mcq", difficulty: "recall", title: "Storing first paths",
    prompt: "Which bash feature does the reference use to remember the first path for each checksum?",
    question: "Which bash feature does the reference use to remember the first path for each checksum?",
    options: ["An associative array declared with declare -A", "An indexed array with numeric keys", "The positional parameters", "A here-string"],
    answer: 0,
    explanation: "An associative array can be keyed by a checksum string. Indexed arrays use numbers as keys, and positional parameters and here-strings do not hold a map."
  },
  { id: "build-duplicate-file-finder-q2", type: "mcq", difficulty: "apply", title: "Why NUL separators",
    prompt: "Why does the reference use find -print0 with sort -z and read -d ''?",
    question: "Why does the reference use find -print0 with sort -z and read -d ''?",
    options: ["NUL separation keeps every file name intact, including names with newlines", "It makes find run faster", "It hides files that start with a dot", "It sorts the names as numbers"],
    answer: 0,
    explanation: "A NUL byte cannot appear in a file name, so it is a safe separator. Newlines and spaces are legal in names, which makes them unsafe separators for this pipeline."
  },
  { id: "build-duplicate-file-finder-q3", type: "mcq", difficulty: "apply", title: "Keeping the digest",
    prompt: "The md5sum output of a file is a digest, two spaces, and the file name. Which parameter expansion keeps only the digest?",
    question: "The md5sum output of a file is a digest, two spaces, and the file name. Which parameter expansion keeps only the digest?",
    options: ["${sum%% *}", "${sum##*/}", "${sum:0:3}", "${sum/ /}"],
    answer: 0,
    explanation: "The pattern with two percent signs removes the longest suffix that starts with a space, which leaves the digest. The other expansions remove a path prefix, take three characters, or replace the first space with nothing."
  },
  { id: "build-duplicate-file-finder-q4", type: "mcq", difficulty: "analyze", title: "Loop in a subshell",
    prompt: "A script places the find pipeline on the left of while read, and then uses the associative array after the loop. Why might it fail?",
    question: "A script places the find pipeline on the left of while read, and then uses the associative array after the loop. Why might it fail?",
    options: ["In many shells the loop runs in a subshell, so the array's contents are gone after the loop", "The loop cannot read NUL-separated input", "The checksum changes when it is read from a pipe", "Nothing fails"],
    answer: 0,
    explanation: "A pipeline stage may run in a subshell, and changes made there are discarded when it exits. The reference avoids this by feeding the loop with process substitution, which keeps the loop in the current shell."
  }
];
