window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m15"] = Object.assign(window.MODULE_CONTENT["m15"] || {}, {
  "errexit-nounset-pipefail": {
    title: "set -e, -u & -o pipefail",
    intuition: "<p>By default bash keeps going after most failures. A script that copies three files, and where the first copy fails, will still run the other two and report success at the end. The <code>set</code> options <code>-e</code>, <code>-u</code>, and <code>-o pipefail</code> change that default so that errors stop the script at the point where they happen. They do not make a script bug free, but they turn silent damage into a visible stop.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Why the default is dangerous</h2>' +
      '<p>A bash script reads its commands one by one and runs each one, whatever the previous one returned. The exit status of each command is stored in <code>$?</code>, and nothing checks it unless you write the check yourself. That is convenient at the prompt, where you want to see the next command run no matter what. In a script that deploys or deletes things, it means one failed step can be followed by many steps that assume it worked.</p>' +
      '<pre><code class="language-bash">cd /no/such/dir\nrm -rf ./build/*\necho "cleaned"</code></pre>' +
      '<p>If the <code>cd</code> fails, the shell stays in the old directory, and the <code>rm</code> runs there. The script then prints cleaned. The three lines look reasonable, but the second line now acts on the wrong place. Each of the three options in this unit prevents one kind of this failure.</p>' +
      '<h2>set -e: stop on the first failure</h2>' +
      '<p><code>set -e</code>, which is the same as <code>set -o errexit</code>, makes bash exit as soon as a simple command returns a non-zero status. The exit status of the script becomes the status of the command that failed. There are several exceptions, and the next unit covers them, but the basic rule is that a failing command ends the script.</p>' +
      '<pre><code class="language-bash">set -e\ncd /no/such/dir\necho "never printed"</code></pre>' +
      '<p>The <code>cd</code> fails, and bash exits with a non-zero status before the echo runs. The message from <code>cd</code> is printed to standard error, which tells you what happened. In an interactive terminal, <code>set -e</code> is dangerous, because it would close your shell on the first mistake, so use it in scripts rather than at the prompt.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Running <code>set -e</code> at an interactive prompt can end your terminal session when any command fails. Put it in a script, or run it inside <code>bash -c</code> when you only want to test it.</p></div>' +
      '<h2>set -u: catch unset variables</h2>' +
      '<p><code>set -u</code>, or <code>set -o nounset</code>, makes any expansion of an unset variable an error. Without it, a typo such as <code>$DESTIONATION</code> expands to nothing, and a command such as <code>rm -rf "$dir"/*</code> with an empty <code>dir</code> becomes <code>rm -rf /*</code>. With it, bash reports the variable name and exits.</p>' +
      '<pre><code class="language-bash">set -u\necho "dir is $dest_dir"\necho "never printed"</code></pre>' +
      '<p>Bash prints an error that ends with <code>unbound variable</code> and exits. Use the default forms from the parameter expansion unit when a variable may legitimately be unset, such as <code>${dest_dir:-/tmp}</code>. Bash also allows the common idiom <code>"$@"</code> with no arguments under <code>set -u</code> in recent versions, but check your own edge cases.</p>' +
      '<h2>set -o pipefail: the status of a whole pipeline</h2>' +
      '<p>Without <code>pipefail</code>, the status of a pipeline is the status of its last command. A failure early in the pipeline is hidden by a successful final stage, so <code>set -e</code> does not see it. Setting <code>pipefail</code> makes the pipeline report the rightmost non-zero status among its stages, or zero if all stages succeed.</p>' +
      '<pre><code class="language-bash">false | cat\necho "plain status=$?"\nset -o pipefail\nfalse | cat\necho "pipefail status=$?"</code></pre>' +
      '<p>The first status is zero, because <code>cat</code> succeeded. After <code>pipefail</code> is turned on, the same pipeline reports 1, because <code>false</code> failed. The <code>PIPESTATUS</code> array keeps the status of every stage, which helps when you need to know which stage failed.</p>' +
      '<h2>Putting the three together</h2>' +
      '<p>Most scripts begin with one line that enables all three: <code>set -euo pipefail</code>. It is a strong default, and the scripts in the later units assume it. Think of the line as a contract that says any unexpected failure or unexpected empty value should stop the run. Code that is meant to tolerate a failure must then say so explicitly, for example with <code>|| true</code>, or with a test in an <code>if</code>.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\nset -euo pipefail\nprintf "%s\\n" "strict mode on"</code></pre>' +
      '<h2>Hands-on: see each option work</h2>' +
      '<p>Run the two blocks below in order. Each one runs a short script in a fresh bash, so your own shell is not affected. The first shows pipefail, and the second shows nounset.</p>' +
      '<pre><code class="language-bash">bash -c \'set -eo pipefail; false | cat; echo "reached end"\'; echo "status=$?"</code></pre>' +
      '<pre><code class="language-bash">bash -c \'set -u; echo "$NOPE"; echo "after"\'; echo "status=$?"</code></pre>' +
      '<p>The first run does not print <code>reached end</code>, and it reports a status of 1. The second run prints an unbound variable error and never prints <code>after</code>. The lab for this unit asks you to write two scripts that stop in exactly these ways, and it checks the result.</p>' +
      '</div>',
    keyTakeaways: [
      "set -e stops a script when a simple command returns a non-zero status, which prevents later steps from running after a failure.",
      "set -u makes an expansion of an unset variable an error, which catches typos and empty values before they reach dangerous commands.",
      "set -o pipefail makes a pipeline fail when any stage fails, not just its last command.",
      "Most robust scripts start with set -euo pipefail and add explicit handling wherever a failure is acceptable."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: The Set Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): set", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "GNU Coreutils Manual: rm and cd related behavior", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "when-set-e-does-not-exit": {
    title: "When set -e Doesn't Exit",
    intuition: "<p>Strict mode has a rulebook of exceptions. Some failures are expected by design, such as a test in an <code>if</code> or the left side of <code>||</code>, and bash deliberately does not exit for them. Other failures look like they should stop the script but do not, because they happen inside a context that ignores <code>set -e</code>. Knowing the list lets you trust strict mode, and it tells you where you must add checks yourself.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The commands that do not trigger exit</h2>' +
      '<p>Bash ignores <code>set -e</code> for a command when the command is part of a condition that the script is testing on purpose. The main cases are the condition of an <code>if</code> or <code>while</code>, the commands on the left side of <code>&amp;&amp;</code> or <code>||</code>, and a command whose status is inverted with <code>!</code>. In each case the failure is information for the script, not an error.</p>' +
      '<pre><code class="language-bash">set -e\nif grep -q nothing /dev/null; then echo found; else echo "not found"; fi\nfalse || echo "handled"\necho "still running"</code></pre>' +
      '<p>All three lines run without exiting. The grep fails inside the condition of the <code>if</code>, so the else branch runs. The <code>false</code> is on the left of <code>||</code>, so the script continues to the echo, and the last line prints too. This is what you want, and it is why strict mode can be used with ordinary tests.</p>' +
      '<h2>Arithmetic that returns a failure</h2>' +
      '<p>The most surprising exit under <code>set -e</code> comes from arithmetic. The command <code>(( expression ))</code> returns status 1 when the value of the expression is zero, and status 0 otherwise. So a post-increment of a counter that starts at zero evaluates to zero, and the command fails, which stops the script.</p>' +
      '<pre><code class="language-bash">set -e\ncount=0\n(( count++ ))\necho "count=$count"</code></pre>' +
      '<p>The script ends after the arithmetic line, without printing the count. The value of <code>count++</code> before the increment is zero, so the command reports failure. The fix is either to use the assignment form <code>count=$((count+1))</code>, which always returns status zero, or to add <code>|| true</code> to the arithmetic command.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Prefer <code>count=$((count + 1))</code> in strict scripts. An assignment that uses an arithmetic expansion does not report the arithmetic result as a status, so it cannot stop the script.</p></div>' +
      '<h2>Functions called in a condition</h2>' +
      '<p>When a function is called in a context where <code>set -e</code> is suspended, the suspension applies to everything the function does. So a function that contains a failing command keeps running after that command when it is called from an <code>if</code>, a <code>while</code> test, or the left side of <code>||</code>. This is one of the hardest cases to notice, because the function looks correct when you read it alone.</p>' +
      '<pre><code class="language-bash">set -e\nstep() { false; echo "step kept going"; }\nif step; then echo "step succeeded"; fi\necho "end"</code></pre>' +
      '<p>The output includes <code>step kept going</code>, and the function returns the status of its last command, which is the echo. The <code>if</code> then sees success, so the script goes on to print <code>step succeeded</code> and <code>end</code>. Calling the function on its own, outside any condition, would stop the script at the <code>false</code>.</p>' +
      '<h2>Command substitution and subshells</h2>' +
      '<p>A command substitution runs in a subshell. By default in bash, that subshell does not inherit <code>set -e</code>, so a failure inside <code>$(...)</code> does not stop it. The substitution simply returns whatever text it printed. Recent bash versions offer <code>shopt -s inherit_errexit</code>, which turns the inheritance on, and scripts that need reliable failures should enable it.</p>' +
      '<pre><code class="language-bash">set -e\nvalue=$(false; echo "inside")\necho "value=$value"</code></pre>' +
      '<p>The output is <code>value=inside</code>. The failing <code>false</code> inside the substitution did not stop the subshell, and the assignment took the status of the substitution, which is the status of its last command. Writing the substitution as <code>value=$(cmd) || exit 1</code> adds the check explicitly.</p>' +
      '<h2>Assignments hide the status of a command</h2>' +
      '<p>When you declare a variable and assign it in one step, such as <code>local v=$(cmd)</code>, the status of the declaration is the status of <code>local</code>, not of <code>cmd</code>. That status is zero, so the failure is hidden. Declare the variable first, then assign it on a separate line, so that the failing command is the one bash checks.</p>' +
      '<h2>Hands-on: test the exceptions</h2>' +
      '<p>Run the block below. It checks the rules from this unit in a fresh bash with strict mode. Predict each line before reading the output. The lab asks you to write one script that survives the expected failure and one that does not.</p>' +
      '<pre><code class="language-bash">bash -c \'set -e; count=0; (( count++ )) || true; echo "survived count=$count"\'\nbash -c \'set -e; false || echo handled; echo after\'</code></pre>' +
      '<p>The first line prints <code>survived count=1</code>, because the OR suppresses the failing arithmetic. The second line prints <code>handled</code> and then <code>after</code>. Both scripts finish with status zero.</p>' +
      '</div>',
    keyTakeaways: [
      "set -e ignores failures in if and while tests, on the left of && and ||, and in commands inverted with !, because those failures are expected checks.",
      "An arithmetic command such as (( count++ )) returns 1 when its value is zero, so it can stop a strict script; use count=$((count + 1)) instead.",
      "A function called from a condition runs with set -e suspended, and command substitutions do not inherit set -e unless inherit_errexit is set.",
      "Declaring and assigning in one step, as in local v=$(cmd), hides the status of cmd, so assign on a separate line."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: The Set Builtin (errexit)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Arithmetic Evaluation", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Errors", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "trap-and-cleanup": {
    title: "trap & Cleanup on Exit",
    intuition: "<p>A script often creates things that must be removed even when it fails: a temporary directory, a lock, a background process. The <code>trap</code> builtin registers a command that bash runs when the script receives a signal or when it exits. Registering cleanup once, at the top of the script, is far more reliable than adding removal lines at the bottom, because those lines never run after an early exit.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What trap does</h2>' +
      '<p><code>trap ACTION SIGNAL...</code> tells bash to run ACTION when one of the named signals or conditions occurs. ACTION is a string of shell code, and it runs in the shell that set the trap. A trap does not change how the signal is delivered to a child program. It only changes what the shell does in response to the signal or condition in its own process.</p>' +
      '<p>The most useful condition is the pseudo-signal <code>EXIT</code>. Bash runs the EXIT trap once, when the shell is about to exit, whether the script finished normally, called <code>exit</code>, or stopped because of a failure in strict mode. That single rule covers almost every case where cleanup matters.</p>' +
      '<h2>A cleanup that always runs</h2>' +
      '<p>Set the trap near the top of the script, right after you create the resource. The trap string should be simple, and it should refer to a variable that holds the path being cleaned. Quote the path inside the trap string, so that a path with spaces is removed correctly.</p>' +
      '<pre><code class="language-bash">work=/workspace/work.d\nmkdir -p "$work"\ntrap \'rm -rf "$work"; echo "cleaned"\' EXIT\necho "working in $work"\nexit 2\necho "not reached"</code></pre>' +
      '<p>The output shows <code>working in /workspace/work.d</code>, then the <code>exit 2</code> ends the script before the last echo. The trap runs on that exit as well, so the cleaned line is printed and the directory is gone. The quoting of the trap string uses single quotes so that <code>$work</code> is expanded when the trap runs, not when it is set.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Double quotes around the trap string expand variables immediately, when trap is called. Single quotes postpone the expansion until the trap runs. Both are valid, but the choice changes the value you get if the variable changes later.</p></div>' +
      '<h2>Preserving the exit status</h2>' +
      '<p>The exit status of a script is the status of its last command, or the value passed to <code>exit</code>. A cleanup command that runs last can overwrite that value. If the trap runs a command that succeeds, the status of the script becomes zero, even though the script failed. Save the status at the start of the trap and exit with it at the end.</p>' +
      '<pre><code class="language-bash">bash -c \'trap "echo bye" EXIT; exit 3\'; echo "status=$?"</code></pre>' +
      '<p>The output is <code>bye</code> followed by <code>status=3</code>. The trap ran, and the exit status of the script was kept. A trap that wants to change the status must end with an explicit <code>exit</code>, and most cleanup traps should not.</p>' +
      '<h2>Signals and their default meanings</h2>' +
      '<p>Signals are small messages the kernel delivers to processes. The three you will see most are <code>INT</code>, sent by Ctrl-C to the foreground process group, <code>TERM</code>, sent by <code>kill</code> by default, and <code>HUP</code>, sent when a terminal closes. A script can trap these to clean up before it stops, so that a user who presses Ctrl-C does not leave a mess behind.</p>' +
      '<pre><code class="language-bash">bash -c \'trap "echo got TERM; exit 0" TERM; kill -TERM $$; echo "not reached"\'</code></pre>' +
      '<p>The script sends itself TERM, the trap prints <code>got TERM</code> and exits with status zero, and the final echo never runs. The <code>$$</code> is the process ID of the shell, so the signal goes to the script itself. Only INT, TERM, and HUP are normal targets for cleanup; <code>KILL</code> cannot be trapped, because the kernel stops the process without giving it a chance to act.</p>' +
      '<h2>Ignoring and resetting traps</h2>' +
      '<p>An empty action, written as <code>trap \'\' INT</code>, tells the shell to ignore the signal. A dash with no action, written as <code>trap - INT</code>, restores the default. Use ignore only for short sections where an interruption would leave a half-finished change, and reset the trap afterward.</p>' +
      '<h2>Hands-on: watch the EXIT trap</h2>' +
      '<p>Run the block below and compare its output with your expectation. It registers an EXIT trap and then exits with status 4.</p>' +
      '<pre><code class="language-bash">bash -c \'trap "echo cleanup ran" EXIT; echo working; exit 4\'; echo "status=$?"</code></pre>' +
      '<p>The output is <code>working</code>, then <code>cleanup ran</code>, then <code>status=4</code>. The lab for this unit asks you to write a script with a cleanup trap and a script that keeps its exit status, and checks both.</p>' +
      '</div>',
    keyTakeaways: [
      "trap ACTION EXIT runs the action once when the shell exits, whether the script finishes, calls exit, or fails under strict mode.",
      "Register the trap right after you create a resource, so that every later early exit still removes it.",
      "A cleanup trap can overwrite the exit status, so save the status and exit with it when the status matters.",
      "INT, TERM, and HUP can be trapped to clean up before stopping, but KILL cannot be trapped."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Signals and trap", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): trap", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Linux man-pages: kill(2)", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" }
    ]
  },
  "temporary-files-with-mktemp": {
    title: "Temporary Files with mktemp",
    intuition: "<p>A script that needs scratch space should ask the system for a unique name rather than inventing one. Two scripts that both write <code>/tmp/out.txt</code> will overwrite each other, and a fixed name in a shared directory can be planted by another user. The <code>mktemp</code> utility creates a new file or directory with an unpredictable name and safe permissions in one atomic step, which avoids both problems.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The problem with fixed names</h2>' +
      '<p>A fixed path such as <code>/tmp/work.txt</code> has three problems. Two runs of the same script at the same time share the file. A stale file from an earlier crash can contaminate the new run. And in a directory that everybody can write to, another user can create the file first and make the script read or write data it should not touch. Predictable names in shared temporary space are a classic security bug.</p>' +
      '<pre><code class="language-bash">echo "data" > /tmp/work.txt\ncat /tmp/work.txt</code></pre>' +
      '<p>This works on a single run, but the file name is the same on every run. A second user on a shared machine who knows the name can create that file first, and then your script writes to the file they chose, or they may replace it with a link to a file you did not mean to touch. The fix is not to pick a more complicated name by hand. It is to let the system create the name for you.</p>' +
      '<h2>Creating a temporary file</h2>' +
      '<p><code>mktemp</code> creates a file with a unique name and prints the name. The file is created with permissions that only the owner can read and write, which is mode 600. If you give it a template, the trailing run of X characters is replaced by random characters. The template should include a readable prefix so that a leftover file is easy to recognize.</p>' +
      '<pre><code class="language-bash">f=$(mktemp /tmp/report.XXXXXX)\necho "created: $f"\nls -l "$f"</code></pre>' +
      '<p>The first line prints a path such as <code>/tmp/report.a1B2c3</code>, with random characters in place of the Xs. The listing shows the file belongs to you and has permissions that only you can read and write. The exact name differs on every run, so do not write scripts that expect a particular value.</p>' +
      '<h2>Creating a temporary directory</h2>' +
      '<p>The <code>-d</code> option creates a directory instead of a file. Use it when a step writes several files, such as a build that unpacks an archive. The directory is also created with mode 700, so only your user can enter it.</p>' +
      '<pre><code class="language-bash">d=$(mktemp -d /tmp/build.XXXXXX)\necho "hello" > "$d/note.txt"\ncat "$d/note.txt"\nrm -rf "$d"</code></pre>' +
      '<p>The script prints <code>hello</code> and then removes the whole directory. Always quote the variable in removal commands. A directory name with a space that is unquoted would be split, and <code>rm -rf</code> on the wrong words is one of the most damaging mistakes a shell can make.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Never run <code>rm -rf</code> on a variable that might be empty. Combine this unit with the strict mode unit: <code>set -u</code> stops the script on an unset name, and a check such as <code>[[ -n $d ]]</code> protects against an empty value that is set.</p></div>' +
      '<h2>Combining mktemp with a trap</h2>' +
      '<p>A temporary file is only useful if it is removed when the script ends, including when it fails. The pattern that solves this is to create the file, then register a trap that removes it, as the previous unit showed. Put both lines together, so that no path through the script can skip the cleanup.</p>' +
      '<pre><code class="language-bash">tmp=$(mktemp /tmp/job.XXXXXX)\ntrap \'rm -f "$tmp"\' EXIT\necho "step one" > "$tmp"\ncat "$tmp"</code></pre>' +
      '<p>The output is <code>step one</code>, and the file is removed when the script exits. The trap string uses single quotes so that the variable is read when the trap runs.</p>' +
      '<h2>Where mktemp puts files</h2>' +
      '<p>When the template has no directory part, <code>mktemp</code> uses the directory named by the <code>TMPDIR</code> environment variable, and falls back to <code>/tmp</code>. That lets users redirect scratch space with one variable. A template that includes a directory, as in the examples above, always uses that directory.</p>' +
      '<h2>Hands-on: make a temporary file</h2>' +
      '<p>Run the block below. It creates a file, shows its permissions, and removes it. Notice that the permissions are the same no matter where the file is created.</p>' +
      '<pre><code class="language-bash">t=$(mktemp /tmp/demo.XXXXXX)\nstat -c "%a %n" "$t"\nrm -f "$t"</code></pre>' +
      '<p>The output is the mode <code>600</code> followed by the path. The lab for this unit asks you to write a script that creates a temporary directory and removes it on exit, and it checks that the directory is gone.</p>' +
      '</div>',
    keyTakeaways: [
      "Fixed names in shared temporary directories can collide or be planted by other users, so let mktemp choose a unique name.",
      "mktemp creates the file or directory atomically with owner-only permissions, and mktemp -d makes a directory.",
      "Pair every mktemp with a trap that removes it, and quote the path in every removal command.",
      "Without a directory in the template, mktemp uses TMPDIR or /tmp."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual: mktemp", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Bash Reference Manual: Signals and trap", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "debugging-with-xtrace": {
    title: "Debugging with set -x and PS4",
    intuition: "<p>When a script misbehaves, the fastest way to see what happened is to watch it run. The <code>-x</code> option, also called xtrace, prints each command after expansion, just before it runs, with a prefix that you can customize. You see the real arguments, the real values of variables, and the real order of execution, which is exactly what you need when the code looks right but behaves wrong.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Turning tracing on and off</h2>' +
      '<p><code>set -x</code> turns xtrace on for the rest of the script, and <code>set +x</code> turns it off again. The trace goes to standard error, so it does not mix with the normal output of the script. Each traced line begins with the prefix in the variable <code>PS4</code>, which defaults to a plus sign and a space.</p>' +
      '<pre><code class="language-bash">set -x\nname="Ada"\necho "hello $name"\nset +x</code></pre>' +
      '<p>The trace shows <code>+ name=Ada</code>, then <code>+ echo hello Ada</code>, and the output line <code>hello Ada</code> follows. The trace shows the words after expansion, so the quoted argument has become the separate words that echo received. The last command, <code>set +x</code>, is itself traced once before tracing stops.</p>' +
      '<h2>Tracing one command</h2>' +
      '<p>You do not have to change the script to trace it. Running <code>bash -x script.sh</code> traces every command from the start. For a single command, <code>bash -x -c</code> works the same way, which is useful for checking a pipeline or a quoted expression without editing a file.</p>' +
      '<pre><code class="language-bash">bash -x -c \'a=5; echo "value $a"\' 2&gt;&amp;1</code></pre>' +
      '<p>The trace includes <code>+ a=5</code> and then <code>+ echo value 5</code>, followed by the output <code>value 5</code>. The redirection merges the trace into the same stream as the output so that you see the lines in order.</p>' +
      '<h2>Customizing PS4 with line numbers</h2>' +
      '<p>The default prefix tells you nothing about where a line came from. The variable <code>PS4</code> is expanded for every traced line, so you can put <code>LINENO</code> in it, the current line number, and <code>BASH_SOURCE</code> for the file name. Use single quotes around the value so that the expansion happens at trace time, not when you set the variable.</p>' +
      '<pre><code class="language-bash">PS4=\'+ line ${LINENO}: \'\nset -x\nx=1\ny=$((x + 1))\nset +x\necho "y=$y"</code></pre>' +
      '<p>The trace lines now read <code>+ line 4: x=1</code> and <code>+ line 5: y=...</code>, with the line numbers of the script. The line numbers make a long trace easy to match with the source. Because the trace depends on the variable being set before <code>set -x</code>, define PS4 first.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>A common PS4 for scripts is <code>+ ${BASH_SOURCE[0]}:${LINENO}: ${FUNCNAME[0]:-main}: </code>, which shows the file, line, and function. Keep it in your debugging wrapper rather than in production scripts, because the extra output is noisy.</p></div>' +
      '<h2>Reading a trace</h2>' +
      '<p>A trace shows the commands after expansion, so the first question to ask is whether the arguments are the ones you meant. Check quoting first, then values, then the order. Variables that were unset in your head often show up as empty words in the trace, and a word that should be one argument but appears as two points to a missing quote.</p>' +
      '<pre><code class="language-bash">v="two words"\nset -x\nprintf "%s\\n" $v\nset +x</code></pre>' +
      '<p>The trace shows <code>+ printf %s\\n two words</code>, which reveals that the unquoted variable was split into two arguments. The printf then printed two lines. Quoting the variable would have kept the value together.</p>' +
      '<h2>Keeping the trace out of the way</h2>' +
      '<p>Trace output can be long. Two habits help. First, enable xtrace only around the code you are investigating, with <code>set -x</code> and <code>set +x</code> placed tightly. Second, send the trace to a file by redirecting the whole script with <code>bash -x script.sh 2&gt; trace.log</code>, which keeps the terminal readable. The trace is still written to standard error, so this redirection captures it.</p>' +
      '<h2>Hands-on: trace a quoting bug</h2>' +
      '<p>Run the block below. It prints a value that contains a space, once unquoted and once quoted. Read the trace before you read the output.</p>' +
      '<pre><code class="language-bash">bash -x -c \'v="a  b"; printf "[%s]\\n" $v; printf "[%s]\\n" "$v"\' 2&gt;&amp;1</code></pre>' +
      '<p>The trace shows the unquoted call with two words, and the quoted call with one. The lab for this unit asks you to capture a trace in a file and to set a PS4 that shows line numbers.</p>' +
      '</div>',
    keyTakeaways: [
      "set -x prints each command after expansion to standard error, which shows the real arguments and the order of execution.",
      "bash -x runs a whole script or bash -x -c runs one command with tracing, which avoids editing the file.",
      "PS4 controls the trace prefix, and placing LINENO in it with single quotes adds line numbers to every traced line.",
      "Read a trace for quoting problems first: an unquoted value that appears as several words shows where word splitting happened."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: The Set Builtin (xtrace)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Shell Variables (PS4)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Shell Execution Environment", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "linting-with-shellcheck": {
    title: "Linting Scripts with ShellCheck",
    intuition: "<p>A linter reads your script without running it and reports code that is likely to be wrong. ShellCheck is the standard linter for shell scripts. It knows the quoting, word splitting, and portability rules that cause most real bugs, and it names each problem with a code such as SC2086 so you can look up the explanation. Even when you cannot install it, learning what it looks for makes you a better reviewer of shell code.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What ShellCheck checks</h2>' +
      '<p>ShellCheck parses a script and flags constructs that are valid but risky. The most frequent findings concern unquoted variables, which split at spaces and expand globs, the use of backticks instead of <code>$(...)</code>, reads of unset variables, and <code>cd</code> without a failure check. It also flags bashisms when the script declares itself as POSIX sh. Each finding has a code, and the tool documentation explains the fix.</p>' +
      '<p>ShellCheck is a static tool. It does not run your script, so it cannot see the values that will be present at run time. That is why its warnings are suggestions to think about, not proof of a bug, and why you still need to test.</p>' +
      '<h2>An example of a finding</h2>' +
      '<p>Consider a script that copies a file whose name comes from an argument. The unquoted form works for simple names and fails for names with spaces, which is exactly the kind of case a linter is designed to catch.</p>' +
      '<pre><code class="language-bash">cp $1 /backup/\n</code></pre>' +
      '<p>ShellCheck reports SC2086, which says the variable should be quoted to prevent word splitting and globbing. The corrected line, <code>cp "$1" /backup/</code>, passes the argument as one word. This is the single most common fix in shell code reviews.</p>' +
      '<h2>Running ShellCheck</h2>' +
      '<p>ShellCheck is usually installed as a separate package and run as <code>shellcheck script.sh</code>. It prints each warning with its line number and code. Many editors show the same warnings inline. You can silence a single finding with a comment such as <code># shellcheck disable=SC2086</code> placed directly above the line, but do that only after you have understood why the warning applies and decided that the code is correct.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab machine for this course does not include ShellCheck. The lab uses bash -n, which is part of bash itself, to check syntax. The habits in this unit still apply on any machine where ShellCheck is available.</p></div>' +
      '<h2>Checking syntax with bash -n</h2>' +
      '<p>The <code>-n</code> option tells bash to read a script and check its syntax without running any commands. It catches unbalanced quotes, a missing <code>fi</code>, and a missing <code>done</code>. It is a fast first check, and it is always available.</p>' +
      '<pre><code class="language-bash">printf "%s\\n" "if [ 1 -eq 1 ]; then" "  echo yes" &gt; broken.sh\nbash -n broken.sh; echo "status=$?"</code></pre>' +
      '<p>The check reports a syntax error about unexpected end of file, because the <code>if</code> was never closed, and the status is 2. A script with correct syntax returns status 0 from <code>bash -n</code>, but that does not prove it does the right thing.</p>' +
      '<h2>Fixing a quoting warning</h2>' +
      '<p>Use the same mindset as ShellCheck when you write code. Quote every expansion unless you want word splitting, and prefer the <code>$(...)</code> form for command substitution. The next block shows a line that is correct for a name with a space and that a linter would accept.</p>' +
      '<pre><code class="language-bash">name="my notes.txt"\ntouch "$name"\nls -l "$name"</code></pre>' +
      '<p>The file has one name with a space, which the quotes preserved. If the quotes were missing, <code>touch</code> would create two files.</p>' +
      '<h2>A review checklist</h2>' +
      '<p>When you review a script without a linter, check the common items in order. Is every expansion quoted? Does every <code>cd</code> and <code>rm</code> have a failure check? Are temporary files created with mktemp and removed in a trap? Does the script start with strict mode? Each question maps to a ShellCheck category, and asking them by hand catches much of what the tool would report.</p>' +
      '<h2>Hands-on: find the bug by hand</h2>' +
      '<p>Run the syntax check on a deliberately broken script, and read the error. The lab for this unit asks you to write one broken script, record its syntax error, and then write a corrected script that quotes its variable.</p>' +
      '<pre><code class="language-bash">printf "%s\\n" "echo \\"unterminated" &gt; bad.sh\nbash -n bad.sh; echo "status=$?"</code></pre>' +
      '<p>The check reports an unexpected end of file, because the double quote is never closed, and the status is 2.</p>' +
      '</div>',
    keyTakeaways: [
      "ShellCheck is a static linter that reports risky shell constructs by code, and its most common finding is an unquoted variable such as SC2086.",
      "A linter cannot see run-time values, so its warnings are reasons to check the code, not proof of a bug.",
      "bash -n checks syntax without running the script and is always available on the lab machine.",
      "A manual review checklist covers quoting, cd and rm failure checks, temporary files, and strict mode."
    ],
    furtherReading: [
      { title: "ShellCheck project documentation", url: "https://github.com/koalaman/shellcheck" },
      { title: "Bash Reference Manual: Invoking Bash (-n)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Quoting", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "locking-with-flock": {
    title: "Locking with flock",
    intuition: "<p>Two copies of a script that update the same file at the same time can corrupt it. A lock stops the second copy until the first one is finished, or lets it give up. The <code>flock</code> utility from util-linux takes an exclusive lock on a file through the kernel. The lock belongs to an open file descriptor, so it is released automatically when the process exits, even after a crash.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Why a lock file alone is not enough</h2>' +
      '<p>A common first attempt is to create a file such as <code>job.pid</code> at the start of a script and refuse to run if it exists. The approach fails in two ways. If the script crashes, the file stays behind and blocks every later run. And between the check and the creation, a second copy can start, so both pass the test. The file is a flag, not a lock, and the operating system does not enforce it.</p>' +
      '<h2>What flock does</h2>' +
      '<p><code>flock</code> asks the kernel for a lock on a file. The lock is attached to the open file description, the handle that a process holds. When the process exits, for any reason, the kernel closes the handle and releases the lock. A stale lock cannot survive a crash, and two processes cannot both hold an exclusive lock on the same file at the same time.</p>' +
      '<p>The usual form for a script is to open the lock file on a numbered descriptor and then lock that descriptor. The file itself can be empty. Its only job is to be a name that every copy of the script agrees on.</p>' +
      '<pre><code class="language-bash">exec 9&gt;/workspace/job.lock\nflock -n 9 &amp;&amp; echo "lock acquired"\nflock -n 9 &amp;&amp; echo "still free"</code></pre>' +
      '<p>The first <code>flock -n</code> takes the lock and prints the message. The second call runs in the same shell and asks for the same lock on the same descriptor, which the shell already holds, so it also succeeds. To see a real conflict, a second process must open the file on its own descriptor, as the next example does.</p>' +
      '<h2>Failing fast with -n</h2>' +
      '<p>Without <code>-n</code>, <code>flock</code> waits until the lock is free. With <code>-n</code>, it returns status 1 at once if another holder has the lock. Use <code>-n</code> when a second copy should give up and report, and use the blocking form when it should queue behind the first.</p>' +
      '<pre><code class="language-bash">exec 9&gt;/workspace/job.lock\nflock -x 9\nbash -c \'exec 8&gt;/workspace/job.lock; flock -n 8 || echo "busy"\'</code></pre>' +
      '<p>The outer shell holds the exclusive lock on descriptor 9. The inner bash opens the same file on its own descriptor and tries a non-blocking lock. It fails, and the message <code>busy</code> is printed. Locks held by different open file descriptions conflict even when they belong to the same program.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Give the lock file a name that describes the job, such as <code>/var/lock/deploy.lock</code>, and keep it outside the directory that the job rewrites. Deleting the lock file while a process holds it does not release the lock, so a removed lock file can lead to two holders of different files.</p></div>' +
      '<h2>Running a command under a lock</h2>' +
      '<p>For a single command, <code>flock</code> can also run it for you. The <code>-c</code> option takes a command string, runs it with the lock held, and releases the lock when the command ends. This form avoids managing the descriptor yourself.</p>' +
      '<pre><code class="language-bash">flock /workspace/job.lock -c \'echo "critical section ran"\'</code></pre>' +
      '<p>The output is <code>critical section ran</code>. The lock was held for exactly the duration of the command, and the status of flock is the status of the command it ran.</p>' +
      '<h2>Locks and strict mode</h2>' +
      '<p>A failing <code>flock -n</code> returns status 1, which strict mode treats as an error. That is usually what you want, but a script that prints a friendly message and exits should use an explicit <code>|| { echo busy; exit 1; }</code> so that the reason is visible. Combine the lock with a trap only if the script also needs cleanup beyond the lock, because the kernel releases the lock on exit anyway.</p>' +
      '<h2>Hands-on: hold and test a lock</h2>' +
      '<p>Run the block below. It holds an exclusive lock on one descriptor, then tries to take the same lock from a child bash. The child should report busy. The lab for this unit writes a locking script and checks that it refuses to run while the lock is held.</p>' +
      '<pre><code class="language-bash">exec 9&gt;/workspace/demo.lock\nflock -x 9\nbash -c \'exec 8&gt;/workspace/demo.lock; flock -n 8 &amp;&amp; echo free || echo busy\'</code></pre>' +
      '<p>The output is <code>busy</code>, because the lock belongs to the first shell.</p>' +
      '</div>',
    keyTakeaways: [
      "A lock file that is only checked for existence can be stale after a crash and can be raced by two starting copies, so use a real kernel lock.",
      "flock attaches the lock to an open file descriptor, so the kernel releases it automatically when the process exits.",
      "flock -n fails at once when another holder has the lock, while the plain form waits for it to be free.",
      "flock -c runs a single command under the lock and releases it when the command ends."
    ],
    furtherReading: [
      { title: "Linux man-pages: flock(2)", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" },
      { title: "Bash Reference Manual: Redirections", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Linux man-pages: fork(2)", url: "https://man7.org/linux/man-pages/man2/fork.2.html" }
    ]
  },
  "portable-sh-vs-bash": {
    title: "Portable sh vs bash",
    intuition: "<p>Bash is not the only shell in a Unix system, and on many systems <code>/bin/sh</code> is a different program. Debian uses dash, many minimal Linux images use BusyBox ash, and on macOS /bin/sh is bash running in its POSIX mode. A script that starts with <code>#!/bin/sh</code> promises to run on the POSIX shell language, not on bash. Knowing where bash goes beyond POSIX tells you when a script is portable and when it quietly depends on bash.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What POSIX sh defines</h2>' +
      '<p>POSIX defines a shell language with a fixed set of features: simple commands, pipelines, lists, the <code>if</code>, <code>case</code>, <code>for</code>, and <code>while</code> constructs, parameter expansion with the basic forms, command substitution in the <code>$(...)</code> form, and the test command <code>[</code>. Every POSIX shell implements those features the same way. Anything beyond that list is an extension, and bash has many.</p>' +
      '<p>The POSIX shell language is specified in the Shell Command Language chapter of the standard, which you can read online. It is the reference to check when you are unsure whether a construct is portable.</p>' +
      '<h2>Common bashisms</h2>' +
      '<p>A bashism is a feature that works in bash but not in a POSIX shell. The most common are the double bracket test <code>[[ ]]</code>, arrays, <code>function</code> definitions with the keyword, process substitution <code>&lt;(...)</code>, the <code>local</code> builtin in some shells, and the <code>==</code> operator inside single brackets. Each one may run fine on your machine and fail on a minimal system.</p>' +
      '<pre><code class="language-bash">if [[ "$x" == yes ]]; then echo ok; fi</code></pre>' +
      '<p>This line is valid bash. Under a POSIX shell that does not recognize <code>[[</code>, it fails with a syntax error or a "not found" error, depending on the shell. The portable form uses single brackets and the single equals sign, which is the comparison operator that POSIX defines.</p>' +
      '<pre><code class="language-bash">if [ "$x" = yes ]; then echo ok; fi</code></pre>' +
      '<h2>Choosing the shebang</h2>' +
      '<p>The first line of a script, the shebang, selects the interpreter. <code>#!/bin/sh</code> asks for the system shell and promises POSIX compatibility. <code>#!/usr/bin/env bash</code> asks for bash wherever it lives on the search path. Choose sh only when you have tested the script under the shells you target, and choose bash when you use any bash feature. Do not use sh as a label for a script that quietly uses arrays.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A script with a sh shebang that contains a bashism may pass on your laptop when run as bash script.sh, and then fail on a server where the script is run directly. Test with the same shell that the shebang names.</p></div>' +
      '<h2>Running a script under sh</h2>' +
      '<p>You can test portability by running the script with the POSIX shell on the machine you have. On the lab machine, <code>sh</code> is a BusyBox shell, which is a common case for minimal Linux systems. Running a bash-only script with <code>sh script.sh</code> shows the failure directly.</p>' +
      '<pre><code class="language-bash">printf "%s\\n" \'if [[ 1 == 1 ]]; then echo yes; fi\' &gt; bashonly.sh\nsh bashonly.sh; echo "status=$?"</code></pre>' +
      '<p>Whether the output is an error or a surprise depends on the shell. The status is not zero for a plain failing shell. The lesson is to test the script under the shell it names, not under the shell you prefer.</p>' +
      '<h2>Portable habits</h2>' +
      '<p>A few habits make a script portable without much effort. Use <code>printf</code> instead of <code>echo</code> for output with backslashes or leading dashes. Use <code>$(...)</code> instead of backticks. Use <code>[ ]</code> with <code>=</code> for string comparison, and <code>-eq</code> for numbers. Avoid arrays, unless you rewrite them as positional parameters or files. Quote every expansion, because that is portable to every shell.</p>' +
      '<pre><code class="language-bash">#!/bin/sh\nn=$#\nif [ "$n" -eq 0 ]; then echo none; else echo "count=$n"; fi</code></pre>' +
      '<p>This script uses only POSIX features, and it runs the same way in dash, BusyBox ash, and bash.</p>' +
      '<h2>When bash is the right choice</h2>' +
      '<p>Portability is not always worth the cost. If a script runs only on machines you control, and you need arrays, associative arrays, or <code>[[ ]]</code>, declare bash in the shebang and use the features. The honest choice is the one that matches the environment. The next units assume bash, and the rest of this course uses bash syntax on purpose.</p>' +
      '<h2>Hands-on: test a POSIX case statement</h2>' +
      '<p>Run the block below. It uses a case statement, which is part of POSIX, and runs it with the sh on the lab machine.</p>' +
      '<pre><code class="language-bash">sh -c \'case "$1" in yes|y) echo affirmative ;; *) echo negative ;; esac\' sh yes</code></pre>' +
      '<p>The output is <code>affirmative</code>. The lab asks you to write a POSIX script that uses case and a test with single brackets, and to run it with sh.</p>' +
      '</div>',
    keyTakeaways: [
      "POSIX sh defines a fixed shell language, and bash adds many extensions that are not portable to other shells.",
      "Common bashisms include double brackets, arrays, function with the keyword, process substitution, and the == operator in single brackets.",
      "Choose #!/bin/sh only when the script is tested under that shell, and #!/usr/bin/env bash when it uses bash features.",
      "printf, $(...), [ ] with =, and quoted expansions are portable habits that keep scripts working across shells."
    ],
    furtherReading: [
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Utility Conventions (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" },
      { title: "Bash Reference Manual: Bash POSIX Mode", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "case-signal-delivery-to-a-script": {
    title: "System Deep-Dive: Signal Delivery to a Running Script",
    intuition: "<p>When you press Ctrl-C while a script runs, the script does not get a keystroke. The kernel sends it a signal, and what happens next depends on who is in the foreground, whether the script is in a pipeline, and what the script has trapped. Following one Ctrl-C through the process groups explains why a script sometimes exits immediately, why a child keeps running, and why a background job ignores the key entirely.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Signals are asynchronous messages</h2>' +
      '<p>A signal is a small numbered message the kernel delivers to a process. It can arrive at any moment, interrupting whatever the process was doing. A process can handle it with a function, ignore it, or accept the default action, which for most signals ends the process. The number and the name refer to the same thing: SIGINT is 2, SIGTERM is 15, and SIGKILL is 9. The exit status of a process that died from a signal is 128 plus the number.</p>' +
      '<h2>Who receives the Ctrl-C</h2>' +
      '<p>The terminal does not send a signal to one process. It sends SIGINT to the foreground process group of the terminal. A process group is a set of processes started together, such as the stages of a pipeline. So when you run a pipeline in the foreground and press Ctrl-C, every stage receives the signal at about the same time. The kernel does this as the line discipline on the terminal reads the control character.</p>' +
      '<pre><code class="language-bash">sleep 100 | cat\n# press Ctrl-C here, both stages receive SIGINT</code></pre>' +
      '<p>Pressing Ctrl-C ends both <code>sleep</code> and <code>cat</code> and returns the prompt. Neither program had to know about the other. The shell waits for the whole pipeline, then sets <code>$?</code> from the last stage, which for a pipeline killed by SIGINT is 130.</p>' +
      '<h2>How a script handles the signal</h2>' +
      '<p>A script runs in the foreground process group like any other program. When SIGINT arrives, bash itself receives it. If bash is waiting for a foreground child, it waits for the child to finish dying, then reacts. If the script has a trap on INT, the trap runs after the child is gone, and the script may continue or exit as the trap says. Without a trap, the default action ends bash, and the script stops.</p>' +
      '<pre><code class="language-bash">bash -c \'trap "echo interrupted; exit 130" INT; sleep 100\'\n# press Ctrl-C; the trap prints interrupted and the script exits 130</code></pre>' +
      '<p>The trap runs when the sleep ends, which happens because the signal reached the sleep too. The status 130 is the one a well-behaved script chooses for an interruption, because it matches the value a shell reports for death by SIGINT.</p>' +
      '<h2>Signals sent to one process</h2>' +
      '<p>The <code>kill</code> command sends a signal to a process ID, and by default it sends SIGTERM. A process that receives SIGTERM can clean up, which is why SIGTERM is the polite way to ask a program to stop. SIGKILL cannot be trapped or ignored, so the kernel removes the process without asking it. Use SIGKILL only when a process does not respond to SIGTERM.</p>' +
      '<pre><code class="language-bash">sleep 100 &amp;\npid=$!\nkill -TERM "$pid"\nwait "$pid"; echo "status=$?"</code></pre>' +
      '<p>The status is 143, which is 128 plus 15. The <code>$!</code> variable holds the process ID of the last background job, and <code>wait</code> reports how it ended.</p>' +
      '<h2>Background jobs and SIGINT</h2>' +
      '<p>A background job started by a non-interactive script has SIGINT and SIGQUIT ignored by default, as POSIX requires when job control is off. That is why Ctrl-C does not stop a background job started in a script, while the same command started in the foreground stops immediately. The behavior is deliberate, so that a background job can finish its own cleanup.</p>' +
      '<h2>Race conditions around signals</h2>' +
      '<p>A signal can arrive between two lines of your script, so state can be half written when it does. Cleanup traps should be idempotent, meaning running them twice is harmless, and writes that must be atomic should go to a temporary file that is then renamed into place. Renaming within one file system is atomic, so a reader sees either the old file or the new one.</p>' +
      '<h2>Hands-on: trap a signal you send yourself</h2>' +
      '<p>Run the block below. It sends TERM to a child bash that traps the signal. You can run it without a terminal, which makes it a repeatable test of the mechanism.</p>' +
      '<pre><code class="language-bash">bash -c \'bash -c "trap \\"echo got term; exit 0\\" TERM; sleep 30 &amp; wait" &amp; pid=$!; sleep 1; kill -TERM "$pid"; wait "$pid"; echo "status=$?"\'</code></pre>' +
      '<p>The child prints <code>got term</code> and exits with status 0. The outer script then prints the status of the child. The pause of one second gives the child time to start and set its trap before the signal arrives.</p>' +
      '</div>',
    keyTakeaways: [
      "Ctrl-C sends SIGINT to every process in the foreground process group, so every stage of a pipeline receives it.",
      "A script that traps INT runs its trap after the foreground child has ended, and the exit status 130 matches death by SIGINT.",
      "kill sends SIGTERM by default, which a process can trap for cleanup, while SIGKILL cannot be trapped or ignored.",
      "Background jobs started from a non-interactive script ignore SIGINT, so cleanup traps must not rely on Ctrl-C reaching them."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Signals", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Linux man-pages: kill(2) and signal delivery", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" },
      { title: "Linux man-pages: _exit(2)", url: "https://man7.org/linux/man-pages/man2/_exit.2.html" }
    ]
  },
  "build-safe-deploy-script": {
    title: "Build: A Safe Deploy Script with Rollback",
    intuition: "<p>This build combines strict mode, a trap, validation, and a rollback into one deploy script. The script points a symbolic link named current at a release directory, checks that the release is healthy, and restores the previous link if the check fails. The pattern is common in real deploys, and it shows why every earlier unit in this module matters: each one prevents one way a deploy can leave a system broken.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>The script takes one argument, the path of a release directory. It must refuse to run without that argument. It creates the parent site directory if needed, records the current target of the link called <code>current</code> inside that directory, and points <code>current</code> at the new release. A release is healthy when it contains a file named <code>ok</code>. If the file is missing, the script restores the previous target, prints a message that says it rolled back, and exits with status 1. If there was no previous target, it removes the link. On success, it prints a line that names the release and exits with status 0.</p>' +
      '<h2>Design decisions</h2>' +
      '<p>The script uses strict mode, because a missing directory or an unset argument must stop it at once. It reads the previous link target before changing anything, so the rollback has a value to restore. It uses <code>ln -sfn</code>, which replaces the link in one command, and it never deletes the release directory, which is the dangerous part of a deploy. The health check happens after the switch, so a broken release is detected in the place where users will see it.</p>' +
      '<p>A design alternative is to check the release before switching at all. That is simpler and avoids the rollback. The rollback version here is included because the pattern appears in real systems where the health check can only run after the switch, for example when a service must reload.</p>' +
      '<h2>The reference solution</h2>' +
      '<p>Read the solution against the specification, one rule at a time. It is intentionally short, and each line maps to a rule above.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# Usage: deploy.sh RELEASE_DIR\n# Points /workspace/site/current at RELEASE_DIR, checks it, and rolls back on failure.\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p "$site"\nprev=$(readlink "$site/current" 2&gt;/dev/null || true)\nln -sfn "$release" "$site/current"\nif [[ -f "$release/ok" ]]; then\n  echo "deployed $release"\n  exit 0\nfi\necho "health check failed for $release" &gt;&amp;2\nif [[ -n $prev ]]; then\n  ln -sfn "$prev" "$site/current"\n  echo "rolled back to $prev" &gt;&amp;2\nelse\n  rm -f "$site/current"\nfi\nexit 1</code></pre>' +
      '<p>The line that reads the previous target uses <code>|| true</code>, which is the explicit way to say that a missing link is expected on the first deploy. Without it, strict mode would stop the script before any release was made. The status of the final <code>exit 1</code> is what a calling tool would use to decide that the deploy failed.</p>' +
      '<h2>Testing the rollback</h2>' +
      '<p>Test the script with a healthy release, then with a broken one. Create two directories, one with an <code>ok</code> file and one without it. Deploy the healthy one first, then the broken one. After the second run, the link should still point at the healthy release, and the script should have reported the rollback. The lab for this build creates these directories and checks the result. Run the tests in a scratch directory so that a failure does not leave a real site broken.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Once the basic script works, add a lock with flock so that two deploys cannot run at once, and add a trap that removes a temporary log file. Each addition is a few lines and reuses one unit of this module. Test each change in the same way, with a healthy release and a broken one.</p>' +
      '</div>',
    keyTakeaways: [
      "The deploy script uses strict mode, records the previous link target before switching, and restores it when the health check fails.",
      "ln -sfn switches a symbolic link to a new release without deleting the directory that holds the old one.",
      "|| true on the read of the previous target is an explicit, documented exception to strict mode.",
      "Test a rollback with a healthy and a broken release in a scratch directory before relying on it."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: The Set Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: ln", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Linux man-pages: symlink(7)", url: "https://man7.org/linux/man-pages/man7/man-pages.7.html" }
    ]
  }
});
