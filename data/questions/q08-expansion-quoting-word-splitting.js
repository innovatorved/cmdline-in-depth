window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["order-of-shell-expansions"] = [
  { id: "order-of-shell-expansions-q1", type: "mcq", difficulty: "recall", title: "First expansion step",
    prompt: "Which expansion does bash perform first on a word such as a{1,2}?",
    question: "Which expansion does bash perform first on a word such as a{1,2}?",
    options: ["Parameter expansion","Brace expansion","Word splitting","Filename expansion"],
    answer: 1,
    explanation: "Brace expansion is textual and runs before parameter expansion, so a{1,2} becomes a1 a2 before bash looks at any variable. Parameter expansion is a later step and never sees the braces."
  },
  { id: "order-of-shell-expansions-q2", type: "mcq", difficulty: "apply", title: "Brace range with a variable",
    prompt: "After n=3 is set, what does echo {1..$n} print?",
    question: "After n=3 is set, what does echo {1..$n} print?",
    options: ["1 2 3","{1..$n}","3","{1..3}"],
    answer: 3,
    explanation: "The brace step runs first and sees a range whose end is not a number, so it leaves the word unchanged. The parameter step then replaces $n with 3, leaving the literal text {1..3}. The tempting answer 1 2 3 needs the brace step to run after parameter expansion, which does not happen."
  },
  { id: "order-of-shell-expansions-q3", type: "mcq", difficulty: "apply", title: "Unquoted value with a space",
    prompt: "After f='a b' is set, how many lines does printf '[%s]\\n' $f print?",
    question: "After f='a b' is set, how many lines does printf '[%s]\\n' $f print?",
    options: ["2 lines","1 line","1 line containing a b","Nothing, because the variable is unquoted"],
    answer: 0,
    explanation: "The unquoted $f is split at the space into two words, and printf prints one bracketed line for each word. Quoting the variable would keep the value as one word and print one line."
  },
  { id: "order-of-shell-expansions-q4", type: "mcq", difficulty: "analyze", title: "Why the quote marks remain",
    prompt: "After q='\"x\"' is set, echo $q prints \"x\" with the quote marks still visible. Why?",
    question: "After q='\"x\"' is set, echo $q prints \"x\" with the quote marks still visible. Why?",
    options: ["echo turns off quote removal for every argument","Variables cannot hold quote characters","Quote removal only strips quote characters that appeared in the typed line, not those that came from an expansion","Quote removal happens before parameter expansion"],
    answer: 2,
    explanation: "Quote removal is the last step and only affects quote characters from the original input. The quote marks here were inserted by the value of q, so bash leaves them alone. Option D reverses the real order of the steps."
  }
];

window.QUESTION_BANK["variable-and-parameter-expansion"] = [
  { id: "variable-and-parameter-expansion-q1", type: "mcq", difficulty: "recall", title: "Default operator",
    prompt: "With name unset, which expression prints guest and leaves name unset?",
    question: "With name unset, which expression prints guest and leaves name unset?",
    options: ["${name:+guest}","${name:=guest}","${name:-guest}","${#name:guest}"],
    answer: 2,
    explanation: "The :- form substitutes the word when the variable is unset or empty and does not assign it. The := form also assigns, and the :+ form substitutes only when the variable is set and non-empty."
  },
  { id: "variable-and-parameter-expansion-q2", type: "mcq", difficulty: "apply", title: "Base name and extension",
    prompt: "With path=/srv/data/archive.tar.gz, what does echo \"${path%%.*}\" print?",
    question: "With path=/srv/data/archive.tar.gz, what does echo \"${path%%.*}\" print?",
    options: ["/srv/data/archive.tar.gz","/srv/data/archive.tar","/srv/data/archive","/srv/data/archive.tar.gz/"],
    answer: 2,
    explanation: "The double-percent form removes the longest suffix that matches a dot followed by anything, which here starts at the first dot and is .tar.gz. Option B is what the single-percent form returns, because it removes only the shortest suffix, .gz."
  },
  { id: "variable-and-parameter-expansion-q3", type: "mcq", difficulty: "apply", title: "Length and slicing",
    prompt: "With s=banana, what does echo \"${s:2:3}\" print?",
    question: "With s=banana, what does echo \"${s:2:3}\" print?",
    options: ["ban","nan","ana","bana"],
    answer: 1,
    explanation: "Offsets start at zero, so offset 2 is the first n, and the length of 3 gives nan. Option C starts at offset 1 instead of 2."
  },
  { id: "variable-and-parameter-expansion-q4", type: "mcq", difficulty: "analyze", title: "Why the braces matter",
    prompt: "With file=app set and no variable named file_v2, what does echo \"$file_v2.txt\" print?",
    question: "With file=app set and no variable named file_v2, what does echo \"$file_v2.txt\" print?",
    options: ["$file_v2.txt","app.txt","app_v2.txt",".txt"],
    answer: 3,
    explanation: "A variable name runs as far as bash can read a valid name, so $file_v2 refers to a variable called file_v2. That variable is unset, so it expands to nothing and only .txt remains. Writing ${file}_v2 would have ended the name at the brace and printed app_v2.txt."
  }
];

