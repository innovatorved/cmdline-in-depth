window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["cat-tac-and-concatenation"] = [
  { id: "cat-tac-and-concatenation-q1", type: "mcq", difficulty: "recall", title: "cat without arguments",
    prompt: "What does cat print when it is run with no file names?",
    question: "What does cat print when it is run with no file names?",
    options: ["Nothing, and it exits at once", "It reads standard input and copies it to standard output", "The names of the files in the current directory", "The first ten lines of standard input"],
    answer: 1,
    explanation: "With no file operands, cat reads standard input and copies it to standard output. It does not list directories or limit the output to ten lines."
  },
  { id: "cat-tac-and-concatenation-q2", type: "mcq", difficulty: "apply", title: "Missing final newline",
    prompt: "a.txt contains alpha with no final newline. b.txt contains beta followed by a newline. What does cat a.txt b.txt print?",
    question: "a.txt contains alpha with no final newline. b.txt contains beta followed by a newline. What does cat a.txt b.txt print?",
    options: ["alpha and beta on separate lines", "alphabeta on one line", "beta only", "An error about a.txt"],
    answer: 1,
    explanation: "cat copies bytes without adding a separator, so the missing newline at the end of a.txt means alpha and beta join into one line. No error is reported, because both files are readable."
  },
  { id: "cat-tac-and-concatenation-q3", type: "mcq", difficulty: "apply", title: "Numbering lines",
    prompt: "Which command writes the lines of joined.txt with line numbers?",
    question: "Which command writes the lines of joined.txt with line numbers?",
    options: ["cat -n joined.txt", "tac -n joined.txt", "cat -A joined.txt", "wc -l joined.txt"],
    answer: 0,
    explanation: "cat -n numbers each line. cat -A shows hidden characters instead, tac reverses the lines and does not take -n, and wc -l counts the lines without printing them."
  },
  { id: "cat-tac-and-concatenation-q4", type: "mcq", difficulty: "analyze", title: "Last ten lines of a big log",
    prompt: "A script needs only the last ten lines of a very large log. Which command is the better choice, and why?",
    question: "A script needs only the last ten lines of a very large log. Which command is the better choice, and why?",
    options: ["tail -n 10 log, because it works from the end of the file and stops once it has ten lines", "tac log, because it reverses the file first", "cat log | head, because head reads from the end", "less log, because less stops at line ten"],
    answer: 0,
    explanation: "tail seeks near the end of the file and reads only what it needs. tac is built to produce the whole input in reverse, which is much more work for this task, and head reads from the beginning."
  }
];

window.QUESTION_BANK["head-tail-and-follow"] = [
  { id: "head-tail-and-follow-q1", type: "mcq", difficulty: "recall", title: "What head prints",
    prompt: "What does head -n 3 print for a file of one hundred numbers?",
    question: "What does head -n 3 print for a file of one hundred numbers?",
    options: ["The last three lines", "The first three lines", "The first three bytes", "The third line only"],
    answer: 1,
    explanation: "head prints the first lines of its input, and -n sets the count. The last lines would need tail, and -c would count bytes instead of lines."
  },
  { id: "head-tail-and-follow-q2", type: "mcq", difficulty: "apply", title: "Starting from a line",
    prompt: "numbers.txt holds the numbers 1 to 100, one per line. What does tail -n +98 numbers.txt print?",
    question: "numbers.txt holds the numbers 1 to 100, one per line. What does tail -n +98 numbers.txt print?",
    options: ["98 through 100", "Only 98", "1 through 98", "Only 99 and 100"],
    answer: 0,
    explanation: "A plus sign means start at that line counted from the beginning, so the output runs from line 98 to the end. A minus sign would count from the end instead."
  },
  { id: "head-tail-and-follow-q3", type: "mcq", difficulty: "apply", title: "Following through rotation",
    prompt: "Which option keeps following a log by name, so that it continues after the log is rotated and a new file is created?",
    question: "Which option keeps following a log by name, so that it continues after the log is rotated and a new file is created?",
    options: ["tail -f", "tail -F", "tail -c", "head -f"],
    answer: 1,
    explanation: "tail -F follows the name and reopens the new file after rotation. tail -f follows the open descriptor, so it keeps reading the renamed file. head has no follow option."
  },
  { id: "head-tail-and-follow-q4", type: "mcq", difficulty: "analyze", title: "Follow inside a script",
    prompt: "A script runs tail -f service.log > out.txt and then reads out.txt. What goes wrong?",
    question: "A script runs tail -f service.log > out.txt and then reads out.txt. What goes wrong?",
    options: ["tail -f never exits, so the script waits forever before reading out.txt", "tail -f cannot write to a file", "The file is written in binary", "Nothing goes wrong; the script works"],
    answer: 0,
    explanation: "tail -f keeps running until it is interrupted, so the next line of the script never begins. A script that needs a fixed amount of output should use a count with -n instead."
  }
];

