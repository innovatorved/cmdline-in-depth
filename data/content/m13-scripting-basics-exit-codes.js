window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m13"] = Object.assign(window.MODULE_CONTENT["m13"] || {}, {
  "first-script-and-shebang": {
    title: "Your First Script & the Shebang",
    intuition: "<p>A script is a text file that holds the commands you would otherwise type one at a time. Bash reads it from top to bottom and runs each line. Two small details decide whether the file behaves like a program: the shebang on the first line names the interpreter, and the execute permission decides whether the file can be started by its path at all. Once you know those two rules, a script runs the same way as any other command on the system.</p>",
    content: '<div class="lesson-content">' +
      '<h2>From typed commands to a file</h2>' +
      '<p>Everything you type at the prompt can go into a file. The file is a script, and it is nothing more than plain text. Bash reads the file one line at a time, starting at the top, and runs each command the same way it would run a command typed by hand. Blank lines are ignored. A hash sign starts a comment that runs to the end of the line, so you can describe what the script does for the next reader. Comments cost nothing at run time, and they are the cheapest documentation a script can have.</p>' +
      '<p>Scripts are often saved with a <code>.sh</code> extension. The extension is a convention for people and editors, not a rule for the system. Linux does not care about the name, so a script called deploy with no extension works just as well. What matters is the content of the first line and the permission bits on the file.</p>' +
      '<pre><code class="language-bash">cat &gt; hello.sh &lt;&lt; \'EOF\'\n#!/bin/bash\n# Print one sentence.\necho "hello from a script"\nEOF</code></pre>' +
      '<h2>The shebang line</h2>' +
      '<p>The first unit of this module has one more practical point. When you write a script, you choose the interpreter, and that choice is part of the script behavior. A script that uses bash-only features such as double brackets must name bash in its shebang. A script that is meant to run under any POSIX shell should avoid those features, and should name sh. Writing the shebang deliberately makes that promise visible to the next reader.</p>' +
      '<p>The first two characters of a script can be <code>#!</code>. Together they are called the shebang, or hash-bang. When the kernel is asked to run a file, it looks at those two bytes. If they are present, the rest of the first line is treated as the path to an interpreter, and the kernel starts that interpreter with the script file as its argument. The line <code>#!/bin/bash</code> therefore means that bash should run the file.</p>' +
      '<p>Bash itself treats the shebang as an ordinary comment, because it begins with a hash sign. The line matters only to whoever starts the file. For the same reason, you can write a shebang for any language, such as <code>#!/usr/bin/env python3</code>, and the kernel will hand the file to Python.</p>' +
      '<p>The path in the shebang is absolute, so <code>/bin/bash</code> has to exist at that location, and most Linux systems put bash there. The form <code>#!/usr/bin/env bash</code> asks env to search PATH for bash instead. That form is more portable, because bash can live in a different place on some systems, such as a Homebrew install on macOS. The lab for this course puts bash at <code>/bin/bash</code>, so either form works there.</p>' +
      '<p>Two details trip people up. The first is line endings. A file edited on Windows may end each line with a carriage return followed by a line feed. The shebang then names <code>/bin/bash</code> followed by a carriage return, and the error says no such file or directory, even though bash exists. The fix is to save the file with Unix line endings. The second is length. The kernel reads only the first part of the file to find the interpreter, so keep the shebang short.</p>' +
      '<h2>Two ways to run a script</h2>' +
      '<p>Bash can run a script in two ways, and they behave differently. The first is to pass the file to bash as an argument, as in <code>bash hello.sh</code>. Here you name the interpreter yourself, so the shebang is ignored, and the file does not need the execute permission. Bash only needs to read the file. This form is useful for a quick test, and it works even on a file with no permission bits set.</p>' +
      '<p>The second way is to run the file by its path. The file must carry the execute permission for you, and the kernel then reads the shebang and starts the interpreter. You make a file executable with <code>chmod</code>. The usual pair of commands looks like this:</p>' +
      '<pre><code class="language-bash">chmod +x hello.sh\n./hello.sh</code></pre>' +
      '<p>The mode column of <code>ls -l</code> shows the permissions. A runnable file shows an x in the owner position, and after chmod you should see something like <code>-rwxr-xr-x</code>. The execute bit is not about the contents. A file without the bit set cannot be started by its path, however good its contents are, and a file with the bit set is still just text that the kernel hands to an interpreter.</p>' +
      '<p>If you forget chmod, the path form fails with a clear message. Bash prints a permission error and returns exit status 126, which means the command was found but could not be run. Status 126 and its neighbors are covered in the exit codes unit of this module.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The two forms can give different results for the same file. A file with the wrong shebang can still run with <code>bash file</code>, because the shebang is never read. Running it by path would then fail. When a script works one way and not the other, compare the shebang with the interpreter you expect.</p></div>' +
      '<h2>Why the ./ prefix matters</h2>' +
      '<p>Bash looks up a command name without a slash by searching the directories listed in PATH, and the current directory is usually not one of them. So typing <code>hello.sh</code> alone fails, even when the file is executable. The message is command not found, and the exit status is 127. The prefix <code>./</code> tells bash that the name is a path relative to the current directory. You can also type a full path, such as <code>/workspace/hello.sh</code>, which has the same effect.</p>' +
      '<p>Adding the current directory to PATH is possible, but it is a security risk. Anyone who can write to a directory in your PATH can place a program there that shadows a real command. Typing <code>./</code> is a small habit that avoids the risk and also makes it obvious which file runs.</p>' +
      '<h2>Where the script runs</h2>' +
      '<p>When you run a script, the kernel starts a new process for it. That process is a separate bash, and it has its own variables, its own working directory, and its own exit status. Variables set in the script do not appear in your shell afterward, and a <code>cd</code> inside the script does not move you. The script exit status becomes the status of the command you ran, which is what <code>$?</code> reports.</p>' +
      '<p>That isolation is useful. A script can change its variables freely without damaging the environment of the shell that started it. When you do want the variables to remain, you use the source command, which runs a file inside the current shell. A later module covers sourcing files in detail.</p>' +
      '<h2>Hands-on: write and run one script</h2>' +
      '<p>Create a script in <code>/workspace</code>, which is your home directory in the lab. The block below writes the file with a here-document, a way to put several lines into one command without opening an editor.</p>' +
      '<pre><code class="language-bash">cat &gt; hello.sh &lt;&lt; \'EOF\'\n#!/bin/bash\necho "hello from a script"\nEOF</code></pre>' +
      '<p>Run it first with <code>bash hello.sh</code>. Then make it executable with <code>chmod +x hello.sh</code> and run it with <code>./hello.sh</code>. Both runs print the same sentence. Next, remove the execute bit with <code>chmod -x hello.sh</code> and try <code>./hello.sh</code> again. You should see the permission error. Run <code>echo $?</code> on the next line to confirm the status 126.</p>' +
      '<p>Most scripts need more than a fixed sentence. When a script receives values from the command line, it reads them as positional parameters, and the next unit covers those in detail.</p>' +
      '</div>',
    keyTakeaways: [
      "The shebang on the first line names the interpreter, and the kernel uses it only when the file is run by its path.",
      "Running a script as bash file ignores the shebang and does not need the execute bit, while running it as ./file needs both the bit and a valid shebang.",
      "A name without a slash is searched in PATH, so ./ is needed for a script in the current directory, and the failure statuses are 126 and 127.",
      "A script runs in its own process, so its variables and directory changes do not persist in your shell."
    ],
    furtherReading: [
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "positional-parameters": {
    title: "Positional Parameters: $1, $@ & shift",
    intuition: "<p>A script receives its arguments the same way a command does. The first argument is called $1, the second is $2, and so on. The shell also gives you a count and a complete list, plus a shift command that drops the first argument. These few names cover most argument handling in shell. The subtle part is quoting, because an argument that contains a space is still one argument, and the wrong expansion splits it into two.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Arguments arrive as numbered parameters</h2>' +
      '<p>When you run a command such as <code>cp a.txt b.txt</code>, the program receives the words as its argument list. A script gets the same list. Inside the script, the parameters have special names. <code>$1</code> is the first argument, <code>$2</code> is the second, and so on up to <code>$9</code>. For larger numbers the braces are required, so the tenth argument is <code>${10}</code>. Writing <code>$10</code> means the value of <code>$1</code> followed by a literal zero.</p>' +
      '<p>The parameter <code>$0</code> is not an argument. It holds the name the script was started with, such as <code>hello.sh</code> or <code>/workspace/hello.sh</code>. It is useful in messages that print the program name, and usage messages commonly begin with <code>echo "usage: $0 FILE"</code> for that reason.</p>' +
      '<h2>Counting and looping over arguments</h2>' +
      '<p>The parameter <code>$#</code> holds the number of arguments, not counting <code>$0</code>. It is zero when the script runs with no arguments. Use it to check that the caller supplied enough values before the script does any work:</p>' +
      '<pre><code class="language-bash">if [ "$#" -lt 2 ]; then\n  echo "need two arguments" &gt;&amp;2\n  exit 2\nfi</code></pre>' +
      '<p>To visit each argument, write <code>"$@"</code> in a for loop. That form expands to every argument as a separate word, and it keeps each argument intact even when it contains spaces. The unquoted form <code>$@</code> and the forms with <code>$*</code> behave differently, and the next section explains why. Inside a function, <code>$#</code> and the positional parameters describe the function arguments rather than the script arguments. A later module covers functions in detail.</p>' +
      '<h2>Quoting decides the word count</h2>' +
      '<p>There are two ways to expand the whole list. <code>"$@"</code> produces one word per argument. <code>"$*"</code> produces a single word in which the arguments are joined with the first character of IFS, which is a space by default. Unquoted <code>$@</code> and <code>$*</code> both split each argument again at spaces, which breaks arguments that contain spaces. In practice, use <code>"$@"</code> almost every time.</p>' +
      '<p>Suppose you run a script with two arguments, <code>one two</code> and <code>three</code>. A loop over <code>"$@"</code> prints <code>[one two]</code> and <code>[three]</code> on two lines. A loop over <code>"$*"</code> prints the joined string <code>[one two three]</code> once, because the quoted form becomes a single word. The difference is easy to see in a test, so run one before you rely on it.</p>' +
      '<h2>Moving through the list with shift</h2>' +
      '<p>The <code>shift</code> command removes the first argument. After a shift, <code>$1</code> holds what used to be <code>$2</code>, <code>$2</code> holds the old <code>$3</code>, and <code>$#</code> goes down by one. The value of <code>$0</code> does not change. The form <code>shift N</code> removes N arguments at once. Shifting is useful when a script reads a fixed first argument, such as a sub-command name, and then passes the rest to another command.</p>' +
      '<p>Shifting when no arguments remain returns a nonzero status, and bash may print a message. Guard the call when the number of arguments is not known, usually by checking <code>$#</code> first. A loop that consumes the list is a common alternative to the for form:</p>' +
      '<pre><code class="language-bash">while [ "$#" -gt 0 ]; do\n  echo "arg: $1"\n  shift\ndone</code></pre>' +
      '<p>A common pattern combines the count and the shift. A script that accepts a subcommand first reads that word, shifts it away, and then hands the remaining arguments to a function or another program. Written this way, the first argument selects the branch and the rest of the list is passed on unchanged. Because <code>"$@"</code> keeps each argument whole, the forwarded list arrives exactly as the caller typed it, including any arguments with spaces.</p>' +
      '<p>The <code>set</code> builtin can also replace the list. The command <code>set -- a b c</code> sets <code>$1</code> to a, <code>$2</code> to b, and <code>$3</code> to c, and it discards the old values. This is handy for splitting a string into words in a controlled way, although the array features in a later module are usually a better tool for that job.</p>' +
      '<h2>Defaults for missing arguments</h2>' +
      '<p>Under the default settings, a missing parameter expands to an empty string. That is not an error, and it often produces a confusing result later. The form <code>${1:-default}</code> gives a fallback value when <code>$1</code> is unset or empty. The form <code>${1:?message}</code> stops the script and prints the message when the value is missing. The second form suits required arguments, because the script fails at the point where the mistake happens.</p>' +
      '<pre><code class="language-bash">name=${1:-world}\necho "hello $name"</code></pre>' +
      '<p>Defaults also keep scripts readable. Instead of a block of if statements that set variables when arguments are missing, one line of expansion states the default in place, next to the place where the value is used. The reader sees the rule at the point of use, and the script has fewer branches to test.</p>' +
      '<p>The colon form treats an empty argument the same as a missing one, so a caller who passes an empty string also gets the default. If you need to tell the two apart, drop the colon, as in <code>${1-world}</code>, which checks only whether the parameter is unset.</p>' +
      '<h2>Hands-on: inspect the parameters</h2>' +
      '<p>Create <code>show.sh</code> with the counting and loop code, then run it with several arguments. The commands below show the quoting rule with one argument that contains a space. Run them in the lab terminal and compare the output with the rule you just read.</p>' +
      '<pre><code class="language-bash">cat &gt; show.sh &lt;&lt; \'EOF\'\necho "count=$#"\nfor arg in "$@"; do\n  echo "[$arg]"\ndone\nEOF\nbash show.sh "one two" three</code></pre>' +
      '<p>Try a second run with no arguments, and then one with three simple words. The count changes each time, and the loop body runs once for each argument, or not at all when there are none. Notice that the loop body never needs to know the count. The loop and the count answer different questions, and keeping them separate makes each one easy to read.</p>' +
      '<p>The first line of output reports <code>count=2</code>, which is the number of arguments and not the number of words you typed on the command line. The bracketed lines show that <code>one two</code> stayed together as one argument.</p>' +
      '</div>',
    keyTakeaways: [
      "The parameters $1 through $9, and ${10} for larger numbers, hold the arguments, $0 holds the script name, and $# holds the argument count.",
      "Use \"$@\" to pass or loop over arguments, because it keeps each argument whole, while \"$*\" joins them into one word.",
      "shift removes the first argument and renumbers the rest, and a guard on $# prevents shifting an empty list.",
      "Expansions such as ${1:-default} supply a fallback, and ${1:?message} stops the script when a required argument is missing."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Positional Parameters", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "test-brackets-and-double-brackets": {
    title: "test, [ ] and [[ ]]",
    intuition: "<p>An if statement runs a command and branches on its exit status, so a condition in shell is a command. The test builtin, which you can also write as a bracket, is the command most conditions use. It checks files, compares strings, and compares numbers, and it returns 0 when the check is true. The double-bracket form is a keyword with a friendlier grammar. Knowing which of the two you are using explains most of the surprising results in shell conditions.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A condition is just a command</h2>' +
      '<p>In shell, a condition is not a special expression. It is a command, and the if statement uses its exit status: 0 means true and anything else means false. The command <code>grep -q root /etc/passwd</code> is a condition in exactly this sense, because it exits with 0 when it finds a match. The most common condition command is <code>test</code>, which checks files, strings, and numbers.</p>' +
      '<h2>The bracket is a command too</h2>' +
      '<p>The <code>test</code> command has a second name. The bracket <code>[</code> is a builtin that behaves like test, except that it requires a closing argument, <code>]</code>. The two forms below do the same thing, and you will see both in real scripts:</p>' +
      '<pre><code class="language-bash">test -f notes.txt\n[ -f notes.txt ]</code></pre>' +
      '<p>The spaces after <code>[</code> and before <code>]</code> are required, because the bracket and the closing bracket are separate words. Written without spaces, <code>[-f notes.txt]</code> is a single unknown command name, and bash reports that it cannot find it.</p>' +
      '<p>Each test form is a single command, so the spacing and the operand count matter. A test with one operand checks whether that operand is non-empty. A test with two operands, such as a unary operator followed by a path, uses that operator. A test with three operands, such as a value, an operator, and a second value, compares them. Count the operands before you read the operator, and most test mistakes become obvious.</p>' +
      '<h2>Files, strings and numbers</h2>' +
      '<p>File tests take one operand. The option <code>-e</code> is true when the path exists, <code>-f</code> when it is a regular file, and <code>-d</code> when it is a directory. The options <code>-r</code>, <code>-w</code>, and <code>-x</code> check read, write, and execute permission for the current user. The option <code>-s</code> is true when the file exists and is not empty. Read the test names as short sentences: if the file exists, if it is a directory, and so on.</p>' +
      '<p>String tests compare text. The option <code>-z</code> is true when the string is empty, and <code>-n</code> is true when it is not empty. The equals sign compares two strings, and <code>!=</code> checks that they differ. Bash also accepts <code>==</code> in the single bracket form, but that spelling is not standard there, so use a single equals sign when you want a portable test.</p>' +
      '<p>Number tests use words, not symbols, in the single bracket form. The options <code>-eq</code>, <code>-ne</code>, <code>-lt</code>, <code>-le</code>, <code>-gt</code>, and <code>-ge</code> compare two integers. The test <code>[ 10 -lt 9 ]</code> is false, because it compares the numbers. Using the equals sign for numbers compares text instead, which gives the wrong answer for values such as 010 and 10.</p>' +
      '<h2>Why quoting still matters</h2>' +
      '<p>A test sees its operands after expansion, so an empty variable can remove an operand and change the meaning of the whole test. Consider the common mistake below. When name is empty, the test becomes <code>[ -n ]</code>, and a single operand that is not empty counts as true.</p>' +
      '<pre><code class="language-bash">name=""\n[ -n $name ] &amp;&amp; echo "has a name"</code></pre>' +
      '<p>That command prints the message even though the variable is empty. Quoting the variable, as in <code>[ -n "$name" ]</code>, keeps the empty string as an operand, so the test returns false as intended. The rule is simple: quote every variable inside a test, and quote every operand that might contain a space.</p>' +
      '<h2>The double-bracket form</h2>' +
      '<p>The double-bracket form <code>[[ ... ]]</code> is a keyword rather than a command, and bash parses it with its own rules. Inside it, operands are not split into words and are not expanded as file names, so quotes around a variable are optional. It also accepts <code>&amp;&amp;</code> and <code>||</code> inside the brackets, and it can compare strings with <code>&lt;</code> and <code>&gt;</code> without escaping. In the single bracket form those symbols are redirections, so they must be escaped.</p>' +
      '<p>String comparison inside double brackets is lexical. The expression <code>[[ 10 &lt; 9 ]]</code> is true, because 10 sorts before 9 as text. For numbers, use arithmetic with double parentheses or the numeric options, which compare values. Mixing the two is a common source of wrong results in scripts. The double-bracket form is not part of POSIX sh, so use it only in scripts that start with a bash shebang.</p>' +
      '<p>The double-bracket form also has no special treatment for an empty operand on the left. The expression <code>[[ -z $name ]]</code> is correct even when name is unset, because the keyword sees a single operand that is replaced by nothing, and it reports the empty string correctly. This is the main practical reason to prefer double brackets in new bash scripts.</p>' +
      '<h2>Patterns and regular expressions</h2>' +
      '<p>On the right side of <code>==</code> inside double brackets, an unquoted word is a glob pattern. The test <code>[[ $file == *.log ]]</code> is true for any name that ends in .log. Quoting the pattern makes it a literal string. On the right side of <code>=~</code>, the operand is a POSIX extended regular expression. Store the expression in a variable first, and leave it unquoted in the test, because quotes would turn it into a literal string:</p>' +
      '<pre><code class="language-bash">re=\'^[0-9]+$\'\nn=42\n[[ $n =~ $re ]] &amp;&amp; echo "number"</code></pre>' +
      '<p>Text captured by a regular expression appears in the BASH_REMATCH array, which a later module covers along with arrays.</p>' +
      '<h2>Hands-on: test your conditions</h2>' +
      '<p>Run the lines below one at a time and predict each result before you look. The first two lines use a quoted or double-bracket test, and they print a message only when the test is true. The third uses an unquoted operand, which breaks when the value is empty.</p>' +
      '<pre><code class="language-bash">name=""\n[ -z "$name" ] &amp;&amp; echo "empty, quoted"\n[[ -z $name ]] &amp;&amp; echo "empty, double bracket"\n[ -n $name ] &amp;&amp; echo "unquoted single bracket says non-empty"</code></pre>' +
      '<p>The third line prints a message even though the variable is empty, which is the bug this unit warns about. When a test fails for no clear reason, run it with <code>set -x</code> first. Bash then prints each command with its expanded operands, and you can see exactly what the test received. Turn the trace off again with <code>set +x</code>.</p>' +
      '</div>',
    keyTakeaways: [
      "A condition is a command, and test or [ ] returns 0 when the check is true, while [[ ]] is a keyword with its own grammar.",
      "Quote variables inside a single bracket test, because an empty unquoted operand can remove an argument and change the meaning of the test.",
      "Numeric options such as -lt compare numbers, while < and = inside [[ ]] compare strings.",
      "Use =~ with a regular expression stored in a variable, and use an unquoted right side of == for a glob pattern."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Bash Conditional Expressions", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "if-elif-and-case": {
    title: "if, elif & case",
    intuition: "<p>Branching in a script means picking one path out of several. The if statement tests a condition command and runs one block when it succeeds, with elif and else for the other cases. The case statement matches one value against several glob patterns and runs the first match. Both are plain shell with no special syntax beyond their keywords, and choosing between them is mostly a question of how many values you test and how the tests are written.</p>",
    content: '<div class="lesson-content">' +
      '<h2>if runs a command, not an expression</h2>' +
      '<p>An if statement runs a list of commands after the keyword <code>if</code>, and it uses the exit status of the last command in that list to decide what happens next. Zero selects the then branch. Any other value selects the else branch, if there is one. Any command works as the condition, including a test, a grep, or a program you wrote yourself. The syntax is <code>if</code>, <code>then</code>, optional <code>elif</code> and <code>else</code> clauses, and <code>fi</code>, which is <code>if</code> spelled backward.</p>' +
      '<pre><code class="language-bash">if grep -q root /etc/passwd; then\n  echo "root is listed"\nfi</code></pre>' +
      '<p>Read the condition as a command. The <code>-q</code> option makes grep quiet, so it prints nothing and returns 0 when it finds a match. That is the usual choice inside conditions, because the status is all you need. To invert a condition, put <code>!</code> in front of it, as in <code>if ! grep -q root /etc/passwd; then</code>.</p>' +
      '<p>The condition can also be a pipeline. The exit status of a pipeline is the status of its last command, unless pipefail is set. So <code>if ls | grep -q log</code> tests whether the listing contains a name with log in it. Keep that in mind when you use pipes in conditions, because a failure in an earlier stage can be hidden.</p>' +
      '<h2>Adding elif and else</h2>' +
      '<p>The <code>elif</code> keyword adds another condition to test when the earlier ones failed. Conditions are checked in order, and only the first true branch runs. The else branch runs when none of the conditions were true. Order matters, because a broad condition placed first hides the narrow ones that follow it.</p>' +
      '<pre><code class="language-bash">score=85\nif [ "$score" -ge 90 ]; then\n  echo A\nelif [ "$score" -ge 80 ]; then\n  echo B\nelse\n  echo C\nfi</code></pre>' +
      '<p>The output for a score of 85 is B. If the test for 80 came before the test for 90, every score of 90 or more would print B, because the broader range would match first. Put the most specific condition first, or write the ranges so that they cannot overlap.</p>' +
      '<p>A useful way to read a long if chain is to name each branch in your head before you read its body. The first branch handles the most specific case, the middle branches handle ranges or patterns, and the else branch catches everything else. If you cannot name a branch in a few words, the conditions are probably tangled, and it is worth rewriting them so that each test answers one question.</p>' +
      '<p>Every if needs its fi. A missing fi is a syntax error that bash reports at the end of the file, which can point far from the mistake. Indent the blocks, so that an unclosed statement is easy to spot.</p>' +
      '<h2>Testing with commands and their output</h2>' +
      '<p>Because the condition is a command, you can test for a result without storing the output. Use <code>grep -q</code> for a quiet match, or test a program by its status. The example below checks whether a program is installed, using the builtin <code>command -v</code>:</p>' +
      '<pre><code class="language-bash">if command -v jq &gt;/dev/null 2&gt;&amp;1; then\n  echo "jq is installed"\nfi</code></pre>' +
      '<p>The command <code>command -v</code> prints the path of a command, and it prints nothing when the name is absent. Its status tells you which case you are in. The redirection silences both output streams, so the script prints only its own message. This pattern is a common way to check a dependency before a script relies on it.</p>' +
      '<h2>case matches patterns</h2>' +
      '<p>The case statement compares one value against a list of patterns. The value follows the word case, and each branch is a pattern followed by a closing parenthesis, the commands, and a double semicolon. The statement ends with <code>esac</code>, which is case spelled backward. Patterns are shell globs, so an asterisk matches any text, a question mark matches one character, and a bracket expression matches a set of characters.</p>' +
      '<pre><code class="language-bash">case "$name" in\n  *.txt|*.md) echo text ;;\n  *.sh) echo script ;;\n  *) echo unknown ;;\nesac</code></pre>' +
      '<p>The vertical bar joins alternative patterns in one branch, so <code>*.txt|*.md</code> covers both extensions. Quote the subject as a habit, as in <code>case "$name"</code>, although the subject of case is not split into words. The patterns themselves are not quoted, because their wildcards are the point.</p>' +
      '<p>Case is better than a long if chain when you compare one value against many literal or pattern choices. It reads like a table, and it gives you one place to add a new choice. Use if when each condition tests something different, such as a numeric range, a file state, or a combination of checks.</p>' +
      '<h2>Order and the default branch</h2>' +
      '<p>Only the first matching pattern runs. After a branch runs, case skips the rest. Put the specific patterns first and the default pattern <code>*)</code> last. A catch-all placed at the top matches every value, and every later branch becomes unreachable.</p>' +
      '<p>The default branch works like else, and it is worth always including one. An unexpected value then reaches a visible message instead of falling through silently. For a command-line script, printing usage to standard error and exiting with status 2 is a good default.</p>' +
      '<p>Another useful habit is to keep the branch bodies short. When a branch grows past a few lines, move its work into a function and call it from the branch. The case statement then remains a clear table of choices, and each branch reads as one action, which makes the whole script easier to change later.</p>' +
      '<h2>Hands-on: classify files</h2>' +
      '<p>The block below writes a classifier with case. Run it with several names and check that each result matches the pattern it should match. Then add a branch for log files, placed before the default.</p>' +
      '<pre><code class="language-bash">cat &gt; classify.sh &lt;&lt; \'EOF\'\ncase $1 in\n  *.txt|*.md) echo text ;;\n  *.sh) echo script ;;\n  *) echo unknown ;;\nesac\nEOF\nbash classify.sh notes.txt\nbash classify.sh deploy.sh\nbash classify.sh photo.png</code></pre>' +
      '<p>Each run prints one word. The word unknown for <code>photo.png</code> shows the default branch working. In the next unit you will combine this kind of branching with loops, so that one script can process many files at once.</p>' +
      '</div>',
    keyTakeaways: [
      "An if statement branches on the exit status of any command, and elif and else handle the other cases in the order written.",
      "Put the most specific condition first in an if chain, because the first true branch is the only one that runs.",
      "case matches one value against glob patterns, joins alternatives with a vertical bar, and runs only the first matching branch.",
      "Always include a default branch in case, so that an unexpected value produces a visible result."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Conditional Constructs", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "loops-for-while-until": {
    title: "Loops: for, while & until",
    intuition: "<p>A loop repeats a block of commands while a condition holds, or once for each item in a list. Shell has three loop keywords. The for loop walks a list of words, including file names from a glob. The while loop runs as long as its command succeeds, and until runs as long as its command fails. Most script loops take one of these shapes, and the difference is what drives the repetition: a list, or a condition.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A for loop walks a list</h2>' +
      '<p>A for loop takes a name and a list of words, and it runs its body once for each word, with the name set to that word. The list can be literal words, the output of a command substitution, or a glob. The loop ends after the last word, and the variable keeps the last value afterward.</p>' +
      '<pre><code class="language-bash">for fruit in apple pear plum; do\n  echo "fruit: $fruit"\ndone</code></pre>' +
      '<p>A for loop with no <code>in</code> clause runs over the positional parameters, which is the same as <code>in "$@"</code>. That shortcut appears often in scripts, so recognize it when you read one. Bash also has a C-style form for counting, written as <code>for ((i = 1; i &lt;= 3; i++))</code>. The double parentheses switch to arithmetic, so the three parts are an initial value, a test, and a step, and the variable is an ordinary integer. Arithmetic in bash works with integers only.</p>' +
      '<h2>Lists come from globs, seq and braces</h2>' +
      '<p>Loops also interact with the rest of a script through their exit status. A loop returns the status of the last command it ran in its body. When a loop is the last thing in a script, that status becomes the script status, so a loop that ends with a successful test can make a failing script look successful. Ending the script with an explicit exit keeps the result under your control.</p>' +
      '<p>Lists are often file names. A glob such as <code>*.log</code> expands to all matching names, in sorted order, before the loop starts. If nothing matches, the pattern stays as written, and the loop runs once with the literal text. Guard against that with a test that the name exists:</p>' +
      '<pre><code class="language-bash">for f in *.log; do\n  [ -e "$f" ] || continue\n  echo "$f"\ndone</code></pre>' +
      '<p>For numbers, brace expansion writes a range inline, so <code>{1..5}</code> becomes five words. The <code>seq</code> command from GNU coreutils prints numbers one per line, and it is useful when the range comes from a variable, because brace expansion needs literal bounds. Both forms work in a for loop, as in <code>for i in $(seq 4)</code>.</p>' +
      '<p>Avoid looping over the output of cat, such as <code>for line in $(cat file)</code>. Command substitution is split at spaces and tabs and then expanded as globs, so lines with spaces break apart. The while read loop covered in a later unit is the right way to process lines.</p>' +
      '<h2>while repeats on success</h2>' +
      '<p>A while loop runs its body as long as the command in its condition exits with status 0. The condition is tested before each pass, so if it fails the first time, the body never runs. Counters usually use arithmetic expansion for the update, the same kind of arithmetic that the C-style for uses.</p>' +
      '<pre><code class="language-bash">i=1\nwhile [ "$i" -le 3 ]; do\n  echo "pass $i"\n  i=$((i + 1))\ndone</code></pre>' +
      '<p>The update line <code>i=$((i + 1))</code> is the most common source of an endless loop. If you forget it, the condition never changes, and the loop never ends. When a loop hangs in the lab, press Ctrl-C. That sends SIGINT to the foreground job, and the status of the interrupted command becomes 130.</p>' +
      '<h2>until repeats on failure</h2>' +
      '<p>The until loop is a while loop with the test inverted. It runs its body while the condition fails, and it stops when the condition succeeds. It fits waiting well, because the stopping condition reads naturally. Use it when the condition describes the goal rather than the negation of a while test. A waiting loop looks like this, although you should not run it in the lab without a file to wait for:</p>' +
      '<pre><code class="language-text">until [ -f ready.txt ]; do\n  sleep 1\ndone</code></pre>' +
      '<p>Waiting loops need an upper bound in production scripts, so that a process that never finishes does not block the script forever. Count the attempts in a variable and give up after a fixed number.</p>' +
      '<h2>break and continue</h2>' +
      '<p>The <code>break</code> command leaves the innermost loop immediately. The <code>continue</code> command skips the rest of the current pass and moves to the next value. Both accept an optional count for nested loops, so <code>break 2</code> leaves two levels. Use them to keep the main body flat. Handle the uninteresting cases near the top with continue, and let the main work follow without extra nesting.</p>' +
      '<pre><code class="language-bash">for n in 1 2 3 4 5; do\n  [ "$n" -eq 3 ] &amp;&amp; continue\n  [ "$n" -gt 4 ] &amp;&amp; break\n  echo "$n"\ndone</code></pre>' +
      '<p>This prints 1, 2, and 4. The value 3 is skipped, and the loop stops before it reaches 5.</p>' +
      '<h2>Choosing between the loop forms</h2>' +
      '<p>The three loop keywords overlap, and most loops could be written with any of them. A good rule is to let the data decide. Use for when you have a list of words or files that is known before the loop starts. Use while when the number of passes depends on a condition that changes inside the body, such as a counter, a value read from input, or a flag that another command sets. Use until when the natural statement of the goal is that something must become true, such as a file appearing.</p>' +
      '<p>The bodies of all three loops are ordinary commands, so the same tools work inside each one. Redirections on the done line apply to the whole loop, which is why a while read loop can take its input from a file. Output from every pass goes to the same place unless the body redirects it, so a loop that writes to a log file can keep appending without any extra setup.</p>' +
      '<h2>Hands-on: sum a range</h2>' +
      '<p>Type the loop below and predict the output before you run it. It adds the numbers from 1 to 4, which is 10, and prints the total once at the end.</p>' +
      '<pre><code class="language-bash">total=0\nfor i in $(seq 4); do\n  total=$((total + i))\ndone\necho "$total"</code></pre>' +
      '<p>Run it. Then replace <code>$(seq 4)</code> with <code>{1..100}</code> in the loop header and compare the result with the formula for the sum of the first n integers, which is n times n plus 1, divided by 2. For 100, the answer is 5050.</p>' +
      '</div>',
    keyTakeaways: [
      "A for loop repeats once for each word in a list, and an unmatched glob stays literal unless a test guards it.",
      "A while loop repeats while its command succeeds, and an until loop repeats while its command fails.",
      "Update the counter inside a while loop, or the loop never ends.",
      "break leaves the innermost loop, and continue skips to the next pass, which keeps the main body of a loop flat."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Looping Constructs", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "reading-input-with-read": {
    title: "Reading Input with read",
    intuition: "<p>The read builtin takes one line from standard input and stores it in variables. That turns a script from a fixed set of commands into a tool that reacts to data. Used carelessly, read strips spaces, interprets backslashes, and runs in a subshell when it sits at the end of a pipeline. Knowing those rules lets you read answers, files, and piped data safely.</p>",
    content: '<div class="lesson-content">' +
      '<h2>read takes a line</h2>' +
      '<p>The read builtin reads one line from standard input, removes the trailing newline, and stores the result in the variable you name. With no name, it stores the line in the special variable REPLY. With several names, read splits the line at the characters in IFS and gives each name one field. The last name takes the rest of the line, so extra words stay together.</p>' +
      '<pre><code class="language-bash">read first last &lt;&lt;&lt; "Ada Lovelace Byron"\necho "$first / $last"</code></pre>' +
      '<p>The here-string <code>&lt;&lt;&lt;</code> feeds one string to the command as its input, with a newline added. The output is <code>Ada / Lovelace Byron</code>, because the last name collects everything after the first field.</p>' +
      '<p>Think of read as a function that returns one line per call. Each call consumes input, so the next call sees the line after it. This is why a loop around read processes every line exactly once, and why reading one line in a script leaves the remaining lines available to the next command in the same stream.</p>' +
      '<p>The read command exits with status 0 when it reads a line, and with status 1 at end of input. That status makes read a natural loop condition, which a later section uses.</p>' +
      '<p>By default read does two things that are often unwanted. It strips leading and trailing whitespace, using IFS. It also treats a backslash as an escape character, so a backslash at the end of a line joins that line to the next one. The <code>-r</code> option turns the escape processing off. That is almost always the right choice for input you did not write yourself.</p>' +
      '<h2>Prompts and where input comes from</h2>' +
      '<p>The <code>-p</code> option prints a prompt before reading. It writes the prompt to standard error, and it is useful only when a person is at a terminal. Scripts that process piped data should not depend on it. The <code>-s</code> option turns off echo, which suits a password. The <code>-t</code> option sets a timeout in seconds, and read returns a nonzero status when the time runs out.</p>' +
      '<p>Input can come from a terminal, a file, a pipe, or a here-string. Redirection such as <code>read x &lt; file</code> reads one line from a file. The here-string form is handy for tests, because it needs no separate process. Remember that read takes only one line per call, so a script that needs several lines calls it again in a loop.</p>' +
      '<h2>Reading from a prompt or a pipe</h2>' +
      '<p>Interactive prompts and piped input look alike to read, but they differ in one way that matters. When standard input is a terminal, read waits for you to press Enter. When standard input is a pipe, read waits for the writer to send a newline or to close the pipe. A script that must work both ways should not depend on a prompt for its logic. Read the value from the arguments when it is available, and fall back to read only when it is missing. This keeps the script usable from a shell and from other programs.</p>' +
      '<h2>Splitting into several variables</h2>' +
      '<p>Give read more than one name when a line holds fields. The fields are split at the characters in IFS, which default to space, tab, and newline. To split at colons, as in the password file, set IFS for that one command, so the change does not reach the rest of the script:</p>' +
      '<pre><code class="language-bash">line="alice:x:1001"\nIFS=: read -r user _ uid &lt;&lt;&lt; "$line"\necho "$uid $user"</code></pre>' +
      '<p>The name <code>_</code> is a convention for a field you do not need. The shell gives it no special meaning, but it tells the reader that the value is discarded. The example prints <code>1001 alice</code>.</p>' +
      '<h2>The loop that reads every line</h2>' +
      '<p>The standard way to process a file reads one line at a time in a while loop, with the file attached to the loop by a redirection at the end. Set IFS to an empty value for the read, and use <code>-r</code>, so each line arrives unchanged:</p>' +
      '<pre><code class="language-bash">while IFS= read -r line; do\n  echo "got: $line"\ndone &lt; input.txt</code></pre>' +
      '<p>The last line of a file often has no trailing newline. The read command still stores that text, but it returns status 1, because it reached end of input before finding a newline. The loop therefore skips the final line unless the body also runs when the variable is not empty. The form <code>while IFS= read -r line || [ -n "$line" ]; do</code> handles both cases, and it is the form to use by default.</p>' +
      '<h2>The pipeline trap</h2>' +
      '<p>In bash, each part of a pipeline runs in its own process, unless the lastpipe option is enabled and job control is off. A while loop at the end of a pipe therefore changes its variables in a subshell, and those changes are gone when the pipe ends. The example below prints 0 even though the loop runs twice:</p>' +
      '<pre><code class="language-bash">count=0\nprintf \'a\\nb\\n\' | while read -r line; do count=$((count + 1)); done\necho "$count"</code></pre>' +
      '<p>The fix is to feed the loop from a redirection rather than a pipe, as in <code>done &lt; file</code>, or to use process substitution, which keeps the loop in the current shell. Recognizing this trap saves a long debugging session, because the loop clearly works, and the variable looks as if nothing happened.</p>' +
      '<h2>Hands-on: read a name and lines</h2>' +
      '<p>Create <code>name.sh</code> with a single read and a greeting, and try it with a piped name and with no input. Then test the last-line rule by feeding a value with no newline at the end. Use printf to build the input, since printf does not add a newline unless you ask for one.</p>' +
      '<pre><code class="language-bash">printf \'no newline at end\' | while IFS= read -r line || [ -n "$line" ]; do echo "[$line]"; done</code></pre>' +
      '<p>The loop prints the last line in brackets. If it prints nothing, the test after the || is missing, and the final line was lost.</p>' +
      '</div>',
    keyTakeaways: [
      "read stores one line in named variables, splits it at IFS characters, and returns status 1 at end of input.",
      "Use read -r with IFS empty in a while loop to keep each line unchanged, including spaces and backslashes.",
      "A final line with no newline is still stored, so the loop needs the || [ -n \"$line\" ] test to process it.",
      "A while loop at the end of a pipeline runs in a subshell, so feed it with a redirection when its variables must survive."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Bourne Shell Builtins (read)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "exit-codes-and-logical-operators": {
    title: "Exit Codes, && and ||",
    intuition: "<p>Every command ends with a status number, and the shell uses that number to decide what happens next. Zero means success, and any other value means a failure of some kind. The && and || operators run the next command based on that status, which lets you write a sequence of checks on one line. The same numbers let a script report its own outcome to whatever started it, so they are the interface between your script and the rest of the system.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Exit status is a number</h2>' +
      '<p>When a command finishes, it returns a status between 0 and 255. The shell stores the status of the most recent command in the special parameter <code>$?</code>. Zero means success. Any nonzero value means the command failed or was stopped. Different numbers can carry different meanings for a particular program. The grep program uses 1 for no match and 2 for an error, while diff uses 1 for differences. Read the manual page of a program for its own values.</p>' +
      '<pre><code class="language-bash">grep -q root /etc/passwd\necho $?</code></pre>' +
      '<p>Read <code>$?</code> right after the command you care about, because the next command overwrites it. Store the value in a variable if you need it later. For a pipeline, <code>$?</code> holds the status of the last command in the pipeline, and the array <code>PIPESTATUS</code> keeps the status of every stage.</p>' +
      '<h2>Setting the status with exit</h2>' +
      '<p>A script ends with <code>exit N</code>, and N becomes the status of the script. Without an argument, exit returns the status of the last command that ran. A function ends with <code>return N</code>, which sets the status of the call and does not stop the script. Values are reduced modulo 256, so <code>exit 256</code> returns 0.</p>' +
      '<p>The status of a script is what the caller sees in <code>$?</code>, and what && and || test. A script that prints an error and exits with a nonzero status is much more useful than one that prints an error and then succeeds. The caller can react to the status without parsing text, and that is the design the rest of the shell relies on.</p>' +
      '<h2>The standard values</h2>' +
      '<p>A few values have conventional meanings. Zero means success. One means a general failure. Two is the usual status for misuse of a command, such as a bad option, and many scripts use it for usage errors. The value 126 means the file was found but could not be executed. The value 127 means the command name was not found. A value above 128 means the process was ended by a signal, and 128 plus N gives the number of the signal N. Ctrl-C sends SIGINT, which is signal 2, so an interrupted command reports 130.</p>' +
      '<p>A status of zero is the only value that counts as success in an if test or an && list. Any other value, including values that a program uses for warnings, counts as failure to the shell. If a program reports a warning with a nonzero status that you want to treat as success, you must handle that case explicitly, for example with a || branch that checks the specific value.</p>' +
      '<p>These values come from the shell and the kernel, not from the program. A script that wants a clear status should choose from the same conventions, so that callers can test for the situations they care about.</p>' +
      '<h2>&amp;&amp; and || run based on status</h2>' +
      '<p>The operator <code>&amp;&amp;</code> runs the right side only when the left side succeeded. The operator <code>||</code> runs the right side only when the left side failed. Both are short-circuit operators, so the shell evaluates the right side only when it is needed. That is what makes them useful as guards.</p>' +
      '<pre><code class="language-bash">mkdir -p backup &amp;&amp; cp notes.txt backup/\ntest -d backup || echo "no backup directory"</code></pre>' +
      '<p>The first line copies the file only if the directory exists or was created. The second line reports the problem only when the directory is missing. These operators express a small if statement in one line, which is fine for simple cases. For anything with several steps, use if, because a long chain becomes hard to read.</p>' +
      '<h2>The trap in a &amp;&amp; b || c</h2>' +
      '<p>A chain such as <code>a &amp;&amp; b || c</code> looks like an if-then-else, and it nearly is. The command c runs when a fails, but it also runs when a succeeds and b fails, because then the chain ends with a nonzero status. If b can fail, the else branch can run after a success. The example below shows the problem:</p>' +
      '<pre><code class="language-bash">true &amp;&amp; false || echo runs</code></pre>' +
      '<p>The command prints <code>runs</code>, even though the first command succeeded. The middle command failed, so the || branch ran. When the middle command can fail, write the logic as an if statement, where each branch is explicit.</p>' +
      '<h2>Negation and pipelines</h2>' +
      '<p>The <code>!</code> prefix inverts the status of a pipeline. So <code>! grep -q err log</code> is true when the file has no match. The errexit option, set with <code>set -e</code>, does not stop a script for a command that is part of an if test, an &amp;&amp; or || list, or a negated pipeline. That is why a script with <code>set -e</code> can keep running after a failed test.</p>' +
      '<p>A pipeline reports the status of its last command by default. A failing producer can hide behind a successful consumer, so <code>false | cat</code> returns 0. The command <code>set -o pipefail</code> makes the pipeline report the rightmost nonzero status among its stages, which exposes the failure.</p>' +
      '<h2>Hands-on: check statuses</h2>' +
      '<p>Run the lines below one at a time and compare each result with your prediction.</p>' +
      '<pre><code class="language-bash">false; echo $?\ntrue &amp;&amp; false || echo runs\nfalse | cat; echo $?</code></pre>' +
      '<p>Each status in this unit has a practical use. A script that checks a precondition should exit with a nonzero status when the precondition fails, so that the caller can stop before doing damage. A script that reports a usage error should use 2. A script that finishes its work should exit with 0 explicitly, so that a stray failing command earlier in the file does not leak out as its result.</p>' +
      '<p>The output should be 1, then runs, then 0. Next, run <code>set -o pipefail</code>, repeat the third line, and see that the status becomes 1. Run <code>set +o pipefail</code> afterward to restore the default for the rest of your session.</p>' +
      '</div>',
    keyTakeaways: [
      "Every command returns a status from 0 to 255, where 0 means success, and $? holds the status of the most recent command.",
      "exit N sets the status of a script, and return N sets the status of a function without ending the script.",
      "The && and || operators run their right side based on the status of the left side, but a && b || c also runs c when b fails.",
      "A pipeline reports the status of its last command unless set -o pipefail is in effect."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Exit Status", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "_exit(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/_exit.2.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "option-parsing-with-getopts": {
    title: "Option Parsing with getopts",
    intuition: "<p>Command-line tools accept flags such as -v and values such as -n NAME, usually in any order and before the file names. Parsing those by hand is error prone. The getopts builtin reads the flags one at a time, sets a variable for each, and reports when the options end. It works in every bash script and handles bundled flags, so a script can follow the conventions that users already know from grep and tar.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The option string</h2>' +
      '<p>The getopts builtin parses the arguments of a script according to an option string. Each letter in the string is a flag that the script accepts. A letter followed by a colon takes a value. The string <code>vn:</code> means the script accepts <code>-v</code> as a flag and <code>-n</code> with a value. Option names are single characters, so long options such as <code>--verbose</code> are outside what getopts handles.</p>' +
      '<p>The getopts command is a shell builtin, so it is available in every bash script without installing anything. The separate getopt program from util-linux can handle long options, but it is not portable, and scripts that need only short options usually choose getopts. The getopt(3) manual page describes the C function that these conventions come from.</p>' +
      '<h2>A loop with getopts</h2>' +
      '<p>The usual pattern is a while loop around getopts, with a case statement on the option letter. The getopts command stores the current letter in the variable you name. It returns status 0 while options remain, and status 1 when it runs out of them.</p>' +
      '<pre><code class="language-bash">verbose=0\nwhile getopts "vn:" opt; do\n  case $opt in\n    v) verbose=1 ;;\n    n) name=$OPTARG ;;\n  esac\ndone</code></pre>' +
      '<p>Set the defaults before the loop, so that options the caller leaves out keep their values. Each letter in the case must match the option string exactly. A flag sets a variable, and a value option copies the value from OPTARG into a variable. Quoting the option string is a good habit, even though it contains no characters that the shell would expand.</p>' +
      '<h2>Values, OPTARG and OPTIND</h2>' +
      '<p>For an option that takes a value, getopts stores the value in <code>OPTARG</code>. Both <code>-n ana</code> and <code>-nana</code> work, because getopts accepts the value attached to the letter as well as the value in the next word. The variable <code>OPTIND</code> holds the index of the next argument to process. It starts at 1 and advances as options are consumed.</p>' +
      '<p>Every option that takes a value must consume it, and getopts does that for you. The value after <code>-n</code> is never mistaken for a file name, even when it looks like an option. For instance, <code>-n -v</code> stores the text -v as the name, because the colon in the option string tells getopts that the next word belongs to <code>-n</code>. A script that wants to reject values that start with a hyphen has to check OPTARG itself after the loop.</p>' +
      '<p>Bundled flags work too. The input <code>-vn ana</code> is read as <code>-v</code> followed by <code>-n</code> with the value ana. This is the same convention that tar and ls follow. Each letter in a bundle is a separate option, and the loop visits them in order.</p>' +
      '<h2>Removing the options</h2>' +
      '<p>When the loop ends, the options are still among the positional parameters. Remove them with <code>shift $((OPTIND - 1))</code>, which drops everything getopts consumed. After that, <code>$1</code> is the first file name or other plain argument, and <code>$#</code> counts only those. The value of OPTIND tells you how many words to skip, which is why the line is written this way.</p>' +
      '<pre><code class="language-bash">shift $((OPTIND - 1))\nfor file in "$@"; do\n  echo "$file"\ndone</code></pre>' +
      '<h2>Errors and the leading colon</h2>' +
      '<p>An unknown option makes getopts set <code>opt</code> to a question mark, and it stores the offending letter in OPTARG. A missing value makes <code>opt</code> a colon, with the option letter in OPTARG. By default bash also prints its own message to standard error. A case branch for the question mark and the colon lets you print your usage text and exit with status 2 instead.</p>' +
      '<p>If the option string starts with a colon, as in <code>:vn:</code>, getopts runs in silent mode. It stops printing its own messages, and it reports a missing value with the colon. Silent mode gives the script full control of the message, which is the reason to choose it for tools that have a fixed usage format.</p>' +
      '<h2>The end of options</h2>' +
      '<p>A double dash, <code>--</code>, ends the options explicitly. Anything after it is a plain argument, even if it starts with a hyphen. This is how you pass a file named <code>-notes</code> to a script. The getopts command stops at the double dash and consumes it, so the shift removes it too.</p>' +
      '<h2>Designing the flags of a tool</h2>' +
      '<p>Choosing which options to add is a design decision, and getopts makes the mechanics easy. Keep flags for choices that are on or off, such as verbose output. Use a value option when the caller must supply information, such as a name or a path. Give every option a single letter that matches the first letter of its meaning, when you can, so that the script is easy to remember. Document the options in the usage line, because the usage line is the first thing a user reads when a call goes wrong.</p>' +
      '<p>Defaults belong before the loop, and they should be the safest values. A verbose flag that defaults to off keeps normal output quiet. A name that defaults to a neutral value is easier to test than one that reads the current user. When a default could cause harm, such as deleting files, make the caller ask for it explicitly.</p>' +
      '<p>Order of options is not important to getopts. The script sees -v -n ana and -n ana -v as the same request, and it can treat the remaining words as its input in either case. This flexibility is one reason getopts is preferred over reading $1 directly, which would force a fixed order on callers.</p>' +
      '<h2>Hands-on: a small greeter</h2>' +
      '<p>The block below shows the pattern on a small scale, with a usage branch for unknown options. Use it as a starting point rather than a finished tool.</p>' +
      '<pre><code class="language-bash">cat &gt; greet.sh &lt;&lt; \'EOF\'\nverbose=0\nname=anon\nwhile getopts "vn:" opt; do\n  case $opt in\n    v) verbose=1 ;;\n    n) name=$OPTARG ;;\n    *) echo "usage: greet.sh [-v] [-n NAME]" &gt;&amp;2; exit 2 ;;\n  esac\ndone\nshift $((OPTIND - 1))\necho "verbose=$verbose name=$name"\nEOF\nbash greet.sh -v -n ana\nbash greet.sh -vnana\nbash greet.sh -x</code></pre>' +
      '<p>The first two calls print the same line, because -vnana is the bundled form of -v -n ana. The last call prints the usage line and exits with status 2, which is the convention for misuse of a command.</p>' +
      '</div>',
    keyTakeaways: [
      "getopts parses one option at a time from an option string, where a letter followed by a colon takes a value stored in OPTARG.",
      "After the loop, shift $((OPTIND - 1)) removes the parsed options, so $1 becomes the first plain argument.",
      "An unknown option gives a question mark and a missing value gives a colon, and a case branch for both can print usage and exit with status 2.",
      "A double dash ends the options, so an argument that starts with a hyphen can still be passed as a plain argument."
    ],
    furtherReading: [
      { title: "getopt(3) - Linux manual page", url: "https://man7.org/linux/man-pages/man3/getopt.3.html" },
      { title: "Bash Reference Manual: Bash Builtin Commands", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "case-how-the-kernel-runs-a-script": {
    title: "System Deep-Dive: How the Kernel Runs a #! Script",
    intuition: "<p>When you type ./hello.sh, the shell does not read the script and run its lines itself. It asks the kernel to execute the file, and the kernel does the rest. The kernel recognizes the #! prefix, starts the named interpreter, and passes the script in as an argument. This unit follows that handoff through the system calls, so the shebang rules and the 126 and 127 statuses from earlier units have a concrete source.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The request starts with execve</h2>' +
      '<p>A script starts the same way as any other program. The shell forks a child process, and in the child it calls <code>execve</code> with the path of the file and the argument list. The execve system call replaces the memory image of the calling process with a new program. The process ID does not change. The process that becomes the script keeps the PID that fork gave it, which is why the shell and the script share a process identity in the process list.</p>' +
      '<p>The kernel does not run every file in the same way. Before it loads a program, it checks the start of the file to choose a handler. An ELF binary is recognized by its magic bytes. A file that starts with the two characters <code>#!</code> is handled by the script loader. That loader reads the first line of the file, which is a short piece of text, and it refuses to continue if the line is too long for the buffer it reads.</p>' +
      '<h2>Recognizing the #! prefix</h2>' +
      '<p>The script loader splits the rest of the first line into an interpreter path and at most one optional argument. Leading and trailing spaces are dropped. The interpreter path ends at the first space, and the optional argument is the text that follows, up to the end of the line. That text is passed as one string. It is not split again, which matters for the rules that come next.</p>' +
      '<p>For the line <code>#!/bin/bash</code> and a call such as <code>./hello.sh first second</code>, the kernel builds the argument list for the interpreter. The list holds the interpreter path, then the script path, then the remaining arguments. The kernel does not execute the script text itself. It starts bash with the script path as its first argument. In the process list, the command line reads <code>/bin/bash ./hello.sh first second</code>, which is why ps shows the interpreter name.</p>' +
      '<p>If the shebang has an optional argument, as in <code>#!/bin/bash -e</code>, the kernel places that argument between the interpreter and the script path. The list becomes bash, then the option, then the script path, then the rest of the arguments. Linux supports this one extra argument and no more.</p>' +
      '<h2>What the shebang line cannot do</h2>' +
      '<p>The line <code>#!/usr/bin/env bash -e</code> looks as if it passes two options to bash. On Linux it does not work as intended. The kernel passes everything after the path as one argument, so env receives the single argument <code>bash -e</code>. Env then looks for a program whose name contains a space, and it fails with an error that names <code>bash -e</code>. The fix is to drop the option and put <code>set -e</code> inside the script, or to use an absolute interpreter path with a single argument.</p>' +
      '<p>Two more limits follow from the same design. The interpreter path must be a real path that the kernel can open. The line should be short, because the loader reads only the start of the file. A file with Windows line endings leaves a carriage return at the end of the interpreter path. That produces the message no such file or directory, even though the file exists, which is a confusing result for a common mistake.</p>' +
      '<h2>Scripts with no shebang</h2>' +
      '<p>If a file has the execute bit but no <code>#!</code> prefix, execve returns the error ENOEXEC, which means that the format is not recognized. The kernel has done nothing else at that point, so the program is not started. Bash then takes over. It runs the file itself as a shell script in a new child process, which is why a file without a shebang can still work when you run it with <code>./</code> in bash. Other shells may treat such a file differently, and that is a good reason to write a shebang in every script.</p>' +
      '<p>The error names are worth knowing. ENOENT means the path does not exist, and it is the source of the message no such file or directory. EACCES means the permission bits do not allow execution, and it is the source of Permission denied and status 126. ENOEXEC is the unrecognized-format case. The shell turns these outcomes into the standard exit statuses 126 and 127 that the earlier units described.</p>' +
      '<h2>Seeing it with strace</h2>' +
      '<p>The strace tool records the system calls that a process makes. Filtering the output to execve shows the handoff directly. The command below traces one script run, and it assumes that hello.sh exists and is executable:</p>' +
      '<pre><code class="language-bash">strace -e trace=execve ./hello.sh</code></pre>' +
      '<p>The first line of the report is the execve call for the script path. The kernel loads the interpreter inside that same system call, so the line names <code>./hello.sh</code> and not <code>/bin/bash</code>. The interpreter then runs under the same process. The last line reports the exit status of the process.</p>' +
      '<p>To see the interpreter name while a long script runs, use <code>ps -o args</code> in a second terminal, which shows the command line that the kernel built. strace writes its report to standard error, so use <code>2&gt;&amp;1</code> when you pipe the output to another command. The report is the most direct evidence of what the kernel did, and it is worth reading once.</p>' +
      '</div>',
    keyTakeaways: [
      "A script is started by execve, which replaces the process image without changing the PID, and the kernel script loader handles files that begin with #!.",
      "The kernel passes the interpreter, at most one optional argument, the script path, and the remaining arguments to the interpreter.",
      "A shebang such as #!/usr/bin/env bash -e fails on Linux, because the whole rest of the line becomes one argument.",
      "A file with no shebang returns ENOEXEC from execve, so bash runs it itself, while a missing path or missing execute bit produces statuses 127 and 126."
    ],
    furtherReading: [
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "strace(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/strace.1.html" },
      { title: "Bash Reference Manual: Command Execution Environment", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "build-cli-todo-app": {
    title: "Build: A Command-Line Todo App",
    intuition: "<p>This build combines the units of this module into one tool. You will write todo.sh, a small command-line task list. It takes subcommands, stores its tasks in a plain text file, and reports each outcome with an exit status that other scripts can test. The tool is short on purpose. Its value lies in the decisions: how the first argument selects the work, how the file is read back, and what each failure looks like to the caller.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>The script is named <code>todo.sh</code>. It keeps its tasks in one plain text file, one task per line. The file is named by the <code>TODO_FILE</code> environment variable, and it defaults to <code>todo.txt</code> in the current directory. The script takes one subcommand as its first argument.</p>' +
      '<p>The <code>add</code> subcommand takes one or more words and appends them to the file as a single line, with the words joined by single spaces. The <code>list</code> subcommand prints each task as a number, a period, a space, and the task text, numbered from 1. When the file does not exist, list prints nothing and exits with status 0. The <code>done</code> subcommand takes a task number, removes that task from the file, and prints <code>removed:</code> followed by the task text.</p>' +
      '<p>Errors follow the conventions from the exit codes unit. A missing or unknown subcommand, or a bad argument to done, prints a usage line to standard error and exits with status 2. A done with a number that has no task prints a message to standard error and exits with status 1.</p>' +
      '<h2>Design decisions</h2>' +
      '<p>The first argument is read into a variable, and then shifted off, so that the rest of the arguments are the subcommand arguments. A case statement dispatches on the subcommand, and its default branch prints usage. This is the same structure as the classify example in the if and case unit, and it keeps every subcommand in one place.</p>' +
      '<p>The file is read with a while loop that uses read with the -r option and an empty IFS, so each line comes back unchanged. The loop numbers the lines as it prints them. Removing a task uses sed with the line number, which deletes exactly that line. Because the task numbers in list come from the file itself, the numbers stay consistent with what done removes.</p>' +
      '<p>The number given to done is checked with a regular expression that accepts only a positive whole number. Anything else is a usage error. Asking sed for a line past the end prints nothing, so an empty result means that no such task exists.</p>' +
      '<h2>The reference solution</h2>' +
      '<p>The script below implements the specification in about two dozen lines. Read it from top to bottom, and match each part to the specification. It is one possible design, and you can rewrite it in other ways as long as the behavior and the exit statuses stay the same.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\n# Usage: todo.sh add TEXT... | list | done N\nset -u\nfile=${TODO_FILE:-todo.txt}\nusage() { echo "usage: todo.sh add TEXT... | list | done N" &gt;&amp;2; exit 2; }\ncmd=${1:-}\n[ $# -gt 0 ] &amp;&amp; shift\ncase $cmd in\n  add)\n    [ $# -gt 0 ] || usage\n    printf \'%s\\n\' "$*" &gt;&gt; "$file" ;;\n  list)\n    [ -f "$file" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf \'%d. %s\\n\' "$n" "$line"\n    done &lt; "$file" ;;\n  done)\n    [[ ${1:-} =~ ^[1-9][0-9]*$ ]] || usage\n    text=$(sed -n "${1}p" "$file" 2&gt;/dev/null)\n    [ -n "$text" ] || { echo "no task $1" &gt;&amp;2; exit 1; }\n    sed -i "${1}d" "$file"\n    echo "removed: $text" ;;\n  *) usage ;;\nesac</code></pre>' +
      '<p>The top of the script sets the file name with a default and defines a usage function that exits with status 2. The first argument is saved in <code>cmd</code>, and the shift removes it when there are other arguments. The case statement then handles add, list, and done, and the last branch sends everything else to usage.</p>' +
      '<h2>Why the file format is plain text</h2>' +
      '<p>A plain text file with one task per line works with the tools from earlier modules. A user can open it in an editor, search it with grep, or count the tasks with wc. The script needs no database and no special parser. The cost is that the file has no ids, so the number a task has depends on its position. For a small list that trade is fine, and the specification makes the behavior explicit.</p>' +
      '<h2>Testing the script</h2>' +
      '<p>Test the script with a temporary file, so that your real list is not affected. Set TODO_FILE to a path in /tmp, add two tasks, list them, remove one, and list again. Then run each error case and check its status with echo $?. The no-argument case, an unknown subcommand, done with a number that does not exist, and done with a word should each produce a message on standard error and a status that matches the specification.</p>' +
      '<p>The lab for this build asks you to write the script in three steps. The first step covers add and list, the second adds done, and the third adds the error behavior. Each step has its own check, so you can see which part of the specification is still missing.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Once the basic tool works, add a subcommand that prints only the count of tasks, or make list accept a substring and print only the matching lines. Each extension reuses a unit of this module: arguments, tests, loops, read, and exit statuses. Treat the build as a place to combine what you have learned, and keep each change small enough that you can test it on its own.</p>' +
      '</div>',
    keyTakeaways: [
      "A small command-line tool is a dispatch on the first argument, with one branch per subcommand and a default branch that prints usage.",
      "Plain text storage works well for small lists, and a while read loop with -r and an empty IFS returns each line unchanged.",
      "Consistent exit statuses, with 2 for usage errors and 1 for a missing task, let other scripts react to the result without parsing text.",
      "Testing with a temporary TODO_FILE keeps the real data untouched while you check each subcommand and error case."
    ],
    furtherReading: [
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  }
});