window.QUESTION_BANK["command-substitution"] = [
  { id: "command-substitution-q1", type: "mcq", difficulty: "recall", title: "Where standard error goes",
    prompt: "In x=$(ls /nope), what does bash do with the error message that ls prints to standard error?",
    question: "In x=$(ls /nope), what does bash do with the error message that ls prints to standard error?",
    options: ["It is stored in x along with the normal output","It is written to the terminal and is not captured","It is sent to the next command in the pipeline","It is discarded silently"],
    answer: 1,
    explanation: "A command substitution captures only standard output. The error message from ls still goes to the terminal, while x stays empty because ls printed nothing on standard output."
  },
  { id: "command-substitution-q2", type: "mcq", difficulty: "apply", title: "Output with trailing newlines",
    prompt: "After name=$(printf 'Ada\\n\\n') runs, what does printf '[%s]\\n' \"$name\" print?",
    question: "After name=$(printf 'Ada\\n\\n') runs, what does printf '[%s]\\n' \"$name\" print?",
    options: ["[Ada] followed by a blank line","[Ada\\n\\n]","[Ada]","Nothing, because the substitution fails"],
    answer: 2,
    explanation: "Bash strips all trailing newlines from the captured output, leaving Ada. The tempting answer A assumes the blank lines survive, but they are removed before the variable is set."
  },
  { id: "command-substitution-q3", type: "mcq", difficulty: "apply", title: "Status of an assignment",
    prompt: "What does this sequence print? x=$(false); echo $?",
    question: "What does this sequence print? x=$(false); echo $?",
    options: ["0","2","127","1"],
    answer: 3,
    explanation: "In a plain assignment, the status is the status of the substitution, and false exits with 1. Writing export x=$(false) would print 0 instead, because export succeeds and hides the failure."
  },
  { id: "command-substitution-q4", type: "mcq", difficulty: "analyze", title: "Why the outer variable is unchanged",
    prompt: "Why does the outer echo print outer sees 1 after out=$(v=2; echo \"inner sees $v\") runs?",
    question: "Why does the outer echo print outer sees 1 after out=$(v=2; echo \"inner sees $v\") runs?",
    options: ["The substitution runs in a subshell, so the assignment to v happened in a child copy of the shell","Assignments to variables are never allowed inside substitutions","The echo builtin reads an older copy of v","Bash resets v after every command"],
    answer: 0,
    explanation: "The substitution runs in a subshell, and the change to v is made in that child copy. When the subshell exits, the change is gone, so the outer shell still sees 1. Option B is false because the assignment does happen, just not in the outer shell."
  }
];