window.QUESTION_BANK["paging-with-less"] = [
  { id: "paging-with-less-q1", type: "mcq", difficulty: "recall", title: "Searching forward",
    prompt: "Which key starts a forward search in less?",
    question: "Which key starts a forward search in less?",
    options: ["/", "?", "F", "m"],
    answer: 0,
    explanation: "A slash starts a forward search, and a question mark starts a backward search. F enters follow mode, and m sets a mark."
  },
  { id: "paging-with-less-q2", type: "mcq", difficulty: "apply", title: "Follow mode key",
    prompt: "Which key puts less into follow mode, so that it shows new lines as a file grows?",
    question: "Which key puts less into follow mode, so that it shows new lines as a file grows?",
    options: ["f", "F", "Ctrl-F", "g"],
    answer: 1,
    explanation: "Capital F starts follow mode. Lowercase f and Ctrl-F page forward, and g goes to the first line."
  },
  { id: "paging-with-less-q3", type: "mcq", difficulty: "apply", title: "Paging command output",
    prompt: "Why is ls --help | less useful?",
    question: "Why is ls --help | less useful?",
    options: ["It searches the help text automatically", "It pages output that arrives from a pipe, so you can scroll and search it", "It runs ls with root privileges", "It installs a man page for ls"],
    answer: 1,
    explanation: "less reads its input from the pipe as it arrives and displays it one screen at a time. It does not search automatically, run anything as root, or install documentation."
  },
  { id: "paging-with-less-q4", type: "mcq", difficulty: "analyze", title: "Jump to the end on a pipe",
    prompt: "Why does less jump to the end of a regular file almost at once, but take longer to reach the end of a long pipe?",
    question: "Why does less jump to the end of a regular file almost at once, but take longer to reach the end of a long pipe?",
    options: ["A regular file can be sought, but a pipe must be read from its start to reach the end", "Pipes are always compressed", "less refuses to read pipes", "The end of a pipe is always cached in advance"],
    answer: 0,
    explanation: "A regular file has a size and supports seeking, so less can move to the end directly. A pipe has no position to set, so less must read the stream to reach its end."
  }
];

