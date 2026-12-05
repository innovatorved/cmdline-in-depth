window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m08"] = Object.assign(window.MODULE_CONTENT["m08"] || {}, {
  "order-of-shell-expansions": {
    title: 'The Order of Shell Expansions',
    intuition: '<p>Bash does not expand a command line in one pass. It runs a fixed series of passes, and each pass works only on what the previous pass produced. Once you know that order, results that look strange, such as a brace range that refuses to expand or a glob that matches files you did not expect, stop being mysterious. Think of an assembly line where every station has one job and receives whatever the station before it handed over.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>One line, many passes</h2>\n' +
      '<p>When you press Enter, bash reads the line, splits it into words, and then transforms those words before it runs anything. The transformations are called <em>expansions</em>. The bash manual lists them in a specific order, and the order matters because the output of one step becomes the input of the next. The main steps, in the order bash performs them, are brace expansion, tilde expansion, parameter and variable expansion, arithmetic expansion, command substitution, word splitting, filename expansion (globbing), and finally quote removal.</p>\n' +
      '<p>Some of these steps happen in the same pass. Parameter expansion, arithmetic expansion, and command substitution are performed together, from left to right across the word. Process substitution, written as <code>&lt;(command)</code>, is also handled in that group. The important point is that the sequence has a shape: text is rewritten first, values are inserted second, the result is split into words third, and pattern matching against file names comes after that.</p>\n' +
      '<h2>Brace expansion runs first</h2>\n' +
      '<p>Brace expansion is purely textual. Bash rewrites <code>a{x,y}b</code> as <code>axb ayb</code> before it looks at any <code>$</code> sign. That ordering surprises people who try to build a numeric range from a variable. Set <code>x=5</code>, then ask for <code>{1..$x}</code>. The brace step sees a range whose end point is not a number, so it leaves the word alone. Only later does the parameter step replace <code>$x</code> with 5, which leaves the literal text <code>{1..5}</code> on the screen.</p>\n' +
      '<pre><code class="language-bash">x=5\n' +
      'echo {1..$x}\n' +
      'echo {1..5}</code></pre>\n' +
      '<pre><code class="language-text">{1..5}\n' +
      '1 2 3 4 5</code></pre>\n' +
      '<p>If you need a variable range, use a C-style loop or <code>seq</code> instead. The brace step is convenient for literal lists such as <code>mkdir logs/{2024,2025}</code>, where every alternative is known while you type.</p>\n' +
      '<h2>Tilde expansion comes next</h2>\n' +
      '<p>Tilde expansion is the step right after braces. A tilde at the start of a word, followed by nothing or by a user name, is replaced with a home directory. A bare <code>~</code> becomes the value of <code>HOME</code>, and <code>~/notes</code> becomes that directory with <code>/notes</code> appended. The lookup is done during this step, so the expansion uses the value that <code>HOME</code> has when the line runs, not the value it had when the shell started. A tilde that is quoted, such as <code>"~"</code>, is left alone, and a tilde in the middle of a word is not an expansion at all.</p>\n' +
      '<pre><code class="language-bash">echo ~\n' +
      'echo "~"\n' +
      'echo ~/notes</code></pre>\n' +
      '<pre><code class="language-text">/workspace\n' +
      '~\n' +
      '/workspace/notes</code></pre>\n' +
      '<p>Tilde expansion is also a good example of why the order matters. Because it runs before parameter expansion, a value such as <code>\'~/notes\'</code> stored in a variable is not turned into a home path when you read it back with <code>echo $d</code>. Bash does expand a tilde that appears in an assignment, such as <code>d=~/notes</code>, because it handles that case at assignment time. Keep the tilde at the start of a literal word and let the rest of the path come from quoted variables.</p>\n' +
      '<h2>Parameters, then word splitting</h2>\n' +
      '<p>Parameter expansion returns the value of a variable, but the value itself is not checked for spaces at that moment. Splitting happens later, and it applies only to unquoted results. Set <code>dir</code> to a value with a space and compare two versions of the same <code>printf</code> call.</p>\n' +
      '<pre><code class="language-bash">dir=\'my docs\'\n' +
      'printf \'[%s]\\n\' $dir\n' +
      'printf \'[%s]\\n\' "$dir"</code></pre>\n' +
      '<pre><code class="language-text">[my]\n' +
      '[docs]\n' +
      '[my docs]</code></pre>\n' +
      '<p>The unquoted <code>$dir</code> produced two words, because the value contained a space and the space is one of the default separators. The quoted version kept a single word. The same reasoning explains why a variable that holds a pattern can be used to select files without any special syntax.</p>\n' +
      '<h2>Globbing sees the result of the earlier steps</h2>\n' +
      '<p>Filename expansion is the last of the rewriting steps. It looks at unquoted words that contain <code>*</code>, <code>?</code>, or <code>[</code> and replaces them with the matching names in the current directory. Because parameter expansion came earlier, a pattern stored in a variable is matched exactly like a pattern typed on the line.</p>\n' +
      '<pre><code class="language-bash">pattern=\'*.txt\'\n' +
      'echo $pattern\n' +
      'echo "$pattern"</code></pre>\n' +
      '<p>The first <code>echo</code> prints the names of the text files in the current directory. The second prints the literal characters <code>*.txt</code>, because quoting stops filename expansion. If no file matches, bash leaves the unquoted pattern as it is, unless the <code>nullglob</code> option is set.</p>\n' +
      '<div class="mermaid">flowchart TB\n' +
      '  line["Input line"] --&gt; brace["Brace expansion"]\n' +
      '  brace --&gt; tilde["Tilde expansion"]\n' +
      '  tilde --&gt; param["Parameter, arithmetic, command substitution"]\n' +
      '  param --&gt; split["Word splitting on IFS"]\n' +
      '  split --&gt; glob["Filename expansion"]\n' +
      '  glob --&gt; quote["Quote removal"]\n' +
      '  quote --&gt; run["Command runs with argument list"]</div>\n' +
      '<h2>Expansion happens once per word</h2>\n' +
      '<p>A subtle consequence of the order is that each expansion produces its result from the original word, not from the output of the expansion that ran just before it on the same word. Bash does not run a text through every step repeatedly until nothing changes. A command substitution that prints a brace pattern does not get brace-expanded afterward, and a variable whose value looks like {a,b} is not brace-expanded when you read it back. Those values do reach the later steps, which is why a variable holding a glob pattern is still matched against file names. Each step has one chance to act on the word that reaches it, and that is why the order can be learned as a short list.</p>\n' +
      '<h2>Quote removal is the last step</h2>\n' +
      '<p>After every expansion has finished, bash removes the quote characters that were typed in the original line. That is why <code>echo "a"\'b\'</code> prints <code>ab</code>. The rule has a subtle edge. Quote removal applies to quote characters that appeared in the input, not to quote characters that arrived inside a variable value. Consider this case.</p>\n' +
      '<pre><code class="language-bash">q=\'"x"\'\n' +
      'echo $q\n' +
      'echo "$q"</code></pre>\n' +
      '<pre><code class="language-text">"x"\n' +
      '"x"</code></pre>\n' +
      '<p>Both lines print the quote marks, because they came from the value of <code>q</code>, not from the original text of the line. Bash only removed the quotes that the reader typed.</p>\n' +
      '<h2>Reading a whole line</h2>\n' +
      '<p>Put the steps together with one more example. Set <code>n=2</code> and run <code>echo item{1..2}-$n.log</code>. Brace expansion first turns the word into two words, <code>item1-$n.log</code> and <code>item2-$n.log</code>. Parameter expansion then fills in the value of <code>n</code> in each word. Splitting and globbing find nothing special, and the command prints <code>item1-2.log item2-2.log</code>. Reading the line in this order is the reliable way to predict bash, and it is also how you debug a surprising result: run the same line with <code>set -x</code>, or with <code>echo</code> in front of it, and look at the words that bash actually passes to the command.</p>\n' +
      '<p>A practical habit follows from this order. If a word must stay exactly as typed, quote it. If a word must become several arguments, leave it unquoted and make sure the separators are the ones you intend. The rest of this module returns to each step in detail, starting with the variable forms and then the command substitution that produces values.</p>\n' +
      '</div>\n',
    keyTakeaways: ['Bash applies expansions in a fixed order: brace, tilde, parameter and arithmetic with command substitution, word splitting, filename expansion, then quote removal.', 'Brace expansion is textual and happens before any variable is read, so {1..$x} does not form a range.', 'Word splitting and globbing apply only to unquoted results, including values stored in variables.', 'Quote removal only strips quote characters that were typed in the original line, not those that came from a value.'],
    furtherReading: [{ title: 'Bash manual: Shell Expansions', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Word Expansions', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "variable-and-parameter-expansion": {
    title: 'Variable & Parameter Expansion',
    intuition: '<p>A dollar sign followed by a name is the simplest expansion, but the braced form <code>${name}</code> is a small programming language. It can supply defaults, trim prefixes and suffixes, measure length, and rewrite text, all without calling an external program. Learning the handful of operators turns many <code>sed</code> and <code>cut</code> pipelines into a single line of shell.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>Plain and braced forms</h2>\n' +
      '<p>The expansion <code>$name</code> is replaced by the value of the variable <code>name</code>. The braces, as in <code>${name}</code>, mark where the name ends. You need them when text follows the name directly, because <code>$names</code> refers to a variable called <code>names</code>, not to <code>name</code> followed by an s. The braces are also required for the operators that come later in this lesson. If a variable is unset, both forms expand to an empty string, unless the shell is set to treat unset variables as errors with <code>set -u</code>.</p>\n' +
      '<pre><code class="language-bash">file=report\n' +
      'echo "${file}_v2.txt"\n' +
      'echo "$file_v2.txt"</code></pre>\n' +
      '<pre><code class="language-text">report_v2.txt\n' +
      '.txt</code></pre>\n' +
      '<p>The second line printed <code>.txt</code> because bash looked for a variable named <code>file_v2</code>, which does not exist. Braces are cheap insurance, and many style guides recommend them whenever a variable sits next to other text.</p>\n' +
      '<h2>Defaults and assignments</h2>\n' +
      '<p>The operators <code>${name:-word}</code>, <code>${name:=word}</code>, <code>${name:+word}</code>, and <code>${name:?message}</code> test whether a variable is unset or empty. The colon makes the test cover both cases. Without the colon, only an unset variable counts. The first form uses <code>word</code> when the variable is empty or unset, and leaves the variable alone. The second does the same and also assigns <code>word</code> to the variable. The third does the opposite: it produces <code>word</code> only when the variable has a non-empty value. The fourth stops with an error message when the variable is empty or unset, and it is a good way to make a script refuse to run without a required setting.</p>\n' +
      '<pre><code class="language-bash">name=\'\'\n' +
      'echo "${name:-guest}"\n' +
      'echo "${name:=guest}"\n' +
      'echo "$name"</code></pre>\n' +
      '<pre><code class="language-text">guest\n' +
      'guest\n' +
      'guest</code></pre>\n' +
      '<p>The first line used the default but did not change <code>name</code>. The second line assigned the default, so the third line shows the new value. Use <code>:-</code> for a fallback in a read-only context, and reserve <code>:=</code> for variables you intend to set.</p>\n' +
      '<h2>Trimming prefixes and suffixes</h2>\n' +
      '<p>The pattern operators remove text from the start or the end of a value. <code>${file#pattern}</code> removes the shortest match from the start, and <code>${file##pattern}</code> removes the longest match. <code>${file%pattern}</code> and <code>${file%%pattern}</code> do the same from the end. The patterns use the filename-style syntax from the previous lesson, so <code>*</code> means any run of characters.</p>\n' +
      '<p>The most common use is splitting a path. The pattern <code>*/</code> matches everything up to the last slash when you use the longest form, so <code>${path##*/}</code> is the base name. The pattern <code>.*</code> matches from a dot to the end, so the shortest suffix form <code>${path%.*}</code> removes only the final extension.</p>\n' +
      '<pre><code class="language-bash">path=/var/log/report.final.txt\n' +
      'echo "${path##*/}"\n' +
      'echo "${path%.*}"\n' +
      'echo "${path%%.*}"</code></pre>\n' +
      '<pre><code class="language-text">report.final.txt\n' +
      '/var/log/report.final\n' +
      '/var/log</code></pre>\n' +
      '<p>The last line shows the difference between the short and long forms. Removing the longest suffix that starts with a dot deleted everything from the first dot onward, which in this path is the start of <code>.final.txt</code>. Decide which one you want before you write the expansion.</p>\n' +
      '<h2>Defaults in a real script</h2>\n' +
      '<p>The default and error forms earn their place at the top of a script. Suppose a backup script needs a destination, and the user may supply it through the environment. The line <code>dest=${BACKUP_DIR:-/workspace/backups}</code> gives the script a sensible value without an <code>if</code> statement. The line <code>: ${BACKUP_DIR:?set BACKUP_DIR first}</code> does the opposite: it checks the value and stops with the message when the value is missing. The leading colon is a no-op command, so the expansion is evaluated only for its side effect. Use the error form for settings that have no reasonable default, because a clear message at the top of a script is much easier to debug than a failure three commands later.</p>\n' +
      '<p>The assign form, <code>${name:=word}</code>, is useful for the same purpose when you want the value to persist for the rest of the script. Use it sparingly. Each time it runs, the variable changes, and a reader has to track where that change happened. Setting the default on a separate line is usually clearer.</p>\n' +
      '<h2>The alternate-value operator</h2>\n' +
      '<p>The fourth form, <code>${name:+word}</code>, is the inverse of the default. It produces <code>word</code> only when <code>name</code> is set and not empty, and it produces nothing otherwise. Scripts use it to add an optional flag. The line <code>echo "tool${verbose:+ --verbose}"</code> adds the flag when <code>verbose</code> has a value and leaves the command unchanged when it does not. Because the substituted text is inside double quotes, the leading space is kept, so the flag is separated from the command name.</p>\n' +
      '<h2>Length, slicing, and replacement</h2>\n' +
      '<p><code>${#name}</code> gives the number of characters in the value. <code>${name:offset:length}</code> returns a substring, with the offset counted from zero. A negative offset must be separated from the colon by a space, as in <code>${name: -3}</code>. <code>${name/pattern/replacement}</code> replaces the first match, and the doubled slash replaces every match. These forms cover much of what <code>cut</code> and a one-line <code>sed</code> would otherwise do, and they run without starting a process.</p>\n' +
      '<pre><code class="language-bash">s=\'banana\'\n' +
      'echo "${#s}"\n' +
      'echo "${s:2:3}"\n' +
      'echo "${s/an/AN}"\n' +
      'echo "${s//an/AN}"</code></pre>\n' +
      '<pre><code class="language-text">6\n' +
      'nan\n' +
      'bANana\n' +
      'bANANa</code></pre>\n' +
      '<h2>Case conversion</h2>\n' +
      '<p>Bash 4 and later can change case inside an expansion. <code>${name^}</code> uppercases the first character, <code>${name^^}</code> uppercases everything, and <code>${name,,}</code> lowercases everything. These operators do not change the variable itself. They only change the text produced by the expansion, so assign the result if you need to keep it.</p>\n' +
      '<h2>Where the forms stop</h2>\n' +
      '<p>Parameter expansion works on one value at a time. It does not loop, it cannot modify several variables at once, and it does not understand regular expressions. For arrays and for prefix matching of variable names, the syntax grows more elaborate, and a later module covers arrays. When a transformation needs a real regular expression or several passes over a file, a tool such as <code>sed</code> or <code>awk</code> is still the right choice. The rule of thumb is simple: if the job is to read one value and produce a modified version of it, use parameter expansion, because it is faster and avoids quoting problems in a pipe.</p>\n' +
      '</div>\n',
    keyTakeaways: ['Braces mark the end of a variable name, which matters when text follows it directly, as in ${file}_v2.txt.', 'The colon in ${name:-word} makes the test cover both unset and empty values; without it, only unset counts.', '${path##*/} gives the base name and ${path%.*} removes the last extension.', '${#name}, ${name:offset:length}, and the slash forms slice and replace text without starting another program.'],
    furtherReading: [{ title: 'Bash manual: Shell Parameter Expansion', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Parameter Expansion', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "command-substitution": {
    title: 'Command Substitution',
    intuition: '<p><code>$(command)</code> runs a command and replaces itself with the text the command printed. It is how a script turns the output of one program into a value for another. The idea is simple, but the details decide whether the result is correct: trailing newlines disappear, quoting decides how the text is split, and the substitution runs in a subshell that cannot change your variables.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>Capturing output into a value</h2>\n' +
      '<p>The form <code>$(command)</code> runs <code>command</code> in a subshell, collects everything it writes to standard output, and places that text where the substitution appeared. Standard error is not captured. It still goes to your terminal, so warnings remain visible while the value is being built. The older backtick form, written with a pair of backtick characters around the command, does the same job. Prefer the <code>$(...)</code> form. It nests cleanly, and it does not need escaping when the inner command has its own quotes.</p>\n' +
      '<pre><code class="language-bash">here=$(pwd)\n' +
      'echo "You are in $here"\n' +
      'echo "Parent is $(basename "$(dirname "$here")")"</code></pre>\n' +
      '<pre><code class="language-text">You are in /workspace\n' +
      'Parent is /</code></pre>\n' +
      '<p>The second line nests one substitution inside another. Bash evaluates the innermost command first, then the outer one, which is the natural reading order. Notice that the inner double quotes protect the path from splitting while the outer substitution runs.</p>\n' +
      '<h2>Multi-line output</h2>\n' +
      '<p>Newlines in the middle of a result are kept. Only the trailing ones are removed. That makes multi-line output usable, but only if the substitution is quoted. An unquoted substitution is split at spaces, tabs, and newlines alike, so the line structure disappears. The example below stores two lines and then prints the value twice. The first <code>echo</code> loses the line break because splitting turned the newline into a space. The second keeps it because the quotes preserved the value as one word.</p>\n' +
      '<pre><code class="language-bash">x=$(printf \'a\\nb\\n\')\n' +
      'echo $x\n' +
      'echo "$x"</code></pre>\n' +
      '<pre><code class="language-text">a b\n' +
      'a\n' +
      'b</code></pre>\n' +
      '<p>When you need to process each line, a substitution is the wrong tool. Redirect the command into a loop with <code>while read</code>, or read the lines into an array. The substitution is best for a single value, and it is most reliable when every use of it is quoted.</p>\n' +
      '<h2>Trailing newlines are removed</h2>\n' +
      '<p>Bash removes every trailing newline from the captured text. Internal newlines are kept, but the ones at the end disappear, so a value that ends in a line break is not preserved exactly. This is convenient for values such as a single word, and it is a trap for files whose exact final newline matters. The command below prints the value inside brackets, which makes the removal visible.</p>\n' +
      '<pre><code class="language-bash">name=$(printf \'Ada\\n\\n\')\n' +
      'printf \'[%s]\\n\' "$name"</code></pre>\n' +
      '<pre><code class="language-text">[Ada]</code></pre>\n' +
      '<p>If you need the exact bytes of a command\'s output, redirect that output to a file instead of capturing it in a variable. The file keeps every byte, and you can read it back with a tool that does not strip anything.</p>\n' +
      '<h2>Quoting controls splitting</h2>\n' +
      '<p>An unquoted substitution behaves like an unquoted parameter. Its result is split into words at the characters in <code>IFS</code>, and each word is then subject to filename expansion. A quoted substitution stays one word. The rule is the same one you saw in the expansion order lesson, applied to output from a command rather than a variable.</p>\n' +
      '<p>For a file name stored in a variable, always quote the substitution when you use it as an argument. Otherwise a name with spaces will become several arguments, and a name that contains a star may match other files. Quoting is inexpensive and prevents an entire category of bugs.</p>\n' +
      '<h2>Substitutions run in a subshell</h2>\n' +
      '<p>Each substitution runs in a child copy of the shell. Anything the command changes in that copy is lost when it finishes. This matters when you try to set a variable inside the substitution. The next example shows that the outer variable is unchanged.</p>\n' +
      '<pre><code class="language-bash">v=1\n' +
      'out=$(v=2; echo "inner sees $v")\n' +
      'echo "$out"\n' +
      'echo "outer sees $v"</code></pre>\n' +
      '<pre><code class="language-text">inner sees 2\n' +
      'outer sees 1</code></pre>\n' +
      '<p>Working with the status of a substitution is also different from working with a plain command. In an assignment such as <code>x=$(false)</code>, the exit status of the assignment is the exit status of the substitution, so <code>echo $?</code> prints 1. A common mistake is <code>export x=$(false)</code>. The <code>export</code> builtin succeeds, so the failure is hidden. Declare the variable first, then assign it on a separate line when the status matters.</p>\n' +
      '<h2>A bash shortcut for reading files</h2>\n' +
      '<p>Bash has a special form, <code>$(&lt; file)</code>, that reads a file into a substitution without running <code>cat</code>. It is faster, and it is useful in scripts that read one file repeatedly. The form is a bash feature, so a script that must run under a strict POSIX shell should use <code>$(cat file)</code> instead. Like the other substitutions, it still removes trailing newlines.</p>\n' +
      '<h2>Substitutions in tests and loops</h2>\n' +
      '<p>Command substitutions are most useful inside tests and loops, where they replace a temporary file. The test <code>[ "$(wc -l &lt; notes.txt)" -gt 2 ]</code> is true when the file has more than two lines, and it never creates a file on disk. Always quote the substitution inside a test, because an empty result would otherwise remove an argument and produce a confusing syntax error. Inside a loop, a substitution can feed a list of values to the loop header. Remember that the loop header is subject to word splitting, so names with spaces need a different approach, which the filename lesson covers.</p>\n' +
      '<pre><code class="language-bash">count=$(wc -l &lt; notes.txt)\n' +
      'if [ "$count" -gt 2 ]; then\n' +
      '  echo "more than two lines"\n' +
      'fi</code></pre>\n' +
      '<pre><code class="language-text">more than two lines</code></pre>\n' +
      '<h2>Choosing between capture and redirection</h2>\n' +
      '<p>Capture a value when the result is short and you will use it several times in a script, such as a count, a path, or a version string. Redirect to a file when the output is large, binary, or needs to be exact. A pipeline is often clearer than either: <code>wc -l &lt; notes.txt</code> produces only the number, and that number is easy to store. The rest of this module returns to substitutions when it discusses arithmetic and word splitting, which both depend on the value the substitution produces.</p>\n' +
      '</div>\n',
    keyTakeaways: ['The substitution $(command) replaces itself with the standard output of the command, but standard error still goes to the terminal.', 'Trailing newlines are removed from the captured text, so the value is not always byte-for-byte identical to the output.', 'An unquoted substitution is word split and globbed like an unquoted parameter, so quote it when you need one argument.', 'Substitutions run in a subshell, so variables set inside them do not change the outer shell.'],
    furtherReading: [{ title: 'Bash manual: Command Substitution', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Command Substitution', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "arithmetic-expansion": {
    title: 'Arithmetic Expansion',
    intuition: '<p>The double-parenthesis form <code>$((expression))</code> evaluates integer arithmetic inside bash itself, with no helper program. It is fast, it reads variables by name, and it gives you the C operators you already know. The price is that bash works only with whole numbers, and a few rules about division, bases, and leading zeros will surprise you if you have not seen them before.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>Evaluating an expression</h2>\n' +
      '<p>When bash meets <code>$((</code>, it reads everything up to the matching <code>))</code> as an arithmetic expression. The expression is evaluated, and the decimal result replaces the whole construct. Inside the expression you can write variable names without a dollar sign, which is the main readability advantage over the older <code>expr</code> program. A variable that is unset or empty counts as zero, so an expression can refer to a name before it has been given a value.</p>\n' +
      '<pre><code class="language-bash">echo $(( (7 + 5) * 3 ))\n' +
      'n=4\n' +
      'echo $(( n * n + 1 ))</code></pre>\n' +
      '<pre><code class="language-text">36\n' +
      '17</code></pre>\n' +
      '<p>The arithmetic step is one of the expansions covered in the order lesson. It runs after parameter expansion, so the value of a variable is available by the time the arithmetic is evaluated. Because the result is text again, you can pass it to a command or store it in another variable like any other value.</p>\n' +
      '<h2>Operators you already know</h2>\n' +
      '<p>The operators follow C conventions. You have addition, subtraction, multiplication, division, and remainder. The exponent operator <code>**</code> raises a number to a power. Comparisons such as <code>&lt;</code>, <code>&gt;=</code>, <code>==</code>, and <code>!=</code> produce 1 when they are true and 0 when they are false, so you can use them as numbers. Logical operators, bitwise operators, the conditional operator <code>?:</code>, and the assignment operators such as <code>+=</code> are all available. The increment and decrement operators work too, although in a bare statement they are easier to read with the arithmetic command, which is covered below.</p>\n' +
      '<pre><code class="language-bash">echo $(( 2 ** 10 ))\n' +
      'echo $(( 5 &gt; 3 ))\n' +
      'echo $(( 5 &lt; 3 ))\n' +
      'echo $(( 6 &amp; 3 ))</code></pre>\n' +
      '<pre><code class="language-text">1024\n' +
      '1\n' +
      '0\n' +
      '2</code></pre>\n' +
      '<p>Remember that the comparison results are numbers, not words. The expression <code>$(( 5 &gt; 3 ))</code> prints 1, and a script can add it to a total without any test command.</p>\n' +
      '<h2>Division and remainder truncate toward zero</h2>\n' +
      '<p>Integer division discards the fraction. The result is rounded toward zero, not down toward negative infinity. So <code>$(( 17 / 5 ))</code> is 3, and <code>$(( -7 / 2 ))</code> is -3, not -4. The remainder follows the sign of the dividend, so <code>$(( -7 % 3 ))</code> is -1. Those rules match C, and they are the reason a floor-style calculation must be written by hand when negative numbers can appear. Dividing by zero is an error, and bash reports it and stops the expansion. Test the divisor first in a script that might receive zero.</p>\n' +
      '<h2>Bases and leading zeros</h2>\n' +
      '<p>Bash accepts numbers in several bases. The form <code>base#digits</code> reads digits in that base, so <code>16#ff</code> is 255 and <code>2#1010</code> is 10. A number that starts with a zero is read as octal, which is a trap for values such as dates and zero-padded counters. The expression <code>$(( 010 ))</code> is 8, not 10. Bash also accepts the prefix <code>0x</code> for hexadecimal, so <code>$(( 0x1f ))</code> is 31. When you format numbers that have leading zeros, write them in a form that is not read as octal, or use the base prefix explicitly.</p>\n' +
      '<pre><code class="language-bash">echo $(( 16#ff )) $(( 010 )) $(( 0x1f ))</code></pre>\n' +
      '<pre><code class="language-text">255 8 31</code></pre>\n' +
      '<h2>The arithmetic command</h2>\n' +
      '<p>When an arithmetic expression is the whole command, use double parentheses without the leading dollar sign. The command exits with status 0 when the result is nonzero, and with status 1 when the result is zero. That makes it a natural condition in an <code>if</code> statement or with <code>&amp;&amp;</code>. The arithmetic command can also assign variables and change them with increment operators, which avoids the dollar sign on the left side of an assignment.</p>\n' +
      '<pre><code class="language-bash">i=0\n' +
      '(( i++ ))\n' +
      '(( i &lt; 3 )) &amp;&amp; echo "still small: $i"</code></pre>\n' +
      '<pre><code class="language-text">still small: 1</code></pre>\n' +
      '<h2>Arithmetic in a loop</h2>\n' +
      '<p>The most common use of arithmetic expansion is a counter or a running total inside a loop. Because the expansion is performed by the shell, the loop does not start any process for each addition. The example below adds three numbers from a list and prints the total, and it shows that the variables inside the expression are read by name without any dollar sign on the left side of the assignment.</p>\n' +
      '<pre><code class="language-bash">total=0\n' +
      'for n in 1 2 3; do\n' +
      '  total=$(( total + n ))\n' +
      'done\n' +
      'echo "$total"</code></pre>\n' +
      '<pre><code class="language-text">6</code></pre>\n' +
      '<p>The line <code>total=$(( total + n ))</code> has the dollar sign only on the outside of the expansion. Inside the parentheses, both names refer to the current values. If you forget the outer assignment and write only the expression, nothing is stored and the total never changes, which is a quiet bug that the lab for this lesson can help you avoid.</p>\n' +
      '<h2>Compared with expr and let</h2>\n' +
      '<p>Older scripts often use the <code>expr</code> program for arithmetic. It is an external command, so each call starts a process, and it needs spaces around every operator and a backslash before the multiplication sign so that the shell does not expand the star as a glob. The equivalent of <code>expr 3 \\* 4</code> is simply <code>$(( 3 * 4 ))</code>. The <code>let</code> builtin is a second option that evaluates an expression without the dollar sign, and it sets its exit status from the last value, which is 1 when that value is zero. Both forms are valid bash, but the arithmetic expansion is the one that reads most clearly in new code.</p>\n' +
      '<h2>What bash arithmetic cannot do</h2>\n' +
      '<p>Bash arithmetic works on integers only, and the largest value is the width of a machine integer. It has no floating-point numbers, so <code>$(( 7 / 2.0 ))</code> is a syntax error. For fractions, reach for a tool such as <code>awk</code>, which is installed in the lab and handles decimal arithmetic. The expansion also does not read files or run commands, so it cannot count lines in a file. Combine it with command substitution when you need a value from outside the shell, such as <code>total=$(( $(wc -l &lt; list.txt) * 2 ))</code>.</p>\n' +
      '<p>The biggest practical advantage is speed. An arithmetic expansion runs inside the shell without starting a process, so a loop that adds a few hundred numbers is quick. Use it whenever the values are integers, and reach for another tool when the values are not.</p>\n' +
      '</div>\n',
    keyTakeaways: ['The construct $(( expression )) evaluates integer arithmetic inside bash, and variables inside it need no dollar sign.', 'Division truncates toward zero, so -7 / 2 is -3, and the remainder takes the sign of the dividend.', 'A leading zero means octal, so $(( 010 )) is 8, while base#digits and 0x prefixes select other bases.', 'The arithmetic command (( ... )) exits 0 for a nonzero result and 1 for zero, which makes it usable as a condition.'],
    furtherReading: [{ title: 'Bash manual: Arithmetic Expansion', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Arithmetic Expansion', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "word-splitting-and-ifs": {
    title: 'Word Splitting & IFS',
    intuition: '<p>After expansion, bash cuts the unquoted results of parameters, command substitutions, and arithmetic into words. The characters that cut the text are listed in a special variable called <code>IFS</code>, the internal field separator. Most scripting bugs with spaces come from splitting that you did not expect, and most of the fixes come from knowing exactly which characters split and which ones do not.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>What gets split</h2>\n' +
      '<p>Word splitting applies to the results of unquoted parameter expansion, command substitution, and arithmetic expansion. It does not apply to literal text that you typed, and it does not apply to anything inside double quotes. Spaces that you type without quotes are separators before any expansion happens, which is why printf \'[%s]\\n\' a  b passes two arguments. Word splitting is a separate step that applies only to the text that expansions produce. The rule matters because it tells you where to look for trouble: an unquoted variable or substitution is the usual suspect.</p>\n' +
      '<pre><code class="language-bash">v=\'a  b\'\n' +
      'printf \'[%s]\\n\' $v\n' +
      'printf \'[%s]\\n\' "$v"\n' +
      'printf \'[%s]\\n\' a  b</code></pre>\n' +
      '<pre><code class="language-text">[a]\n' +
      '[b]\n' +
      '[a  b]\n' +
      '[a]\n' +
      '[b]</code></pre>\n' +
      '<h2>The default separators</h2>\n' +
      '<p>When <code>IFS</code> is unset, bash uses three characters: space, tab, and newline. Any run of those characters separates two fields, and leading or trailing runs produce no empty fields. This is why <code>set -- $v</code> with a value that starts and ends with spaces gives you only the words in the middle. The sequence of whitespace is treated as one separator, so two spaces and six spaces both count as a single break.</p>\n' +
      '<p>The <code>set --</code> builtin is a good way to watch splitting, because it replaces the positional parameters and then <code>$#</code> tells you how many words the expansion produced. The lab for this lesson uses it to count words in both the quoted and unquoted forms.</p>\n' +
      '<h2>Non-whitespace separators make empty fields</h2>\n' +
      '<p>A character in <code>IFS</code> that is not whitespace behaves differently. Each occurrence of such a character ends a field, and two of them in a row produce an empty field between them. Colon-separated values such as <code>PATH</code> rely on this rule, and so do many data formats. The example below sets <code>IFS</code> to a colon for a single command group, so the change does not leak into the rest of the shell.</p>\n' +
      '<pre><code class="language-bash">p=\'a::c\'\n' +
      '( IFS=:; set -- $p; echo "$# [$2]" )</code></pre>\n' +
      '<pre><code class="language-text">3 []</code></pre>\n' +
      '<p>The three fields are <code>a</code>, an empty field, and <code>c</code>. The empty field is the one that often disappears by surprise. A mixed separator such as a colon and a space is also possible, and the whitespace characters in the set collapse while the other separators keep their empty fields.</p>\n' +
      '<h2>Setting IFS for one command</h2>\n' +
      '<p>You rarely need to change <code>IFS</code> for the whole shell. Prefix the assignment to a single command, as in <code>IFS=: read -r a b c</code>, and the change applies only to that command. The <code>read</code> builtin uses <code>IFS</code> to split the line it reads. Pair it with <code>-r</code>, which stops backslashes from being treated as escape characters. The last variable receives whatever is left of the line, so the field boundaries are preserved for the names that come first.</p>\n' +
      '<pre><code class="language-bash">IFS=: read -r user shell rest &lt;&lt;&lt; \'root:x:0:0:root:/root:/bin/bash\'\n' +
      'echo "$user $shell"</code></pre>\n' +
      '<pre><code class="language-text">root x</code></pre>\n' +
      '<h2>Splitting in loops and arguments</h2>\n' +
      '<p>A <code>for</code> loop is one of the most common places where splitting surprises people. The list after <code>in</code> is subject to word splitting, so a variable that holds several words produces several iterations. Quoting the variable inside the list keeps the value as one item, which is usually what you want for a path or a message. The same reasoning applies to the arguments of any command. An unquoted variable that holds a directory name with a space becomes two arguments, and the command may fail or act on the wrong file.</p>\n' +
      '<pre><code class="language-bash">list=\'one two\'\n' +
      'for w in $list; do echo "[$w]"; done\n' +
      'for w in "$list"; do echo "[$w]"; done</code></pre>\n' +
      '<pre><code class="language-text">[one]\n' +
      '[two]\n' +
      '[one two]</code></pre>\n' +
      '<p>Splitting also breaks the <code>test</code> command in a subtle way. If the unquoted variable is empty, it disappears entirely, so <code>[ $x = y ]</code> becomes <code>[ = y ]</code> and the test receives the wrong number of arguments. If the variable holds a space, the test receives extra arguments. Quote the variable in every test, as in <code>[ "$x" = y ]</code>, and the test always receives exactly three words.</p>\n' +
      '<h2>Positional parameters and splitting</h2>\n' +
      '<p>The positional parameters follow the same rules. The quoted form <code>"$@"</code> expands to one word per argument, even when an argument contains spaces, which is why it is the form to use when passing a script\'s arguments on to another command. The quoted <code>"$*"</code> joins all the arguments into one word, separated by the first character of IFS. An unquoted <code>$@</code> or <code>$*</code> is split again, so the arguments that held spaces are broken apart. The rule of thumb is to write <code>"$@"</code> whenever you forward arguments.</p>\n' +
      '<h2>Turning splitting off</h2>\n' +
      '<p>Setting <code>IFS</code> to an empty string disables word splitting entirely. Unquoted expansions then produce one word each, which is convenient but unusual. The more common idiom is the empty assignment in front of <code>read</code>, as in <code>IFS= read -r line</code>. It preserves leading and trailing whitespace in the line, which the default separators would strip. Use it whenever you read a line that might contain significant spaces.</p>\n' +
      '<h2>Splitting and globbing together</h2>\n' +
      '<p>Splitting runs before filename expansion, so a pattern that appears in the value of an unquoted variable is split and then matched. A value such as <code>*.log</code> becomes a list of matching names, and a value with spaces becomes several patterns, each of which is matched separately. Quoting the expansion stops both steps at once, which is a good reason to quote by default. The next lessons show how the same reasoning applies to file names that contain spaces, newlines, or leading dashes.\n' +
      '\n' +
      '<p>A practical habit follows. Look at every unquoted expansion in a script and ask whether it could ever contain a space, a tab, or a newline. If the answer is yes, quote it. If the answer is no, the quotes are harmless, and they make the next reader more confident. Most people find that the quoting habit removes an entire category of failures, and the cost is only a pair of characters.</p></p>\n' +
      '</div>\n',
    keyTakeaways: ['Word splitting applies only to unquoted parameter, command substitution, and arithmetic results, never to typed literal text or to quoted expansions.', 'By default IFS is space, tab, and newline, and runs of those characters act as one separator.', 'A non-whitespace character in IFS makes an empty field each time it appears twice in a row.', 'Prefix IFS to a single read command, and use IFS= read -r to keep leading and trailing spaces.'],
    furtherReading: [{ title: 'Bash manual: Word Splitting', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Field Splitting', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "single-double-and-ansi-c-quotes": {
    title: 'Single, Double & $\'...\' Quotes',
    intuition: '<p>Quotes decide which characters keep their special meaning. Single quotes turn everything off, double quotes turn off only some of the special characters, and the ANSI-C form <code>$\'...\'</code> adds backslash escapes such as tab and newline. Choosing the right one for each argument is most of the work of writing a correct command line.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>Single quotes are literal</h2>\n' +
      '<p>Everything between a pair of single quotes is taken literally. Dollar signs, backslashes, backticks, asterisks, and spaces all lose their special meaning. A single quote cannot appear inside single quotes, even when escaped with a backslash, because the backslash itself is literal there. That single limit is the reason the ANSI-C form and the quoting trick in the escaping lesson exist. Use single quotes for any text that must reach a program unchanged, such as a regular expression, an awk program, or a string that contains dollar signs.</p>\n' +
      '<pre><code class="language-bash">echo \'$HOME is literal\'\n' +
      'echo \'*.txt stays as typed\'</code></pre>\n' +
      '<pre><code class="language-text">$HOME is literal\n' +
      '*.txt stays as typed</code></pre>\n' +
      '<h2>Double quotes keep most expansions</h2>\n' +
      '<p>Double quotes stop word splitting and filename expansion, but they still allow parameter expansion, command substitution, and arithmetic expansion. Inside double quotes, a backslash only has special meaning before a dollar sign, a backtick, a double quote, another backslash, or a newline. Any other backslash is kept. A single quote inside double quotes is an ordinary character. Double quotes are therefore the default for any argument that holds a value, which is why the advice to quote variables appears in almost every shell guide.</p>\n' +
      '<pre><code class="language-bash">name=\'Ada Lovelace\'\n' +
      'echo "Hello, $name"\n' +
      'echo "A single \' is fine here"\n' +
      'echo "a\\tb stays as a backslash and t"</code></pre>\n' +
      '<pre><code class="language-text">Hello, Ada Lovelace\n' +
      'A single \' is fine here\n' +
      'a\\tb stays as a backslash and t</code></pre>\n' +
      '<p>Interactive bash has one more hazard inside double quotes. History expansion can rewrite text that contains an exclamation mark before the command runs, so a password-like string with an exclamation mark may need single quotes when you type it at the prompt. Scripts do not perform history expansion, so the problem appears mainly at the keyboard.</p>\n' +
      '<h2>The ANSI-C form</h2>\n' +
      '<p>The form <code>$\'...\'</code> is a bash extension, sometimes called ANSI-C quoting. Inside it, backslash escapes are processed in the same way as in C. The common ones are <code>\\t</code> for tab, <code>\\n</code> for newline, <code>\\\\</code> for a backslash, and <code>\\\'</code> for a single quote. Hexadecimal escapes such as <code>\\x41</code> and Unicode escapes such as <code>\\u00e9</code> are also accepted. This form is the easiest way to put a tab or newline into an argument, and it is also the answer to the question of how to include a single quote in a string that you want to write with single quotes.</p>\n' +
      '<pre><code class="language-bash">echo $\'col1\\tcol2\'\n' +
      'echo $\'it\\\'s one line\\nand a second\'</code></pre>\n' +
      '<pre><code class="language-text">col1	col2\n' +
      'it\'s one line\n' +
      'and a second</code></pre>\n' +
      '<p>The first line contains a real tab character between the two columns. The second line shows that the escaped quote and the newline are both handled by the ANSI-C rules.</p>\n' +
      '<h2>Adjacent pieces form one word</h2>\n' +
      '<p>Quoting styles can be mixed in one word without spaces. The pieces are joined, and quote removal takes away each set of quote characters. The result is one argument built from literal text, expanded text, and escaped characters. This is convenient for building a single argument from several parts, and it is also the reason some quoting bugs are hard to see. Read the word from left to right, and mark each quote pair as you go.</p>\n' +
      '<pre><code class="language-bash">v=mid\n' +
      'echo \'start-\'"$v"$\'\\tend\'</code></pre>\n' +
      '<pre><code class="language-text">start-mid	end</code></pre>\n' +
      '<h2>The locale form and when to use it</h2>\n' +
      '<p>The form <code>$"..."</code> asks bash to translate the string through the message catalog for the current locale. Scripts that ship translations use it, and without a catalog it behaves exactly like double quotes. You will rarely write it yourself, but it is useful to recognize it when you read other people\'s scripts.</p>\n' +
      '<h2>Mixing quotes in a real command</h2>\n' +
      '<p>Most real commands mix styles, and reading them is a skill of its own. Take a line that searches a log for a value held in a variable, where the log name contains a space. The search pattern needs double quotes so the variable is filled in. The file name needs quotes so the space stays inside one argument. Fixed options such as <code>-n</code> need no quotes at all. Reading the line piece by piece, each quoted region protects exactly what it encloses, and the unquoted pieces are plain words that bash will split at spaces.</p>\n' +
      '<pre><code class="language-bash">code=404\n' +
      'grep -n "status $code" \'access log.txt\'</code></pre>\n' +
      '<p>Writing the line this way keeps the file name and the pattern separate, so a change to one does not affect the other. It is the same discipline that the splitting and globbing lessons described, applied to every argument in the command.</p>\n' +
      '<h2>Quoting inside awk and other programs</h2>\n' +
      '<p>Single quotes are the normal choice for programs that have their own dollar signs, such as an awk script. In <code>awk \'{ print $1 }\'</code>, the single quotes stop bash from expanding <code>$1</code>, so awk receives the field reference it expects. If the same program were written in double quotes, bash would try to expand <code>$1</code> as a positional parameter, which is almost never what you intend. When the program needs a value from a shell variable, close the single quotes around the program and insert the variable with double quotes, a pattern you will see in many real scripts.</p>\n' +
      '<h2>Choosing a quote style</h2>\n' +
      '<p>A simple rule covers most cases. Use single quotes for fixed text that contains special characters, double quotes for any value you need expanded, and the ANSI-C form only when you need an escape such as a tab or newline. When you are unsure, quote with double quotes and read the result with <code>printf \'[%s]\\n\'</code>, which shows exactly where the argument begins and ends. The lab in this lesson asks you to produce three values that each use one of these forms.</p>\n' +
      '</div>\n',
    keyTakeaways: ['Single quotes keep every character literal, but they cannot contain a single quote.', 'Double quotes allow parameter, command, and arithmetic expansion, and they stop word splitting and globbing.', 'The $\'...\' form interprets backslash escapes such as \\t, \\n, and \\\'.', 'Adjacent quoted pieces without spaces form one word, which bash joins before running the command.'],
    furtherReading: [{ title: 'Bash manual: Quoting', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Quoting', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "filenames-with-spaces-and-dashes": {
    title: 'Filenames with Spaces, Newlines & Dashes',
    intuition: '<p>A file name is any sequence of bytes except the slash and the NUL byte, so it may contain spaces, tabs, newlines, quotes, and a leading dash. Shell scripts that treat file names as plain words break on the first unusual name they meet. The fix is a short set of habits: quote every expansion, end option parsing with <code>--</code>, and pass names between programs as NUL-terminated records rather than lines.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>Why names are harder than they look</h2>\n' +
      '<p>People think of a file name as a word, but the kernel does not. On Linux, a name is any byte string that does not contain a slash or a NUL byte. The name <code>my notes.txt</code> has a space, <code>report (final).pdf</code> has parentheses, and a name can even contain a newline. A program that splits its input on whitespace will see these names as several names, and a program that reads options will see a name that begins with a dash as an option. Both mistakes come from treating file names as text that the shell has already cleaned up for you.</p>\n' +
      '<p>Consider the simplest task: remove a file called <code>-draft.txt</code>. Typing <code>rm -draft.txt</code> fails, because <code>rm</code> reads the dash as the start of an option cluster and finds letters it does not know. The reliable answer is the end-of-options marker, a pair of dashes on a line by itself.</p>\n' +
      '<pre><code class="language-bash">touch -- -draft.txt\n' +
      'rm -- -draft.txt</code></pre>\n' +
      '<p>Every standard utility follows the convention that <code>--</code> ends option parsing, so anything after it is a file name, even if it begins with a dash. Use it with <code>rm</code>, <code>mv</code>, <code>cp</code>, <code>touch</code>, <code>ls</code>, and any program that accepts files. A relative alternative is to prefix the name with <code>./</code>, which also prevents the leading dash from being read as an option.</p>\n' +
      '<h2>Always quote expansions</h2>\n' +
      '<p>The main defense against spaces is quoting. An unquoted variable is split at spaces, tabs, and newlines, and each piece becomes an argument. A quoted variable stays one argument. The difference shows up immediately with a name that has a space.</p>\n' +
      '<pre><code class="language-bash">f=\'my notes.txt\'\n' +
      'touch "$f"\n' +
      'ls -l $f\n' +
      'ls -l "$f"</code></pre>\n' +
      '<p>The unquoted <code>ls</code> asks for two files, <code>my</code> and <code>notes.txt</code>, and reports that the first does not exist. The quoted form asks for the one file you meant. Quote every variable and every command substitution that holds a path, and you will avoid most of these failures without thinking about them.</p>\n' +
      '<h2>Globs are safe, output parsing is not</h2>\n' +
      '<p>Filename expansion is not affected by spaces. A pattern such as <code>*.txt</code> expands into a list of names, and each name becomes one argument, even if it contains spaces. That makes <code>for f in *.txt</code> a safe way to loop over the files in the current directory, because the loop variable receives each name whole. The trouble starts when you pipe <code>ls</code> into a loop, because the output of <code>ls</code> is text in which names are separated by newlines. A name that contains a newline breaks the loop into two names, and nothing in the output tells you so.</p>\n' +
      '<p>For a full listing that must handle any name, do not parse <code>ls</code>. Ask <code>find</code> to print each name followed by a NUL byte, and read those records in a loop. The NUL byte cannot appear in a file name, so it is an unambiguous separator.</p>\n' +
      '<pre><code class="language-bash">find . -maxdepth 1 -type f -print0 |\n' +
      'while IFS= read -r -d \'\' f; do\n' +
      '  printf \'[%s]\\n\' "$f"\n' +
      'done</code></pre>\n' +
      '<p>The pieces of this idiom each do one job. The <code>-print0</code> option makes <code>find</code> emit NUL separators. The <code>-d \'\'</code> option tells <code>read</code> to stop at a NUL. The empty <code>IFS=</code> preserves leading and trailing spaces, and <code>-r</code> keeps backslashes as they are. Learn the whole pattern once, because it is the right tool whenever the names are not under your control.</p>\n' +
      '<h2>Names with newlines</h2>\n' +
      '<p>A name with a newline is rare, but it appears in downloaded archives, and it is the case that exposes line-based scripts. You can create one with the ANSI-C form, which the quoting lesson introduced. Once the file exists, <code>ls</code> shows a question mark or a visible escape depending on the terminal, and a line-based loop would process two broken names. The NUL-separated loop above handles it correctly, because the newline is just another byte inside the record.</p>\n' +
      '<pre><code class="language-bash">touch $\'new\\nline.txt\'\n' +
      'ls -b</code></pre>\n' +
      '<p>The <code>-b</code> option of <code>ls</code> escapes unprintable characters, so the output shows the newline as a backslash sequence. That display is for humans. Scripts should never use the displayed form as a file name.</p>\n' +
      '<h2>Moving and copying safely</h2>\n' +
      '<p>When you move a file, quote both names and put <code>--</code> before them. Without the marker, a source name that begins with a dash would be read as an option, and a missing quote would split the name. A clean form is <code>mv -- "$src" "$dst"</code>. If the destination might already exist, check first with a test, because <code>mv</code> silently overwrites a regular file by default. The rename script in this module does exactly that check before it moves anything. Keep in mind that a check followed by a move is not atomic. Another process could create the target between the two steps, so a script that must be safe against concurrent writers needs a different tool, such as the no-clobber option of a copy command, or a lock.</p>\n' +
      '<h2>Names that begin with a dash in redirections</h2>\n' +
      '<p>The end-of-options marker is for command arguments. A redirection target is not an option, so <code>echo hi &gt; -notes.txt</code> creates the file without trouble. The problem appears on the next line, when you read it back with <code>cat -notes.txt</code>, which fails because <code>cat</code> reads the dash as an option. The fix is the same as before, either <code>cat -- -notes.txt</code> or the prefix <code>cat ./-notes.txt</code>. Remembering which parts of a command are options and which are operands is what makes these fixes obvious.</p>\n' +
      '<h2>A checklist for scripts</h2>\n' +
      '<p>Read each command that touches a path and ask four questions. Is every expansion quoted? Is there a <code>--</code> before any name that could begin with a dash? Does the loop use NUL-separated records when names are not under your control? Does the command overwrite anything, and is that intended? If you can answer yes to all four, the script will survive most real directories, including the one with a name that nobody expected.</p>\n' +
      '</div>\n',
    keyTakeaways: ['The end-of-options marker -- makes every following argument a file name, even one that begins with a dash.', 'Quote every variable and substitution that holds a path so that spaces do not split one name into several arguments.', 'Loop over globs safely, but never parse ls output, because a newline in a name breaks line-based processing.', 'Use find -print0 with read -r -d \'\' to handle any file name, including names with newlines.'],
    furtherReading: [{ title: 'GNU coreutils manual: Common options', url: 'https://www.gnu.org/software/coreutils/manual/coreutils.html' }, { title: 'POSIX Utility Conventions: Guideline 10 (end of options)', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html' }]
  },
  "escaping-and-backslashes": {
    title: 'Escaping & Backslashes',
    intuition: '<p>Quotes protect whole runs of text, but sometimes you need to protect a single character, such as a space, a dollar sign, or a quote. The backslash does that job. It turns off the special meaning of the next character, and it also has a second role as a line continuation. Used carefully, it makes long commands readable, and used carelessly, it turns a sentence into a broken command.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>A backslash removes the special meaning of one character</h2>\n' +
      '<p>Outside of single quotes, a backslash makes the next character literal. A backslash before a space joins two words into one, a backslash before a dollar sign stops parameter expansion, and a backslash before an asterisk stops filename expansion. A backslash before another backslash produces one literal backslash. The rule is simple, and it applies at the level of a single character, which makes it useful for protecting exactly one special symbol while leaving the rest of a word alone.</p>\n' +
      '<pre><code class="language-bash">echo \\$HOME\n' +
      'echo a\\ b\n' +
      'echo \\*\n' +
      'echo \\\\</code></pre>\n' +
      '<pre><code class="language-text">$HOME\n' +
      'a b\n' +
      '*\n' +
      '\\</code></pre>\n' +
      '<p>The second line printed a single argument, <code>a b</code>, even though the command contains what looks like two words. The backslash joined them. This is an alternative to quoting, and it is useful when you are typing at the prompt, because a single backslash is quicker than a pair of quote marks.</p>\n' +
      '<h2>Line continuation</h2>\n' +
      '<p>When a backslash is the last character on a line, bash removes both the backslash and the newline that follows it. The two lines then act as one. This is how long commands are split across several lines in scripts and documentation. The removal is exact: no space is inserted, so you must put the space yourself if the words need one.</p>\n' +
      '<pre><code class="language-bash">echo alpha\\\n' +
      'beta</code></pre>\n' +
      '<pre><code class="language-text">alphabeta</code></pre>\n' +
      '<p>The output has no space between the two words, because none was typed. A common mistake is to put a space after the backslash. That space is a real character, and the backslash then protects it, so the next line is not a continuation at all. Check that the backslash is the very last character on the line.</p>\n' +
      '<h2>Escapes belong to the program that reads them</h2>\n' +
      '<p>A backslash sequence such as <code>\\t</code> has no meaning to bash when it sits in an ordinary word. Whether it becomes a tab depends on the program. The <code>printf</code> builtin processes backslash escapes in its format string, so <code>printf \'a\\tb\\n\'</code> prints a real tab. The <code>echo</code> builtin in bash does not process them by default, so <code>echo \'a\\tb\'</code> prints the four characters. When you see an escape that does not work, the first question is which program is supposed to interpret it. Bash handles escapes only in the quoting forms covered above and in the escapes of the here-document, and everything else is passed to the command as written.</p>\n' +
      '<h2>Escaping inside a here-document</h2>\n' +
      '<p>A here-document feeds several lines of text to a command. If the delimiter is unquoted, the text undergoes expansion, and the backslash keeps its special meaning for the dollar sign, the backtick, another backslash, and the newline. That lets you insert a variable and a literal dollar sign on the same line. The example writes the value of HOME and then the literal text $HOME.</p>\n' +
      '<pre><code class="language-bash">cat &lt;&lt;EOF\n' +
      'home is $HOME\n' +
      'literal is \\$HOME\n' +
      'EOF</code></pre>\n' +
      '<pre><code class="language-text">home is /workspace\n' +
      'literal is $HOME</code></pre>\n' +
      '<p>If the delimiter is quoted, as in <code>&lt;&lt;\'EOF\'</code>, nothing in the text is expanded and every backslash is kept. Choose the quoted form for a block of text that contains many dollar signs, such as a script you are writing to a file.</p>\n' +
      '<h2>Backslashes inside double quotes</h2>\n' +
      '<p>Double quotes change the rules. Inside them, a backslash keeps its special meaning only before a dollar sign, a backtick, a double quote, another backslash, or a newline. Before any other character it is kept as written. The result is that a backslash is safe to use in a double-quoted path, as long as the next character is not one of those five.</p>\n' +
      '<pre><code class="language-bash">echo "cost: \\$5"\n' +
      'echo "path: C:\\temp"\n' +
      'echo "a \\"quoted\\" word"</code></pre>\n' +
      '<pre><code class="language-text">cost: $5\n' +
      'path: C:\\temp\n' +
      'a "quoted" word</code></pre>\n' +
      '<p>The middle line keeps its backslash because t is not a special character inside double quotes. That is exactly the behavior you want for a Windows-style path copied into a script, and it is exactly the surprise that makes people reach for single quotes instead.</p>\n' +
      '<h2>Putting a single quote inside single quotes</h2>\n' +
      '<p>Single quotes cannot contain a single quote, so the usual trick is to close the quoted string, add an escaped quote, and open a new string. The sequence <code>\'\\\'\'</code> does this. It ends the first string, writes a literal quote with a backslash, and starts the next string. Adjacent pieces form one word, so the whole thing is one argument.</p>\n' +
      '<pre><code class="language-bash">echo \'it\'\\\'\'s fine\'</code></pre>\n' +
      '<pre><code class="language-text">it\'s fine</code></pre>\n' +
      '<p>The pattern looks cryptic, but it is common in scripts that generate quoted strings. The ANSI-C form <code>$\'it\\\'s\'</code> is shorter where it is available. Choose whichever is easier for the next reader.</p>\n' +
      '<h2>Let printf do the quoting</h2>\n' +
      '<p>When you need to generate text that another shell will read back, do not write the escapes by hand. The <code>%q</code> format of <code>printf</code> prints a version of its argument with backslashes in front of the characters that need them. It is the safest way to write a value into a file that a script will later source or execute. A simple case is a value with a space, which prints with the space escaped, so the shell reads it back as one word.</p>\n' +
      '<pre><code class="language-bash">printf \'%q\\n\' \'a b\'</code></pre>\n' +
      '<pre><code class="language-text">a\\ b</code></pre>\n' +
      '<h2>A practical rule</h2>\n' +
      '<p>Use single quotes for fixed text, double quotes for values, and the backslash for a single special character in an otherwise plain word. If you find yourself writing many backslashes in a row, the command probably wants a different quoting style or a variable. The best escaping is the kind a reader does not have to decode. The lab asks you to use each of the three tools once: a backslash for a dollar sign, the quote-closing trick for an apostrophe, and a line continuation to join two lines.</p>\n' +
      '</div>\n',
    keyTakeaways: ['Outside single quotes, a backslash makes the next character literal, so \\$ and \\* protect one special character.', 'A backslash at the end of a line removes the line break and joins the lines with no added space.', 'Inside double quotes a backslash is special only before $, backtick, double quote, backslash, or newline.', 'The sequence \'\\\'\' puts a literal single quote inside a single-quoted string, and printf %q writes safely quoted text.'],
    furtherReading: [{ title: 'Bash manual: Escape Character', url: 'https://www.gnu.org/software/bash/manual/bash.html' }, { title: 'POSIX Shell Command Language: Escape Character', url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html' }]
  },
  "case-how-bash-parses-a-line": {
    title: 'System Deep-Dive: How bash Parses One Command Line',
    intuition: '<p>Take one ordinary line, <code>printf \'%s\\n\' "$HOME" \'x y\' | wc -c &gt; out.txt</code>, and follow it from the keyboard to the kernel. Bash turns the text into words, builds a pipeline with a redirection, performs the expansions, creates processes, wires their standard streams together, and waits. Each of those steps has a clear reason, and seeing them in order explains almost every surprise you will meet at the prompt.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>The line as typed</h2>\n' +
      '<p>Consider the line above. It contains two commands joined by a pipe, and the second command sends its output to a file. Nothing in the text says what runs first, so bash must read the line in stages. It first reads characters until it reaches a newline that is not inside quotes. Then it breaks the text into tokens. Some tokens are words, and some are operators such as the pipe symbol and the greater-than sign. The quoted strings stay as single tokens even when they contain spaces, which is why the value <code>\'x y\'</code> remains one unit.</p>\n' +
      '<p>After tokenizing, bash parses the tokens into a structure. The line is a pipeline of two simple commands. The first simple command is <code>printf</code> with three words. The second is <code>wc</code> with the option <code>-c</code> and no file names, so it reads standard input, and it carries a redirection that sends standard output to <code>out.txt</code>. The redirection is attached to the command, not to the line. That detail matters later, because redirections are performed in the child process, after the fork.</p>\n' +
      '<h2>Expansions run for each simple command</h2>\n' +
      '<p>Before running either command, bash expands each word in the order described earlier in this module. The word <code>"$HOME"</code> is parameter-expanded, and because it is quoted, the result is not split. The word <code>\'x y\'</code> is a single-quoted string, so no expansion happens and quote removal leaves <code>x y</code>. The word <code>%s\\n</code> contains no expansion, but the backslash-n inside the single-quoted format argument is read by printf, not by bash. The result is a list of three arguments for printf: the format, the home directory, and the value with a space.</p>\n' +
      '<p>This is the point where a surprise would appear if a word were unquoted. An unquoted <code>$HOME</code> with a space in the directory name would become two arguments, and the printf output would change. Bash does the same work for every command, so the order of the steps is the same whether the command is a builtin or an external program.</p>\n' +
      '<h2>The pipe and the processes</h2>\n' +
      '<p>A pipeline needs more than one process. Bash creates a pipe with the <code>pipe</code> system call, which returns two file descriptors, one for reading and one for writing. Then it forks a child for each element of the pipeline. In the first child, the write end of the pipe becomes standard output, so the output of printf flows into the pipe. In the second child, the read end becomes standard input, so wc reads that output. Bash closes the spare ends in the parent and in both children, which is why the reader eventually sees end of file when the writer exits.</p>\n' +
      '<p>Each child then calls <code>execve</code> to replace itself with the target program. The printf command is a builtin, so bash runs it without an exec, although it is still in a child process because it is part of a pipeline. The wc command is an external program, so bash searches <code>PATH</code> and runs the binary. The file descriptors survive the exec, which is why the new program inherits the pipe and the redirections.</p>\n' +
      '<h2>The redirection happens before the program starts</h2>\n' +
      '<p>The redirection to <code>out.txt</code> is set up in the child that runs wc, before the exec. Bash opens the file with truncation, and it attaches the file to standard output. If the file could not be opened, bash would report the error and wc would never start. This is also why running a command with a redirection to a file that you are reading from can empty the file before the command reads it. The truncation happens first, and no program can undo it.</p>\n' +
      '<h2>Waiting and the status</h2>\n' +
      '<p>The parent bash does not exec anything for the pipeline. It waits for the children with the <code>wait</code> family of system calls. When the pipeline finishes, the exit status of the last command becomes the value of <code>$?</code>, and each element of the pipeline has its own status in <code>PIPESTATUS</code>. Only after that does bash print the next prompt. If you watch the process table during a long pipeline, you see the shell waiting as a parent, with the two children below it, which is the same picture of parent and child processes that appeared earlier in this course.</p>\n' +
      '<h2>Tracing the whole sequence</h2>\n' +
      '<p>You can watch these steps with strace, which records system calls as a program runs. Run it on a short command and look for the calls named in this section: <code>pipe</code>, the process creation call, <code>execve</code>, <code>openat</code> for the redirection, and the wait call in the parent. The output is long, but the order is the important part. The lesson in this module is not about memorizing system calls. It is about recognizing that every line you type goes through the same stages, so you can name the stage where a problem occurs.</p>\n' +
      '</div>\n',
    keyTakeaways: ['Bash tokenizes the line first, then parses it into a pipeline of simple commands, and only then performs expansions for each word.', 'Each element of a pipeline runs in a child process, connected by a pipe whose ends become standard input and output.', 'Redirections are performed in the child before execve, so a redirection to a file truncates it even if the command later fails.', 'The parent shell waits for the pipeline and sets $? to the status of the last command, while PIPESTATUS keeps each status.'],
    furtherReading: [{ title: 'Linux man-pages: pipe(2)', url: 'https://man7.org/linux/man-pages/man2/pipe.2.html' }, { title: 'Linux man-pages: execve(2)', url: 'https://man7.org/linux/man-pages/man2/execve.2.html' }, { title: 'Bash manual: Pipelines', url: 'https://www.gnu.org/software/bash/manual/bash.html' }]
  },
  "build-safe-batch-renamer": {
    title: 'Build: A Safe Batch File Renamer',
    intuition: '<p>The goal is a script that renames many files at once without ever destroying data, handling any file name the directory might contain. It is a small program, but it draws on everything in this module: quoting, parameter operators, NUL-separated records, and the end-of-options marker. Read the specification first, then the reference solution, and then the labs that build the pieces one at a time.</p>',
    content: '<div class="lesson-content">\n' +
      '<h2>The specification</h2>\n' +
      '<p>The script is called <code>rename-batch.sh</code>. It takes three arguments, an old text, a new text, and a directory, and it renames each entry directly inside that directory whose name contains the old text. Every occurrence of the old text in the name is replaced with the new text. The script does not descend into subdirectories, so it touches only the entries it was asked about.</p>\n' +
      '<p>It accepts one optional flag, <code>--dry-run</code>, placed before the arguments. With that flag, the script prints a line for each rename it would perform and changes nothing. Without the flag, it performs the renames. Both modes report the same set of planned changes, so a dry run is a reliable preview.</p>\n' +
      '<p>The script must never overwrite a file. If the target name already exists, it prints a skip message to standard error, does not move anything, and makes the final exit status 1. It must handle names with spaces, newlines, and leading dashes, and it must refuse an empty old text, because an empty pattern would match every name. A usage error exits with status 2, and so does a directory that does not exist.</p>\n' +
      '<h2>Why the design looks the way it does</h2>\n' +
      '<p>The directory is read with <code>find</code> and <code>-print0</code>, and each record is read with <code>read -r -d \'\'</code>, so no name is ever split. The old text is matched with <code>case</code>, using the quoted variable as a literal pattern, so characters such as an asterisk in the old text do not behave as wildcards. The replacement uses the parameter operator with doubled slashes and a quoted pattern, which also treats the old text literally.</p>\n' +
      '<p>Every move uses the end-of-options marker and quoted names. Before each move, the script tests whether the target exists, because <code>mv</code> would silently overwrite it. A dry run performs the same tests, so the preview is honest about the skips too.</p>\n' +
      '<h2>The reference solution</h2>\n' +
      '<p>The following script is one correct way to meet the specification. It is short on purpose, so that each line can be checked against a requirement. Read it once in full, then run it on a copy of a directory before you trust it with real files.</p>\n' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n' +
      'set -u\n' +
      'dry=0\n' +
      'if [ "${1:-}" = "--dry-run" ]; then dry=1; shift; fi\n' +
      'if [ $# -ne 3 ] || [ -z "$1" ]; then\n' +
      '  echo "usage: $0 [--dry-run] OLD NEW DIR" &gt;&amp;2; exit 2\n' +
      'fi\n' +
      'old=$1 new=$2 dir=$3\n' +
      '[ -d "$dir" ] || { echo "not a directory: $dir" &gt;&amp;2; exit 2; }\n' +
      'status=0\n' +
      'while IFS= read -r -d \'\' path; do\n' +
      '  name=${path##*/}\n' +
      '  case $name in *"$old"*) ;; *) continue ;; esac\n' +
      '  target=${path%/*}/${name//"$old"/"$new"}\n' +
      '  if [ -e "$target" ]; then\n' +
      '    echo "skip, exists: $target" &gt;&amp;2; status=1\n' +
      '  elif [ "$dry" -eq 1 ]; then\n' +
      '    printf \'would rename: %s -&gt; %s\\n\' "$path" "$target"\n' +
      '  else\n' +
      '    mv -- "$path" "$target" || status=1\n' +
      '  fi\n' +
      'done &lt; &lt;(find "$dir" -mindepth 1 -maxdepth 1 -print0)\n' +
      'exit "$status"</code></pre>\n' +
      '<h2>Testing before trusting it</h2>\n' +
      '<p>A renamer deserves a test plan. Create a scratch directory with a file that has a space, a file that begins with a dash, a file with a newline in its name, and an existing target that would be overwritten. Run the dry run first and compare its output with what you expect. Then run the real command and list the directory again. The skip message should appear for the collision, and the collision target should keep its original contents.</p>\n' +
      '<p>The script also has deliberate limits, and you should know them before you rely on it. It works only on the entries directly inside one directory, so a nested tree needs a different loop. It does not undo anything, so the dry run is the only preview you get. It treats the old text as a literal, so it cannot apply a regular expression. And because the check and the move are separate steps, it is safe for one user working on a quiet directory, but not for a directory that another program is writing to at the same time. Writing those limits down in a comment at the top of a script is a good habit, because the next reader will otherwise discover them the hard way.\n' +
      '\n' +
      'The labs in this lesson build the same logic in three stages: first a listing, then the moves, then the collision check. Each stage is small enough to verify on its own, and together they reproduce the behavior described in the specification. Keep the stages separate when you adapt the script for your own work, because a bug in one stage is far easier to find when the others are already known to be correct.</p>\n' +
      '</div>\n',
    keyTakeaways: ['The script reads entries with find -print0 and read -r -d \'\', so no file name is split by spaces or newlines.', 'Every move uses mv -- with quoted names, and a test for an existing target prevents silent overwrites.', 'A dry run follows the same code path as the real run, so its preview includes the collisions that would be skipped.', 'Literal matching uses quoted patterns in case and in the replacement, so characters such as * in the old text are not wildcards.'],
    furtherReading: [{ title: 'GNU findutils manual: find, -print0', url: 'https://www.gnu.org/software/findutils/manual/html_mono/find.html' }, { title: 'Bash manual: Pattern Matching', url: 'https://www.gnu.org/software/bash/manual/bash.html' }]
  },
});