window.QUESTION_BANK["arithmetic-expansion"] = [
  { id: "arithmetic-expansion-q1", type: "mcq", difficulty: "recall", title: "Division result",
    prompt: "What does echo $(( -7 / 2 )) print in bash?",
    question: "What does echo $(( -7 / 2 )) print in bash?",
    options: ["-4","-3","3","-3.5"],
    answer: 1,
    explanation: "Bash performs integer division and truncates toward zero, so the result is -3. Option A would be the answer under floor division, which bash does not use, and D is not possible because bash has no fractions."
  },
  { id: "arithmetic-expansion-q2", type: "mcq", difficulty: "apply", title: "Leading zero",
    prompt: "What does echo $(( 010 + 1 )) print?",
    question: "What does echo $(( 010 + 1 )) print?",
    options: ["11","2","9","10"],
    answer: 2,
    explanation: "A number with a leading zero is read as octal, so 010 is 8 and 8 + 1 is 9. Option D assumes the zero is ignored, which is the trap this question tests."
  },
  { id: "arithmetic-expansion-q3", type: "mcq", difficulty: "apply", title: "Comparison as a number",
    prompt: "Which expression prints 1 in bash?",
    question: "Which expression prints 1 in bash?",
    options: ["$(( 3 &lt; 2 ))","$(( 2 ** 3 ))","$(( 3 &gt; 2 ))","$(( 3 % 3 ))"],
    answer: 2,
    explanation: "A true comparison in arithmetic expansion yields 1, so 3 is greater than 2 gives 1. Option B prints 8, and option D prints 0 because 3 divided by 3 has a remainder of 0."
  },
  { id: "arithmetic-expansion-q4", type: "mcq", difficulty: "analyze", title: "Arithmetic command and status",
    prompt: "With i=0, what does this sequence print? (( i++ )); echo $?",
    question: "With i=0, what does this sequence print? (( i++ )); echo $?",
    options: ["0","1","2","0 then 1"],
    answer: 1,
    explanation: "The post-increment expression returns the old value of i, which is 0. An arithmetic command with a zero result exits with status 1, so echo prints 1. Option A confuses the zero result with the exit status, which is the reverse of the rule."
  }
];

window.QUESTION_BANK["word-splitting-and-ifs"] = [
  { id: "word-splitting-and-ifs-q1", type: "mcq", difficulty: "recall", title: "Default separators",
    prompt: "With IFS unset, which characters does word splitting use to separate fields?",
    question: "With IFS unset, which characters does word splitting use to separate fields?",
    options: ["Only the space character","Space, tab, and newline","Comma, space, and tab","Every punctuation character"],
    answer: 1,
    explanation: "When IFS is unset, bash uses space, tab, and newline. Comma is not included, so option C is false for the default. Option A forgets tab and newline, which are part of the default set."
  },
  { id: "word-splitting-and-ifs-q2", type: "mcq", difficulty: "apply", title: "Words from an unquoted value",
    prompt: "With v='a  b' and no change to IFS, what does printf '[%s]\\n' $v print?",
    question: "With v='a  b' and no change to IFS, what does printf '[%s]\\n' $v print?",
    options: ["[a  b]","[a] and [b] on separate lines","[a], [], [b]","Nothing, because the value has two spaces"],
    answer: 1,
    explanation: "Two spaces in a row count as one separator for default whitespace IFS, so the value splits into two words, a and b. Option C assumes each space is a separate separator, which is true only for non-whitespace IFS characters."
  },
  { id: "word-splitting-and-ifs-q3", type: "mcq", difficulty: "apply", title: "Colon fields",
    prompt: "With p='a::c' and IFS set to a colon in a subshell, what does echo \"$# [$2]\" print after set -- $p?",
    question: "With p='a::c' and IFS set to a colon in a subshell, what does echo \"$# [$2]\" print after set -- $p?",
    options: ["2 [c]","3 [c]","3 []","2 []"],
    answer: 2,
    explanation: "Each colon is a separator, so the fields are a, an empty field, and c. That gives three positional parameters, and $2 is the empty field. Option B has the right count but the wrong second field."
  },
  { id: "word-splitting-and-ifs-q4", type: "mcq", difficulty: "analyze", title: "Why read keeps the rest of the line",
    prompt: "After IFS=: read -r user shell rest runs on the line root:x:0:0:root, what do shell and rest contain?",
    question: "After IFS=: read -r user shell rest runs on the line root:x:0:0:root, what do shell and rest contain?",
    options: ["shell is x and rest is 0:0:root","shell is x:0 and rest is empty","shell is x and rest is empty","shell is 0 and rest is 0:root"],
    answer: 0,
    explanation: "read assigns one field to each name in order, and the last name receives everything that remains of the line. Here shell gets x, and rest gets the remaining text, 0:0:root, with its colons intact."
  }
];