window.QUESTION_BANK["counting-with-wc"] = [
  { id: "counting-with-wc-q1", type: "mcq", difficulty: "recall", title: "Option for bytes",
    prompt: "Which wc option counts bytes?",
    question: "Which wc option counts bytes?",
    options: ["-l", "-w", "-c", "-L"],
    answer: 2,
    explanation: "-c counts bytes. -l counts newlines, -w counts words, and -L reports the length of the longest line."
  },
  { id: "counting-with-wc-q2", type: "mcq", difficulty: "apply", title: "Reading from standard input",
    prompt: "A file holds the two lines one two and three. What does wc -l < file print?",
    question: "A file holds the two lines one two and three. What does wc -l < file print?",
    options: ["2", "2 file", "3", "14"],
    answer: 0,
    explanation: "Redirecting the input means wc has no file name to print, so it prints only the count of newlines, which is two. The name would appear only if the file were given as an argument."
  },
  { id: "counting-with-wc-q3", type: "mcq", difficulty: "apply", title: "Bytes versus characters",
    prompt: "A file contains the UTF-8 word café followed by a newline. How many bytes does wc -c report?",
    question: "A file contains the UTF-8 word café followed by a newline. How many bytes does wc -c report?",
    options: ["5", "6", "4", "7"],
    answer: 1,
    explanation: "The letters c, a, and f take one byte each, the accented e takes two, and the newline takes one. That makes six bytes, although there are five characters before the newline."
  },
  { id: "counting-with-wc-q4", type: "mcq", difficulty: "analyze", title: "Zero from a pipeline",
    prompt: "A pipeline grep error service.log | wc -l prints 0, but you can see error lines in the file. What is the most likely cause?",
    question: "A pipeline grep error service.log | wc -l prints 0, but you can see error lines in the file. What is the most likely cause?",
    options: ["The lines use different text, such as Error with a capital letter, so grep matched nothing", "wc -l counts only bytes and ignores lines", "grep cannot read log files", "wc -l counts words instead of lines"],
    answer: 0,
    explanation: "grep is case-sensitive by default, so Error and error are different patterns. The count is correct for the pattern, which is the thing to change. wc -l counts lines, not bytes or words."
  }
];

window.QUESTION_BANK["encodings-utf8-and-line-endings"] = [
  { id: "encodings-utf8-and-line-endings-q1", type: "mcq", difficulty: "recall", title: "Unix line ending",
    prompt: "Which byte sequence ends a line in ordinary Unix text?",
    question: "Which byte sequence ends a line in ordinary Unix text?",
    options: ["0x0A", "0x0D 0x0A", "0x00", "0xFF"],
    answer: 0,
    explanation: "Unix text ends a line with a single line feed, byte 0x0A. The pair 0x0D 0x0A is the CRLF ending used by Windows text."
  },
  { id: "encodings-utf8-and-line-endings-q2", type: "mcq", difficulty: "apply", title: "Detecting CRLF",
    prompt: "Which command reports that dos.txt has CRLF line terminators?",
    question: "Which command reports that dos.txt has CRLF line terminators?",
    options: ["file dos.txt", "wc dos.txt", "cat dos.txt", "tac dos.txt"],
    answer: 0,
    explanation: "file inspects the content and reports line terminators along with the type. wc counts, cat copies, and tac reverses, so none of those names the line style."
  },
  { id: "encodings-utf8-and-line-endings-q3", type: "mcq", difficulty: "apply", title: "CRLF in a shebang",
    prompt: "A script whose first line is #!/bin/sh with CRLF endings fails with an error that names /bin/sh followed by a carriage return. Why?",
    question: "A script whose first line is #!/bin/sh with CRLF endings fails with an error that names /bin/sh followed by a carriage return. Why?",
    options: ["The interpreter path ends in a carriage return that is part of the name the kernel looks for", "The file is not executable", "The kernel reads only LF files", "The shebang must be written in uppercase"],
    answer: 0,
    explanation: "The kernel reads the interpreter path up to the newline, so the carriage return becomes part of the path. The path /bin/sh followed by a carriage return does not exist, which produces the error."
  },
  { id: "encodings-utf8-and-line-endings-q4", type: "mcq", difficulty: "analyze", title: "Byte order mark before the shebang",
    prompt: "A script begins with the bytes EF BB BF and then #!/bin/bash. Why might running it fail?",
    question: "A script begins with the bytes EF BB BF and then #!/bin/bash. Why might running it fail?",
    options: ["The byte order mark comes before #!, so the kernel does not see the interpreter line", "EF BB BF is a syntax error in bash", "The file must use CRLF endings to run", "Unix tools ignore byte order marks"],
    answer: 0,
    explanation: "The kernel requires the two characters #! to be the first bytes of the file. The byte order mark sits in front of them, so the file is not recognized as a script with an interpreter line."
  }
];

