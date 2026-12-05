window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m09"] = Object.assign(window.MODULE_CONTENT["m09"] || {}, {
  "shell-vs-environment-variables": {
    title: "Shell Variables vs Environment Variables",
    intuition: "<p>A shell variable is a value that bash keeps for itself, and an environment variable is a copy of that value that bash hands to every program it starts. Both are written the same way, as <code>name=value</code>, which makes the difference easy to miss. The only thing that decides whether a program sees a value is the export attribute. Once you can tell the two apart, many surprises with scripts, subshells, and tools that ignore your settings become easy to explain.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two places a value can live</h2>' +
      '<p>When you type a line such as <code>greeting=hello</code> at the prompt, bash stores that value in its own memory. The name <code>greeting</code> is now a shell variable. Inside bash you can read it with <code>$greeting</code>, use it in an <code>if</code> statement or a loop, and change it at any time. None of the programs that bash starts can see it, because a shell variable is not part of anything that gets passed on.</p>' +
      '<pre><code class="language-bash">greeting=hello\necho "$greeting"\nenv | grep greeting</code></pre>' +
      '<p>The first line of output is <code>hello</code>, because bash can read its own variable. The second command prints nothing. <code>env</code> prints the environment, which is the list of <code>NAME=value</code> strings that bash gives to each new program. The name <code>greeting</code> is not on that list, so <code>grep</code> finds no match, prints nothing, and exits with status 1.</p>' +
      '<h2>The export attribute</h2>' +
      '<p>The <code>export</code> command marks a variable so that bash copies it into the environment of every program it starts from then on. The value does not have to be set again. <code>export greeting</code> changes only the attribute. The value stays exactly where it was.</p>' +
      '<pre><code class="language-bash">export greeting\nenv | grep greeting</code></pre>' +
      '<p>Now the second command prints <code>greeting=hello</code>. The <code>declare</code> builtin shows the attribute directly. An unexported variable prints as <code>declare -- greeting="hello"</code>, and an exported one has an <code>x</code> flag, as in <code>declare -x greeting="hello"</code>. The <code>printenv</code> command is a shortcut for reading the environment alone: <code>printenv greeting</code> prints the value only when the variable is exported, and prints nothing otherwise.</p>' +
      '<h2>Reading the two lists</h2>' +
      '<p><code>set</code> with no arguments prints every shell variable and every function that bash knows about. That is usually far more output than you need. When the question is what a child program will receive, use <code>env</code> or <code>printenv</code>, because they show only the exported variables. If a program behaves as though a setting is missing, the first check is <code>printenv NAME</code>, and the second check is <code>set | grep NAME</code> to see whether the variable exists in the shell at all.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>A variable can exist in the shell and be missing from the environment at the same time. That combination is the most common cause of "it works at the prompt but not in my script".</p></div>' +
      '<h2>Temporary values for one command</h2>' +
      '<p>An assignment placed directly in front of a command gives that one command its own environment value. The shell variable itself does not change. Bash removes the temporary value when the command ends.</p>' +
      '<pre><code class="language-bash">LANGUAGE_HINT=verbose env | grep LANGUAGE_HINT\necho "[${LANGUAGE_HINT:-unset}]"</code></pre>' +
      '<p>The first command prints <code>LANGUAGE_HINT=verbose</code>, because <code>env</code> received the value. The second command prints <code>[unset]</code>, because the shell never stored the value. This pattern is useful when you want to change one program\'s behavior without changing anything else.</p>' +
      '<h2>Removing a value or the export mark</h2>' +
      '<p><code>unset name</code> removes the variable from the shell entirely. <code>export -n name</code> is different: it keeps the value in the shell but removes the export attribute, so later programs stop receiving it. This is handy when you want to test a program with and without a setting while keeping the shell variable around for later use.</p>' +
      '<h3>Why the split exists</h3>' +
      '<p>The split is older than Linux and is shared by every POSIX shell. A shell needs private variables for its own logic, such as a loop counter or a path it is building, and it would be wasteful and risky to pass all of them to every program. Programs need a much smaller and more stable set of values, such as where the home directory is, which editor to use, and where to find commands. The environment is that smaller set. Exporting is how you say that a particular name belongs in it.</p>' +
      '<p>This also explains why a variable can look correct at the prompt and still be absent for a program. The shell is not hiding anything from you. It is doing what the design asks, and the program sees only the list it was given.</p>' +
      '<h3>A worked example</h3>' +
      '<p>Suppose a script named <code>build.sh</code> uses a variable called <code>BUILD_DIR</code>, and you set it at the prompt before running the script. Whether the script sees the value depends on one word. Without <code>export</code>, the script finds the variable unset and falls back to its default. With <code>export</code>, the script uses the directory you chose. The script does not change. Only the attribute of the variable at the prompt changed.</p>' +
      '<p>When you are unsure what a process received, do not guess from the shell. Ask the program. The <code>export -p</code> command lists every variable the shell would pass on, in a form that can be read back by bash, and <code>printenv</code> with no arguments prints the same information as plain lines. Comparing either list with the variables you think you exported usually reveals the gap in a few seconds.</p>' +
      '<p>When a value should reach one run and nothing else, the prefix form is the better tool, because the shell is left exactly as it was. Choosing between plain assignment, export, and prefix assignment is mostly a question of how long the value should live and who should be able to see it. Plain assignment lives in the shell, export lives in every later program, and a prefix lives for one command.</p>' +
      '<h2>Common mistakes</h2>' +
      '<p>Three mistakes account for most of the confusion. The first is setting a value in the shell and then running a script that expects it, without exporting it first. The second is writing spaces around the equals sign. In <code>name = value</code> bash treats <code>name</code> as a command and <code>=</code> and <code>value</code> as arguments to it. The third is assuming that a name in one case is the same as the name in another case. Variable names are case sensitive, so <code>Path</code> and <code>PATH</code> are different variables, and only <code>PATH</code> affects command lookup.</p>' +
      '</div>',
    keyTakeaways: [
      "A shell variable lives in bash. Only exported variables are copied into the environment that child programs receive.",
      "export changes the attribute, not the value. declare -p shows the x flag on exported variables.",
      "A prefix assignment such as NAME=value command gives one command a value without changing the shell.",
      "When a program ignores a setting, check printenv first and set second."
    ],
    furtherReading: [
      { title: "Bash manual: Shell Parameters and the environment", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX: Environment Variables", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap08.html" }
    ]
  },
  "export-and-inheritance": {
    title: "export & How Children Inherit the Environment",
    intuition: "<p>A child process receives a copy of its parent's environment when it starts, and after that the two processes are independent. A change made in the child does not reach the parent, and a change made in the parent after the child starts does not reach the child either. This one rule explains why a script cannot set a variable in your shell, why a directory change inside a script does not move you, and why a value you add too late is invisible to a program that is already running.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Fork, exec, and the copy</h2>' +
      '<p>When bash runs an external command, it creates a new process by duplicating itself and then replaces the copy with the new program. The duplication step is <code>fork</code>, and the replacement step is <code>execve</code>. The environment is handed over during the replacement. Bash builds an array of <code>NAME=value</code> strings from its exported variables and passes that array to <code>execve</code> along with the program path and the arguments. The new program receives only that array.</p>' +
      '<p>Because of this order, the environment a program sees is fixed when the program starts. Bash can change its own variables at any moment, but the child already has its own copy. The child is not connected to the parent by a live link.</p>' +
      '<h2>A child can read but not write back</h2>' +
      '<p>The next example shows the rule in both directions. The inner bash changes the variable and the directory, and the outer shell keeps its original values.</p>' +
      '<pre><code class="language-bash">export COLOR=blue\nbash -c \'echo "child sees $COLOR"; COLOR=red; cd /tmp; echo "child now $COLOR in $(pwd)"\'\necho "parent still $COLOR in $(pwd)"</code></pre>' +
      '<p>The output is three lines. The child first sees <code>blue</code>, then changes its own copy to <code>red</code> and moves to <code>/tmp</code>. The parent then prints <code>blue</code> and the directory it was already in. The child\'s changes disappear when the child exits. This is the same reason that a script you run with <code>bash script.sh</code> cannot change the directory of your terminal. The working directory is per process, and the child gets its own copy of it.</p>' +
      '<p>Other process state behaves the same way. File descriptors, the umask, and signal handling are inherited as copies, and later changes in one process do not affect the other. The environment is simply the most visible of these copies, because you can inspect it with ordinary commands.</p>' +
      '<h2>Setting a value for one command</h2>' +
      '<p>A prefix assignment passes a value only to the program that follows it. The parent never sees the value. You can use this to give a program a setting without exporting it in your shell.</p>' +
      '<pre><code class="language-bash">MODE=fast bash -c \'echo "child MODE=$MODE"\'\necho "parent MODE=${MODE:-unset}"</code></pre>' +
      '<p>The first line prints <code>child MODE=fast</code>. The second prints <code>parent MODE=unset</code>. The prefix form and the export form differ in one important way: the prefix form applies to a single command, while an exported variable applies to every command that the shell starts afterward.</p>' +
      '<h2>Cleaning the environment</h2>' +
      '<p>Sometimes you want a program to run with almost nothing from your shell. The <code>env</code> command can start a program with an empty environment when you use <code>-i</code>, and it can remove one variable with <code>-u</code>. Bash can do the same for a single <code>exec</code>: <code>exec -c</code> replaces the shell with the program and passes an empty environment. Clearing the environment is a common step in reproducing a bug, because it shows whether a program depends on something in your shell that you did not know about.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>An empty environment still leaves the program with the default behavior of the C library. Many programs then fall back to a default PATH or a default locale, so a clean run is not the same as a run on a machine with no software at all.</p></div>' +
      '<h2>Looking at the block the kernel received</h2>' +
      '<p>Linux stores the environment that a process started with in its <code>/proc</code> entry. The file <code>/proc/PID/environ</code> holds the strings separated by null bytes, so you translate the null bytes into newlines before you read them. The shell variable <code>$$</code> is the PID of the current bash process.</p>' +
      '<pre><code class="language-bash">export COLOR=blue\nbash -c "tr \'\\\\0\' \'\\\\n\' &lt; /proc/\\$\\$/environ | grep ^COLOR="</code></pre>' +
      '<p>The output is <code>COLOR=blue</code>. The child bash was started after the export, so its block contains the value. The variable <code>$$</code> is expanded inside the child, so it names the child process. If you export a variable in a shell that is already running, that shell\'s own block does not change, and the value appears only in programs started after the export. Bash does not rewrite the block as its variables change.</p>' +
      '<h2>Why scripts cannot change your shell</h2>' +
      '<p>This is the most frequent surprise for new users. You write a script that sets a variable and changes the directory, run it with <code>bash</code> or by path, and find nothing changed when it finishes. The script ran in a child process, so its changes lived in the child copy and disappeared with it. The fix is not to make the child change the parent, because the design does not allow that. The fix is to run the file inside the current shell with the <code>source</code> command, which reads its lines as if you had typed them at the prompt.</p>' +
      '<p>A useful rule is that anything you would have to type again in every new shell belongs in a file, and anything you type once to test an idea belongs at the prompt. Mixing the two is what turns a startup file into a pile of half-remembered experiments.</p>' +
      '<p>Sourcing has a cost. A sourced file can change anything in your shell, including PATH, aliases, and options, so a mistake in it affects the whole session. Use sourcing for configuration files that are meant to change the shell, and run ordinary tasks as child programs so that their side effects stay contained.</p>' +
      '<h2>A practical rule</h2>' +
      '<p>When you need a value in a program, export it before you start the program, and keep the export in the same place that starts the program. When you need a value for one run, use a prefix assignment. When you need a change to come back to the shell, a child process cannot do it for you. Use <code>source</code> or <code>.</code> to run the file inside the current shell instead, which the startup file lesson covers in detail.</p>' +
      '</div>',
    keyTakeaways: [
      "A child process gets a copy of the environment at exec time. Later changes in either process do not cross the boundary.",
      "A directory change or a variable change inside a child process never affects the parent shell.",
      "A prefix assignment gives one command a value for that run only. An export affects every command started afterward.",
      "/proc/PID/environ shows the environment block a process was started with."
    ],
    furtherReading: [
      { title: "execve(2): execute a program", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "fork(2): create a child process", url: "https://man7.org/linux/man-pages/man2/fork.2.html" },
      { title: "Bash manual: Environment", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "how-path-lookup-works": {
    title: "How PATH Lookup Works",
    intuition: "<p>When you type a bare word such as <code>ls</code>, bash must decide what it names. It checks a fixed order of candidates: aliases, functions, builtins, and reserved words come first, and only then does it search the directories listed in <code>PATH</code>. The first match wins, so a program placed early in the list can hide a later one without any warning. Learning this order turns a confusing wrong-version mystery into a short, checkable question.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What PATH holds</h2>' +
      '<p>The <code>PATH</code> variable is a single string of directory names separated by colons. Bash reads it each time it needs to find a command that is not a builtin or a function. You can see the entries one per line with a small pipeline.</p>' +
      '<pre><code class="language-bash">echo "$PATH" | tr \':\' \'\\n\'</code></pre>' +
      '<p>A typical list starts with directories such as <code>/usr/local/bin</code>, followed by <code>/usr/bin</code> and <code>/bin</code>. The order matters. The directories are searched from left to right, and bash stops at the first directory that contains an executable file with the name you typed.</p>' +
      '<h2>The order bash uses</h2>' +
      '<p>For a bare word, bash does not go straight to PATH. The full sequence is shown below. In an interactive shell, aliases are expanded first. Functions come next, then builtins such as <code>cd</code> and <code>printf</code>, then reserved words such as <code>if</code> and <code>time</code>. Only after these checks does bash search PATH for an external program.</p>' +
      '<div class="mermaid">flowchart TB\n  word["Bare command word"] --&gt; al["Alias, interactive shells only"]\n  al --&gt; fn["Shell function"]\n  fn --&gt; bi["Builtin"]\n  bi --&gt; kw["Reserved word"]\n  kw --&gt; pa["Search PATH left to right"]\n  pa --&gt; ok["First executable match runs"]</div>' +
      '<p>The <code>type</code> builtin tells you which candidate bash would use. Running <code>type -a echo</code> shows both answers in order: the builtin first, then the file in a directory on PATH. The builtin wins, which is why <code>echo</code> in a script usually does not run the external file.</p>' +
      '<h2>When the path is not searched</h2>' +
      '<p>If the name you type contains a slash, bash does not search PATH at all. A command such as <code>./tool</code> or <code>/workspace/bin/tool</code> names one file directly. This is how you run a program that is not in any PATH directory, and it is also how you bypass an entry that shadows the one you want.</p>' +
      '<h2>Empty entries and the current directory</h2>' +
      '<p>An empty entry in PATH means the current directory. A leading colon, a trailing colon, or a double colon in the middle all add the current directory to the search. Many security problems start from this. If you run <code>ls</code> in a directory that someone else controls, and that directory is on PATH, a file named <code>ls</code> there can run in place of the real command. Keep the current directory out of PATH and call local programs with <code>./</code> instead.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Never add <code>.</code> or an empty entry to PATH in a shared or unfamiliar directory. Put any directory you control at the end of PATH, and only after you have checked what is in it.</p></div>' +
      '<h2>The lookup cache</h2>' +
      '<p>After bash finds a program, it remembers the full path in a hash table, so the next run does not search PATH again. The <code>hash</code> builtin lists the remembered entries, and <code>hash -r</code> clears them. Assigning a new value to PATH also clears the table. The cache matters when you install a new program into a directory that is earlier on PATH and bash keeps running the old one. In that case, run <code>hash -r</code> and try again.</p>' +
      '<p>The cache also helps scripts stay honest. A script that depends on a tool can check for it with <code>command -v jq &gt;/dev/null || exit 1</code>, which uses the same search that the shell uses and fails early with a clear status. Doing the check at the top of the script is much better than finding out halfway through that a required program was never on PATH.</p>' +
      '<h3>Adding a directory safely</h3>' +
      '<p>To add a directory, put it at the end of PATH unless you have a reason to put it first. A directory at the end is used only when no earlier directory has a program with the same name, so system programs keep their priority. A directory at the front overrides them silently, which causes many odd bugs. The usual form is <code>PATH="$PATH:$HOME/bin"</code>. Quoting the whole value keeps any space in a path safe, and the check with <code>type -a</code> afterward confirms the result.</p>' +
      '<p>Putting a directory in front is still useful for a tool you want to replace on purpose, such as a newer compiler installed under your home directory. In that case, run <code>type -a</code> after the change, so you can see that the new location wins and that nothing else in front of it was added by accident.</p>' +
      '<h2>Exit statuses for lookup failures</h2>' +
      '<p>Two statuses tell you what happened when a command could not run. Status 127 means bash could not find the command anywhere it looked. Status 126 means bash found a file but could not execute it, usually because the execute bit is missing or the file is not a program. A script that prints "command not found" for a file that is clearly there is often hitting status 126 because of permissions, not a PATH problem.</p>' +
      '<pre><code class="language-bash">nope-cmd; echo "status=$?"\ntype -t printf ls</code></pre>' +
      '<p>The first line reports status 127. The second line prints <code>builtin</code> for <code>printf</code> and <code>file</code> for <code>ls</code>, because <code>ls</code> is found through PATH. Learning to read these two statuses saves a lot of time when a script behaves differently on two machines.</p>' +
      '<h2>Putting it together</h2>' +
      '<p>When a command runs the wrong program, ask three questions in order. Is the name an alias or a function in this shell? Is it a builtin? Which directory on PATH has it first? The <code>type -a</code> command answers all three at once, and <code>command -v</code> prints only the winning name or path, which is convenient in scripts. Changing PATH should be a deliberate act with a clear order, not a side effect of adding one more directory at the front.</p>' +
      '</div>',
    keyTakeaways: [
      "Bash checks aliases, functions, builtins, and reserved words before it searches PATH.",
      "PATH is searched left to right, and the first executable match wins.",
      "An empty entry in PATH means the current directory and can run the wrong program.",
      "Status 127 means not found, and status 126 means found but not executable."
    ],
    furtherReading: [
      { title: "Bash manual: Command Search and Execution", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX: Environment Variables (PATH)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap08.html" },
      { title: "POSIX: Shell Command Language", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "login-and-interactive-shells": {
    title: "Login, Interactive & Non-Interactive Shells",
    intuition: "<p>The word shell covers several situations that bash handles differently. A shell can be a login shell or not, and it can be interactive or not. A login shell reads a profile file once when you sign in, an interactive shell reads a prompt from you, and a non-interactive shell just runs commands and exits. Knowing which kind you are in tells you which startup files ran and why a script behaves differently when you type the same line at the prompt.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two questions, four combinations</h2>' +
      '<p>Bash asks two separate questions when it starts. The first is whether it is a login shell, meaning it was started as the first shell of a session, usually because you signed in on a console or over SSH. The second is whether it is interactive, meaning it is connected to a person who types commands and sees a prompt. Each question has a yes or no answer, so the combinations are login interactive, login non-interactive, non-login interactive, and non-login non-interactive. Most of what you do in a terminal tab is non-login interactive. Most of what a script does is non-login non-interactive.</p>' +
      '<h2>How to tell which shell you are in</h2>' +
      '<p>Bash stores its option flags in the special variable <code>$-</code>. When the shell is interactive, the letter <code>i</code> appears in that string. The <code>login_shell</code> option tells you whether the shell is a login shell. The <code>shopt</code> builtin reads it with the <code>-q</code> flag, which means quiet, so the command only sets a status.</p>' +
      '<pre><code class="language-bash">bash -c \'case $- in *i*) echo interactive;; *) echo batch;; esac\'\nbash -c \'shopt -q login_shell &amp;&amp; echo login || echo not-login\'</code></pre>' +
      '<p>The first command prints <code>batch</code>, because <code>bash -c</code> runs a command string and is not interactive. The second prints <code>not-login</code>. The <code>-l</code> option asks bash to act as a login shell, and <code>bash -l -c</code> with the same test prints <code>login</code>.</p>' +
      '<h2>What each kind of shell reads</h2>' +
      '<p>Login shells read the system profile and then one of the user profile files. Interactive non-login shells read <code>~/.bashrc</code>. Non-interactive shells read nothing by default, unless the <code>BASH_ENV</code> variable names a file, in which case bash reads that file before it runs the script. The next lesson lists the files in order. The key idea is that a file that is read only at login will not be read again when you open a new terminal tab.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A terminal application may start your shell as a login shell or as a plain interactive shell. Settings are often placed in the wrong file because the behavior depends on that choice. When a setting works in one tab and not another, check which kind of shell each tab is.</p></div>' +
      '<h2>Why scripts should not force interactivity</h2>' +
      '<p>When you need to put interactive-only code in a startup file, guard it with a test on the flags instead of a test on the terminal. The idiom <code>[[ $- == *i* ]] || return</code> near the top of <code>~/.bashrc</code> stops the rest of the file from running in a non-interactive shell. It is a reliable guard because it asks the shell about itself, and it works the same way in every setup that sources the file.</p>' +
      '<p>Scripts usually should not be interactive. If a script has no terminal on its input, an interactive shell prints warnings about job control and waits for input that never arrives. Only add <code>-i</code> when you have a specific reason, such as testing how your startup files behave. Scripts that need a setting should export it explicitly, so they do not depend on whether a particular file happened to be read.</p>' +
      '<pre><code class="language-bash">bash -i -c \'echo "$-"\' 2&gt;/dev/null &lt; /dev/null</code></pre>' +
      '<p>The command prints the flag string for an interactive shell, which contains <code>i</code>. Redirecting standard error hides the job control warnings that appear when no terminal is attached. Use this pattern for quick tests and never as a model for a real script.</p>' +
      '<h2>Where each kind shows up</h2>' +
      '<p>A tab opened from a desktop terminal is usually a non-login interactive shell. A console login, an SSH session, or a shell started with a login flag usually starts a login shell. Scripts started by cron, by a build tool, or by a service manager are usually non-interactive and often non-login. The same user can therefore run bash three different ways, and each way reads different files. That is why a setting that works in your terminal can be missing in a scheduled job, and why a deploy script can behave differently when a person runs it by hand.</p>' +
      '<p>The interactive flag also changes behavior inside the shell itself. Job control is on, so Ctrl-Z stops a job and the <code>bg</code> and <code>fg</code> builtins work. Aliases expand. Prompts are displayed, and history is saved. A script that depends on any of these will run differently in a batch context, so check the flags before you assume the behavior.</p>' +
      '<p>A quick way to see the consequences is to compare two tabs. Start a command that depends on a variable defined only in the login file, and run it in each tab. The tab that loads the login file has the variable, and the other tab does not. Nothing is broken in either tab. The two shells were simply started in different ways, and the difference is visible only when you ask each shell what kind it is.</p>' +
      '<p>The login flag matters less day to day, but it decides which profile file runs. If you change your default shell with <code>chsh</code>, remember that a new login session will start the shell as a login shell, while a terminal that a window manager opens often starts a plain interactive shell. Test both paths when a setting matters.</p>' +
      '<h2>Practical test for a new environment</h2>' +
      '<p>When you configure a new machine, check the shell kind before you check anything else. The three questions are simple. Did this shell start as a login shell? Is it interactive? Did the file you expected get read? Answering these first prevents long detours into the wrong file. A login shell is also the place where variables meant for every program should go, because every program started from that session inherits them.</p>' +
      '</div>',
    keyTakeaways: [
      "A login shell is the first shell of a session, and an interactive shell has a person at the prompt.",
      "The letter i in $- means the shell is interactive, and shopt -q login_shell tests for a login shell.",
      "Login shells read profile files once, while interactive non-login shells read ~/.bashrc.",
      "Scripts should not depend on interactive behavior, and they should export what they need."
    ],
    furtherReading: [
      { title: "Bash manual: Invoking Bash", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash manual: Bash Startup Files", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "startup-files-bashrc-profile": {
    title: "Startup Files: .bash_profile, .bashrc & .profile",
    intuition: "<p>Bash reads a small set of files when it starts, and which files it reads depends on whether the shell is a login shell and whether it is interactive. The files are plain shell scripts, so anything you can type can go in them. The practical problem is choosing the right file for each setting, and making sure the login path loads the interactive path. This lesson gives you the order and a way to test a file without touching your real home directory.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The order for each kind of shell</h2>' +
      '<p>For an interactive login shell, bash reads <code>/etc/profile</code> first, then the first of <code>~/.bash_profile</code>, <code>~/.bash_login</code>, or <code>~/.profile</code> that exists. Bash reads only one of the three user files. When the login shell exits, it reads <code>~/.bash_logout</code>. For an interactive shell that is not a login shell, bash reads <code>~/.bashrc</code> and nothing else. For a non-interactive shell, bash reads only the file named by <code>BASH_ENV</code>, if that variable is set.</p>' +
      '<table><thead><tr><th>Shell kind</th><th>Files read</th></tr></thead><tbody>' +
      '<tr><td>Login, interactive</td><td>/etc/profile, then the first user profile of .bash_profile, .bash_login, or .profile</td></tr>' +
      '<tr><td>Non-login, interactive</td><td>~/.bashrc</td></tr>' +
      '<tr><td>Non-interactive</td><td>The file named by BASH_ENV, if set</td></tr>' +
      '</tbody></table>' +
      '<p>The table makes one fact clear. A new terminal tab that is not a login shell does not read <code>~/.bash_profile</code>. A setting placed only there will not appear in that tab, and this is one of the most common reasons for a missing variable.</p>' +
      '<h2>The common pattern</h2>' +
      '<p>Many people solve this by making the login file load the interactive file. The login file sets things that should happen once per session, such as PATH and exported variables. The interactive file sets things that only make sense at a prompt, such as aliases, functions, and the prompt string. The login file then sources the interactive one, so both paths get the same settings.</p>' +
      '<pre><code class="language-bash">if [ -f "$HOME/.bashrc" ]; then . "$HOME/.bashrc"; fi</code></pre>' +
      '<p>The test uses <code>-f</code>, so a missing file is not an error. The dot command runs the file in the current shell, which is the only way for its variables and aliases to stay after it finishes. Running it as a separate program with <code>bash ~/.bashrc</code> would throw away every change.</p>' +
      '<h2>Which file gets which setting</h2>' +
      '<p>A simple split keeps the files easy to reason about. Put exports that every program needs, and PATH changes, in the login file. Put aliases, functions, shell options, and the prompt in <code>~/.bashrc</code>. Keep <code>~/.profile</code> for settings that other shells, such as <code>sh</code> or a graphical session, also need. Avoid printing output from either file, because some tools such as scp and rsync break when a login shell writes text to standard output before they start.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Test startup files with a fresh environment. <code>env -i</code> starts a program with no inherited variables, so the result depends only on the files you name.</p></div>' +
      '<h2>Testing a file without your real home</h2>' +
      '<p>The same idea works for the login path. Set <code>HOME</code> to a throwaway directory and start a login shell with a clean environment, so that the profile files in that directory are the only ones read. This is the safest way to test a change to <code>.bash_profile</code> without risking your real session, and it works in the lab just as it does on a laptop.</p>' +
      '<p>The <code>--rcfile</code> option makes an interactive shell read a file of your choice instead of <code>~/.bashrc</code>. Combined with <code>-i</code> and <code>-c</code>, you can test a file and print the result in one command. Pass <code>2&gt;/dev/null</code> and <code>&lt; /dev/null</code> so that job control warnings and terminal prompts do not clutter the output.</p>' +
      '<pre><code class="language-bash">printf \'DEMO_GREETING=from-rc\\n\' &gt; demo.bashrc\nbash --rcfile demo.bashrc -i -c \'echo "$DEMO_GREETING"\' 2&gt;/dev/null &lt; /dev/null</code></pre>' +
      '<p>The output is <code>from-rc</code>. The variable exists only because the file was read by the interactive shell. The same check works for any file, which makes it a quick way to verify changes before you put them in your real home directory.</p>' +
      '<h2>A minimal working setup</h2>' +
      '<p>A small, reliable setup uses two files with a few lines each. The login file loads the interactive file, sets the variables that every program needs, and does little else. The interactive file defines aliases, functions, shell options, and the prompt. Keeping both short makes them readable on one screen, which is the best protection against a file that quietly breaks every new session.</p>' +
      '<p>Some lines belong at the very top of the interactive file, before anything else. A check that stops the file when the shell is not interactive is the classic example. Without it, a script that sources the file can print prompt text or change options it did not ask for. A single line at the top keeps the file safe for scripts and remote commands.</p>' +
      '<p>Order inside a file matters. Bash reads the file from top to bottom, so a line that depends on a later line fails the first time. If the interactive file runs a tool that is found through PATH, the PATH line must come before the command that uses it, and an alias that refers to a function must come after the function is defined.</p>' +
      '<p>Keep a copy of the last working version before a large edit. When something breaks, copy the saved file back, open a new shell, and then compare the two versions line by line to find the change that caused the problem. A short history of working files is cheaper than a long search through a broken one.</p>' +
      '<p>Test each change in a new shell. Opening a fresh terminal tab, or starting a new login shell, shows whether the settings load from the beginning. This test is cheap, and it catches the most common mistake, which is a change that works only in the shell where you typed it by hand.</p>' +
      '<h2>When a file is read twice</h2>' +
      '<p>A common problem is a file that runs twice, once from the login path and once from the interactive path. The effect is usually harmless for exports, but it is a problem for PATH, where each pass adds the same directory again. Guard PATH changes so that they run only once, or keep the PATH change in the login file alone and let the interactive file leave PATH untouched.</p>' +
      '</div>',
    keyTakeaways: [
      "A login shell reads one user profile file, and a non-login interactive shell reads only ~/.bashrc.",
      "A login file that sources ~/.bashrc gives both kinds of shell the same settings.",
      "Put exports and PATH in the login path, and put aliases, functions, and the prompt in ~/.bashrc.",
      "The --rcfile option lets you test a startup file without changing your real home directory."
    ],
    furtherReading: [
      { title: "Bash manual: Bash Startup Files", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash manual: Invoking Bash", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "aliases-vs-functions": {
    title: "Aliases vs Functions",
    intuition: "<p>An alias and a function both give a short name to a longer command, but they work in different ways. An alias is a text substitution that bash performs while it reads a line, and it is only active in interactive shells by default. A function is a named block of commands that runs in the current shell and receives its own arguments. Aliases are good for a short typed shortcut. Functions are the right tool for anything with logic, parameters, or a need to be used in scripts.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What an alias really does</h2>' +
      '<p>An alias replaces the first word of a command with the text you defined. The replacement happens at the time bash reads the line, before it parses the rest of the command. Because it is plain text substitution, an alias cannot take arguments in the middle of its definition. Any arguments you type after the alias name are appended to the replacement text.</p>' +
      '<pre><code class="language-bash">alias ll="ls -l"\nll /workspace</code></pre>' +
      '<p>Bash expands <code>ll</code> into <code>ls -l</code> and then runs <code>ls -l /workspace</code>. The alias name is not a command on its own. You can see the definition with <code>alias ll</code>, and you can remove it with <code>unalias ll</code>.</p>' +
      '<h2>When aliases are active</h2>' +
      '<p>Alias expansion is turned on for interactive shells and turned off for scripts. This is a deliberate safety choice. A script should behave the same way regardless of what its author put in a personal file. If you need expansion in a script, you must turn it on with <code>shopt -s expand_aliases</code>, and the alias must be defined on an earlier line than the one that uses it, because bash reads a script one command at a time.</p>' +
      '<p>An alias whose text ends in a space also causes the next word to be checked for alias expansion. This is a small rule, but it explains why some chained aliases work and others do not.</p>' +
      '<h2>Bypassing an alias</h2>' +
      '<p>Sometimes you want the real command rather than the alias. Prefix the name with a backslash, as in <code>\\ls</code>, to skip the alias. The <code>command</code> builtin also skips aliases and functions, so <code>command ls</code> runs the external program. Both forms are useful when you are debugging a shortcut that does something unexpected.</p>' +
      '<h2>What a function is</h2>' +
      '<p>A function is a named compound command. It has its own positional parameters, so <code>$1</code> inside the function refers to the first argument of the call, not the first argument of the script. It runs in the current shell, so variables it changes stay changed after it returns. The <code>return</code> command ends the function and sets its exit status.</p>' +
      '<pre><code class="language-bash">shout() { echo "$1!"; }\nshout hello</code></pre>' +
      '<p>The output is <code>hello!</code>. The function works in scripts and in interactive shells, and it does not depend on alias expansion being turned on.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Declare variables that belong to a function with <code>local</code>. Without it, a variable assigned inside a function changes the variable of the same name in the caller.</p></div>' +
      '<h2>Checking which one you have</h2>' +
      '<p><code>type</code> tells you what a name refers to. It prints a line such as <code>shout is a function</code> when the name is a function, and it prints the alias definition when the name is an alias. The <code>-t</code> option prints just one word, which is convenient in scripts. The <code>unset -f</code> command removes a function, and it is the function equivalent of <code>unalias</code>.</p>' +
      '<h3>Scope and lifetime</h3>' +
      '<p>An alias lives in the shell that defines it, and it is gone when that shell exits. Put it in <code>~/.bashrc</code> to make it available in every interactive shell. A function has the same lifetime, but a wider reach: it can read and change variables of the calling shell, it takes arguments, and a script that sources the file that defines it can call it. A change to <code>~/.bashrc</code> does not reach a shell that is already open until you read the file again.</p>' +
      '<p>When you read a function that someone else wrote, first find its definition, then find every place that calls it. The call sites show what the function is expected to receive, and they often reveal that a function is really a short script with a clearer name. That reading habit is the fastest way to understand a large dotfile.</p>' +
      '<p>A function is local to the shell that defines it, but you can make it visible to child bash processes with <code>export -f</code>. The child then inherits the definition through the environment, which is useful when a script started from your shell must call the same helper. Use it sparingly, because an exported function is one more name that a program can find without a file on disk.</p>' +
      '<p>Defining a function with the name of one you already have replaces the old definition without a warning. This is convenient while you experiment, and it is a risk in a large startup file where two parts of the file define the same name.</p>' +
      '<h3>Arguments and return values</h3>' +
      '<p>Inside a function, <code>$1</code>, <code>$2</code>, and <code>$@</code> refer to the arguments passed to that function, and <code>$#</code> gives their count. The <code>return</code> command sets a status, which is an integer from 0 to 255. It does not return text. To pass text back, the function writes to standard output, and the caller captures that output with command substitution. Keeping this rule in mind avoids the common mistake of expecting <code>return</code> to work like a value in a programming language.</p>' +
      '<h2>Choosing between them</h2>' +
      '<p>Use an alias for a short typed form of a command that already works well with no arguments of its own, such as <code>ll</code> or a flag you always want. Use a function when the shortcut needs arguments in the middle, a loop, a condition, or a value that must be used later. Use a script when the code needs to be shared with other users or run by other tools. The rule of thumb is simple. A shortcut that you type is an alias. A small program that you call is a function.</p>' +
      '</div>',
    keyTakeaways: [
      "An alias is a text substitution that is active in interactive shells and off in scripts by default.",
      "A function receives its own positional parameters and runs in the current shell.",
      "Use \\name or command name to bypass an alias, and use type to see what a name refers to.",
      "Use local inside a function to keep variables from leaking into the caller."
    ],
    furtherReading: [
      { title: "Bash manual: Aliases", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash manual: Shell Functions", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "customising-the-prompt-ps1": {
    title: "Customising the Prompt with PS1",
    intuition: "<p>The prompt is a string that bash prints before every line you type, and it is stored in the variable <code>PS1</code>. The string can contain backslash escapes such as the user name and the current directory, which bash expands each time it draws the prompt. A small set of escapes covers most needs. Knowing how the escapes work also helps you read the prompts other people share, and it shows why colors need special markers to keep line editing correct.</p>",
    content: '<div class="lesson-content">' +
      '<h2>PS1 is a template, not a picture</h2>' +
      '<p>The value of <code>PS1</code> is stored as plain text. It is not expanded when you assign it. Bash expands the backslash escapes in it when it displays the prompt, so the same value can show a different directory each time you change into one. You can see the raw template by echoing the variable, and you can see the expanded result with the <code>@P</code> transformation, which applies prompt expansion to any string.</p>' +
      '<pre><code class="language-bash">PS1=\'\\u in \\w \\$ \'\nprintf \'[%s]\\n\' "${PS1@P}"</code></pre>' +
      '<p>The second command prints the expanded prompt inside square brackets so that trailing spaces are visible. The <code>\\u</code> escape becomes your user name, <code>\\w</code> becomes the current directory with your home directory shown as a tilde, and <code>\\$</code> becomes a dollar sign for a normal user or a hash sign for root.</p>' +
      '<h2>The escapes you will use most</h2>' +
      '<table><thead><tr><th>Escape</th><th>Expands to</th></tr></thead><tbody>' +
      '<tr><td><code>\\u</code></td><td>The user name</td></tr>' +
      '<tr><td><code>\\h</code></td><td>The host name up to the first dot</td></tr>' +
      '<tr><td><code>\\w</code></td><td>The full working directory, with $HOME shown as ~</td></tr>' +
      '<tr><td><code>\\W</code></td><td>Only the last part of the working directory</td></tr>' +
      '<tr><td><code>\\$</code></td><td># for root, otherwise $</td></tr>' +
      '<tr><td><code>\\n</code></td><td>A newline, which lets the prompt take two lines</td></tr>' +
      '<tr><td><code>\\j</code></td><td>The number of jobs the shell is managing</td></tr>' +
      '</tbody></table>' +
      '<p>A prompt with the user name, host name, and directory is a common choice. Two more variables complete the picture. <code>PS2</code> is the continuation prompt that appears when a command spans several lines, and <code>PS4</code> is the prefix that <code>set -x</code> prints before each traced command.</p>' +
      '<h2>Colors and non-printing characters</h2>' +
      '<p>Colors are written as ANSI escape sequences, such as <code>\\e[32m</code> for green and <code>\\e[0m</code> to reset. These sequences take no space on the screen, but bash cannot know that unless you tell it. Wrap every non-printing sequence in <code>\\[</code> and <code>\\]</code>. Without those markers, bash counts the color codes as visible characters, and the cursor position drifts when you edit a long command with the arrow keys.</p>' +
      '<pre><code class="language-bash">PS1=\'\\[\\e[32m\\]\\u\\[\\e[0m\\]:\\w\\$ \'</code></pre>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A prompt with color codes that are not enclosed in <code>\\[</code> and <code>\\]</code> works at first and then breaks line editing. If the cursor jumps when you use the arrow keys, check the markers before anything else.</p></div>' +
      '<h2>Setting the prompt in a startup file</h2>' +
      '<p>The prompt belongs in <code>~/.bashrc</code>, because it matters only for interactive shells. Assign the string once, and keep it short. A prompt that takes more than one line for a path is pleasant in a wide window and tiring in a narrow one. Many people keep a second line only when they need one, for example to show the exit status of the last command.</p>' +
      '<h2>Keeping the prompt short and useful</h2>' +
      '<p>Bash also has a hook for work that must happen before each prompt. The <code>PROMPT_COMMAND</code> variable holds a command that runs every time bash is about to draw the prompt. It is the natural place to record the exit status of the last command or to refresh a status string, and it keeps that logic out of the escape string itself. A function assigned to <code>PROMPT_COMMAND</code> should be fast and should never print to standard output.</p>' +
      '<p>Keep prompt changes small and reversible. Make one change, open a new shell, and check that the prompt still lines up when you edit a long command. A prompt that looks good in a screenshot can still misbehave at the line edge, so a test with a long command is a useful final check.</p>' +
      '<p>A prompt is drawn every time you press Enter, so its cost and its clutter matter. A prompt that shows the user, host, and directory is useful when you work across several machines, and one that also shows the exit status of the last command helps when you are debugging. Anything slow, such as a version control status, should be computed by a function that runs before each prompt, not by a command that every escape must wait for. A slow prompt makes the whole shell feel sluggish, and that feeling is hard to trace back to one line.</p>' +
      '<p>The host escape has two forms. The lowercase form stops at the first dot, which keeps a long machine name short. The uppercase form shows the full name. A prompt meant for screenshots or shared sessions is better with the short form, because the full name can reveal internal domains.</p>' +
      '<p>The working directory escapes also differ. The full form can grow very long in a deep tree, and the last-part form loses the context that tells you where you are. Some people keep both and switch by hand with a small function that reassigns PS1.</p>' +
      '<p>A change to PS1 applies only to the shell that reads the file. A terminal that is already open keeps its old prompt until you source <code>~/.bashrc</code> again or start a new shell. This is worth remembering when a change appears to do nothing.</p>' +
      '<p>A two-line prompt is a good example of a template with a purpose. The first line holds the context, such as the user, host, and directory, and the second line holds only the input marker. The input marker stays at the same column every time, so your eye always finds the place to type. Build it with a newline escape in the middle of PS1, and keep the second line short so that a long command has room to wrap.</p>' +
      '<h2>Reading someone else\'s prompt</h2>' +
      '<p>When you see a long prompt string in a dotfile, read it in pieces. First find the escapes and write down what each one expands to. Then find the color markers and check that each start is matched by an end inside the brackets. Finally, print the expanded result with <code>${PS1@P}</code> to see the actual text, which is often easier than reading the escapes alone.</p>' +
      '</div>',
    keyTakeaways: [
      "PS1 is a template that bash expands each time it draws the prompt.",
      "The escapes \\u, \\h, \\w, and \\$ cover most user and directory needs.",
      "Wrap color codes in \\[ and \\] so bash does not count them as visible characters.",
      "Print ${PS1@P} to see the expanded prompt without opening a new shell."
    ],
    furtherReading: [
      { title: "Bash manual: Controlling the Prompt", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash manual: Shell Parameters", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "locale-lang-and-lc-all": {
    title: "Locale, LANG & LC_ALL",
    intuition: "<p>A locale is a set of rules about language and region, such as how text is sorted, which characters count as letters, how numbers are written, and which language messages use. Programs read the locale from environment variables, and the variables follow a simple priority: LC_ALL overrides the category variables, and the category variables override LANG. Most surprises with sorting or with non-English output come from a value you did not expect to be set.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a locale controls</h2>' +
      '<p>A program that prints text, sorts lines, or formats a number must decide what the rules are. The C library does this by asking the locale. The locale covers character classes, such as whether a byte counts as an uppercase letter, the collating order used by sort, the decimal separator used by formatted numbers, the date format, and the language of many messages. A program that does not set its locale behaves like the C locale, which is the minimal set of rules.</p>' +
      '<h2>The categories and their variables</h2>' +
      '<p>The locale is split into categories. The most important ones for command-line work are <code>LC_CTYPE</code>, which decides how bytes are read as characters, and <code>LC_COLLATE</code>, which decides how sort compares strings. Others include <code>LC_NUMERIC</code> for decimal separators, <code>LC_TIME</code> for date names, and <code>LC_MESSAGES</code> for the language of error messages. Each category has its own variable, and <code>LANG</code> is the default for all of them.</p>' +
      '<h2>The priority rule</h2>' +
      '<p>Bash and the C library look at the variables in a fixed order. <code>LC_ALL</code> wins over everything. If it is empty or unset, the category variable such as <code>LC_COLLATE</code> wins. If that is also unset, <code>LANG</code> is used. If none is set, the C locale applies. This rule is why a stray <code>LC_ALL</code> in one file can override a carefully chosen <code>LANG</code> in another.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The value C is a special name that means the minimal locale. It sorts by byte value, so uppercase letters come before lowercase letters. The name POSIX is an alias for C in most systems.</p></div>' +
      '<h2>Why sort changes with the locale</h2>' +
      '<p>Sorting is the clearest place to see a locale at work. A byte-value sort puts every uppercase letter before every lowercase letter. A locale with language-aware collation interleaves them, so a and A sit next to each other. Neither result is wrong, but a script that depends on a particular order must set the locale it needs.</p>' +
      '<pre><code class="language-bash">printf \'b\\nA\\na\\nB\\n\' | LC_ALL=C sort</code></pre>' +
      '<p>With <code>LC_ALL=C</code>, the output is <code>A</code>, <code>B</code>, <code>a</code>, <code>b</code>, which is byte order. Under many UTF-8 locales the same input produces a different sequence. Setting <code>LC_ALL=C</code> for one command is the simplest way to make a script produce the same result on every machine.</p>' +
      '<h2>Locales that may be missing</h2>' +
      '<p>A locale only works if its data is installed. If you set LANG to a locale that is not present, programs usually fall back to C and may print a warning. Minimal systems, including the containers that many people use, often ship only the C locale and a UTF-8 variant of C. Check what is available with the <code>locale -a</code> command on systems where that tool is installed. When you write a script that must run on many machines, set LC_ALL to C for the parts that depend on order, and do not assume that a language locale exists.</p>' +
      '<h2>Reading the variables in a clean environment</h2>' +
      '<p>To see how the variables combine, start a program with a known set of values. The <code>env -i</code> command clears the environment, and then you name exactly the variables you want. This technique avoids the noise of your own settings.</p>' +
      '<pre><code class="language-bash">env -i LANG=C.UTF-8 LC_ALL=C bash -c \'printf "%s\\n" "LC_ALL=$LC_ALL" "LANG=$LANG"\'</code></pre>' +
      '<p>The output shows both variables exactly as set. Both are present in the environment, but only <code>LC_ALL</code> decides the character and collation rules for programs that read the locale, because it is the higher priority. Keep this order in mind whenever a tool behaves differently from what <code>LANG</code> suggests.</p>' +
      '<h3>Which categories a program reads</h3>' +
      '<p>The rule works the same way for every category. Set the variable that matches the question you are asking, leave the others alone, and check the result with a command whose output you already understand. A sort is a good first test, because the difference between byte order and a language order is easy to see in a short list of mixed-case words.</p>' +
      '<p>Not every program reads every category. Sort reads the collation and character rules, while <code>printf</code> reads the numeric category for the decimal separator. Many tools also read the messages category, so a message may be translated while sorting still uses byte order. Because each program chooses its categories, the same environment can produce different results for different tools. When an output surprises you, the first question is which category that tool reads.</p>' +
      '<p>Setting LC_ALL for one command is the most direct way to control every category for that run. When you only need to fix the order of a sort, setting LC_COLLATE is narrower and leaves the rest of the locale alone.</p>' +
      '<h3>Character sets and the UTF-8 question</h3>' +
      '<p>A locale name often ends in a character set, such as UTF-8. That suffix tells programs how bytes map to characters. A UTF-8 locale lets a program count a multibyte character as one character, while the C locale counts each byte separately. This matters for commands that cut or count by character, for listings that align names, and for any script that trims text by length. If a script must handle non-ASCII input, choose a UTF-8 locale that exists on every target machine, and test it on a sample string that contains a non-ASCII letter.</p>' +
      '<h2>A practical habit</h2>' +
      '<p>Set the locale explicitly in any script that sorts, compares, or parses text. Use <code>LC_ALL=C</code> when you need byte order and predictable output, and leave the user locale in place for messages that people read. Doing this once avoids a class of bugs that appear only on a colleague\'s machine.</p>' +
      '</div>',
    keyTakeaways: [
      "LC_ALL overrides the category variables, which override LANG.",
      "LC_CTYPE controls character classes, and LC_COLLATE controls sort order.",
      "LC_ALL=C gives byte-order sorting that is the same on every machine.",
      "A locale that is not installed usually falls back to C, so check what exists before relying on it."
    ],
    furtherReading: [
      { title: "POSIX: Locale", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap07.html" },
      { title: "Bash manual: Shell Parameters", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "case-execve-and-the-environment": {
    title: "System Deep-Dive: execve and the Environment Block",
    intuition: "<p>Every time a program starts, the kernel receives three things: the path to the file, an array of arguments, and an array of environment strings. The environment is not a magic channel that programs share. It is an array that the kernel copies into the new process, and the C library reads it from there. Once you see this, a missing variable in a service, a cron job, or a container becomes a question about one array, and you can answer it by looking at that array directly.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The call that starts a program</h2>' +
      '<p>The system call <code>execve</code> takes three arguments: the path of the program to run, the argument vector, and the environment vector. The kernel reads the executable, replaces the memory of the calling process with the new program, and places the strings from the two vectors on the new stack. The process keeps its PID. It also keeps the working directory and every open file descriptor that does not have the close-on-exec flag set. Only the program image and the environment change.</p>' +
      '<p>For an ordinary command, bash does not call <code>execve</code> in its own process. It first calls <code>fork</code>, which creates a child that starts as a copy of the shell, and the child then calls <code>execve</code>. The parent waits for the child to finish and reads its exit status. The exec builtin skips the fork and replaces the shell itself, which is why <code>exec</code> does not return to the prompt.</p>' +
      '<h2>What the kernel places in the new process</h2>' +
      '<p>The kernel copies each environment string into the new process memory, in the order that bash passed them. The C library keeps a pointer to the array, usually called <code>environ</code>, and functions such as <code>getenv</code> search that array. This is why a program can read its environment with no special privilege and no connection to the shell. Calling <code>setenv</code> inside the program changes only the in-process copy, which vanishes when the program exits.</p>' +
      '<div class="mermaid">flowchart TB\n  bash["bash forks a child"] --&gt; child["Child copy of the shell"]\n  child --&gt; ex["execve with path, argv, and envp"]\n  ex --&gt; img["Kernel replaces the program image"]\n  img --&gt; arr["envp copied onto the new stack"]\n  arr --&gt; libc["C library reads environ"]</div>' +
      '<h2>Watching the arrays with strace</h2>' +
      '<p><code>strace</code> prints system calls as they happen. With the <code>-e trace=execve</code> filter it shows only the program starts, and with <code>-v</code> it prints the full argument and environment arrays without shortening them. This is the most direct way to see which variables a child actually received, and it is more reliable than reading the shell configuration files.</p>' +
      '<pre><code class="language-bash">strace -v -e trace=execve env -i A=1 env 2&gt;&amp;1 | tail -n 2</code></pre>' +
      '<p>The traced call shows the environment array that <code>env</code> passed to the inner program. Here <code>env -i</code> cleared the inherited environment, so the only entry is the one you named. The trace output goes to standard error, which is why the command redirects it before the pipe.</p>' +
      '<h2>A case: a service that cannot find a tool</h2>' +
      '<p>Consider a job that works in a terminal but fails when a scheduler starts it. The error says that a tool named <code>deploy-helper</code> is not found. The first assumption is usually that the tool is missing, but the simpler explanation is that the job has a different PATH. A scheduler or a service manager usually starts the job with a small, fixed environment, and the terminal adds directories that the scheduler never sees.</p>' +
      '<p>The investigation follows the array. Start the job with the same clean environment you expect it to have, using <code>env -i PATH=/usr/bin:/bin</code>, and check whether the tool is found. Next, look at the environment block of the running process through <code>/proc/PID/environ</code> to see what the kernel actually received. Finally, compare the two lists. The difference is the missing directory, and the fix is to set PATH inside the job, not to copy the whole terminal environment into the scheduler.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Copying your full interactive environment into a service is a common fix that creates new problems. Secrets, a personal PATH, and a locale that the service does not need all come along. Pass only the variables that the program requires.</p></div>' +
      '<h2>Limits and errors</h2>' +
      '<p>The arrays have limits. A single string can be at most 128 KiB, and the combined arguments and environment must fit within the kernel limit for the stack. When the total is too large, <code>execve</code> fails with the error E2BIG, which bash reports as an argument list that is too long. A program that exports a very large value into every child can hit this limit without any obvious change, so keep large data in files rather than in variables.</p>' +
      '<p>Permission errors and missing files also come from <code>execve</code>. A missing interpreter in a script\'s first line produces a confusing error, because the kernel reports the script path even though the problem is the interpreter. Reading the system call trace resolves the question quickly, because each failed call shows the path it tried.</p>' +
      '</div>',
    keyTakeaways: [
      "execve receives a path, an argument array, and an environment array, and the kernel copies them into the new process.",
      "A child keeps its PID, working directory, and inherited file descriptors, but it gets a new program image and environment.",
      "strace -v -e trace=execve shows the exact arrays a program received.",
      "Pass only the variables a service needs instead of copying the whole interactive environment."
    ],
    furtherReading: [
      { title: "execve(2): execute a program", url: "https://man7.org/linux/man-pages/man2/execve.2.html" },
      { title: "fork(2): create a child process", url: "https://man7.org/linux/man-pages/man2/fork.2.html" },
      { title: "strace(1): trace system calls", url: "https://man7.org/linux/man-pages/man1/strace.1.html" }
    ]
  },
  "build-dotfiles-installer": {
    title: "Build: A Dotfiles Installer with Backups",
    intuition: "<p>A dotfiles installer is a short script that links the configuration files in a directory into your home directory. The part that makes it safe is the backup: if a file is already there and it is not your own link, the installer moves it aside instead of deleting it. This build turns the startup file and environment lessons into a tool you can run on a fresh account and run again without damage.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>The installer takes two arguments. The first is a source directory that holds dotfiles, which are files whose names start with a dot. The second is a destination directory, normally your home directory. The script must do four things. It must refuse to run when the source directory does not exist, and it must exit with a non-zero status when it does. It must create a symbolic link in the destination for every dotfile in the source. When the destination already has a file or a link with the same name and it does not point to the right source, the script must move that file into a backup directory named <code>.dotfiles-backup</code> inside the destination. Finally, running the script a second time must do nothing harmful: links that are already correct are left alone, and nothing that is already in the backup is overwritten.</p>' +
      '<h2>Why a backup, and why a plain move</h2>' +
      '<p>A destructive installer is a common source of lost settings. If the script deletes an old <code>.bashrc</code>, the hours spent tuning it are gone. Moving the file into a backup directory costs nothing and makes the change reversible. The backup is kept in the destination rather than in the source so that it stays with the machine where the change happened.</p>' +
      '<p>The script uses <code>mv</code> rather than <code>rm</code>. The move works for regular files, directories, and symbolic links, so the same rule applies to every kind of existing entry. A file name in the backup directory is the same as the original name, which makes it easy to restore by moving it back.</p>' +
      '<h2>Working through the rules</h2>' +
      '<p>Most of the logic is a loop over the source files and a single test per file. The test asks whether the destination entry is already a link that resolves to the same source. The <code>readlink -f</code> command resolves symbolic links to their final absolute path, so two different spellings of the same file compare as equal. When the test passes, the loop continues without touching the file. When it fails, the script creates the backup directory, moves the old entry there, and creates the link.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>set -eu</code> at the top of an installer. The script stops on the first error, and it reports an unset argument instead of silently using an empty path.</p></div>' +
      '<h2>The reference solution</h2>' +
      '<p>The reference script below meets the full specification. It is short, and each line corresponds to a rule. Read it once with the rules in mind, then write your own version before you compare.</p>' +
      '<pre><code class="language-bash">#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d "$src" ] || { echo "no such source directory: $src" &gt;&amp;2; exit 1; }\nbackup="$dest/.dotfiles-backup"\nmkdir -p "$dest"\nfor f in "$src"/.[!.]*; do\n  [ -e "$f" ] || continue\n  name=$(basename "$f")\n  target="$dest/$name"\n  if [ -L "$target" ] &amp;&amp; [ "$(readlink -f "$target")" = "$(readlink -f "$f")" ]; then continue; fi\n  if [ -e "$target" ] || [ -L "$target" ]; then mkdir -p "$backup"; mv "$target" "$backup/$name"; fi\n  ln -s "$(readlink -f "$f")" "$target"\n  echo "linked $name"\ndone</code></pre>' +
      '<h2>Things the script does not do</h2>' +
      '<p>The installer does not run other programs, does not edit files, and does not read the content of the dotfiles. It only moves and links. That narrow scope is a feature. Installing packages, changing the shell, or writing into a file such as <code>.bashrc</code> belongs in a separate step, where the change is visible. Keeping the installer to linking also means it is easy to audit in a few minutes.</p>' +
      '<p>The installer also has no opinion about where the dotfiles repository lives. You can keep it in a Git checkout, in a plain directory, or in a bundle copied from another machine. The script only reads the directory you name, which means the same tool works for all three layouts.</p>' +
      '<p>The script also does not handle directories inside the source. A dotfile directory such as <code>.config</code> is linked as a single entry, which is the behavior most people want, but it means the whole directory is shared between the source and the destination.</p>' +
      '<h2>Testing the installer safely</h2>' +
      '<p>Test the installer on a throwaway source and destination before you run it on your real home. Create a small source directory with two dotfiles, create a destination with one conflicting file, run the script, and inspect the result. Then run the script a second time. A correct installer prints nothing new on the second run except the links it had to make, and the backup still holds the original file exactly as it was.</p>' +
      '<h2>Extending the design</h2>' +
      '<p>Once the basic version works, there are natural extensions. A dry-run flag can print the actions instead of performing them. A restore command can move each backup entry back to its name. A timestamped backup directory keeps several rounds of backups separate. Add each one only when you need it, and test the second run after every change, because idempotence is the property that makes an installer safe to repeat.</p>' +
      '</div>',
    keyTakeaways: [
      "An installer should link dotfiles and move conflicting files into a backup directory rather than deleting them.",
      "A second run should leave correct links alone and never overwrite the backup.",
      "readlink -f lets the script compare two spellings of the same file.",
      "Set -eu and check the source directory first so that bad input stops the script early."
    ],
    furtherReading: [
      { title: "GNU Coreutils: ln, readlink, and mv", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash manual: Bash Builtins and set", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  }
});
