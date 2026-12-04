window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m01"] = Object.assign(window.MODULE_CONTENT["m01"] || {}, {
  "what-happens-when-you-type-a-command": {
    title: "What Happens When You Type a Command",
    intuition: "<p>Typing <code>ls</code> and pressing Enter feels like one action, but it crosses several layers: the terminal emulator, a pseudo-terminal, the kernel, the shell, and finally the program itself. Think of it as a relay. Each layer receives bytes, does one small job, and passes the bytes on. Once you know the relay, a hung program, a missing prompt, or a stray Ctrl-C becomes much easier to explain.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The trip in one picture</h2>' +
      '<p>The diagram below follows one command from the moment a key goes down to the moment the next prompt appears. The arrows at the top are input; the arrows near the bottom are the output path back to your screen. Each box is a stage that the next lesson sections describe in more detail.</p>' +
      '<div class="mermaid">flowchart TB\n  key["Keypress in the window"] --&gt; emu["Terminal emulator"]\n  emu --&gt; master["pty master, held by the emulator"]\n  master --&gt; ldisc["Line discipline in the kernel"]\n  ldisc --&gt; slave["pty slave, fds 0 1 2 of bash"]\n  slave --&gt; bash["bash reads the line"]\n  bash --&gt; parse["Parse and expand the words"]\n  parse --&gt; fork["fork, then execve in the child"]\n  fork --&gt; prog["Program runs and makes system calls"]\n  prog --&gt; out["Output written to the slave"]\n  out --&gt; render["Emulator draws the text"]\n  bash --&gt; wait["bash waits and reads the exit status"]\n  wait --&gt; prompt["bash prints the next prompt"]</div>' +
      '<h2>From keypress to the pty</h2>' +
      '<p>When you press a key, the operating system delivers the keystroke to the window that has focus. The terminal emulator is an ordinary graphical program. It does not run your command. It holds the master end of a pseudo-terminal pair, and it writes the bytes that represent your keys into that master. Those bytes are not yet visible to bash.</p>' +
      '<p>Between the master and the slave sits the <em>line discipline</em>, a piece of kernel code that processes the byte stream. It can echo the characters back so you see them, let you edit the line with Backspace, and hold the input back until you press Enter. Only then does the kernel make the completed line readable on the slave end, which is the terminal device that the shell and its children use as their standard input.</p>' +
      '<h2>Bash reads and runs the line</h2>' +
      '<p>Bash has been sitting in a <code>read()</code> call on file descriptor 0, which is the slave end. When the line arrives, bash does not simply hand it to a program. It performs the shell operation described in the next unit: it breaks the text into words and operators, parses the structure, expands variables and globs, removes quotes, and sets up redirections. Only after that does it decide what to run.</p>' +
      '<p>For an external program such as <code>ls</code>, bash searches <code>$PATH</code> for a matching executable file. Then it calls <code>fork()</code>, which creates a child process that is a copy of bash. In the child, bash applies the redirections and calls <code>execve()</code> with the program path and its arguments. The <code>execve()</code> call replaces the child memory image with the new program. The process ID stays the same, which is why the program that runs is still "the child" of bash.</p>' +
      '<p>Bash does not exit or run the program itself. It is the parent, so it calls a wait function such as <code>waitpid()</code> and blocks until the child finishes. The reason for forking first is that the shell must survive. If bash called <code>execve()</code> directly, the shell would be replaced and the command would be the last thing that happened in that terminal.</p>' +
      '<h2>The program makes system calls</h2>' +
      '<p><code>ls</code> is a compiled C program. It cannot open a directory, read its entries, or write text to a terminal by itself. Each of those actions is a <em>system call</em>: a request from user code to the kernel, made through a controlled entry point. The kernel checks the request, performs the work, and returns a result or an error number. A single <code>ls</code> run makes a few dozen of these calls, including opening shared libraries, opening the directory, reading entries, and writing to file descriptor 1.</p>' +
      '<p>You can watch the boundary with <code>strace</code>, which records system calls made by a process. The filter below shows only the <code>execve</code> call, so the first line is the moment the child becomes <code>ls</code>.</p>' +
      '<pre><code class="language-bash">strace -e trace=execve ls /workspace</code></pre>' +
      '<p>The first line of output looks like <code>execve("/bin/ls", ["ls", "/workspace"], ...) = 0</code>. The exact path depends on where <code>ls</code> is installed, and <code>strace</code> writes its report to standard error, so it appears on the same terminal as the listing. The final line, <code>+++ exited with 0 +++</code>, tells you the program ended normally.</p>' +
      '<h2>Output travels back</h2>' +
      '<p>When <code>ls</code> writes a line to file descriptor 1, the bytes go into the slave. The line discipline applies output processing first. By default it converts each newline into a carriage return followed by a newline, which is why the cursor returns to the left margin. The bytes then appear on the master side, where the emulator reads them.</p>' +
      '<p>The emulator does not treat the bytes as a simple string. It interprets control sequences: colors, cursor moves, and line clears. It then draws the result in its window. This is also why a program that prints escape sequences to a file looks like noise when you <code>cat</code> that file in a plain terminal.</p>' +
      '<h2>Exit status and the next prompt</h2>' +
      '<p>When the child exits, the kernel records its exit status and wakes up bash. Bash stores the status in the special parameter <code>$?</code>, and the next prompt is simply more bytes that bash writes to the slave. The status uses a simple convention: 0 means success, 1 to 125 mean the program reported a failure, 126 means the file was found but not executable, 127 means the command was not found, and 128 plus N means the program was killed by signal N.</p>' +
      '<pre><code class="language-bash">ls /nope; echo "status=$?"</code></pre>' +
      '<p>This prints an error from <code>ls</code> and then <code>status=2</code>, because <code>ls</code> reports an inaccessible path with exit status 2. The same pattern explains the exit status 130 you get after pressing Ctrl-C at a running command: 130 is 128 plus 2, and signal 2 is SIGINT.</p>' +
      '<h2>Hands-on: follow the stages</h2>' +
      '<p>Start by confirming where your shell lives. The first command prints the terminal device. The second prints the process ID of the shell. The third lists processes with their parent IDs, so you can see that <code>ps</code> is a child of bash.</p>' +
      '<pre><code class="language-bash">tty\necho $$\nps -o pid,ppid,tty,comm</code></pre>' +
      '<p>In the lab, <code>tty</code> prints <code>/dev/pts/0</code>. The PIDs you see will differ from run to run. In the <code>ps</code> output, the <code>PPID</code> column of the <code>ps</code> line matches the PID that <code>echo $$</code> printed, and the <code>TT</code> column shows <code>pts/0</code> for both processes.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>The lab has no man pages installed. Use <code>--help</code> for programs, <code>help</code> for shell builtins, and the online pages at man7.org for system calls and the rest of the reference material.</p></div>' +
      '<p>Finally, read the lines of a single command in order. Keypress, emulator, master, line discipline, slave, bash, fork, execve, system calls, output, exit status, prompt. Every later lesson in this module zooms into one of those boxes, and the rest of the course uses the same picture when something goes wrong.</p>' +
      '</div>',
    keyTakeaways: [
      "A typed command passes through the emulator, the pty master, the line discipline, the pty slave, bash, the kernel, and the program, and the output travels back the same way.",
      "Bash runs an external program by calling fork, then execve in the child, and waiting for the child to exit.",
      "The exit status in $? reports success or failure, and a value of 128 plus N means the program was killed by signal N.",
      "The commands tty, echo $$, ps -o pid,ppid,tty,comm, and strace -e trace=execve let you observe each stage directly."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Operation", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "execve(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "fork(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/fork.2.html" },
      { title: "strace(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/strace.1.html" }
    ]
  },
  "terminals-ttys-and-ptys": {
    title: "Terminals, TTYs & Pseudo-Terminals",
    intuition: "<p>A terminal is a device that turns keystrokes into bytes for a program and turns bytes from the program back into text on a screen. Unix kept that model when the hardware changed from teletypes to windows, so a terminal window is really a pseudo-terminal: a pair of kernel devices that behave like a serial line. Knowing this explains why Ctrl-C works, why Backspace edits a line, and why some full-screen programs take over the keyboard.</p>",
    content: '<div class="lesson-content">' +
      '<h2>A short history of the terminal</h2>' +
      '<p>The word <em>tty</em> is short for teletypewriter. Early Unix machines were reached through teletypes, which were keyboards and printers connected over serial lines. The terminal was a separate box at the end of a cable, and the computer only saw a stream of characters arriving on a device file. Hardware terminals such as the VT100 added escape sequences, special byte patterns that move the cursor or change colors, so a program could drive the screen.</p>' +
      '<p>Linux kept the same model in several forms. Serial lines appear as devices such as <code>/dev/ttyS0</code>. The virtual consoles that you reach with Ctrl-Alt-F1 through F6 are ttys implemented by the kernel. A terminal window on a desktop is one more variation, and it is the one most people use every day. The software layers are the same in all of them, which is why one set of rules explains them all.</p>' +
      '<h3>What a terminal emulator is</h3>' +
      '<p>A terminal emulator is a graphical program that imitates a hardware terminal. It draws a grid of characters, sends the bytes for your key presses to a device, and interprets the bytes it receives. When a program prints a color code or moves the cursor, the emulator changes its display model. The emulator is not the shell and it is not the kernel. It is the piece that stands in for the physical terminal.</p>' +
      '<p>Because the emulator is only a front end, you can swap one for another without changing the shell or your commands. tmux is a terminal emulator too, from the point of view of the programs inside it: it holds the master side of a pseudo-terminal for each pane and draws the panes itself.</p>' +
      '<h2>The pseudo-terminal pair</h2>' +
      '<p>A pseudo-terminal, or pty, is a pair of linked devices described in pty(7). The <em>master</em> side is held by the emulator, or by ssh or tmux. The <em>slave</em> side looks like a real terminal to any program that opens it. Whatever is written to the master comes out as input on the slave, and whatever a program writes to the slave comes out of the master. The emulator opens the master through <code>/dev/ptmx</code>, and the kernel creates a matching slave whose name appears under <code>/dev/pts/</code>.</p>' +
      '<p>Bash and the programs it starts use the slave for their standard input, output, and error. You can check this directly. The first command prints the terminal device of the current shell. The second lists the open file descriptors of the shell process.</p>' +
      '<pre><code class="language-bash">tty\nls -l /proc/$$/fd</code></pre>' +
      '<p>In the lab, <code>tty</code> prints <code>/dev/pts/0</code>, and the descriptor listing shows descriptors 0, 1, and 2 all pointing at that device. You will also see descriptor 255. Bash keeps a duplicate of the terminal there for its own use, so that it can still reach the terminal when it changes the standard descriptors for a command.</p>' +
      '<h2>The line discipline</h2>' +
      '<p>Between the master and the slave, the kernel runs a component called the line discipline. Every tty has one, and it is the reason terminals feel like they have built-in editing. A program chooses its mode with the <code>termios</code> interface, described in termios(3), and the most common mode is <em>canonical</em>, also called cooked mode.</p>' +
      '<p>In canonical mode, input is delivered one line at a time. Until you press Enter, the kernel keeps the characters in a buffer, lets you erase the last one with the erase character (usually Backspace, which is <code>^?</code>), and lets you discard the whole line with the kill character (<code>^U</code>). The echo flag copies each typed character back to the screen, so you can see what you type. This is why a program that reads one line gets the line already edited.</p>' +
      '<p>In <em>raw</em> mode, the line discipline delivers each byte as soon as it arrives. There is no editing and usually no echo. Full-screen programs such as vim and less switch to this kind of mode. They need to read single keys, such as the j key for moving down, and draw the screen themselves. When they exit, they restore the previous settings, which is why your shell prompt looks normal again afterward.</p>' +
      '<h2>Control characters become signals</h2>' +
      '<p>In canonical mode with signal generation turned on, three control characters are special. Ctrl-C sends SIGINT to the foreground process group, Ctrl-Z sends SIGTSTP, which usually suspends the job, and Ctrl-\\ sends SIGQUIT. The kernel does this work, not the program, so it still works even if the program is busy and ignores its input.</p>' +
      '<p>Ctrl-D is different. It is not a signal at all. In canonical mode, the end-of-file character at the start of a line makes the next <code>read()</code> return zero bytes, and a read of zero bytes means end of file. That is why <code>cat</code> with no arguments exits when you press Ctrl-D on an empty line. If you type some text first and then press Ctrl-D, the kernel passes the partial line on without a newline, and you must press Ctrl-D again to reach end of file.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Raw mode turns off signal generation, so Ctrl-C arrives at the program as the byte 0x03. Vim receives it as an ordinary key press and decides for itself what to do, which is why Ctrl-C in vim cancels a pending command instead of killing the editor.</p></div>' +
      '<h2>Inspecting the settings with stty</h2>' +
      '<p>The <code>stty</code> utility reads and changes the settings of the terminal it runs on. With <code>-a</code> it prints all of them. The control characters appear as pairs such as <code>intr = ^C</code>, and flags appear by name, with a leading minus when they are off.</p>' +
      '<pre><code class="language-bash">stty -a</code></pre>' +
      '<p>In the lab, the output includes <code>intr = ^C</code>, <code>quit = ^\\</code>, <code>erase = ^?</code>, <code>kill = ^U</code>, <code>eof = ^D</code>, and <code>susp = ^Z</code>. These are the same keys described above. The output is long, but the names are the ones to look for when you wonder what a key does.</p>' +
      '<h2>TERM and terminfo</h2>' +
      '<p>The emulator is one kind of terminal, and programs need to know which one. The <code>TERM</code> environment variable names the terminal type. In the lab it is <code>xterm-256color</code>. Programs look up that name in the terminfo database, which lists the escape sequences the terminal understands for clearing the screen, moving the cursor, and setting colors. If <code>TERM</code> names a terminal that the emulator does not match, full-screen programs draw garbage or refuse to start. You rarely need to change this, but it is the first thing to check when screen output looks wrong.</p>' +
      '<h2>Hands-on: watch the cooked and raw modes</h2>' +
      '<p>Run <code>cat</code> with no arguments. It reads from the terminal and copies each line to the output. Type a line and press Enter, then press Ctrl-D on an empty line. The program exits because the read returns zero bytes.</p>' +
      '<pre><code class="language-bash">cat</code></pre>' +
      '<p>Before you run it again, notice that you can edit the line with Backspace before you press Enter. That editing is done by the line discipline, not by <code>cat</code>. Then run <code>stty -a</code> again and find the <code>icanon</code> and <code>echo</code> flags. Both are on in the normal shell, which is why the editing and echo you just saw work.</p>' +
      '</div>',
    keyTakeaways: [
      "A terminal window is a pseudo-terminal: the emulator holds the master side, and the shell and its programs use the slave side at /dev/pts/N.",
      "The line discipline in the kernel provides canonical editing with Backspace and Ctrl-U, and echo, until a program switches the tty to raw mode.",
      "Ctrl-C, Ctrl-Z, and Ctrl-\\ become signals sent to the foreground process group, while Ctrl-D is the end-of-file character and is not a signal.",
      "The stty -a command shows the active control characters and flags, and TERM with terminfo tells programs which escape sequences to use."
    ],
    furtherReading: [
      { title: "pty(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/pty.7.html" },
      { title: "tty(4) - Linux manual page", url: "https://man7.org/linux/man-pages/man4/tty.4.html" },
      { title: "termios(3) - Linux manual page", url: "https://man7.org/linux/man-pages/man3/termios.3.html" }
    ]
  },
  "shell-read-parse-execute-loop": {
    title: "The Shell's Read, Parse & Execute Loop",
    intuition: "<p>A shell is a loop: read a line, work out what it means, run it, wait, and repeat. Most of the surprises in shell scripting come from the middle step. Bash does not see your command as one string. It splits the text into words, expands some of them, removes quotes, and only then calls a program with a list of arguments. Once you can predict that sequence, quoting bugs stop being mysterious.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The loop</h2>' +
      '<p>An interactive bash prints a prompt, reads a line, and performs the shell operation on it. The same steps happen to commands read from a script file and to commands passed with <code>bash -c</code>. The bash manual describes the operation in its Shell Operation section, and this unit follows that order: read the input, break it into words and operators, parse the words into commands, perform expansions, perform redirections, execute, and wait for the command to finish.</p>' +
      '<p>The steps are easier to follow when you keep one example in mind. Take the line <code>printf \'[%s]\\n\' $x</code> with <code>x</code> set to two words. The rest of this unit explains why that line prints two lines and what the quotes change.</p>' +
      '<h2>Tokenizing: words and operators</h2>' +
      '<p>Bash breaks the line into <em>tokens</em>. Some tokens are <em>words</em>, and others are <em>operators</em>. The operators are the control operators <code>|</code>, <code>||</code>, <code>&amp;</code>, <code>&amp;&amp;</code>, <code>;</code>, <code>;;</code>, <code>(</code>, and <code>)</code>, plus the redirection operators such as <code>&lt;</code>, <code>&gt;</code>, and <code>&gt;&gt;</code>. Whitespace and the operator characters separate words, unless a character is quoted.</p>' +
      '<p>Quoting controls this step. A backslash makes the next character literal. Single quotes keep everything between them literal, so no expansion and no backslash escape happens inside them. Double quotes also keep the words together, but they still allow <code>$</code> expansion, command substitution, and backslash escapes for a few characters. The quote characters themselves are removed later, in the quote removal step.</p>' +
      '<p>The effect of quoting on file names is the easiest place to see the difference. The first command creates one file whose name contains a space. The second creates two files, one named <code>a</code> and one named <code>b</code>.</p>' +
      '<pre><code class="language-bash">touch \'a b\'\ntouch a b\nls</code></pre>' +
      '<p>The first <code>touch</code> call receives one argument, <code>a b</code>, because the single quotes kept the space inside the word. The second receives two arguments, because the unquoted space ended the first word. Bash makes this decision in the tokenizing step, before any program sees the arguments.</p>' +
      '<h2>Parsing: from words to commands</h2>' +
      '<p>After tokenizing, bash parses the tokens into a structure. A <em>simple command</em> is an optional list of variable assignments, followed by words and redirections. The first word is the command name, and the rest are its arguments. A <em>pipeline</em> joins commands with <code>|</code>. A <em>list</em> joins pipelines with <code>;</code>, <code>&amp;</code>, <code>&amp;&amp;</code>, or <code>||</code>. A <em>compound command</em> is a construct such as <code>if</code>, <code>for</code>, <code>while</code>, <code>case</code>, a subshell in parentheses, or a group in braces.</p>' +
      '<p>Reserved words such as <code>if</code>, <code>then</code>, <code>do</code>, and <code>done</code> are recognized only where a command name could appear, and only when they are not quoted. So <code>echo if</code> prints the word <code>if</code>, because <code>if</code> is an argument there, not a keyword. This rule is why shell keywords do not interfere with ordinary words in most of your commands.</p>' +
      '<h2>Expansions, in the order bash performs them</h2>' +
      '<p>Expansion is the step that causes most surprises. Bash performs these expansions on each word, in the following order:</p>' +
      '<ol><li><strong>Brace expansion</strong> creates several words from a pattern such as <code>{a,b}</code> or <code>{1..3}</code>. It is purely textual and happens first.</li>' +
      '<li><strong>Tilde expansion</strong> replaces <code>~</code> with the home directory, and <code>~user</code> with that user home.</li>' +
      '<li><strong>Parameter and variable expansion</strong> replaces <code>$name</code> with its value.</li>' +
      '<li><strong>Arithmetic expansion</strong> replaces <code>$((...))</code> with a number.</li>' +
      '<li><strong>Command substitution</strong> replaces <code>$(...)</code> with the output of a command.</li>' +
      '<li><strong>Word splitting</strong> breaks the results of the unquoted expansions into separate words wherever characters in <code>IFS</code> appear, by default spaces, tabs, and newlines.</li>' +
      '<li><strong>Pathname expansion</strong> matches words that contain <code>*</code>, <code>?</code>, or <code>[</code> against existing file names.</li>' +
      '<li><strong>Quote removal</strong> deletes the remaining quote characters, so that the program receives the text without them.</li></ol>' +
      '<p>Redirections come after expansion. Bash opens the files named in <code>&gt;</code> and similar operators, and it does so before the command runs. Only then does the command execute.</p>' +
      '<h2>Quoting changes the words</h2>' +
      '<p>Word splitting and pathname expansion apply only to unquoted results of expansion. That is why the value of <code>x</code> in the next example behaves differently depending on the quotes around <code>$x</code>. The variable holds two words separated by two spaces.</p>' +
      '<pre><code class="language-bash">x="a  b"\nprintf \'[%s]\\n\' $x\nprintf \'[%s]\\n\' "$x"</code></pre>' +
      '<p>The unquoted <code>$x</code> is split at the spaces, so <code>printf</code> receives two arguments, <code>a</code> and <code>b</code>, and it prints each one on its own line inside brackets. The quoted <code>"$x"</code> is one word, so <code>printf</code> prints <code>[a  b]</code> once. The format string is quoted with single quotes, so the <code>\\n</code> is passed to <code>printf</code>, which interprets it as a newline.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>An unquoted variable is also subject to pathname expansion. If <code>x</code> is <code>*</code>, then <code>echo $x</code> lists the files in the current directory. Quote variables unless you want that behavior.</p></div>' +
      '<h2>Hands-on: watch the expansion with set -x</h2>' +
      '<p>The <code>set -x</code> option makes bash print each command after expansion, with a plus sign in front. This is the most direct way to see the words that a program actually receives. Run the block below and compare the trace with the output.</p>' +
      '<pre><code class="language-bash">x="a  b"\nset -x\nprintf \'[%s]\\n\' $x\nprintf \'[%s]\\n\' "$x"\nset +x</code></pre>' +
      '<p>The trace for the unquoted call shows <code>+ printf \'[%s]\\n\' a b</code>, which is the two-word list that <code>printf</code> received. The trace for the quoted call shows <code>+ printf \'[%s]\\n\' \'a  b\'</code>, with the value kept as one word. Bash adds the single quotes in the trace only to show you where word boundaries are. The program itself never sees them. The final <code>set +x</code> turns tracing off again.</p>' +
      '<h2>Execute and wait</h2>' +
      '<p>After the words and redirections are ready, bash executes the command. A builtin runs inside the shell process. An external program runs in a child process, as described in the first unit of this module. Bash then waits for the command to finish and stores its exit status in <code>$?</code>. The status is what makes <code>&amp;&amp;</code> and <code>||</code> work. In <code>false &amp;&amp; echo yes</code>, the <code>echo</code> never runs, because <code>false</code> reports 1.</p>' +
      '<pre><code class="language-bash">false; echo $?\ntrue; echo $?</code></pre>' +
      '<p>The first line prints 1 and the second prints 0. Most programs use more than these two values, and a later lesson in this module covers the full range. Pipelines report the status of their last command in <code>$?</code>, and the array <code>PIPESTATUS</code> keeps the status of each stage.</p>' +
      '</div>',
    keyTakeaways: [
      "Bash runs each line through tokenizing, parsing, expansion, quote removal, redirection, execution, and waiting, in that order.",
      "Single quotes keep text literal, double quotes keep words together but allow $ expansion, and unquoted results are split on IFS and globbed.",
      "Expansion order is brace, tilde, parameter, arithmetic, command substitution, word splitting, pathname expansion, and then quote removal.",
      "The set -x option prints each command after expansion, which is the quickest way to confirm the words a program will receive."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Operation", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "builtins-programs-aliases-functions": {
    title: "Builtins, Programs, Aliases & Functions",
    intuition: "<p>When you type a word at the prompt, bash has to decide what it means, and there are several candidates: a keyword, an alias, a function, a builtin, or a program file on disk. The answer depends on a fixed lookup order. Knowing that order lets you predict which <code>cd</code> or <code>echo</code> actually runs, and it explains why some commands must live inside the shell itself.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Five kinds of name</h2>' +
      '<p>A command name can refer to one of five things. A <em>reserved word</em> is a keyword such as <code>if</code>, <code>for</code>, or <code>{</code>, and it is recognized only in command position. An <em>alias</em> is a short name for a piece of text that the shell substitutes before parsing, in interactive shells. A <em>shell function</em> is a named group of commands defined inside the shell. A <em>builtin</em> is a command that is implemented inside the shell itself, such as <code>cd</code>, <code>export</code>, or <code>printf</code>. A <em>program</em> is an executable file found through <code>$PATH</code>, such as <code>/bin/ls</code>.</p>' +
      '<p>When a plain word is not a keyword, bash checks these in order. First it checks for an alias, which is expanded when the line is read in an interactive shell. Next it checks for a function with that name. Then it checks for a builtin. If none of those match, it searches the directories listed in <code>$PATH</code> from left to right and runs the first executable file it finds. Bash remembers those lookups in a hash table, so repeated runs do not search the path again. The <code>hash</code> builtin shows the table, and <code>hash -r</code> clears it.</p>' +
      '<h2>Why cd, export, and read are builtins</h2>' +
      '<p>A program started by bash runs in a child process. A child receives a copy of the parent environment, but it cannot change the parent state. The working directory, the shell variables, and the exported environment all belong to the shell process. If <code>cd</code> were an external program, it would change the directory of a child and then exit, and your prompt would not move. The same is true of <code>export</code> and <code>read</code>. They must act on the shell that runs them, so bash implements them as builtins.</p>' +
      '<p>You can see the child-process rule with a short experiment. The first command runs a new bash that changes its own directory. The second command runs in your shell and prints the directory that your shell still has.</p>' +
      '<pre><code class="language-bash">bash -c \'cd /tmp\'\npwd</code></pre>' +
      '<p>The <code>pwd</code> output is still <code>/workspace</code>, the directory you were in before. The child shell moved to <code>/tmp</code> and then exited, taking its change with it. A builtin avoids this, because it runs inside your shell and changes the state directly.</p>' +
      '<h2>Asking bash what a name is</h2>' +
      '<p>The <code>type</code> builtin tells you what bash will run for a name. It prints the kind of name and, for a program, its path. The <code>-a</code> option lists every match in lookup order, and <code>-t</code> prints a single word that is easy to test in a script. The output for <code>type</code> is the most reliable answer to the question "what runs when I type this", so prefer it over <code>which</code>, which is an external program that only searches <code>$PATH</code> and cannot see aliases, functions, or builtins.</p>' +
      '<pre><code class="language-bash">type printf\ntype time\ntype [\ntype -a echo</code></pre>' +
      '<p>The first command reports that <code>printf</code> is a shell builtin, and <code>time</code> is a shell keyword. The bracket <code>[</code> is a builtin, while <code>[[</code> is a keyword with its own grammar. The last command prints two lines: <code>echo is a shell builtin</code>, followed by <code>echo is /bin/echo</code>. Bash prefers the builtin, and the program is still available if you call its full path.</p>' +
      '<p>The lab does not have man pages installed. For a builtin, use <code>help name</code>, for example <code>help cd</code>. For a program, use <code>--help</code>, and for system calls and the rest of the reference, use the online man pages at man7.org. This is a common situation on minimal containers, so it is worth getting used to.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p><code>type -t</code> prints one of <code>alias</code>, <code>keyword</code>, <code>function</code>, <code>builtin</code>, or <code>file</code>. The <code>command -v</code> form prints the path for a program, or the bare name for a builtin, keyword, alias, or function, and it is meant for use in <code>if</code> tests.</p></div>' +
      '<h2>Bypassing functions and aliases</h2>' +
      '<p>Sometimes you need the original command even though a function or alias has taken its name. The <code>command</code> builtin runs a name while skipping aliases and functions, and it finds builtins and programs. The <code>builtin</code> builtin runs only a shell builtin, and fails if there is none with that name. Putting a backslash in front of a word stops alias expansion for that word. Quoting is the simplest way to say "not the alias".</p>' +
      '<p>The next block defines a function named <code>echo</code>. After that, an ordinary <code>echo</code> runs the function, but <code>command echo</code> skips it and runs the builtin. The final <code>unset</code> removes the function again.</p>' +
      '<pre><code class="language-bash">echo() { printf \'function: %s\\n\' "$*"; }\necho hi\ncommand echo hi\nunset -f echo</code></pre>' +
      '<p>The first call prints <code>function: hi</code>, and the second prints <code>hi</code>. Bash does not check functions when you use <code>command</code>, so the builtin runs. This is the normal way to call a wrapper from inside the wrapper itself without recursing forever.</p>' +
      '<h2>Aliases and functions with the same name</h2>' +
      '<p>Because aliases are checked before functions, an alias wins when both exist with the same name. The example defines a function first and then an alias with the same name. Typing the name runs the alias, and the backslash form runs the function. Aliases are expanded only in interactive shells, so this behavior is most visible at the prompt, and scripts do not normally see your aliases.</p>' +
      '<pre><code class="language-bash">greet() { echo function; }\nalias greet=\'echo alias\'\ngreet\n\\greet\nunalias greet\nunset -f greet</code></pre>' +
      '<p>The first <code>greet</code> prints <code>alias</code>, because the alias text <code>echo alias</code> replaces the word before lookup. The backslash version prints <code>function</code>, because quoting prevented alias expansion and the function was found next. Removing both definitions returns the names to normal.</p>' +
      '<h2>Hands-on: check the lookup order</h2>' +
      '<p>Run the commands below, in order. Each one answers a question about the names you use, and together they show the lookup order from the first section of this unit.</p>' +
      '<pre><code class="language-bash">type -a echo\ntype -t cd\ncommand -v printf\ncommand -v ls</code></pre>' +
      '<p>The <code>type -a echo</code> output lists the builtin before the program, which is the order bash uses. <code>type -t cd</code> prints <code>builtin</code>. The <code>command -v printf</code> line prints the bare name, because <code>printf</code> is a builtin, while <code>command -v ls</code> prints the path of the <code>ls</code> file found through <code>$PATH</code>.</p>' +
      '</div>',
    keyTakeaways: [
      "Bash resolves a plain name by checking aliases, then functions, then builtins, then executable files found through PATH, with the hash table caching the path lookups.",
      "cd, export, and read must be builtins because a child process cannot change the working directory or variables of its parent shell.",
      "Use type, type -a, type -t, and command -v to learn what runs, prefer type over which, and use command, builtin, or a backslash to bypass functions and aliases.",
      "In the lab there are no man pages, so use help for builtins, --help for programs, and man7.org for the full reference."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Command Search and Execution", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "man-pages(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" }
    ]
  }
});