window.QUESTION_BANK["inspecting-files-file-od-hexdump"] = [
  { id: "inspecting-files-file-od-hexdump-q1", type: "mcq", difficulty: "recall", title: "What file relies on",
    prompt: "On what does the file utility mainly base its guess of a file type?",
    question: "On what does the file utility mainly base its guess of a file type?",
    options: ["The file extension only", "Magic numbers and structure in the first bytes", "The modification time", "The name of the owner"],
    answer: 1,
    explanation: "file compares the first bytes with known signatures and applies rules to the content. The extension and the timestamp are not used as the main evidence."
  },
  { id: "inspecting-files-file-od-hexdump-q2", type: "mcq", difficulty: "apply", title: "Three bytes in hex",
    prompt: "Which command prints the first three bytes of f in hexadecimal, without an address column?",
    question: "Which command prints the first three bytes of f in hexadecimal, without an address column?",
    options: ["od -An -tx1 -N3 f", "od -c -N3 f", "od -An -tc f", "od -tx1 -A d f"],
    answer: 0,
    explanation: "-tx1 selects one-byte hexadecimal values, -N3 limits the read to three bytes, and -An removes the address column. The -c form prints characters, and the other forms read the whole file or keep the address column."
  },
  { id: "inspecting-files-file-od-hexdump-q3", type: "mcq", difficulty: "apply", title: "Signature of gzip",
    prompt: "file reports gzip compressed data for a file. Which bytes start that file?",
    question: "file reports gzip compressed data for a file. Which bytes start that file?",
    options: ["1f 8b 08", "50 4b 03 04", "7f 45 4c 46", "ff d8 ff"],
    answer: 0,
    explanation: "The gzip signature is 1f 8b followed by the method byte 08. 50 4b is the start of a zip archive, 7f 45 4c 46 is an ELF executable, and ff d8 ff is a JPEG."
  },
  { id: "inspecting-files-file-od-hexdump-q4", type: "mcq", difficulty: "analyze", title: "Misleading extension",
    prompt: "A file named notes.txt is reported by file as an ELF 64-bit executable. What should you conclude?",
    question: "A file named notes.txt is reported by file as an ELF 64-bit executable. What should you conclude?",
    options: ["The name is misleading, and the bytes are a program, so do not run it without checking its source", "It is a text file that happens to contain ELF data", "The extension wins, so the file is plain text", "file is wrong and the file is empty"],
    answer: 0,
    explanation: "The content decides the type, not the name. An executable can be given any name, so inspect it and confirm its origin before running it. The other options trust the name or assume a tool error without evidence."
  }
];

window.QUESTION_BANK["comparing-files-diff-cmp-comm"] = [
  { id: "comparing-files-diff-cmp-comm-q1", type: "mcq", difficulty: "recall", title: "Exit status for identical files",
    prompt: "What exit status does cmp -s return when two files are identical?",
    question: "What exit status does cmp -s return when two files are identical?",
    options: ["0", "1", "2", "-1"],
    answer: 0,
    explanation: "Zero means no difference for these tools. One means the files differ, and two or more signals a problem such as a missing file."
  },
  { id: "comparing-files-diff-cmp-comm-q2", type: "mcq", difficulty: "apply", title: "Saving a diff",
    prompt: "Which command saves the normal diff of old.txt and new.txt into changes.diff?",
    question: "Which command saves the normal diff of old.txt and new.txt into changes.diff?",
    options: ["diff old.txt new.txt > changes.diff", "cmp old.txt new.txt > changes.diff", "comm -3 old.txt new.txt > changes.diff", "wc old.txt new.txt > changes.diff"],
    answer: 0,
    explanation: "diff prints the changes between the two files, and the redirect saves them. cmp reports only the first difference, comm needs sorted input, and wc counts."
  },
  { id: "comparing-files-diff-cmp-comm-q3", type: "mcq", difficulty: "apply", title: "Lines only in the first file",
    prompt: "old.sorted and new.sorted are both sorted. Which command prints only the lines unique to old.sorted?",
    question: "old.sorted and new.sorted are both sorted. Which command prints only the lines unique to old.sorted?",
    options: ["comm -23 old.sorted new.sorted", "comm -12 old.sorted new.sorted", "comm -13 old.sorted new.sorted", "cmp old.sorted new.sorted"],
    answer: 0,
    explanation: "comm -23 suppresses columns two and three, leaving column one, which holds the lines unique to the first file. -12 prints the common lines, and -13 prints the lines unique to the second file."
  },
  { id: "comparing-files-diff-cmp-comm-q4", type: "mcq", difficulty: "analyze", title: "Unsorted input to comm",
    prompt: "A script runs comm on two files that are not sorted, and it prints no error. What is the risk?",
    question: "A script runs comm on two files that are not sorted, and it prints no error. What is the risk?",
    options: ["The output can be wrong without any error, because comm relies on both inputs being sorted in the same order", "comm deletes the unsorted lines", "comm works only on binary files", "comm requires the two files to be identical"],
    answer: 0,
    explanation: "comm merges the two inputs and assumes they are in the same sorted order. When they are not, it can misplace lines and report them in the wrong column, and it gives no warning."
  }
];