window.QUESTION_BANK["single-double-and-ansi-c-quotes"] = [
  { id: "single-double-and-ansi-c-quotes-q1", type: "mcq", difficulty: "recall", title: "Literal dollar sign",
    prompt: "Which command prints the literal text $HOME without expanding it?",
    question: "Which command prints the literal text $HOME without expanding it?",
    options: ["echo \"$HOME\"","echo $HOME","echo '$HOME'","echo HOME"],
    answer: 2,
    explanation: "Single quotes make every character literal, so the dollar sign is not expanded. Options A and B both expand the variable, and option D prints HOME without the dollar sign, so it is not the literal text either."
  },
  { id: "single-double-and-ansi-c-quotes-q2", type: "mcq", difficulty: "apply", title: "Backslash inside double quotes",
    prompt: "What does echo \"a\\tb\" print in bash?",
    question: "What does echo \"a\\tb\" print in bash?",
    options: ["a, a tab, and b","a\\tb","a and b on separate lines","atb"],
    answer: 1,
    explanation: "Inside double quotes a backslash is special only before $, backtick, double quote, backslash, or newline. Before the letter t it is kept, so the output is a\\tb. Option A would be correct for the ANSI-C form $'a\\tb'."
  },
  { id: "single-double-and-ansi-c-quotes-q3", type: "mcq", difficulty: "apply", title: "Building one word",
    prompt: "With v=mid, what does printf '[%s]\\n' start-\"$v\"$'\\tend' print?",
    question: "With v=mid, what does printf '[%s]\\n' start-\"$v\"$'\\tend' print?",
    options: ["[start-mid] and then [end] on two lines","[start-mid\\tend] with a backslash and the letter t","[start-mid<TAB>end] on one line, with a real tab","[start-midend] on one line"],
    answer: 2,
    explanation: "The three pieces join into one word: start-, the value of v, and then a real tab followed by end. The quoted pieces are not split, so the output is one line. Option B keeps the backslash that the ANSI-C form removes, which is exactly what the $'...' form is for."
  },
  { id: "single-double-and-ansi-c-quotes-q4", type: "mcq", difficulty: "analyze", title: "Single quote inside a string",
    prompt: "Which command prints two lines, it's one line and then and a second, with the apostrophe inside the text?",
    question: "Which command prints two lines, it's one line and then and a second, with the apostrophe inside the text?",
    options: ["echo 'it\\'s one line\\nand a second'","echo $'it\\'s one line\\nand a second'","echo \"it's one line\\nand a second\"","echo 'it's one line' 'and a second'"],
    answer: 1,
    explanation: "The ANSI-C form processes \\' as a single quote and \\n as a newline, so option B prints the two lines. Option A fails because a backslash inside single quotes is literal, which ends the string early. Option C keeps the backslash-n characters on one line, and option D has an unbalanced quote."
  }
];

window.QUESTION_BANK["filenames-with-spaces-and-dashes"] = [
  { id: "filenames-with-spaces-and-dashes-q1", type: "mcq", difficulty: "recall", title: "Removing a dash-named file",
    prompt: "Which command reliably removes a file named -draft.txt in the current directory?",
    question: "Which command reliably removes a file named -draft.txt in the current directory?",
    options: ["rm -draft.txt","rm -- -draft.txt","rm \"-draft.txt\" --force","rm -f -draft.txt"],
    answer: 1,
    explanation: "The -- marker ends option parsing, so -draft.txt is read as a file name. Without it, rm tries to parse -d and the other letters as options, which is why option A fails. Option D still passes the name as an option cluster."
  },
  { id: "filenames-with-spaces-and-dashes-q2", type: "mcq", difficulty: "apply", title: "Quoting a name with a space",
    prompt: "With f='my notes.txt' set, what happens when you run ls -l $f rather than ls -l \"$f\"?",
    question: "With f='my notes.txt' set, what happens when you run ls -l $f rather than ls -l \"$f\"?",
    options: ["It lists the one file my notes.txt","It treats my and notes.txt as two separate arguments","It prints the name with a backslash before the space","It fails only if the file exists"],
    answer: 1,
    explanation: "The unquoted expansion is split at the space, so ls receives two names. Quoting keeps the value as one argument, which is the file you meant. Option D has the failure condition reversed."
  },
  { id: "filenames-with-spaces-and-dashes-q3", type: "mcq", difficulty: "apply", title: "Safe name loop",
    prompt: "Which loop handles a file whose name contains a newline without splitting it?",
    question: "Which loop handles a file whose name contains a newline without splitting it?",
    options: ["for f in $(ls); do echo \"$f\"; done","ls | while read f; do echo \"$f\"; done","find . -print0 | while IFS= read -r -d '' f; do echo \"$f\"; done","for f in *; do echo \"$f\"; done | tr -d '\\n'"],
    answer: 2,
    explanation: "Option C reads NUL-separated records, and a NUL cannot appear in a file name, so the newline stays inside the name. Options A and B split on newlines, and option D removes the newline from the output, which corrupts the name for any later use."
  },
  { id: "filenames-with-spaces-and-dashes-q4", type: "mcq", difficulty: "analyze", title: "Why the glob loop is safe",
    prompt: "Why is for f in *.txt safe for names with spaces, while piping ls into a loop is not?",
    question: "Why is for f in *.txt safe for names with spaces, while piping ls into a loop is not?",
    options: ["The glob returns each name as its own word, but ls prints all names as text separated by newlines","The glob is sorted, and ls is not","The shell ignores spaces in glob results","ls cannot print files with the .txt extension"],
    answer: 0,
    explanation: "Filename expansion produces a list of words, one per matching name, and the names are never joined into text first. The output of ls is text in which newlines separate names, so a name that contains a newline is split into two entries. Option B is a true fact about sorting, but it does not explain the safety."
  }
];

