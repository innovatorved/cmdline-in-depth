window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m03"] = Object.assign(window.MODULE_CONTENT["m03"] || {}, {
  "cat-tac-and-concatenation": {
    title: "cat, tac & Concatenation",
    intuition: "<p><code>cat</code> is the simplest viewer on the system, and its name is short for concatenate. It copies its inputs one after another to standard output. Because it reads whatever stream it is given, it works the same way on a file, on a pipe, and on the keyboard. <code>tac</code> does the same job in reverse, printing the lines of its input last line first. Together they show the most important idea of this module: a text tool is a filter over a stream of bytes.</p>",
    content: '<div class="lesson-content">' +
      '<h2>cat copies bytes, nothing more</h2>' +
      '<p>The GNU version of <code>cat</code> reads each named file in order and writes its bytes to standard output. It does not interpret the text. It does not know what a line is, what encoding the file uses, or whether the bytes form a valid document. For that reason it is safe to use on any file, including binary files, and it never changes the content unless you ask it to with an option. When you give no file names, or the single name <code>-</code>, it reads standard input instead, which is how <code>cat</code> is used at the end of a pipeline.</p>' +
      '<p>The usual reason to run <code>cat</code> on a single file is to see it on the screen. The usual reason to give it several files is to join them. Each file is copied in the order you name it, and nothing is added between the files, so a file that lacks a final newline will run into the start of the next one. That detail causes more surprises than any other part of <code>cat</code>.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'alpha\\nbeta\' &gt; no-newline.txt\nprintf \'gamma\\n\' &gt; tail.txt\ncat no-newline.txt tail.txt</code></pre>' +
      '<p>The output joins the two files onto one line, so <code>betagamma</code> appears where you might expect two lines. The bytes are correct, and the missing newline is the only cause. Adding a newline to the first file, or running a separate tool that normalizes the text, fixes the joined output.</p>' +
      '<h2>Concatenation as a building block</h2>' +
      '<p>Concatenating files is the basic operation behind many larger tasks. You can build one log from several rotated logs, one configuration from fragments, or one list of names from several lists. The command <code>cat a b c &gt; all</code> creates a new file from the three inputs. The command <code>cat a b &gt;&gt; c</code> appends them to the end of an existing file. The operator <code>&gt;</code> truncates the target before the command starts, so use it only when you intend to replace the file.</p>' +
      '<p>A common idiom reads a file and writes it somewhere else through a pipe. The command <code>cat file | wc -l</code> uses <code>cat</code> to feed standard input to <code>wc</code>. It is not needed for that job, because <code>wc -l file</code> reads the file directly, and the difference matters when the file is large because the extra process adds cost. Useful <code>cat</code> is the one that does the joining.</p>' +
      '<h2>Numbering lines with cat -n</h2>' +
      '<p>The option <code>-n</code> adds a line number to every line of output. The number is right-aligned in a field six characters wide, followed by a tab, and then the original line. The option <code>-b</code> numbers only nonblank lines. These options are handy for pointing a colleague at a specific line in a config file, and they show that <code>cat</code> does have a notion of lines even though it copies bytes.</p>' +
      '<p>The option <code>-A</code> makes invisible characters visible. Tabs show as <code>^I</code>, the end of each line shows as a dollar sign, and carriage returns show as <code>^M</code>. This is one of the fastest ways to find out whether a file has Windows line endings, which the encodings unit covers in more detail.</p>' +
      '<h2>tac reverses the lines</h2>' +
      '<p>The name <code>tac</code> is <code>cat</code> spelled backward. It reads its input, splits it into lines at each newline character, and writes the lines in reverse order. The last line of the file comes out first. This is useful for reading a log from the newest entry backward, or for finding the last occurrence of a value when you do not want to write a program to search.</p>' +
      '<p><code>tac</code> must hold the whole input in memory, because it cannot print the first line until it has read the last one. For a small file that is trivial. For a multigigabyte log it is a poor choice, and <code>tail</code> with a line count is better. The next unit covers that tool.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'one\\ntwo\\nthree\\n\' | tac</code></pre>' +
      '<p>The output is <code>three</code>, <code>two</code>, <code>one</code>, each on its own line.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>cat -n</code> to refer to a line in a message to someone else. Use <code>cat -A</code> when a file behaves oddly and you suspect hidden characters. Both options print to standard output, so you can redirect the result into a file for later.</p></div>' +
      '<h2>Standard input and the dash</h2>' +
      '<p>A program that reads standard input treats a file name as an optional convenience. The dash argument tells <code>cat</code> to read standard input at that point in the argument list, so <code>cat header.txt - footer.txt</code> wraps whatever is typed or piped between the two files. This is a clean way to add a banner to generated output. Many GNU tools accept the dash in the same way, and it is worth remembering because it lets you build command lines from pieces.</p>' +
      '<h2>File names with spaces and exit status</h2>' +
      '<p>File names with spaces need care. Quote the name, as in <code>cat "my notes.txt"</code>, or escape the space with a backslash. The shell removes the quotes before cat starts, so cat receives one argument that contains a space. Without the quotes, cat receives two arguments and reports that the first one does not exist. That message is confusing when the file plainly exists, and it is the first thing to check when a name seems to be missing.</p>' +
      '<p>In scripts, build lists of names with a glob or with find and a null delimiter, and pass them as separate quoted arguments. Never build a command line by pasting names into a string and parsing it again. The shell sorts glob matches according to the locale, so the order cat prints may not match the order you expect when names mix uppercase and lowercase letters or punctuation.</p>' +
      '<p>The exit status of cat is zero when every file was copied. If any file cannot be read, cat reports the error on standard error, keeps going, and exits with a nonzero status at the end. Running cat missing.txt existing.txt prints the contents of the second file and shows the error for the first. A script that depends on complete output must test the status, not only the text on the screen.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates two small files and asks you to join them, reverse the joined result, and number the lines. Each output goes to a file in <code>/workspace</code>, and the checker compares the bytes exactly. Watch the newline at the end of each file, because the comparison is strict about it.</p>' +
      '</div>',
    keyTakeaways: [
      "cat copies the bytes of each input in order and does not interpret the text.",
      "Files are joined without a separator, so a file that lacks a final newline runs into the next one.",
      "cat -n numbers lines, and cat -A shows hidden characters such as tabs and carriage returns.",
      "tac prints lines last first, and it must read the whole input before it can print the first line."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: cat invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "POSIX Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },

  "head-tail-and-follow": {
    title: "head, tail & tail -f",
    intuition: "<p>Most files that matter in operations are too large to read in full. <code>head</code> shows the beginning, <code>tail</code> shows the end, and <code>tail -f</code> keeps showing new lines as they are added. These three tools read only the part of the file they need, which is why they stay fast on huge logs. Knowing exactly how much each one reads lets you use them safely on production machines.</p>",
    content: '<div class="lesson-content">' +
      '<h2>head: the first lines</h2>' +
      '<p>By default <code>head</code> prints the first ten lines of a file. The option <code>-n</code> changes the count, so <code>head -n 3</code> prints three lines. The option <code>-c</code> counts bytes instead of lines, which is useful for looking at the start of a binary file or for checking a fixed-width format. When you give several files, <code>head</code> prints a header line with each name, so you can tell the outputs apart.</p>' +
      '<p>For a large file, <code>head</code> is cheap. It reads only enough of the file to produce the requested lines and then exits. A program that writes a very large amount of output to a pipe that <code>head</code> closes will receive a broken pipe signal and stop, which is the intended behavior. This is why <code>yes | head -n 5</code> finishes at once even though <code>yes</code> would run forever.</p>' +
      '<pre><code class="language-bash">cd /workspace\nseq 1 100 &gt; numbers.txt\nhead -n 3 numbers.txt</code></pre>' +
      '<p>The output is the numbers one, two, and three, each on its own line.</p>' +
      '<h2>tail: the last lines, and the lines after a point</h2>' +
      '<p><code>tail -n 2</code> prints the last two lines. The option <code>-n</code> with a plus sign changes the meaning. <code>tail -n +98</code> prints from line 98 to the end, which is the form to use when you know where a section begins. The difference between the two is important: a minus sign counts from the end, and a plus sign counts from the beginning.</p>' +
      '<p>To find the end of a file, <code>tail</code> seeks backward from the end of the file in blocks until it has found enough newlines. It does not read the whole file for a line count, so it is fast on large files. For bytes, <code>tail -c</code> works the same way. The one case that requires a full read is the plus form on a large file, because the starting point is counted from the front.</p>' +
      '<pre><code class="language-bash">cd /workspace\ntail -n 2 numbers.txt\ntail -n +98 numbers.txt</code></pre>' +
      '<p>The first command prints 99 and 100. The second prints 98, 99, and 100.</p>' +
      '<h2>tail -f: following a file as it grows</h2>' +
      '<p>The option <code>-f</code> tells <code>tail</code> to keep the file open after printing the last lines, and to print new lines as they are appended. It is the standard way to watch a log while a service writes to it. The program stays running until you stop it with Ctrl-C, and it reads only what has been added since the last check.</p>' +
      '<p>There is a related option, <code>-F</code>, which is more robust. It follows the name rather than the file descriptor, so it continues to work when a log is rotated: the old file is renamed, a new file is created with the same name, and <code>-F</code> notices and switches to the new file. With <code>-f</code> the program would keep reading the renamed file and show nothing new. For logs that rotate, use <code>-F</code>.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p><code>tail -f</code> keeps a file open. On a system with many log files, many followers can use file descriptors and clutter the terminal. Stop the follower with Ctrl-C when you finish, and do not leave one running in the background without a reason.</p></div>' +
      '<h2>Combining the three</h2>' +
      '<p>A common workflow inspects a log from the start, then from the end, and then follows it. Use <code>head</code> to check the format and the first timestamp, use <code>tail -n 200</code> to see recent activity, and use <code>tail -F</code> to watch what happens next. Each step reads less of the file than reading it all, and each step answers a different question. The same tools also combine with grep and wc in pipelines, as the rest of the module shows.</p>' +
      '<p>Be careful with pipelines that end in <code>tail -f</code>. The command runs until it is interrupted, so a script that waits for its end will never finish. A script that needs a fixed amount of output should use a count with <code>-n</code>, and only an interactive session should use <code>-f</code>.</p>' +
      '<h2>Why line counts can mislead</h2>' +
      '<p>A line is the text between two newline characters. A file that does not end with a newline has a last line that tools may count differently. The output of <code>tail</code> keeps that partial line as it is. Likewise, a file with Windows line endings has the carriage return at the end of each line, which is part of the line for <code>tail</code>. Those details do not usually matter, but they are the reason two tools can disagree on the number of lines in the same file.</p>' +
      '<h2>Bytes, binary data and pipes</h2>' +
      '<p>The options <code>-c</code> for head and tail count bytes, not lines. That is the right choice for a binary file, where a line is not a meaningful unit. For example, <code>head -c 16 file.gz | od -An -tx1</code> shows the first sixteen bytes of an archive as hexadecimal, which is a quick way to see its header. Because the count is in bytes, the output may end in the middle of a line, and that is correct.</p>' +
      '<p>Both tools also read from standard input when you give no file name, which lets them sit in the middle of a pipeline. A common pattern is to take the first lines of a command output, such as <code>ps aux | head -n 5</code>, to see a sample without running the whole listing through a viewer. The pipeline stops early because head exits, and the producing program receives a signal when it writes to the closed pipe.</p>' +
      '<p>When head is given more than one file, the header lines make the output easy to read, but a script that parses the output should use a single file and a single count. Keep the commands simple, and let each tool do one job.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a file of one hundred numbers and asks you to take the first lines, the last lines, and a range that starts in the middle. Each result goes into a file so that the checker can compare it exactly. The follow mode is an interactive feature, so the lab uses the options that finish on their own.</p>' +
      '</div>',
    keyTakeaways: [
      "head prints the first lines or bytes and exits, so it is cheap on large files.",
      "tail -n N prints the last N lines, while tail -n +N starts at line N counting from the beginning.",
      "tail -f follows a file as it grows, and -F also follows the name when a log is rotated.",
      "A script that needs a fixed amount of output should use a count rather than a follow mode."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: head invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "GNU coreutils manual: tail invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "paging-with-less": {
    title: "Paging with less: Search, Marks & Follow Mode",
    intuition: "<p><code>less</code> is a pager. It shows a file one screen at a time and lets you move, search, and mark places without loading everything into a screen buffer. Its name is a joke on the older tool <code>more</code>, which could only move forward. Learning a few keys turns <code>less</code> from a page viewer into a practical way to explore logs, output, and documentation in a terminal.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Why a pager exists</h2>' +
      '<p>A terminal shows a fixed number of rows, and a file can have millions. A pager solves the problem by reading the input on demand and showing one screenful at a time. It keeps only what it needs in memory, and it can jump to any part of a file by seeking, when the input is a regular file. That is why <code>less</code> opens a huge file at once, while a program that reads the whole file first would make you wait.</p>' +
      '<p>When the output of a command is sent to a pipe, <code>less</code> reads from the pipe, and it caches what it has read so that you can scroll backward. It cannot seek in a pipe, so jumping to the end of a long stream means reading all of it first. This difference is the reason some operations are instant on a file and slow on a stream.</p>' +
      '<pre><code class="language-bash">cd /workspace\nseq 1 500 &gt; long.txt\nless long.txt</code></pre>' +
      '<p>Inside the pager, press <code>q</code> to quit. Space moves one page forward, and <code>b</code> moves one page back. The lab has no mouse, so the keys are the way to move.</p>' +
      '<h2>Moving around</h2>' +
      '<p>The arrow keys and the Page Up and Page Down keys work, but the letter keys are faster once you know them. The key <code>g</code> goes to the first line and <code>G</code> goes to the last. A count before a motion repeats it, so <code>50j</code> moves down fifty lines. A colon followed by a number, such as <code>:100</code> or the older form of a number followed by g, jumps to that line. Percent moves to a point in the file by position, which is useful for a long file where you only know roughly where you want to be.</p>' +
      '<h2>Searching</h2>' +
      '<p>Type a slash and a pattern to search forward, or a question mark to search backward. The pattern is a regular expression, so <code>/error[0-9]</code> finds the word error followed by a digit. The keys <code>n</code> and <code>N</code> repeat the search in the same or the opposite direction. The matches are highlighted when the terminal supports it, and pressing Escape followed by u clears the highlight without changing the search.</p>' +
      '<p>Searching is incremental in the sense that less reads more of the file as needed. A search through a huge file on a regular file is fast because the pager can seek, but a search through a slow stream may pause while the input is read.</p>' +
      '<h2>Marks: remembering places</h2>' +
      '<p>Press <code>m</code> followed by a letter to set a mark at the current top line. Press an apostrophe followed by the same letter to return to that line. Marks are a small convenience, and they make it easy to compare two distant parts of a long file. Lowercase letters are per session, and they disappear when you quit.</p>' +
      '<h2>Follow mode</h2>' +
      '<p>Press <code>F</code> to enter follow mode. It works like <code>tail -f</code>: less waits for new output at the end of the file and displays it as it appears. Press Ctrl-C to stop following and return to normal paging, and press <code>q</code> to leave less. Follow mode is the reason many people use less for logs, because they can scroll back to read context and then follow again.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A pager is interactive, so it needs a terminal on standard output. When standard output is not a terminal, less behaves like cat and copies the input through. That behavior is useful in scripts, and it explains why a command that works in the terminal can print the whole file when you redirect it.</p></div>' +
      '<h2>Useful options</h2>' +
      '<p>The option <code>-N</code> numbers the lines in the display, <code>-S</code> chops long lines instead of wrapping them, and <code>-X</code> leaves the screen contents visible after you quit. The option <code>-F</code> quits at once if the whole file fits on one screen. You can set these in the environment variable <code>LESS</code> so they apply to every invocation, which is a common setup in a shell profile.</p>' +
      '<p>To read the version of the pager in the lab, use the <code>--version</code> option. It prints one line starting with the word less and the release number. This is a quick way to see which features are available, since older versions lack some of them.</p>' +
      '<h2>Reading long help text in a pager</h2>' +
      '<p>Many programs print long help text to standard output, and a pager is the right place to read it. Pipe the output into less, as in <code>ls --help | less</code>, and search the text with a slash. This works with any command that prints help, including the shell builtins that bash provides through its help command. The pager does not need a file, because it reads from the pipe as the program writes.</p>' +
      '<p>Piping help into a pager is a practical substitute for a manual on a system that lacks man pages. It gives you the same search and navigation as a manual, and the text is the version that the installed program actually uses. Check the version first if the output seems to describe options you do not have.</p>' +
      '<p>If you set the variable LESS in your shell profile, every invocation of less uses those options. A common choice is to add -R so that color codes are shown, and -F so that short output is printed without starting the pager. Choose options that make short output behave like cat, because scripts and pipelines should not stop at a prompt.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab cannot drive an interactive pager, so it asks you to use less in the ways that finish without a keyboard. You will read its version, and you will run it on a file whose output is redirected. Notice that the output is the same as the input, because a pager that is not attached to a terminal copies its input.</p>' +
      '</div>',
    keyTakeaways: [
      "less reads its input on demand, so it can open a huge file quickly, though it cannot seek within a pipe.",
      "Press / to search with a regular expression, and use n and N to repeat it.",
      "Press m followed by a letter to set a mark, and an apostrophe followed by the letter to return to it.",
      "Press F to follow a file as it grows, and Ctrl-C to stop following and return to paging."
    ],
    furtherReading: [
      { title: "less manual page on man7.org", url: "https://man7.org/linux/man-pages/man1/less.1.html" },
      { title: "GNU coreutils manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "counting-with-wc": {
    title: "Counting Lines, Words & Bytes with wc",
    intuition: "<p><code>wc</code> counts three things: newline characters, words, and bytes. Those counts sound trivial, but they are the basis of many checks, from confirming a file was copied completely to measuring the output of a pipeline. The tool is small, and the subtleties lie in what it means by a line and a word, and in how the same count can differ between a file and a pipe.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What wc counts</h2>' +
      '<p>By default <code>wc</code> prints three numbers: the number of newline characters, the number of words, and the number of bytes, followed by the file name if you gave one. Each option selects one count. The option <code>-l</code> counts lines, <code>-w</code> counts words, <code>-c</code> counts bytes, and <code>-m</code> counts characters. The option <code>-L</code> reports the length of the longest line.</p>' +
      '<p>A line, for <code>wc</code>, is the text terminated by a newline. This means a file whose last line lacks a newline has one fewer line than the number of lines a person would see. A word is a sequence of non-whitespace characters separated by whitespace, where whitespace includes spaces, tabs, and newlines. The definition is simple and practical, but it is not the same as a natural-language word, because punctuation and hyphens are ordinary characters.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'one two\\nthree\\n\' &gt; words.txt\nwc words.txt\nwc -l words.txt</code></pre>' +
      '<p>The first command prints the counts for the file, which are two lines, three words, and fourteen bytes, followed by the name. The second prints only the line count, with the name.</p>' +
      '<h2>Reading from standard input</h2>' +
      '<p>When <code>wc</code> reads a file by name, it prints the name after the counts. When it reads standard input, it prints only the counts. This matters in scripts. If you redirect the input with <code>&lt;</code> instead of naming the file, the output is just the number, which is convenient for capturing into a variable. The GNU version of wc may pad the numbers with spaces on some systems, so a script should strip spaces before comparing.</p>' +
      '<pre><code class="language-bash">cd /workspace\nwc -l &lt; words.txt\nls | wc -l</code></pre>' +
      '<p>The first command prints the number two with no file name. The second counts the entries in the current directory, which is a common idiom for quick counts.</p>' +
      '<h2>Bytes are not characters</h2>' +
      '<p>The option <code>-c</code> counts bytes, and <code>-m</code> counts characters. For ASCII text the two numbers are the same, because each character is one byte. For UTF-8 text they differ, because a character such as an accented letter takes two or more bytes. The option <code>-m</code> depends on the locale, so its result depends on the environment in which the command runs. Use <code>-c</code> when you need a stable number, and use <code>-m</code> when you truly want characters.</p>' +
      '<h2>Counting in a pipeline</h2>' +
      '<p>Most uses of <code>wc</code> are at the end of a pipeline. Filter the output with grep, then count the matches with <code>wc -l</code>. This pattern answers questions such as how many errors a log contains, or how many files match a pattern. Be aware that the count is only as good as the filter. A pattern that matches part of a word, or a case-sensitive search that misses a capital letter, gives a number that looks right and is wrong.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>When you count matches, print a few of the matches as well. A count alone cannot show you that the pattern matched something unexpected.</p></div>' +
      '<h2>Verifying a copy</h2>' +
      '<p>Counting bytes is a quick way to check that a copy finished. Compare <code>wc -c</code> on the source and the destination. Equal byte counts are a good sign, but they are not proof, because two different files can have the same length. For a real comparison use a checksum or <code>cmp</code>, which the comparison unit covers. A byte count is a fast first check that catches truncated copies.</p>' +
      '<p>The same idea applies to line counts for logs. If a generator writes a fixed number of records, counting the lines verifies the number. If the count is short, the process probably stopped early, which is useful information during an incident.</p>' +
      '<h2>grep -c and the other counts</h2>' +
      '<p>To count matching lines, you can pipe grep into wc, or you can ask grep directly with <code>grep -c</code>. The two forms give the same number in the common case, and grep -c is simpler because it avoids a pipe. The difference appears when a pattern matches nothing: grep exits with status one, so a script that uses the count in a condition must consider the exit status as well as the printed number.</p>' +
      '<p>The option <code>-L</code> of wc prints the length of the longest line, which is a quick way to check whether a file has lines that might break a fixed-width consumer. It counts characters that are displayed, and it treats tabs as advancing to the next tab stop, so the number is a display width rather than a byte count.</p>' +
      '<p>Counting is an approximation of understanding. A count tells you how much there is, and the sample lines tell you what it is. Always look at a few lines of the input before you trust a number from a long pipeline, and keep the pipeline short enough that a reader can check each stage.</p>' +
      '<h2>Counting in a log review</h2>' +
      '<p>Suppose a service restarted during the night and you want to know how often it reported timeouts. A useful first pass is <code>grep -c timeout service.log</code>, which gives one number. A second pass uses <code>grep timeout service.log | tail -n 5</code> to see the last few matching lines and their times. Only then do you decide whether the count is high or whether a single burst accounts for it. Counts and samples answer different questions, and the sample is the one that explains the count.</p>' +
      '<p>When the file is compressed, counting still works through a decompressor. The command <code>zcat service.log.gz | wc -l</code> streams the decompressed text into wc without writing a temporary file. The same approach works for any filter whose output you can produce as a stream, and it keeps large archives manageable on a small machine.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a small file with two lines and three words and asks you to count each thing separately. Each answer goes into its own file, and the checker reads the number. Pay attention to the difference between reading from a name and reading from standard input.</p>' +
      '</div>',
    keyTakeaways: [
      "wc counts newlines, words, and bytes, and -m counts characters in the current locale.",
      "A line is terminated by a newline, so a final line without one may not be counted.",
      "Redirecting input with < gives a bare number, which is convenient for scripts.",
      "A byte count is a fast first check on a copy, but a checksum or cmp is needed for proof."
    ],
    furtherReading: [
      { title: "GNU coreutils manual: wc invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "POSIX wc utility", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/wc.html" }
    ]
  },

  "encodings-utf8-and-line-endings": {
    title: "Text Encodings, UTF-8 & Line Endings",
    intuition: "<p>A text file is a sequence of bytes, and an encoding is the agreement about which bytes stand for which characters. Linux uses UTF-8 almost everywhere, in which ASCII letters take one byte and other characters take up to four. Line endings are a second agreement: Unix ends a line with one newline byte, while Windows uses a carriage return and a newline. Most surprises in text processing come from these two agreements disagreeing.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Bytes first, characters second</h2>' +
      '<p>A disk stores bytes. A text editor or a program decides how to interpret them. In ASCII, each byte from 0 to 127 is one character, and the first 128 code points are the same in almost every encoding in common use. UTF-8 keeps those 128 values as single bytes, so an ASCII file is also a valid UTF-8 file. For any other character, UTF-8 uses a sequence of two to four bytes, with a pattern in the high bits that tells a decoder where each character starts.</p>' +
      '<p>This design has two practical consequences. First, a tool that counts bytes and a tool that counts characters will disagree on any file with non-ASCII text. Second, a tool that splits a file at a fixed byte offset can break a character in half, leaving bytes that are not valid text. The fix is to work with characters when the meaning matters and with bytes only when the format is binary or the count is about storage.</p>' +
      '<h2>Seeing the bytes of a UTF-8 file</h2>' +
      '<p>The lab can show you the bytes directly. The letter e with an acute accent is written in UTF-8 as two bytes, 0xC3 followed by 0xA9. The command <code>printf</code> can write those bytes with octal escapes, and <code>wc -c</code> then counts them.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'caf\\303\\251\\n\' &gt; cafe.txt\nwc -c cafe.txt\nod -c cafe.txt</code></pre>' +
      '<p>The word has four letters and a newline, so it is five characters, but the byte count is six, because the accented letter takes two bytes. The <code>od -c</code> output shows the bytes as escape sequences. Octal values, which the next unit covers, make such bytes easy to read.</p>' +
      '<h2>Line endings: LF, CRLF and the rest</h2>' +
      '<p>Unix tools end a line with a single line feed, which is byte 0x0A. Windows text traditionally ends a line with a carriage return and a line feed, bytes 0x0D and 0x0A. The carriage return is invisible in most terminals, so a file with CRLF endings looks normal until you ask a tool that counts or compares bytes. A shell script with CRLF endings often fails with an error that mentions a command not found, because the interpreter name ends in an invisible carriage return.</p>' +
      '<p>Old Mac files used only a carriage return, which is rare today. Most current editors can read all three forms, but programs that do not expect them may not. The file utility reports which style a file uses, and the od command shows the raw bytes if you need to be certain.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'dos line\\r\\n\' &gt; dos.txt\nfile dos.txt\ntr -cd \'\\r\' &lt; dos.txt | wc -c</code></pre>' +
      '<p>The first command reports the line terminators. The second deletes everything except carriage returns and counts what is left, which is the number of carriage returns in the file.</p>' +
      '<h2>Byte order marks</h2>' +
      '<p>Some editors write a byte order mark at the start of a UTF-8 file. It is the three bytes 0xEF 0xBB 0xBF, which decode as the zero-width character U+FEFF. Many Unix tools do not expect it. A script whose first line begins with a byte order mark fails at the interpreter line, because the kernel sees the mark before the hash-bang. Remove the mark when you see an odd first-line error, using an editor that saves without it.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not convert line endings with a blunt search and replace that changes every carriage return in a binary file. Check first with <code>file</code> that the file is text, and keep a backup before any conversion.</p></div>' +
      '<h2>Choosing a practical rule</h2>' +
      '<p>Keep your own files in UTF-8 with LF line endings, which is the default on Linux. When you receive a file from another system, check it with <code>file</code> before you process it. When a tool misbehaves on a file that looks fine, look for CRLF, a byte order mark, or a stray non-ASCII character, in that order. Most problems are one of these three.</p>' +
      '<p>Locale settings determine how tools interpret characters. A tool running under the C locale treats each byte as a character, which is fast and predictable for ASCII data. Under a UTF-8 locale, it counts multibyte characters. The lab environment is set up in a simple way, so the byte counts in the examples are the same as the character counts for ASCII data.</p>' +
      '<h2>Invalid bytes and what tools do with them</h2>' +
      '<p>A file can claim to be UTF-8 and still contain bytes that are not valid UTF-8, for example a Latin-1 accented letter saved by an old program. Tools handle such bytes differently. grep may report that a file is binary and print only a summary, while cat copies the bytes unchanged. The option <code>-a</code> of grep forces it to treat the file as text, which is useful when you need to see the lines around the invalid bytes.</p>' +
      '<p>When you need to convert between encodings, the iconv program does the work if it is installed, and it takes the source and target encodings as options. Convert a copy, never the original, and check the result with file afterward. A conversion that silently drops characters is worse than no conversion, so read the warnings it prints.</p>' +
      '<p>The safest approach is to fix the source of the problem. Ask the program that produces the file to write UTF-8, and keep the conversion for files that you cannot regenerate. A pipeline that handles encodings well is short, and each stage has a clear encoding on its input and output.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a UTF-8 file and a file with CRLF endings, then asks you to count the bytes, count the carriage returns, and identify the file with the file utility. Each result goes into a text file for the checker to compare.</p>' +
      '</div>',
    keyTakeaways: [
      "UTF-8 keeps ASCII as single bytes, and other characters take two to four bytes, so byte and character counts can differ.",
      "Unix lines end with LF, while Windows text ends with CRLF, and a stray carriage return can break scripts.",
      "A byte order mark at the start of a file can break a script whose first line must be a hash-bang.",
      "The file utility identifies the encoding and line style, and od shows raw bytes when you need certainty."
    ],
    furtherReading: [
      { title: "RFC 3629: UTF-8, a transformation format of ISO 10646", url: "https://www.rfc-editor.org/rfc/rfc3629" },
      { title: "file manual page on man7.org", url: "https://man7.org/linux/man-pages/man1/file.1.html" }
    ]
  },

  "inspecting-files-file-od-hexdump": {
    title: "Inspecting Unknown Files: file, od & hexdump",
    intuition: "<p>When you meet a file with no name that tells you what it is, the first question is what it contains. Linux answers that question with a few tools that look at the bytes instead of the extension. <code>file</code> guesses the type from magic numbers and content, and <code>od</code> prints the raw bytes in the form you choose. Together they let you inspect any file safely, without running it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Extensions are a hint, not a fact</h2>' +
      '<p>A file name ending in <code>.txt</code> usually contains text, but the extension is only a convention. Nothing in the file system enforces it. A file named <code>report.pdf</code> may be an HTML page, and a file named <code>data</code> may be a compressed archive. The kernel does not look at the name when it runs a program. It checks the execute permission, and it reads the first bytes of the file to see whether it is a script or a binary.</p>' +
      '<p>The file utility follows a similar strategy. It compares the first bytes of a file with a database of known signatures, which are called magic numbers, and it checks some structural rules for text. The database is maintained as a set of rules, so a new format can be added without changing the program.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'hello\\n\' | gzip &gt; data.gz\nfile data.gz</code></pre>' +
      '<p>The output says that the file is gzip compressed data, even though nothing in the name suggests it. The file utility found the gzip signature at the start of the file.</p>' +
      '<h2>Reading magic numbers with od</h2>' +
      '<p>The od command, short for octal dump, prints a file as a series of numbers. By default it uses octal, which is where the name comes from. The option <code>-t x1</code> prints each byte in hexadecimal, <code>-t c</code> prints each byte as a character or escape, and <code>-A</code> chooses how addresses are displayed. The option <code>-N</code> limits how many bytes are read, which is the normal way to look at a header.</p>' +
      '<p>The gzip format starts with the bytes 0x1F and 0x8B, followed by a compression method byte of 0x08 for deflate. Those three bytes are the signature that the file utility used. Seeing them yourself removes the mystery of how the guess was made.</p>' +
      '<pre><code class="language-bash">cd /workspace\nod -An -tx1 -N3 data.gz</code></pre>' +
      '<p>The option <code>-An</code> suppresses the address column, so the output is only the bytes. The three values are 1f, 8b, and 08.</p>' +
      '<h2>hexdump and od compared</h2>' +
      '<p>The hexdump tool from util-linux prints a similar view, with an address column, the hex values in pairs, and an ASCII column on the right. The ASCII column makes it easy to find strings inside a binary file. Some systems also have xxd, which is installed with the vim package on many distributions. In this lab, od is always present because it comes with GNU coreutils, so it is the tool to learn first. The output of the tools differs in layout, but the bytes are the same.</p>' +
      '<p>Whichever tool you use, the goal is the same: find the signature, look for readable strings, and decide what the file is before you process it. A file that looks like text in the first kilobyte may contain binary data later, so the tools help you check beyond the start.</p>' +
      '<h2>Telling text from binary</h2>' +
      '<p>A rough test for binary data is whether it contains NUL bytes or many bytes outside the printable range. The file utility uses rules like that, and it reports "data" when no better type matches. Text files may contain the byte 0x00 only in special encodings. If a file that you expected to be text reports data, the next step is to look at the first few lines with od or cat -A rather than to open it in an editor, because an editor may mangle binary content when it saves.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not run a file just to see what it is. Executing an unknown file can run arbitrary code. Inspect it with file and od first, and run it only when you know its source and you understand the risk.</p></div>' +
      '<h2>Strings and other helpers</h2>' +
      '<p>The strings tool prints runs of printable characters from a binary file. It is useful for finding a version string or a path inside a program without reading the whole binary. Lab images may not include it, so the lesson uses od for the examples. The principle is the same: extract the readable parts and judge from them.</p>' +
      '<h2>Checksums: the other half of identification</h2>' +
      '<p>Identifying a file by its type tells you what it looks like, but it does not tell you whether it is the file you expected. A checksum answers that question. The coreutils programs md5sum and sha256sum print a digest of the contents, and any change to the bytes changes the digest. When a publisher gives you a checksum for a download, compute the same digest locally and compare the two values before you use the file.</p>' +
      '<p>A digest is only as trustworthy as the source of the expected value. A checksum published on the same server as the file protects against corruption, not against an attacker who can change both. Use a checksum from a separate, trusted channel when security matters, and prefer SHA-256 over MD5, which is no longer collision resistant.</p>' +
      '<p>Combine the tools in order. First run file to confirm the type, then od to read the signature, then the checksum to confirm the identity, and only then decide whether to open or run the file. Each step costs little and each one removes a class of surprise.</p>' +
      '<h2>Reading the signature in context</h2>' +
      '<p>A signature tells you the format, but it does not tell you that the file is complete or uncompressed correctly. A gzip file that was cut short still starts with 1f 8b 08, and file may still report it as gzip compressed data. Tools such as gzip -t test the whole stream, and they report an error if a block is missing. Run the test before you rely on an archive that came from an unreliable transfer.</p>' +
      '<p>Keep in mind that od prints bytes in the order they appear in the file. Values that span several bytes, such as 32-bit integers in a binary header, depend on the byte order of the producing machine, and od has options for the common widths when you need them. For this unit, the bytes you read are the bytes on disk, and that is the fact to rely on.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates a gzip file and asks you to identify it with the file utility. Then it asks you to save the first three bytes in hexadecimal. The checker reads the saved output to confirm you looked at the signature rather than guessing from the name.</p>' +
      '</div>',
    keyTakeaways: [
      "File extensions are hints; file identifies a type from magic numbers and structure in the first bytes.",
      "od prints raw bytes in octal, hexadecimal, or character form, and -N limits how many bytes it reads.",
      "The gzip signature starts with 1f 8b 08, which is a good example of reading a magic number yourself.",
      "Inspect unknown files with file and od before you run them or open them in an editor."
    ],
    furtherReading: [
      { title: "file manual page on man7.org", url: "https://man7.org/linux/man-pages/man1/file.1.html" },
      { title: "GNU coreutils manual: od invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "comparing-files-diff-cmp-comm": {
    title: "Comparing Files: diff, cmp & comm",
    intuition: "<p>Three tools compare files, and each answers a different question. <code>cmp</code> reports where two files first differ, <code>diff</code> lists the changes that turn one file into another, and <code>comm</code> compares two sorted lists and sorts each line into three columns. Knowing which question you are asking tells you which tool to use, and the exit status of each lets a script act on the answer.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Exit status first</h2>' +
      '<p>All three tools return an exit status that a script can test. The convention is zero when the files are the same, one when they differ, and a value greater than one when the tool itself has a problem, such as a missing file. That convention is why <code>if cmp -s a b</code> is a clean test for identical contents. The option <code>-s</code> suppresses the output so only the status remains.</p>' +
      '<p>The exit status is what a script uses. The printed output is for people. When you write a script, decide first whether you need a yes or no answer, a list of changes, or a set relationship, and then choose the tool.</p>' +
      '<h2>cmp: the first byte that differs</h2>' +
      '<p>The command <code>cmp</code> compares two files byte by byte and stops at the first difference. It prints the byte offset and the line number where that difference occurs. It does not show the rest of the changes, so it is the fastest way to answer whether two files match and where they first diverge. For binary files it is the right tool, because a line-based diff makes little sense for data that has no lines.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'a\\nb\\nc\\n\' &gt; old.txt\nprintf \'a\\nB\\nc\\nd\\n\' &gt; new.txt\ncmp old.txt new.txt</code></pre>' +
      '<p>The output reports that the files differ at character 3, on line 2, where the lowercase b in the old file meets the uppercase B in the new one.</p>' +
      '<h2>diff: the changes between two files</h2>' +
      '<p>The command <code>diff</code> prints the changes needed to turn the first file into the second. The default format is the normal diff format, which uses commands such as <code>2c2</code>, meaning line two of the first file is changed into line two of the second, and <code>3a4</code>, meaning after line three of the first file, line four of the second file is added. Each change lists the old lines with a less-than sign and the new lines with a greater-than sign.</p>' +
      '<pre><code class="language-bash">cd /workspace\ndiff old.txt new.txt</code></pre>' +
      '<p>The output shows the changed line and the appended line. The unified format, which the option <code>-u</code> selects, is easier for people to read in a patch. It shows a few lines of context around each change, with a plus sign for additions and a minus sign for removals. Patches for software use the unified format, because tools such as patch apply it reliably.</p>' +
      '<h2>Directories and recursive comparison</h2>' +
      '<p>The option <code>-r</code> compares two directories recursively, which is a way to see every change between a project and its copy. The option <code>-q</code> reports only which files differ, without the content. For very large trees, the combination of recursive comparison and a checksum tool is often faster, but diff gives the most readable result.</p>' +
      '<h2>comm: sets from sorted lists</h2>' +
      '<p>The command <code>comm</code> reads two files that are sorted in the same order and prints three columns. The first column holds the lines unique to the first file, the second holds the lines unique to the second, and the third holds the lines common to both. The options <code>-1</code>, <code>-2</code>, and <code>-3</code> suppress columns. For example, <code>comm -23</code> prints only the lines unique to the first file, which is a set difference.</p>' +
      '<p>The sorting requirement is strict. If the inputs are not sorted with the same collation, comm gives wrong results without any error. Use sort on both files first, and use the same sort options for both, as the lab does.</p>' +
      '<pre><code class="language-bash">cd /workspace\nsort old.txt &gt; old.sorted\nsort new.txt &gt; new.sorted\ncomm -23 old.sorted new.sorted</code></pre>' +
      '<p>The output is the line b, which appears in the old file and not in the new sorted list.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>cmp -s</code> in a script that only needs a yes or no answer. Use diff when you need to show a person what changed, and use comm when the question is about membership in two lists.</p></div>' +
      '<h2>Comparing output without temporary files</h2>' +
      '<p>Many shells let you compare the output of two commands directly, using a process substitution such as <code>diff &lt;(command1) &lt;(command2)</code>. The shell gives each command a file-like name, so diff reads them as if they were files. This avoids temporary files, but it is a bash feature, not a POSIX one, so it belongs in bash scripts rather than in portable ones.</p>' +
      '<h2>Comparing whole directories</h2>' +
      '<p>To compare two trees, the recursive option of diff prints the changed files along with their differences. Adding <code>-q</code> reduces the output to the names of the files that differ, and a single line for each file that exists in only one tree. This is the right view when you want to know what changed rather than how. A common command is <code>diff -rq old new</code>, which lists the differences without printing each line.</p>' +
      '<p>Read the exit status of the directory comparison the same way as for a file: zero means identical trees, and one means at least one difference. Because the comparison is by content, a file that changed only its timestamp is not reported, which is the behavior you want for a backup check.</p>' +
      '<p>When the trees are large, a checksum of every file is often faster than a full textual diff, but a diff gives the detail that a checksum cannot. Choose the tool according to the question you are asking.</p>' +
      '<h2>Reading a diff you did not write</h2>' +
      '<p>When you review a change someone else made, start with the summary, then read the hunks in order. Each hunk begins with a header that gives the line ranges in the old and new files. A line that starts with a minus sign existed only in the old file, a line with a plus sign exists only in the new file, and an unmarked line is context that is the same in both. Reading the context tells you what the change is attached to, which is often more important than the change itself.</p>' +
      '<p>Be wary of whitespace-only changes, which create large diffs that hide the real edit. diff has options that ignore whitespace, and they are useful for review, although the final file must still be checked in its exact form before it is used.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab creates two versions of a small file, then asks you to save the diff, the first byte difference reported by cmp, and the lines unique to the first file using comm. Each answer is written to a file for the checker.</p>' +
      '</div>',
    keyTakeaways: [
      "cmp reports the first byte that differs, which is the fastest test for identical contents.",
      "diff prints the changes between files in normal or unified format, and it is the right tool for patches and reviews.",
      "comm compares two sorted files into three columns, and both inputs must be sorted with the same collation.",
      "Exit status zero means the files are the same, which makes these tools reliable in scripts."
    ],
    furtherReading: [
      { title: "GNU diffutils manual", url: "https://www.gnu.org/software/diffutils/manual/diffutils.html" },
      { title: "GNU coreutils manual: comm invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },

  "editing-with-nano-and-vim": {
    title: "Editing Files: nano and vim Survival Basics",
    intuition: "<p>Two editors are installed in the lab, and you need only enough of each to save a file and get out. <code>nano</code> shows its shortcuts on screen and is the easiest for a first edit. <code>vim</code> is modal, which means the same key does different things in different modes, and it rewards the time you spend learning it. This unit covers the survival set for both, and it shows how to make scripted edits when no screen is available.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Why an editor needs modes or shortcuts</h2>' +
      '<p>A terminal sends every key press to the program that is running in front of it. An editor must therefore decide what each key means. Most editors use modifier keys, such as Control, to separate commands from text. <code>nano</code> does that, and shows the most common commands along the bottom of the screen. <code>vim</code> goes further and uses modes: in normal mode, letters are commands, and in insert mode, letters are text. The mode is shown in the status line.</p>' +
      '<p>Both editors write bytes to a file in the same way the shell does. They keep the file descriptor open, write the new contents, and close it. Some editors write a new file and rename it, which the hard link unit explained. Neither editor changes the encoding unless you tell it to, so a file in UTF-8 stays in UTF-8.</p>' +
      '<h2>nano: the shortcuts on screen</h2>' +
      '<p>Start nano with a file name. Type text as you would in a normal program. The caret notation in the bottom bar means Control. The most useful keys are Control-O to write the file out, Control-X to exit, Control-W to search, Control-K to cut a line, Control-U to paste it, and Control-G for help. Control-X asks whether to save if you have changed the file, so answer the prompt before you leave.</p>' +
      '<p>nano is a good editor for quick changes to configuration files and for notes. It does not offer the speed of vim for large edits, but it has no mode to learn, and the on-screen help covers the rest.</p>' +
      '<h2>vim: the three modes you need</h2>' +
      '<p>vim starts in normal mode. Normal mode moves the cursor with h, j, k, and l, and it runs commands. The key <code>i</code> enters insert mode, where letters are inserted as text, and the Escape key returns you to normal mode. The key <code>a</code> appends after the cursor, and <code>o</code> opens a new line below. Command-line mode begins with a colon, and it is where you save and quit: <code>:w</code> writes, <code>:q</code> quits, <code>:wq</code> does both, and <code>:q!</code> quits without saving.</p>' +
      '<p>Knowing these keys is enough to edit any file. A few more are worth learning early. The key <code>dd</code> deletes a line, <code>yy</code> copies it, <code>p</code> pastes below the cursor, and <code>u</code> undoes the last change. Searching uses a slash followed by a pattern, and the key <code>n</code> repeats the search.</p>' +
      '<pre><code class="language-bash">cd /workspace\nprintf \'hello\\n\' &gt; note.txt\nvim -es -c \'normal A world\' -c wq note.txt\ncat note.txt</code></pre>' +
      '<p>The command runs vim in silent Ex mode, which is how a script edits a file without a screen. It moves to the end of the first line, appends the word, and writes and quits. The output is hello world.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The -e and -s options put vim into Ex mode, which reads commands and does not need a terminal. Each -c option runs one command, in order. This is a reliable way to make repeatable edits in a script, and it avoids interactive prompts.</p></div>' +
      '<h2>Scripted substitution</h2>' +
      '<p>The same Ex mode can run substitutions. The command <code>%s/old/new/</code> replaces the first match on every line, and adding a trailing g replaces every match on each line. Scripted edits are useful when you need the same change in many files, and they are easier to review than a sequence of manual edits. Test on a copy first, because a bad pattern affects every match.</p>' +
      '<p>For plain text replacement in a pipeline, sed is often simpler. Vim in Ex mode is most useful when you want the editor\'s own commands, such as moving between windows or using its regular expressions with its settings.</p>' +
      '<h2>nano version and checking the install</h2>' +
      '<p>Both editors can print their version. The option <code>--version</code> for nano prints a line that starts with GNU nano and the release number. It is a quick check that the editor is installed before a script tries to run it, and it is the same habit as checking the help of any program when no manual is available.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not run vim with sudo on a file you are not sure about. Editing a system file as root can break a machine, and a stray save may replace a configuration that the system needs to boot. Make a copy first and edit the copy.</p></div>' +
      '<h2>Choosing an editor for the job</h2>' +
      '<p>nano is the right choice for a one-off change to a configuration file when you want the shortcuts visible and no modes to remember. vim is the right choice for repeated edits, for editing very large files, and for scripted changes. Use vim -R to open a file read-only when you want to look without the risk of saving a change by accident, and vim -d to show the differences between two files side by side.</p>' +
      '<p>Both editors create temporary swap or backup files while you edit. If the session ends badly, a swap file can remain and vim will warn you the next time you open the file. Read the warning, decide whether the swap holds unsaved work, and only then delete it. Ignoring the warning is the usual way to lose an edit.</p>' +
      '<p>Whatever editor you choose, save early and often, and check the result with cat or less before you close the terminal. The editor shows what you typed, but the file on disk is the thing that matters.</p>' +
      '<h2>Practice in the lab</h2>' +
      '<p>The lab uses vim in Ex mode to make two edits to a file, and it asks you to save the version of nano. The checks read the final file contents and the version line, so you can see that the scripted edits did what they say.</p>' +
      '</div>',
    keyTakeaways: [
      "nano shows its shortcuts on screen, with Control-O to save and Control-X to exit.",
      "vim has normal and insert modes; i enters insert mode, Escape returns to normal mode, and :wq saves and quits.",
      "vim -es with -c options runs editor commands from a script without a screen.",
      "Substitution with %s is a fast way to make a repeatable change, and it should be tested on a copy first."
    ],
    furtherReading: [
      { title: "GNU nano manual", url: "https://www.nano-editor.org/docs.php" },
      { title: "Vim documentation index", url: "https://vimhelp.org/" }
    ]
  },

  "case-how-less-opens-huge-files": {
    title: "System Deep-Dive: How less Opens a Huge File Instantly",
    intuition: "<p>When you open a multigigabyte log with <code>less</code>, the first screen appears at once. The program does not read the whole file to get there. It seeks to the place it needs, reads a block of bytes, finds the line boundaries it needs, and draws the screen. The trick is that the file is a sequence of bytes with a known size, which lets the pager jump anywhere, and that it reads lazily. This case follows the calls behind that behavior.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What less must know to draw one screen</h2>' +
      '<p>To draw the first screen, less needs the first lines of the file, enough to fill the terminal rows. It needs to know where each of those lines starts and ends, and it needs the file size so it can display the position indicator. It does not need the last line, the middle of the file, or any line beyond the screen. The design of less follows directly from that requirement. It reads on demand, and it remembers the byte offsets of the lines it has seen.</p>' +
      '<p>The pager keeps a small index of line starts, which grows as you scroll. Each entry is a byte offset, so the index is far smaller than the file. Because the offset is a number, less can jump to a line whose offset it knows, and it can reach the end by seeking to the size of the file.</p>' +
      '<h2>The system calls behind the first screen</h2>' +
      '<p>When less opens a regular file, it calls the open system call and asks for the file size with fstat. It then reads a block of data with read, which the kernel satisfies from the page cache or from disk. The size tells the pager where the end is. If you press G to jump to the end, less seeks near the end with lseek and reads backward to find a line boundary. It does not need to read the file from the beginning to reach the last line.</p>' +
      '<p>A call such as lseek moves the file position without reading any data. That cost is constant, regardless of how large the file is. A read of one block costs roughly the same whether the file is a megabyte or a terabyte. These two operations together are the reason the first screen is immediate.</p>' +
      '<h2>Why a pipe behaves differently</h2>' +
      '<p>When the input is a pipe, less cannot seek, because a pipe has no size and no position that can be set. The program must read the stream from the beginning and keep what it has read if you want to go back. For a large stream, this means it buffers as much as it needs in memory and possibly on disk. A command that produces output slowly will also make the pager wait, because the screen cannot be filled until enough data arrives.</p>' +
      '<p>This explains a practical difference. less on a file is instant, while the same content piped in may need a moment, and jumping to the end of a stream requires reading all of it first.</p>' +
      '<h2>The page cache makes repeat reads cheap</h2>' +
      '<p>The kernel keeps recently read file data in memory, in the page cache. When less reads a block that was read recently, the kernel copies it from memory instead of from disk. That is why scrolling back to a part you just read is quick, and why opening the same log twice is faster the second time. The cache is shared among all processes, so another program that reads the file also benefits.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The page cache is managed by the kernel, not by less. A program cannot delete it, and the kernel reclaims memory from it when another program needs the space. This is why memory use looks high on a busy system even when no program seems to be using much.</p></div>' +
      '<h2>Searching a huge file</h2>' +
      '<p>Searching is also lazy. less reads blocks in sequence from the current position and stops at the first match. A search that hits the first screen is fast, and a search that must scan the whole file takes time proportional to the size of the file. The cost is in reading, not in the search itself, which is why patterns that match early feel instant.</p>' +
      '<h2>What to take from this</h2>' +
      '<p>A pager is fast on files because it reads only what the screen needs and seeks to what you ask for. When you work with a large file, prefer tools that seek, such as tail and head, for a fixed part of the file, and use less when you want to browse. If a file lives on a slow network filesystem, the same design still helps, because less reads only the blocks it shows.</p>' +
      '<p>You can see the system calls yourself with strace. Trace only the calls related to opening and seeking, and notice how few reads happen before the first screen is ready.</p>' +
      '<pre><code class="language-bash">cd /workspace\nseq 1 100000 &gt; big.txt\nstrace -e trace=openat,lseek,read -o trace.txt less -F big.txt &lt; /dev/null\nwc -l trace.txt</code></pre>' +
      '<p>The trace file lists the calls. The exact count depends on the environment, but the number of reads is small compared with the size of the file.</p>' +
      '<h2>What to check when a large file is slow</h2>' +
      '<p>A pager is fast for opening a file, but some operations take time. Asking for line numbers in the display can require less to count newlines from the start of the file, which means reading the file. Searching for a pattern that does not appear reads to the end. Jumping to the end with G reads backward from the last block, which is quick, while a search with a pattern that matches rarely is slow because it must examine almost everything.</p>' +
      '<p>When something is slow, ask which operation you requested. If you only need the last part of a log, tail is faster than less, because it never needs the start of the file. If you need one matching region, grep with a few lines of context often answers the question before a pager is opened at all. Match the tool to the question, and the file size stops being a problem.</p>' +
      '<p>Files on network filesystems behave differently from local disks, because every block read may cross the network. In that case, reading fewer blocks matters more, and a pager that reads only what it displays is still the better choice than a tool that loads the whole file into memory.</p>' +
      '</div>',
    keyTakeaways: [
      "less reads on demand and keeps only a small index of line offsets, so the first screen appears without reading the whole file.",
      "lseek moves the file position without reading data, which makes jumping to the end of a large file cheap.",
      "A pipe cannot be sought, so a pager must read a stream from the beginning and buffer what it needs.",
      "The kernel page cache makes repeated reads of recently used blocks fast, and it is shared by all processes."
    ],
    furtherReading: [
      { title: "lseek(2): reposition read/write file offset", url: "https://man7.org/linux/man-pages/man2/lseek.2.html" },
      { title: "read(2): read from a file descriptor", url: "https://man7.org/linux/man-pages/man2/read.2.html" }
    ]
  },

  "build-wc-clone": {
    title: "Build: A wc Clone in Bash",
    intuition: "<p>A small version of a familiar tool is a good test of what you have learned. In this build you write <code>mywc.sh</code>, a script that prints the line count, word count, byte count, and file name of its argument, in the same order as wc. The task uses wc itself for the line and byte counts and asks you to count words with a loop, which makes you think about whitespace and about reading a file line by line.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write a script named <code>/workspace/mywc.sh</code>. It takes exactly one argument, the name of a file. It prints four fields separated by single spaces: the number of newline characters in the file, the number of words, the number of bytes, and the file name exactly as it was given. A word is a run of characters that are not spaces, tabs, or newlines. If the number of arguments is not one, the script prints a usage line to standard error and exits with status 2.</p>' +
      '<p>For a file that contains the two lines "one two" and "three", the expected output is <code>2 3 14 sample.txt</code>. The checker compares the output exactly, so the format matters as much as the numbers.</p>' +
      '<h2>Count the lines and bytes with wc</h2>' +
      '<p>Lines and bytes are the easy part, and the reference solution uses wc for both. Redirect the file into wc so the output is a bare number, and strip any padding the program adds. Using the same tool for these two counts is correct, because wc is the authority on what a newline and a byte are. Your own code is needed for the word count, which wc does too, but the point of the build is to write it yourself.</p>' +
      '<h2>Count the words with a loop</h2>' +
      '<p>A line-by-line loop with <code>read</code> is the natural way to count words in bash. The option <code>-r</code> stops read from interpreting backslashes, and clearing IFS keeps leading whitespace. The loop must also handle a last line that has no newline at the end, which read reports as a failure while still setting the variable. The test <code>|| [ -n "$line" ]</code> handles that case.</p>' +
      '<p>To count the words on a line, split it by the shell into positional parameters and read the count of them. Unquoted expansion splits on whitespace and then applies pathname expansion, which is the risk here: a word that looks like a glob would expand to file names. Turning off globbing with <code>set -f</code> prevents that. Test your script on a line that contains an asterisk to confirm it counts the asterisk as one word.</p>' +
      '<h2>Reading the file with a redirect</h2>' +
      '<p>Use the input redirection <code>done &lt; "$file"</code> after the loop, rather than piping cat into the loop. A pipe would run the loop in a subshell in many shells, and the variables would be lost after the loop ends. Keeping the redirect on the loop is the simplest correct structure. The file name is quoted, so a name with spaces works.</p>' +
      '<h2>Checking your work</h2>' +
      '<p>Create the sample file in the first lab step, then run the script on it. Compare the output with the expected line. If the word count is wrong, print the intermediate values and see which line disagrees with what you expect. A common mistake is to count the words of the whole file as a single line, which gives the wrong number when the last line is missing its newline.</p>' +
      '<h2>Common mistakes to avoid</h2>' +
      '<p>The first mistake is counting words with a for loop over the output of cat. The shell then splits on every whitespace character and expands any glob, so the count is wrong for lines that contain an asterisk, and it breaks for files with very long lines. The second mistake is forgetting the final line of a file that has no newline. The read loop in the reference handles that case, and it is the reason the test on the read status is more than a formality.</p>' +
      '<p>The third mistake is printing the file name with a path you did not intend. The specification asks for the name exactly as it was given, so the script must not resolve it to an absolute path. The fourth is forgetting to quote the file name in the redirect, which fails on any name with a space. Run your version on a file whose name contains a space before you consider it finished.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>The reference solution below keeps the structure of the description. It checks the arguments, counts lines and bytes with wc, and counts words in a loop with globbing turned off. Compare it with your own version after you finish the lab, and notice the choice to capture the file name before the loop changes the positional parameters.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# mywc.sh FILE: print lines, words, bytes, and the file name\nset -eu\nset -f\n[ $# -eq 1 ] || { echo "usage: mywc.sh FILE" &gt;&amp;2; exit 2; }\nfile=$1\nlines=$(wc -l &lt; "$file" | tr -d \' \')\nbytes=$(wc -c &lt; "$file" | tr -d \' \')\nwords=0\nwhile IFS= read -r line || [ -n "$line" ]; do\n  set -- $line\n  words=$((words + $#))\ndone &lt; "$file"\necho "$lines $words $bytes $file"</code></pre>' +
      '<p>The reference counts words with the positional parameters of a simple loop. It is short because the shell does the splitting. The price is that the loop reads the file only through the redirect, which is correct and efficient for a file of ordinary size.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Add a -l option that prints only the line count, or make the script accept several files and print a total line. Each extension teaches something about argument handling. Keep the script short, and use the checker output as a guide when you change the behavior.</p>' +
      '</div>',
    keyTakeaways: [
      "wc is authoritative for lines and bytes, and a small loop with read can count words line by line.",
      "The || [ -n line ] test keeps the last line when a file lacks a final newline.",
      "set -f stops the shell from expanding words that look like globs while the loop splits them.",
      "Redirect the file into the loop instead of piping into it, so variables survive the loop."
    ],
    furtherReading: [
      { title: "Bash manual: the read builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU coreutils manual: wc invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  }
});