window.QUESTION_BANK["editing-with-nano-and-vim"] = [
  { id: "editing-with-nano-and-vim-q1", type: "mcq", difficulty: "recall", title: "Entering insert mode",
    prompt: "In vim's normal mode, which key enters insert mode before the cursor?",
    question: "In vim's normal mode, which key enters insert mode before the cursor?",
    options: ["i", "x", "u", "p"],
    answer: 0,
    explanation: "i starts insert mode at the cursor. x deletes a character, u undoes, and p pastes."
  },
  { id: "editing-with-nano-and-vim-q2", type: "mcq", difficulty: "apply", title: "Save and quit in vim",
    prompt: "Which command writes the file and quits vim?",
    question: "Which command writes the file and quits vim?",
    options: [":q!", ":wq", ":w!q", "Ctrl-X"],
    answer: 1,
    explanation: ":wq writes the buffer and quits. :q! quits and discards changes, and Ctrl-X in vim is not the quit command."
  },
  { id: "editing-with-nano-and-vim-q3", type: "mcq", difficulty: "apply", title: "Saving in nano",
    prompt: "In nano, which shortcut writes the file to disk?",
    question: "In nano, which shortcut writes the file to disk?",
    options: ["Control-X", "Control-O", "Control-K", "Control-U"],
    answer: 1,
    explanation: "Control-O writes the file out. Control-X exits, Control-K cuts a line, and Control-U pastes it."
  },
  { id: "editing-with-nano-and-vim-q4", type: "mcq", difficulty: "analyze", title: "Editing without a screen",
    prompt: "Why can vim -es -c 'normal A world' -c wq note.txt run in a script that has no terminal?",
    question: "Why can vim -es -c 'normal A world' -c wq note.txt run in a script that has no terminal?",
    options: ["-e and -s run vim in Ex mode, which reads commands without drawing a screen", "It hands the work to cat", "It runs as a background daemon", "It writes its output to /dev/null"],
    answer: 0,
    explanation: "Ex mode reads commands from the -c options and does not need a full screen, which makes it suitable for scripts. The other options describe programs or behavior that vim does not use here."
  }
];