window.QUESTION_BANK["escaping-and-backslashes"] = [
  { id: "escaping-and-backslashes-q1", type: "mcq", difficulty: "recall", title: "Backslash before a space",
    prompt: "What does echo a\\ b print?",
    question: "What does echo a\\ b print?",
    options: ["a and b on separate lines","a\\ b with the backslash visible","a b as one argument, with one space","a, then b, as two arguments"],
    answer: 2,
    explanation: "The backslash makes the space literal, so a and b are joined into one word, and echo prints a b. Option D describes what happens without the backslash."
  },
  { id: "escaping-and-backslashes-q2", type: "mcq", difficulty: "apply", title: "Line continuation spacing",
    prompt: "What does this print? echo alpha\\ then a newline and beta",
    question: "What does this print? echo alpha\\ then a newline and beta",
    options: ["alpha beta","alphabeta","alpha\\nbeta","alpha then an error"],
    answer: 1,
    explanation: "The backslash and the newline are removed together, and no space is inserted, so the two words join as alphabeta. Option A assumes a space is added, which bash does not do."
  },
  { id: "escaping-and-backslashes-q3", type: "mcq", difficulty: "apply", title: "Backslashes in double quotes",
    prompt: "What does echo \"path: C:\\temp\" print?",
    question: "What does echo \"path: C:\\temp\" print?",
    options: ["path: C:","path: C:\\temp","path: C:temp","path: C:\\\\temp"],
    answer: 1,
    explanation: "Inside double quotes a backslash keeps its character unless the next character is a dollar sign, backtick, double quote, backslash, or newline. Here it is followed by t, so the backslash stays."
  },
  { id: "escaping-and-backslashes-q4", type: "mcq", difficulty: "analyze", title: "Quote-closing trick",
    prompt: "Why does echo 'it'\\''s fine' print it's fine as a single argument?",
    question: "Why does echo 'it'\\''s fine' print it's fine as a single argument?",
    options: ["The backslash turns the single quotes into double quotes","The adjacent pieces are one word, and the escaped quote supplies the apostrophe between two single-quoted strings","echo ignores quotes that are not paired","The shell removes the apostrophe before the command runs"],
    answer: 1,
    explanation: "The sequence closes the first string, adds a literal quote with a backslash, and opens a new string. Adjacent pieces join into one word, so echo receives it's fine as one argument. Option D is wrong because the apostrophe is part of the word from the start."
  }
];

window.QUESTION_BANK["case-how-bash-parses-a-line"] = [
  { id: "case-how-bash-parses-a-line-q1", type: "mcq", difficulty: "recall", title: "Where the redirection happens",
    prompt: "In printf ... | wc -c > out.txt, in which process is the redirection to out.txt set up?",
    question: "In printf ... | wc -c > out.txt, in which process is the redirection to out.txt set up?",
    options: ["In the parent shell, before the pipeline starts","In the child process that runs wc, before execve","In the printf process, after it finishes","In the kernel, without any process"],
    answer: 1,
    explanation: "Bash sets up redirections in the child that will run the command, after the fork and before the exec. The parent does not open the file for that command, and the child does this work before the new program starts."
  },
  { id: "case-how-bash-parses-a-line-q2", type: "mcq", difficulty: "apply", title: "Quoted word stays one argument",
    prompt: "In printf '%s\\n' \"$HOME\" 'x y', how many arguments reach printf after expansion, assuming HOME has no spaces?",
    question: "In printf '%s\\n' \"$HOME\" 'x y', how many arguments reach printf after expansion, assuming HOME has no spaces?",
    options: ["2","3","4","5"],
    answer: 1,
    explanation: "The format string, the expanded home directory, and the quoted value x y make three arguments. Option C would count the space in x y as a separator, which quoting prevents."
  },
  { id: "case-how-bash-parses-a-line-q3", type: "mcq", difficulty: "apply", title: "Status of a pipeline",
    prompt: "After false | true runs, what does echo $? print?",
    question: "After false | true runs, what does echo $? print?",
    options: ["1","0","127","2"],
    answer: 1,
    explanation: "The status of a pipeline is the status of its last command, which is true, so echo prints 0. Option A reflects the status of false, which is the first command, and PIPESTATUS would show both."
  },
  { id: "case-how-bash-parses-a-line-q4", type: "mcq", difficulty: "analyze", title: "Truncation before the command",
    prompt: "Why can cat notes.txt > notes.txt print nothing and leave the file empty?",
    question: "Why can cat notes.txt > notes.txt print nothing and leave the file empty?",
    options: ["cat refuses to read files that are also outputs","Bash opens notes.txt for writing with truncation before cat starts, so cat reads an empty file","The redirection is applied after cat exits","cat reads from standard input when the file is an output"],
    answer: 1,
    explanation: "Bash performs the redirection first, and opening with truncation empties the file before cat reads it. The redirection is not applied after the program runs, so option C is the reverse of the real order."
  }
];

window.QUESTION_BANK["build-safe-batch-renamer"] = [
  { id: "build-safe-batch-renamer-q1", type: "mcq", difficulty: "recall", title: "Literal pattern in case",
    prompt: "In case $name in *\"$old\"*) ..., why is \"$old\" quoted inside the pattern?",
    question: "In case $name in *\"$old\"*) ..., why is \"$old\" quoted inside the pattern?",
    options: ["To make the variable expand twice","So that characters such as * in the old text match literally instead of acting as wildcards","To stop find from seeing the name","Quoting is required by mv"],
    answer: 1,
    explanation: "Quoting a part of a pattern makes it match literally. Without the quotes, a star or question mark inside the old text would act as a wildcard, and the renamer would match names it should not."
  },
  { id: "build-safe-batch-renamer-q2", type: "mcq", difficulty: "apply", title: "Exit status on collision",
    prompt: "In the reference solution, what exit status does the script finish with if one target already exists and the other renames succeed?",
    question: "In the reference solution, what exit status does the script finish with if one target already exists and the other renames succeed?",
    options: ["0","1","2","127"],
    answer: 1,
    explanation: "A collision sets status to 1 and the loop continues, so the other renames still happen. Status 2 is reserved for usage errors and a missing directory, and 127 means a command was not found."
  },
  { id: "build-safe-batch-renamer-q3", type: "mcq", difficulty: "apply", title: "Dry run behavior",
    prompt: "What does the dry-run branch of the reference solution do when a rename would succeed?",
    question: "What does the dry-run branch of the reference solution do when a rename would succeed?",
    options: ["It performs the rename and prints the same line","It prints a would rename line and leaves the file where it is","It deletes the source after printing","It stops the script with status 2"],
    answer: 1,
    explanation: "The dry-run branch uses printf to report the planned change, and the mv call is in the else branch, so nothing moves. Option D describes a usage error, which the dry run does not trigger."
  },
  { id: "build-safe-batch-renamer-q4", type: "mcq", difficulty: "analyze", title: "Why find is used instead of a glob",
    prompt: "Why does the reference solution read names with find -print0 instead of looping over a glob such as *?",
    question: "Why does the reference solution read names with find -print0 instead of looping over a glob such as *?",
    options: ["A glob cannot match names that contain spaces","A glob cannot be used inside a while loop","Because find -print0 gives exact NUL-separated records, so no character in a name can be mistaken for a separator","find is required because mv refuses glob results"],
    answer: 2,
    explanation: "The reading loop needs exact records, and find -print0 supplies them, with a NUL byte as the only separator. A glob keeps spaces inside each word, so option A is false, and a glob works in a loop, so option B is false. Option D is also false, because mv accepts names from a glob."
  }
];