window.QUESTION_BANK["case-how-less-opens-huge-files"] = [
  { id: "case-how-less-opens-huge-files-q1", type: "mcq", difficulty: "recall", title: "Seeking without reading",
    prompt: "Which system call moves the file position without reading any data?",
    question: "Which system call moves the file position without reading any data?",
    options: ["lseek", "read", "write", "fork"],
    answer: 0,
    explanation: "lseek changes the offset of an open file. read copies data, write stores it, and fork creates a process."
  },
  { id: "case-how-less-opens-huge-files-q2", type: "mcq", difficulty: "apply", title: "First screen fast",
    prompt: "Why does less show the first screen of a huge regular file quickly?",
    question: "Why does less show the first screen of a huge regular file quickly?",
    options: ["It reads only the blocks it displays and keeps a small index of line offsets", "It loads the whole file into memory before it starts", "It skips checking the file size", "It begins reading from the end of the file"],
    answer: 0,
    explanation: "The pager needs only enough data to fill the screen, plus offsets for the lines it has seen. Loading the whole file would make the first screen slow, which is the behavior less avoids."
  },
  { id: "case-how-less-opens-huge-files-q3", type: "mcq", difficulty: "apply", title: "Jumping to the end of a pipe",
    prompt: "Why is pressing G slower when less reads a pipe than when it reads a regular file?",
    question: "Why is pressing G slower when less reads a pipe than when it reads a regular file?",
    options: ["A pipe cannot be sought, so less must read the stream from the start to find the end", "Pipes are always compressed", "less refuses to accept G from pipes", "G is disabled when the input is a pipe"],
    answer: 0,
    explanation: "On a regular file less can seek close to the end. On a pipe there is no position to set, so the stream has to be read through first."
  },
  { id: "case-how-less-opens-huge-files-q4", type: "mcq", difficulty: "analyze", title: "Reopening a file read earlier",
    prompt: "You read a large log yesterday, and you open it again today. What does the page cache most likely change about the second read?",
    question: "You read a large log yesterday, and you open it again today. What does the page cache most likely change about the second read?",
    options: ["Blocks still in memory can be served without disk reads, which makes repeat reads faster", "The cache is erased at every open, so the read is always slow", "The file must be decompressed before it can be read", "The page cache stores only directory entries"],
    answer: 0,
    explanation: "The kernel keeps recently read file data in memory until it needs the space. If those blocks are still cached, the read avoids the disk. The cache is not cleared on every open, and it holds file data as well as directories."
  }
];

window.QUESTION_BANK["build-wc-clone"] = [
  { id: "build-wc-clone-q1", type: "mcq", difficulty: "recall", title: "Purpose of set -f",
    prompt: "What does set -f do in the reference mywc.sh?",
    question: "What does set -f do in the reference mywc.sh?",
    options: ["It stops the shell from expanding words that look like globs when the loop splits them", "It stops wc from printing errors", "It sends output to standard error", "It makes the loop read the file twice"],
    answer: 0,
    explanation: "set -f turns off pathname expansion. Without it, a word such as an asterisk in the file would expand to file names during the word split."
  },
  { id: "build-wc-clone-q2", type: "mcq", difficulty: "apply", title: "Expected output",
    prompt: "The file sample.txt contains the two lines one two and three. What does bash mywc.sh sample.txt print?",
    question: "The file sample.txt contains the two lines one two and three. What does bash mywc.sh sample.txt print?",
    options: ["2 3 14 sample.txt", "2 2 14 sample.txt", "2 3 13 sample.txt", "3 2 14 sample.txt"],
    answer: 0,
    explanation: "There are two newlines, three words, and fourteen bytes including the newlines, and the name is printed as given. The other options miscount the words or the bytes."
  },
  { id: "build-wc-clone-q3", type: "mcq", difficulty: "apply", title: "Last line without newline",
    prompt: "A file ends with the text three and no newline. Which test in the loop keeps that last line counted for words?",
    question: "A file ends with the text three and no newline. Which test in the loop keeps that last line counted for words?",
    options: ["|| [ -n \"$line\" ], which is true when read returns a partial line", "wc -l inside the loop", "IFS set to a tab", "A pipe from cat into the loop"],
    answer: 0,
    explanation: "read returns a failure status when it reaches the end without a newline, but it still sets the variable. The test on the variable keeps that partial line. The other options do not affect how the last line is read."
  },
  { id: "build-wc-clone-q4", type: "mcq", difficulty: "analyze", title: "Redirect versus pipe",
    prompt: "Why does the reference redirect the file into the loop, instead of piping cat into it?",
    question: "Why does the reference redirect the file into the loop, instead of piping cat into it?",
    options: ["In many shells a pipe runs the loop in a subshell, so the counter would be lost after the loop", "Redirects make every command faster", "Pipes cannot carry text", "cat would remove the newlines"],
    answer: 0,
    explanation: "A loop on the right of a pipe may run in a subshell, and the variables it sets disappear when the subshell exits. A redirect keeps the loop in the current shell, so words is available afterward."
  }
];
