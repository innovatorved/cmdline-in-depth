window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m14"] = Object.assign(window.MODULE_CONTENT["m14"] || {}, {
  "defining-functions-and-return-values": {
    title: "Defining Functions & Return Values",
    intuition: "<p>A shell function is a named block of commands that you call the same way you call a program. It takes arguments through the same positional parameters a script uses, but it runs inside the current shell rather than in a child process. Its exit status is set with <code>return</code>, and it hands text back by printing it. Those two facts explain most of the surprises you meet when you start to split a script into pieces.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two ways to write a function</h2>' +
      '<p>The portable form of a function definition is a name followed by empty parentheses and a compound command, usually a group in braces. Bash also accepts the keyword form, <code>function name</code>. Both define the same thing, but the parenthesis form works in every POSIX shell, so it is the one to prefer in scripts you plan to share. The braces need a space after the opening brace, and the last command needs a semicolon or a newline before the closing brace.</p>' +
      '<pre><code class="language-bash">greet() {\n  echo "hello $1"\n}\ngreet World</code></pre>' +
      '<p>Running that block prints <code>hello World</code>. The definition itself prints nothing. It only records the function under the name <code>greet</code>, and the call on the last line runs it. The body is ordinary shell code, so every feature in the earlier modules, including pipelines, redirections, and expansions, works inside it.</p>' +
      '<h2>Arguments belong to the function</h2>' +
      '<p>Inside a function, the positional parameters <code>$1</code> through <code>$9</code>, <code>${10}</code> and higher, <code>$#</code>, and <code>"$@"</code> describe the arguments of the function call. They do not describe the arguments of the script that contains it. The script name in <code>$0</code> is unchanged, but the numbered parameters are replaced for the duration of the call and restored when the function returns.</p>' +
      '<pre><code class="language-bash">show() { echo "count=$# first=$1"; }\nshow alpha beta\nshow</code></pre>' +
      '<p>The first call prints <code>count=2 first=alpha</code>. The second call prints <code>count=0 first=</code>, because <code>$1</code> is unset and expands to nothing. Quote <code>"$@"</code> when you pass arguments along, because it keeps every argument as its own word, including arguments that contain spaces. The unquoted form splits them again.</p>' +
      '<h2>return sets a status, not a value</h2>' +
      '<p><code>return N</code> ends the function and sets its exit status to N. Only the values 0 to 255 are meaningful, because the status is one byte. Without an argument, <code>return</code> uses the status of the last command that ran. A function that makes a decision is written as a test that returns zero for yes and non-zero for no, and the caller uses the function directly in an <code>if</code> or with <code>&amp;&amp;</code> and <code>||</code>.</p>' +
      '<pre><code class="language-bash">is_even() { (( $1 % 2 == 0 )); }\nis_even 4 &amp;&amp; echo "4 is even"\nis_even 3 || echo "3 is not even"</code></pre>' +
      '<p>Both lines print a message. The first <code>is_even</code> call returns zero, so the <code>echo</code> runs. The second returns one, so the <code>||</code> branch runs. The arithmetic command <code>(( ))</code> already sets the status from its result, so the function needs no extra <code>return</code>.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p><code>exit</code> inside a function ends the whole shell, or the whole script, not just the function. Use <code>return</code> when you only want to leave the function. In an interactive terminal, a stray <code>exit</code> in a function closes the terminal session.</p></div>' +
      '<h2>Functions print text, they do not return it</h2>' +
      '<p>A function cannot return a string. It can only set a number through <code>return</code>. To give text back, it prints the text to standard output, and the caller captures that output with command substitution. Command substitution removes trailing newlines, so the value you get back has no final newline.</p>' +
      '<pre><code class="language-bash">shout() { echo "${1^^}"; }\nloud=$(shout hello)\necho "$loud"</code></pre>' +
      '<p>The function prints <code>HELLO</code>, the substitution captures it into <code>loud</code>, and the last line prints it again. Because the function writes to standard output, anything else it prints, such as a progress message, also ends up in the captured value. Send diagnostic messages to standard error with <code>&gt;&amp;2</code> so that they do not mix with the result.</p>' +
      '<h2>Functions run in the current shell</h2>' +
      '<p>Unlike an external program, a function runs in the shell that defines it. It does not get its own process, so it can read and change ordinary shell variables, and it can change the working directory with <code>cd</code>. The effect stays after the function returns. This is useful and dangerous in equal measure, which is why later units cover <code>local</code> variables.</p>' +
      '<p>A function also lives only in the shell that defined it. A child bash process does not see it unless you export it, so a function in your terminal is not available to a script that you run from the same terminal. Put the definition in a file and source it with <code>.</code> when you need it in more than one place.</p>' +
      '<h2>Inspecting and removing functions</h2>' +
      '<p>Three tools help you inspect a function. <code>type greet</code> reports that the name is a function. <code>declare -f greet</code> prints its full definition, which is useful when you forget what a function does. <code>unset -f greet</code> removes it. The lab for this unit asks you to write a small file of functions and test them in a fresh shell, so that you practice defining and calling them without relying on your interactive session.</p>' +
      '<pre><code class="language-bash">greet() { echo "hello $1"; }\ntype greet\ndeclare -f greet\nunset -f greet\ntype greet</code></pre>' +
      '<p>The first <code>type</code> call reports a function, and <code>declare -f</code> prints the definition. After <code>unset -f</code>, the last <code>type</code> call fails with a message that the name is not found. Keep this sequence in mind: definition, call, inspection, removal. You will use all four when you debug scripts that grow past a few dozen lines.</p>' +
      '</div>',
    keyTakeaways: [
      "A function is defined with name() { ... } and called like a command, and its positional parameters describe the call, not the script.",
      "return sets a status from 0 to 255 that callers test with if, &&, or ||, while text results are printed and captured with command substitution.",
      "exit inside a function ends the whole shell or script, so use return to leave only the function.",
      "Functions run in the current shell and are visible only there, so use type, declare -f, and unset -f to inspect and remove them."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Functions", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Function Definition Command", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "local-variables-and-scope": {
    title: "local Variables & Scope",
    intuition: "<p>Every shell variable is global by default, so a function that assigns to a name changes that name for the whole script. The <code>local</code> keyword creates a variable that exists only for the duration of one function call. It is the shell equivalent of a local variable in other languages, with one important difference: bash uses dynamic scope, so a function called from inside another function can see the caller locals.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The problem with global variables</h2>' +
      '<p>Suppose a script uses the variable <code>i</code> as a loop counter in the main body. Then it calls a helper function that also uses <code>i</code> as its own counter. The helper quietly overwrites the main counter, and the main loop ends early or runs forever. Nothing in the syntax warns you, because shell variables do not need a declaration. The name is simply shared by everything that runs in the same shell.</p>' +
      '<pre><code class="language-bash">i=outer\nhelper() { i=inner; }\nhelper\necho "$i"</code></pre>' +
      '<p>The script prints <code>inner</code>. The function changed the one variable that the main code was also using. Functions are the main reason to scope variables carefully, because they are the place where you reuse names.</p>' +
      '<h2>Declaring a local variable</h2>' +
      '<p>The <code>local</code> builtin creates a variable that is visible only inside the function where it is declared, and inside any function called from there. When the function returns, the variable is removed and any global of the same name is visible again. You can give a local a value at the same time, and you can declare several at once with <code>local a b c</code>.</p>' +
      '<pre><code class="language-bash">i=outer\nhelper() { local i=inner; echo "in helper: $i"; }\nhelper\necho "after: $i"</code></pre>' +
      '<p>The script prints <code>in helper: inner</code> and then <code>after: outer</code>. The local variable shadowed the global one during the call and left it untouched afterward. This is the form you should use for almost every variable inside a function, including loop counters and temporary strings.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Declare locals at the top of the function, before you assign anything else. A local without a value, as in <code>local count</code>, is created empty, so it does not inherit a global value of the same name.</p></div>' +
      '<h2>Dynamic scope and what it means</h2>' +
      '<p>Bash scopes locals dynamically, which means the visibility follows the call stack, not the text of the program. If <code>outer</code> declares a local <code>x</code> and then calls <code>inner</code>, then <code>inner</code> sees that <code>x</code> even though <code>inner</code> was defined somewhere else in the file. A lexically scoped language would not do that. Shell programmers rely on it deliberately, and sometimes it causes bugs when a helper reads a name it did not expect.</p>' +
      '<pre><code class="language-bash">inner() { echo "inner sees x=$x"; }\nouter() { local x=42; inner; }\nouter\ninner</code></pre>' +
      '<p>The first call to <code>inner</code> prints <code>inner sees x=42</code>, because <code>outer</code> has a local <code>x</code> on the call stack. The final call prints <code>inner sees x=</code>, because no caller has declared <code>x</code> at that point. The helper did not change. Only the call stack around it did.</p>' +
      '<h2>local is only valid inside a function</h2>' +
      '<p>The <code>local</code> keyword is an error at the top level of a script or at the prompt. Bash reports that it can only be used in a function, and the command fails. This is a useful check: if you see that message, the declaration you meant to be inside a function has been placed outside it by mistake, often because a closing brace is missing.</p>' +
      '<pre><code class="language-bash">local y=1\necho "status=$?"</code></pre>' +
      '<p>The first line prints an error message that names the <code>local</code> builtin, and the second line prints <code>status=1</code>. Running the same statement inside a function would succeed, which is why the error is informative rather than a mystery.</p>' +
      '<h2>Locals, arrays, and declare</h2>' +
      '<p><code>local</code> is a synonym for a declare with a function-local scope, so it accepts the same attributes. <code>local -a</code> creates a local indexed array, and <code>local -A</code> creates a local associative array. The units on arrays use these forms. Use <code>declare -p name</code> to print the attributes and value of a variable, which is a good way to check what a function really created.</p>' +
      '<pre><code class="language-bash">f() { local -a items=(one two); declare -p items; }\nf</code></pre>' +
      '<p>The output has the form <code>declare -a items=([0]="one" [1]="two")</code>. The exact spacing is set by bash, so do not depend on it in scripts. The attribute letters and the values are what matter.</p>' +
      '<h2>Hands-on: prove the scope</h2>' +
      '<p>Type the two functions below at the prompt, then call them. The point is to see that the global value comes back. The lab for this unit asks you to write the same test as a file, so that the result does not depend on the state of your interactive shell.</p>' +
      '<pre><code class="language-bash">x=global\nshow() { echo "show: x=$x"; }\nset_local() { local x=local; show; }\nset_local\necho "after: x=$x"</code></pre>' +
      '<p>The output shows <code>show: x=local</code> and then <code>after: x=global</code>. The function <code>show</code> never declares <code>x</code>, so it reads whichever <code>x</code> is visible, and the caller decides what that is.</p>' +
      '</div>',
    keyTakeaways: [
      "Shell variables are global by default, so a function that assigns a name without local can overwrite a variable used by the caller.",
      "local creates a variable visible inside the function and any function it calls, and it is removed when the function returns.",
      "Bash uses dynamic scope, so a called function sees the locals of its callers, which is useful but must be understood to avoid surprises.",
      "local is an error outside a function, and declare -p name shows the attributes and value of a variable."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Bourne Shell Builtins (local)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Shell Functions", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX)", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "indexed-arrays": {
    title: "Indexed Arrays",
    intuition: "<p>An indexed array is a list of values addressed by number, starting at zero. Shell arrays let one variable hold several words without joining them into one string, which means a value with spaces stays a single element. The syntax is awkward at first, because you always need the braces and the quotes, but once you learn the three or four forms that matter, arrays remove a large class of quoting bugs.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Creating an array</h2>' +
      '<p>You create an indexed array with parentheses on the right side of an assignment. Each word inside the parentheses becomes one element. Quoting still applies, so a value with a space must be quoted to remain one element. The elements are numbered from zero, and the array can be sparse, which means some indices can be missing.</p>' +
      '<pre><code class="language-bash">fruits=(apple "red delicious" cherry)\necho "${fruits[1]}"</code></pre>' +
      '<p>The second line prints <code>red delicious</code>, which is a single element. Reading an element always needs the braces, because <code>$fruits[1]</code> means the scalar <code>$fruits</code> followed by the text <code>[1]</code>. The expansion <code>${fruits[1]}</code> is the form to use.</p>' +
      '<h2>Expanding all elements</h2>' +
      '<p>The two expansions <code>"${fruits[@]}"</code> and <code>"${fruits[*]}"</code> look similar but behave differently. The quoted <code>@</code> form expands to one word per element, keeping each element intact even if it contains spaces. The quoted <code>*</code> form joins all elements into a single word, separated by the first character of <code>IFS</code>. In almost every script you want the <code>@</code> form.</p>' +
      '<pre><code class="language-bash">fruits=(apple "red delicious" cherry)\nprintf "[%s]\\n" "${fruits[@]}"\nprintf "[%s]\\n" "${fruits[*]}"</code></pre>' +
      '<p>The first <code>printf</code> prints three bracketed lines, one for each element, including <code>[red delicious]</code>. The second prints one line, <code>[apple red delicious cherry]</code>, because the star form joined everything into a single argument. Forgetting the quotes or using the star form is the most common array bug.</p>' +
      '<h2>Length, indices, and appending</h2>' +
      '<p><code>${#fruits[@]}</code> gives the number of elements, and <code>${#fruits[1]}</code> gives the length of one element. The expansion <code>${!fruits[@]}</code> lists the indices that are set, which matters for sparse arrays. You can add an element to the end with <code>+=</code>, and you can set any index directly.</p>' +
      '<pre><code class="language-bash">fruits=(apple "red delicious" cherry)\nfruits+=(mango)\nfruits[10]=kiwi\necho "count=${#fruits[@]}"\necho "indices=${!fruits[@]}"</code></pre>' +
      '<p>The output is <code>count=5</code> and <code>indices=0 1 2 3 10</code>. The array holds five elements, but index 10 is the highest, and indices 4 to 9 are not set. A loop written as <code>for ((i=0; i&lt;${#fruits[@]}; i++))</code> would miss kiwi and would try to read unset elements. Loop over the indices or over the values instead.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Indexed arrays in bash start at zero, and negative indices count from the end. <code>${fruits[-1]}</code> is the last element, which was added in bash 4.3. Older shells do not support it, so use it only where you control the bash version.</p></div>' +
      '<h2>Iterating over an array safely</h2>' +
      '<p>The standard way to loop over an array is <code>for item in "${fruits[@]}"</code>. The quotes keep each element together, and the loop sees exactly the elements that were stored. To loop with indices, use <code>for i in "${!fruits[@]}"</code> and read <code>${fruits[$i]}</code> inside the body. This form still works after you remove an element with <code>unset</code>, which leaves a hole in the index sequence.</p>' +
      '<pre><code class="language-bash">fruits=(apple "red delicious" cherry)\nunset "fruits[1]"\nfor i in "${!fruits[@]}"; do echo "$i: ${fruits[$i]}"; done</code></pre>' +
      '<p>The loop prints <code>0: apple</code> and <code>2: cherry</code>. The index 1 is missing, and the loop skips it without a special case. Notice that the subscript in <code>unset</code> is quoted, so the brackets are not treated as a glob.</p>' +
      '<h2>Arrays from command output</h2>' +
      '<p>Arrays are a good way to collect the lines produced by a command. Bash 4 and later provide <code>mapfile</code>, also called <code>readarray</code>, which reads standard input into an array with one element per line. The <code>-t</code> option removes the trailing newline from each element.</p>' +
      '<pre><code class="language-bash">mapfile -t lines &lt; &lt;(printf "%s\\n" alpha beta gamma)\necho "${#lines[@]} lines, second is ${lines[1]}"</code></pre>' +
      '<p>The output is <code>3 lines, second is beta</code>. The process substitution <code>&lt;(...)</code> feeds the output of the command to <code>mapfile</code> as if it were a file, and it runs in the current shell, so the array is still set afterward.</p>' +
      '<h2>Hands-on: build and inspect an array</h2>' +
      '<p>Run the block below and compare the output with your expectation before you run it. Then change the quotes in the last line and see how the output shifts. The lab for this unit asks you to write a script that does the same thing and leaves its output in a file.</p>' +
      '<pre><code class="language-bash">tools=(ls "grep -r" awk)\necho "count=${#tools[@]}"\nprintf "&lt;[%s]&gt;\\n" "${tools[@]}"</code></pre>' +
      '<p>The output shows three elements, and the element <code>grep -r</code> stays one element, because the quoted expansion keeps it together.</p>' +
      '</div>',
    keyTakeaways: [
      "An indexed array is created with name=(...), each word or quoted string is one element, and elements are read with the braces form such as ${name[1]}.",
      "Use \"${name[@]}\" to expand every element as its own word, because the star form joins all elements into one word.",
      "${#name[@]} counts the elements and ${!name[@]} lists the set indices, which matters for sparse arrays and after unset.",
      "mapfile -t reads lines of standard input into an array, which is a safe way to collect command output."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Arrays", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Shell Parameter Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Double-Quotes", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "associative-arrays": {
    title: "Associative Arrays",
    intuition: "<p>An associative array is a map from string keys to values. Instead of asking for element number 3, you ask for the element named <code>red</code>. Bash supports them since version 4, and they replace a lot of awkward code that used to loop over paired lists. They are declared explicitly, because a bare assignment with a string key would otherwise be treated as an index.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Declaring the array</h2>' +
      '<p>You must declare an associative array with <code>declare -A</code> before you assign to it. Without the declaration, bash treats a key such as <code>apple</code> as an arithmetic expression, which usually evaluates to zero and silently stores the value in element zero of an ordinary array. This is the single most common mistake with associative arrays, so make the declaration a habit.</p>' +
      '<pre><code class="language-bash">declare -A color\ncolor[apple]=red\ncolor[lime]=green\necho "apple is ${color[apple]}"</code></pre>' +
      '<p>The output is <code>apple is red</code>. Keys are ordinary strings. They are not sorted and they are not numbered, and the order in which bash returns them is not something to rely on.</p>' +
      '<h2>Keys with spaces and special characters</h2>' +
      '<p>A key that contains a space or a character with meaning to the shell must be quoted in the subscript. The quotes protect the key from word splitting and globbing, in the same way they protect ordinary words. Inside the subscript of an associative array, quoting is the rule that makes the key exact.</p>' +
      '<pre><code class="language-bash">declare -A color\ncolor["light green"]=pale\ncolor[dark*]=star\necho "${color[light green]}"\necho "${color["light green"]}"</code></pre>' +
      '<p>The last echo prints <code>pale</code>, because the subscript is quoted and names exactly one key. Writing the same key without quotes, as in <code>${color[light green]}</code>, does not name one key at all: the subscript is split at the space and the lookup fails or reads the wrong entry. The star key is stored safely because an assignment subscript is not globbed, but a read of the same key should also be quoted.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Always quote the subscript of an associative array in both assignments and reads, for example <code>"${color[$key]}"</code> when the key is in a variable. An unquoted key with a space is split into words, and the lookup fails silently.</p></div>' +
      '<h2>Listing keys and values</h2>' +
      '<p>The expansion <code>${!color[@]}</code> lists the keys, and <code>${color[@]}</code> lists the values. Both work with quoted forms that produce one word per item. The number of entries is <code>${#color[@]}</code>. Because the order is not guaranteed, sort the keys when you print them.</p>' +
      '<pre><code class="language-bash">declare -A color\ncolor[apple]=red\ncolor[lime]=green\nfor k in $(printf "%s\\n" "${!color[@]}" | sort); do\n  echo "$k=${color[$k]}"\ndone</code></pre>' +
      '<p>The loop prints <code>apple=red</code> and then <code>lime=green</code>. The keys are passed through <code>sort</code>, so the output order is stable. The inner <code>printf</code> prints one key per line, and the command substitution splits them into words that the <code>for</code> loop reads. That only works because the keys in this example contain no spaces. For keys with spaces, use a <code>while read</code> loop over the sorted output instead.</p>' +
      '<h2>Checking whether a key exists</h2>' +
      '<p>An empty value and a missing key look the same when you read them. To test for a key, use the <code>-v</code> test on the array element, which is true when the key is set even if the value is empty. Bash 4.3 and later support this form.</p>' +
      '<pre><code class="language-bash">declare -A color\ncolor[apple]=\nif [[ -v color[apple] ]]; then echo "apple is set"; fi\nif [[ -v color[pear] ]]; then echo "pear is set"; else echo "pear is missing"; fi</code></pre>' +
      '<p>The output is <code>apple is set</code> followed by <code>pear is missing</code>, even though the apple value is empty. Without the <code>-v</code> test, an empty value would look the same as a missing key and the script would make the wrong decision.</p>' +
      '<h2>Using a map as a counter</h2>' +
      '<p>A common use of an associative array is counting. Each time you see a word, you add one to the count stored under that word. The arithmetic form <code>((counts[$w]++))</code> works on associative arrays, so you do not need a separate lookup step.</p>' +
      '<pre><code class="language-bash">declare -A counts\nfor w in red blue red green red; do ((counts[$w]++)); done\nfor k in $(printf "%s\\n" "${!counts[@]}" | sort); do echo "$k ${counts[$k]}"; done</code></pre>' +
      '<p>The output is <code>blue 1</code>, <code>green 1</code>, and <code>red 3</code>. The same pattern works for counting log levels, file extensions, or any category, which is why associative arrays replace many uses of <code>sort | uniq -c</code> inside a script.</p>' +
      '<h2>Hands-on: a lookup table</h2>' +
      '<p>Type the block below. It declares a map of short codes to names and prints one entry. The lab for this unit writes the same map into a script and checks the output, so that you practice the declaration and the quoting outside your interactive shell.</p>' +
      '<pre><code class="language-bash">declare -A code\ncode[US]="United States"\ncode[IN]="India"\necho "${code[IN]} has ${#code[@]} entries in this map"</code></pre>' +
      '<p>The output is <code>India has 2 entries in this map</code>. The count reflects the two keys that were set.</p>' +
      '</div>',
    keyTakeaways: [
      "declare -A must come before an assignment, or bash treats the string key as an arithmetic expression and stores the value in the wrong place.",
      "Quote the subscript of an associative array, because keys with spaces or wildcards are otherwise split or expanded.",
      "${!name[@]} lists the keys, ${name[@]} lists the values, and [[ -v name[key] ]] tests for a key even when its value is empty.",
      "Associative arrays are useful for counting and lookup tables, and you should sort keys before printing them because their order is not guaranteed."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Arrays", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Bash Conditional Expressions", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: sort", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "defaults-and-alternates": {
    title: "Defaults & Alternates: ${var:-x} and ${var:?}",
    intuition: "<p>Parameter expansion can do small decisions for you. A default value fills in a variable that is missing or empty, an alternate value is used only when a variable is set, and an error stops the script when a required value is absent. These forms replace many lines of <code>if</code> tests and make scripts fail early and clearly, which matters most when a script runs without a human watching it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The four forms with a colon</h2>' +
      '<p>Each form in this family has two variants. The version with a colon treats an empty value the same as an unset variable. The version without a colon treats only an unset variable as missing. Most scripts want the colon version, because an empty string is rarely a useful value for a path, a host, or a count.</p>' +
      '<table><thead><tr><th>Form</th><th>Result when unset or empty</th><th>Result when set and not empty</th></tr></thead><tbody>' +
      '<tr><td><code>${v:-word}</code></td><td>word</td><td>value of v</td></tr>' +
      '<tr><td><code>${v:=word}</code></td><td>word, and v is assigned word</td><td>value of v</td></tr>' +
      '<tr><td><code>${v:+word}</code></td><td>nothing</td><td>word</td></tr>' +
      '<tr><td><code>${v:?word}</code></td><td>prints word and exits</td><td>value of v</td></tr>' +
      '</tbody></table>' +
      '<p>The <code>:-</code> form does not change the variable. It only supplies a value for this one expansion. The <code>:=</code> form also assigns, which is convenient for setting a default that later code reads. The <code>:+</code> form is the reverse: it produces a word only when the variable has a value, which is useful for building optional command-line flags.</p>' +
      '<h2>Defaults with :-</h2>' +
      '<p>The default form is the one you will use most. It lets a script run with sensible settings and lets the caller override them from the environment.</p>' +
      '<pre><code class="language-bash">unset port\necho "port=${port:-8080}"\nport=9000\necho "port=${port:-8080}"\nport=""\necho "port=${port:-8080}"</code></pre>' +
      '<p>The output is <code>port=8080</code>, then <code>port=9000</code>, then <code>port=8080</code> again. The empty value falls back to the default because of the colon. Without the colon, the last line would print an empty port.</p>' +
      '<h2>Assigning a default with :=</h2>' +
      '<p>The assignment form sets the variable as well. It is useful in a script that wants every later line to see a value, for example a log directory that should exist even if the caller did not set one. The expansion itself is the same as the default form, so it returns the value it assigned.</p>' +
      '<pre><code class="language-bash">unset logdir\necho "using ${logdir:=/tmp/logs}"\necho "now logdir=$logdir"</code></pre>' +
      '<p>The first line prints <code>using /tmp/logs</code>, and the second line shows that the variable now holds the same value. Positional parameters and special parameters cannot be assigned this way, so use it only for ordinary names.</p>' +
      '<h2>Alternates with :+</h2>' +
      '<p>The alternate form is a convenient way to add a flag only when a variable is set. The word after the plus sign is used when the variable has a non-empty value, and nothing is produced otherwise. This lets a command receive an option only when it is needed, without an <code>if</code> block around the call.</p>' +
      '<pre><code class="language-bash">verbose=1\nunset quiet\necho "[${verbose:+-v}] [${quiet:+-q}]"</code></pre>' +
      '<p>The output is <code>[-v] []</code>. The verbose flag is included because the variable is set, and the quiet flag is absent. The brackets show the difference clearly, and in a real command the flag would be placed directly before the arguments.</p>' +
      '<h2>Required values with :?</h2>' +
      '<p>The error form stops the script when a variable is missing or empty. It prints the message after the question mark to standard error, prefixed by the script name and line, and exits with a non-zero status. This turns a silent misconfiguration into an immediate, explained failure. The usual idiom is to use it with the no-op command <code>:</code>, which accepts arguments and does nothing.</p>' +
      '<pre><code class="language-bash">: "${DEPLOY_ENV:?set DEPLOY_ENV first}"\necho "deploying to $DEPLOY_ENV"</code></pre>' +
      '<p>If <code>DEPLOY_ENV</code> is set, the script prints the deploy message. If it is missing, the error appears and the <code>echo</code> never runs. Run this in a terminal and see the message, because when a script calls this check, the error is the only feedback the caller gets. In an interactive shell the error does not close the terminal, but in a script it ends the script.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Put the message in the expansion, such as <code>${1:?usage: script FILE}</code>. The text tells the next person exactly what the script expects, which is far more useful than a bare error about an unset variable.</p></div>' +
      '<h2>Hands-on: test all four forms</h2>' +
      '<p>Run the block below and predict each line before you read the output. The lab for this unit writes these forms into a script, so you can test them when the variables are set from outside the shell.</p>' +
      '<pre><code class="language-bash">unset a; b=""; c=set\necho "[${a:-A}] [${b:-B}] [${c:-C}]"\necho "[${a:+yes}] [${c:+yes}]"</code></pre>' +
      '<p>The output is <code>[A] [B] [set]</code> and then <code>[] [yes]</code>. The first line shows defaults for missing and empty values, and the value of the set variable is kept. The second line shows the alternate form, which produces nothing for missing and empty values.</p>' +
      '</div>',
    keyTakeaways: [
      "${v:-word} supplies a default for an unset or empty variable without changing it, and ${v:=word} also assigns the default.",
      "${v:+word} produces word only when v is set and not empty, which is a clean way to add an optional flag.",
      "${v:?message} prints the message and exits a script when a required variable is missing, so failures are early and explained.",
      "The colon form treats empty values as missing, which is almost always what a script wants."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Parameter Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Parameter Expansion", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "Bash Reference Manual: The Colon Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "trimming-and-substitution": {
    title: "Trimming & Substitution with Parameter Expansion",
    intuition: "<p>Parameter expansion can also cut text from the front or back of a value and replace text inside it. You can get a file name from a path, strip an extension, or change one word into another, all without starting <code>sed</code> or <code>basename</code>. These forms run inside the shell, so they are fast and they avoid the quoting problems of a pipeline. Their patterns are shell patterns, not regular expressions, which is the main thing to remember.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Shell patterns, not regular expressions</h2>' +
      '<p>The patterns in parameter expansion use the same wildcards as file name matching. A star matches any run of characters, a question mark matches one character, and brackets match a character class. They do not use regular expression syntax, so a dot is an ordinary character and a plus sign has no special meaning. Keep that in mind when you compare these forms with <code>sed</code>, which does use regular expressions.</p>' +
      '<h2>Removing a prefix with # and ##</h2>' +
      '<p>A single number sign removes the shortest match of the pattern from the start of the value. Two number signs remove the longest match. The difference shows up only when the pattern could match more than one way, and the star is the usual reason. The pattern <code>*/</code> matches everything up to and including a slash, so the short form removes up to the first slash and the long form removes up to the last one.</p>' +
      '<pre><code class="language-bash">p=/home/user/projects/app.tar.gz\necho "${p#*/}"\necho "${p##*/}"</code></pre>' +
      '<p>The first line prints <code>home/user/projects/app.tar.gz</code>, because only the first slash was removed. The second line prints <code>app.tar.gz</code>, the file name, because the long form removed everything up to the last slash. The second form is the shell equivalent of <code>basename</code> and works without starting a process.</p>' +
      '<h2>Removing a suffix with % and %%</h2>' +
      '<p>The percent forms do the same thing at the end of the value. A single percent removes the shortest matching suffix, and a double percent removes the longest. For a file name with several dots, these two produce different answers, and choosing the right one is a common task.</p>' +
      '<pre><code class="language-bash">f=archive.tar.gz\necho "${f%.gz}"\necho "${f%%.*}"\necho "${f%.*}"</code></pre>' +
      '<p>The output is <code>archive.tar</code>, then <code>archive</code>, then <code>archive.tar</code>. The first form removes only the last extension. The second removes from the first dot, which is what you want when you need the base name before any extensions. The third removes the shortest suffix that starts with a dot, which gives the same result as the first form here.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>When a name contains no dot, <code>${f%.*}</code> returns the name unchanged. That is the correct behavior, and it means the expansion is safe to use on any file name.</p></div>' +
      '<h2>Replacing text with /</h2>' +
      '<p>The slash form replaces the first match of a pattern, and the double slash form replaces every match. Anchored forms start with a hash to match at the beginning, or a percent to match at the end. The replacement is a plain string, not a pattern, and an empty replacement deletes the match.</p>' +
      '<pre><code class="language-bash">s="one two two"\necho "${s/two/2}"\necho "${s//two/2}"\necho "${s/#one/1}"\necho "${s/%two/end}"</code></pre>' +
      '<p>The output is <code>one 2 two</code>, <code>one 2 2</code>, <code>1 two two</code>, and <code>one two end</code>. The first line changes only the first match. The second changes all of them. The third anchors to the start, and the fourth anchors to the end.</p>' +
      '<h2>A common mistake: globs in a pattern</h2>' +
      '<p>Because the patterns are shell patterns, a value with a special character can change what matches. If you want to remove a literal star or bracket, quote the part of the pattern that must match exactly. Quoting inside the expansion makes those characters literal.</p>' +
      '<pre><code class="language-bash">t="price: 5*2"\necho "${t/\\*/ times }"\necho "${t/"*"/ times }"</code></pre>' +
      '<p>The first line uses a backslash to make the star literal, and the second uses quotes for the same purpose. Both print <code>price: 5 times 2</code>. Without the quoting, the star would match any text and the result would be surprising.</p>' +
      '<h2>Working on a list of names</h2>' +
      '<p>These forms work inside loops. A common pattern is to derive an output name from each input name, which needs one trim and one suffix change per file. Write the expansion in quotes so that names with spaces survive.</p>' +
      '<pre><code class="language-bash">for f in report.txt notes.md; do\n  base="${f%.*}"\n  echo "$base.bak"\ndone</code></pre>' +
      '<p>The output is <code>report.bak</code> and then <code>notes.bak</code>. The loop never starts a process for the trim, so it stays quick even for thousands of names. The same loop with <code>sed</code> would need one process per name.</p>' +
      '<h2>Hands-on: split a path</h2>' +
      '<p>Run the block below and predict its four lines. Then change the value to a path without an extension and see which lines change. The lab for this unit asks you to write this as a script and compare the output to an expected text.</p>' +
      '<pre><code class="language-bash">p=/var/log/app/server.log.1\necho "dir=${p%/*}"\necho "file=${p##*/}"\necho "stem=${p%%.*}"\necho "last=${p##*.}"</code></pre>' +
      '<p>The lines are <code>dir=/var/log/app</code>, <code>file=server.log.1</code>, <code>stem=/var/log/app/server</code>, and <code>last=1</code>. Each line removes a different part of the same value.</p>' +
      '</div>',
    keyTakeaways: [
      "Parameter patterns are shell wildcards, not regular expressions, and a single # or % removes the shortest match while ## or %% removes the longest.",
      "${p##*/} gives the file name and ${p%/*} gives the directory, without starting basename or dirname.",
      "${s/pattern/text} replaces the first match, ${s//pattern/text} replaces all, and # or % anchors the match to the start or end.",
      "Quote literal stars and brackets in a pattern, because an unquoted star is a wildcard."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Parameter Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Pattern Matching", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual: basename and dirname", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "length-substrings-and-case": {
    title: "Length, Substrings & Case Conversion",
    intuition: "<p>Three more parameter expansions cover most of the text work that scripts need. You can measure a value, cut out a range of characters by position, and change the case of letters. Like trimming, they run inside the shell. They count characters rather than bytes in a UTF-8 locale, and they treat the offsets as zero-based positions, which matches how most programmers already think about strings.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Measuring a value</h2>' +
      '<p>The expansion <code>${#name}</code> gives the number of characters in the value. It is the shell equivalent of <code>wc -c</code> for a string, without the trailing newline that a pipe would add. For an array, the count form is <code>${#name[@]}</code>, as the array unit explained. An unset variable has length zero.</p>' +
      '<pre><code class="language-bash">s="Hello, World"\necho "${#s}"</code></pre>' +
      '<p>The output is <code>12</code>. The comma and the space are two of the characters, which is why the number is larger than the word count.</p>' +
      '<h2>Substrings by position</h2>' +
      '<p>The form <code>${name:offset:length}</code> returns length characters starting at offset. Offsets start at zero. If you leave out the length, the result runs to the end of the value. A negative offset counts from the end, but it must be separated from the colon by a space or be in parentheses, because the colon followed by a minus sign would be read as the default form.</p>' +
      '<pre><code class="language-bash">s="Hello, World"\necho "${s:7:5}"\necho "${s: -5}"\necho "${s:0:5}"</code></pre>' +
      '<p>The output is <code>World</code>, <code>World</code>, and <code>Hello</code>. The first line starts at position seven, which is the W, and takes five characters. The second line takes the last five characters. The space before the minus sign is what makes the negative offset work.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Write <code>${s: -5}</code> with the space. Without it, <code>${s:-5}</code> means a default value of 5 if s is empty, which is a different expansion entirely and does not fail loudly.</p></div>' +
      '<h2>Changing case</h2>' +
      '<p>Bash 4 introduced case conversion in parameter expansion. A caret converts to upper case and a comma converts to lower case. One symbol changes only the first character, and two symbols change every character. The tilde form toggles the case of each letter.</p>' +
      '<pre><code class="language-bash">w=hELLO\necho "${w^}"\necho "${w^^}"\necho "${w,,}"\necho "${w~~}"</code></pre>' +
      '<p>The output is <code>HELLO</code>, <code>HELLO</code>, <code>hello</code>, and <code>Hello</code>. The single caret changes only the first character, which is already upper case in the sense that matters here, and the rest is left alone. Because the rest of the value is already capitals, the single and double caret look the same in this example. The tilde form swaps the case of every letter, so the h becomes H and the ELLO becomes ello.</p>' +
      '<p>Case conversion makes comparisons easier. Normalize both sides to lower case before you compare them, so that a user typing YES and a file containing yes are treated as the same answer.</p>' +
      '<h2>Using length to guard a loop</h2>' +
      '<p>A common use of the length form is to skip empty input. A loop that reads a value and processes it should check that the value is not empty before it does any work, and the length expansion is the clearest way to write that test.</p>' +
      '<pre><code class="language-bash">for item in "" alpha "" beta; do\n  if [ "${#item}" -eq 0 ]; then continue; fi\n  echo "item=$item"\ndone</code></pre>' +
      '<p>The output is <code>item=alpha</code> and <code>item=beta</code>. The empty strings were skipped without any external command, and the test reads like what it does.</p>' +
      '<h2>Characters versus bytes</h2>' +
      '<p>In a UTF-8 locale, the length and substring forms count characters, so a multibyte letter counts as one. In the C locale they count bytes. The lab machine uses a UTF-8 environment, but scripts that must behave the same everywhere should set <code>LC_ALL</code> explicitly when the difference matters. For plain ASCII text, the two agree.</p>' +
      '<h2>Putting the forms together</h2>' +
      '<p>A common task is to take the first few characters of an identifier and make them upper case for a label. The forms combine cleanly because each one returns a plain string that the next one can work on.</p>' +
      '<pre><code class="language-bash">id=deployment42\nlabel="${id:0:4}"\necho "${label^^}-${#id}"</code></pre>' +
      '<p>The output is <code>DEPL-12</code>. The first four characters were cut, converted to upper case, and joined to the length of the original identifier.</p>' +
      '<h2>Hands-on: measure and cut</h2>' +
      '<p>Run the block below and predict the output. The lab for this unit asks you to write the same expansions into a script and check the lines it prints. Try changing the offsets to see how the results change.</p>' +
      '<pre><code class="language-bash">word="shellscript"\necho "${#word}"\necho "${word:5}"\necho "${word: -6:3}"</code></pre>' +
      '<p>The output is <code>11</code>, then <code>cript</code>, then <code>scr</code>. The third line counts six characters back from the end, which is the s of script, and takes three characters from there.</p>' +
      '</div>',
    keyTakeaways: [
      "${#name} gives the number of characters in a value, and an unset variable has length zero.",
      "${name:offset:length} cuts a substring from a zero-based offset, and a negative offset needs a space before the minus sign.",
      "${name^} and ${name^^} change to upper case, ${name,} and ${name,,} change to lower case, and ${name~~} toggles every letter.",
      "Case conversion and length checks let scripts normalize input and skip empty values without starting external programs."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Parameter Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Arithmetic Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Shell Parameters", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "formatted-output-with-printf": {
    title: "Formatted Output with printf",
    intuition: "<p><code>echo</code> is fine for a line of text, but it has no width, no alignment, and different behavior between shells. The <code>printf</code> builtin takes a format string, the way C does, and formats each argument. It is the tool to use when output has to line up in columns, when numbers need a fixed number of decimals, or when a value must be quoted so a shell can read it back.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The format string</h2>' +
      '<p><code>printf</code> takes a format string and a list of arguments. The format contains plain text and conversion specifications that begin with a percent sign. Each specification consumes one argument, converts it, and places it in the output. Nothing is added automatically: unlike <code>echo</code>, <code>printf</code> does not print a newline at the end, so you must include <code>\\n</code> yourself.</p>' +
      '<pre><code class="language-bash">printf "%s is %d years old\\n" Ada 36</code></pre>' +
      '<p>The output is <code>Ada is 36 years old</code>. The first conversion, <code>%s</code>, prints a string, and <code>%d</code> prints a decimal integer. Because the escape <code>\\n</code> is in the format, the cursor moves to the next line.</p>' +
      '<h2>Common conversions</h2>' +
      '<p>The conversions you will use most are <code>%s</code> for strings, <code>%d</code> for integers, <code>%f</code> for floating-point numbers, <code>%x</code> and <code>%o</code> for hexadecimal and octal, and <code>%%</code> for a literal percent sign. Bash converts <code>%f</code> with a precision such as <code>%.2f</code>, which fixes the number of digits after the point.</p>' +
      '<pre><code class="language-bash">printf "%.2f %x %o %%\\n" 3.14159 255 8</code></pre>' +
      '<p>The output is <code>3.14 ff 10 %</code>. The number 255 is ff in hexadecimal and 8 is 10 in octal.</p>' +
      '<h2>Width and alignment</h2>' +
      '<p>A number between the percent sign and the conversion letter sets the minimum width. The value is right-aligned by default. A minus sign after the percent sign left-aligns it, and a zero before the width pads numbers with zeros. These options make tables that line up no matter how long the values are.</p>' +
      '<pre><code class="language-bash">printf "%-8s|%5s\\n" name qty\nprintf "%-8s|%5d\\n" apple 3 pear 12</code></pre>' +
      '<p>The output is three lines. The header is <code>name    |  qty</code>, and the rows are <code>apple   |    3</code> and <code>pear    |   12</code>. The first column is padded to eight characters and the second is right-aligned to five. Every line has the same width, which is the whole point.</p>' +
      '<h2>The format is reused</h2>' +
      '<p>If there are more arguments than conversions, <code>printf</code> repeats the format for the remaining arguments. This is why the table example above works with a single format for several rows. The reuse makes it easy to print a list in pairs or triples.</p>' +
      '<pre><code class="language-bash">printf "%s-%s\\n" a b c d</code></pre>' +
      '<p>The output is <code>a-b</code> and <code>c-d</code>, one pair per line, because the format was applied twice. If you give an odd number of arguments, the last line is printed with the missing argument treated as empty.</p>' +
      '<h2>Storing output in a variable</h2>' +
      '<p>The <code>-v</code> option stores the result in a variable instead of printing it. That avoids a command substitution and keeps trailing newlines under your control. It is useful when you build a string piece by piece.</p>' +
      '<pre><code class="language-bash">printf -v line "%05.1f" 3.14159\necho "[$line]"</code></pre>' +
      '<p>The output is <code>[003.1]</code>. The width is five, the precision is one decimal, and the zero flag fills the front with zeros.</p>' +
      '<h2>Quoting a value for reuse</h2>' +
      '<p>The <code>%q</code> conversion prints a value in a form that the shell reads back as the same value. It adds backslashes or quotes where needed. This is the right tool when you write a command line into a file, because a value with spaces or dollar signs would otherwise break the file.</p>' +
      '<pre><code class="language-bash">printf "%q\\n" "two words" plain</code></pre>' +
      '<p>The output is <code>two\\ words</code> and <code>plain</code>. The first value has its space escaped, so that reading it back gives one word. The second value needs no quoting, so it is printed unchanged.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>printf</code> instead of <code>echo</code> whenever the text starts with a dash, contains backslashes, or must be exact. The <code>echo</code> builtin handles some of those differently across shells, while <code>printf</code> with a quoted format is predictable.</p></div>' +
      '<h2>Hands-on: a formatted report</h2>' +
      '<p>Run the block below and check that the columns line up. Then change one width and see the effect. The lab for this unit writes a similar table to a script and checks its lines, so the widths must be exact.</p>' +
      '<pre><code class="language-bash">printf "%-10s %6s\\n" item price\nprintf "%-10s %6.2f\\n" coffee 3.5 tea 2.25</code></pre>' +
      '<p>The output is <code>item        price</code>, then <code>coffee      3.50</code>, and then <code>tea         2.25</code>. Every value is aligned in its column, and the prices always have two decimals.</p>' +
      '</div>',
    keyTakeaways: [
      "printf formats its arguments with a format string and does not add a newline, so include \\n yourself.",
      "Width and alignment options such as %-8s, %5d, and %05.1f make columns line up and numbers padded.",
      "The format is reused for extra arguments, so one format can print several rows or pairs.",
      "printf -v stores the result in a variable, and %q quotes a value so the shell reads it back unchanged."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Bash Builtin Commands (printf)", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "Shell Command Language (POSIX): printf", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/printf.html" }
    ]
  },
  "case-subshells-and-vanishing-variables": {
    title: "System Deep-Dive: Subshells & Why Variables Vanish",
    intuition: "<p>A common puzzle in shell scripts is a variable that is set inside a loop or a pipeline and is empty after it finishes. The variable did not disappear. It was set in a child process that exited, taking its copy of the variable with it. Understanding which constructs create a subshell, and what a subshell inherits, explains the puzzle and tells you how to avoid it.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a subshell is</h2>' +
      '<p>A subshell is a copy of the shell process that runs a set of commands and then exits. It starts with the same variables, functions, and working directory as its parent, but any change it makes stays inside the copy. A group in parentheses, a command substitution, and most of the parts of a pipeline run in subshells. A group in braces does not, because it runs in the current shell.</p>' +
      '<pre><code class="language-bash">x=outer\n( x=inner; echo "in parens: $x" )\necho "after parens: $x"</code></pre>' +
      '<p>The output is <code>in parens: inner</code> and then <code>after parens: outer</code>. The parentheses created a copy, the change happened in the copy, and the copy went away. Replace the parentheses with braces and the second line changes to <code>inner</code>, because the braces run in the current shell.</p>' +
      '<h2>Pipelines are the classic trap</h2>' +
      '<p>In a bash script, every part of a pipeline runs in its own subshell by default, including the last part. That means a <code>read</code> at the end of a pipeline sets a variable that the rest of the script cannot see. The shell option <code>lastpipe</code> changes this, but it works only when job control is off, which is not the case in an interactive terminal, and it is off by default.</p>' +
      '<pre><code class="language-bash">printf "hello\\n" | read v\necho "v=[$v]"</code></pre>' +
      '<p>The output is <code>v=[]</code>. The <code>read</code> ran in a subshell and stored <code>hello</code> there, and the parent never received it. The fix is to avoid the pipeline and redirect instead, so that the read runs in the current shell.</p>' +
      '<pre><code class="language-bash">read v &lt; &lt;(printf "hello\\n")\necho "v=[$v]"</code></pre>' +
      '<p>The output is <code>v=[hello]</code>. The process substitution feeds the data to <code>read</code> through a file descriptor, and <code>read</code> itself runs in the current shell. The same idea works for loops that read lines, which is why many scripts use <code>while read line; do ...; done &lt; file</code> instead of piping into the loop.</p>' +
      '<h2>The loop that loses its count</h2>' +
      '<p>The same trap appears when a loop is fed by a pipe. The loop body runs in a subshell, so a counter that the loop increments is not visible after the loop.</p>' +
      '<pre><code class="language-bash">count=0\nprintf "a\\nb\\nc\\n" | while read line; do count=$((count+1)); done\necho "count=$count"</code></pre>' +
      '<p>The output is <code>count=0</code>, even though the loop ran three times. The counter was updated inside the pipeline subshell. Use the redirect form, <code>while read line; do ...; done &lt; file</code> or with a process substitution, and the count will be correct.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>A command substitution also runs in a subshell. An assignment inside <code>$(...)</code> does not change the parent variable, and a function called from inside it cannot change globals for the caller.</p></div>' +
      '<h2>Changing directory in a subshell</h2>' +
      '<p>Parentheses are also the simplest way to change directory temporarily. The change of directory happens in the subshell, so the caller keeps its original location. This is a clean pattern for scripts that work in several places.</p>' +
      '<pre><code class="language-bash">pwd\n(cd /tmp &amp;&amp; pwd)\npwd</code></pre>' +
      '<p>The first and last lines print the same working directory. The middle line prints <code>/tmp</code>, which is visible only inside the parentheses.</p>' +
      '<h2>What the subshell inherits</h2>' +
      '<p>A subshell inherits the variables and functions of its parent, but not the changes made after the copy was created. Exported variables are also passed to child programs. Non-exported shell variables are visible in the subshell but not to programs it starts, which is a second place where a value can seem to vanish.</p>' +
      '<pre><code class="language-bash">local_only=yes\nexport shared=yes\nbash -c \'echo "local=[$local_only] shared=[$shared]"\'</code></pre>' +
      '<p>The output is <code>local=[] shared=[yes]</code>. The child bash received the exported variable through the environment, but it did not receive the plain shell variable, which lives only in the current shell.</p>' +
      '<h2>Hands-on: find the subshell</h2>' +
      '<p>Run the block below and compare the two results. The lab for this unit asks you to record the difference in a file, so you can see it without depending on your interactive state.</p>' +
      '<pre><code class="language-bash">total=0\nfor n in 1 2 3; do total=$((total+n)); done\necho "braces total=$total"\n(for n in 1 2 3; do total=$((total+n)); done)\necho "parens total=$total"</code></pre>' +
      '<p>The first loop runs in the current shell and changes <code>total</code> to 6, so the first line prints 6. The loop in parentheses starts from the value 6 inside its copy and computes 12 there, but the copy is discarded. The second line still prints 6, so the subshell left no trace in the parent.</p>' +
      '</div>',
    keyTakeaways: [
      "Parentheses, command substitution, and most pipeline stages run in subshells, so variables they set disappear when the subshell exits.",
      "In a script, a read or loop at the end of a pipeline cannot set variables for the rest of the script, so use a redirect or process substitution instead.",
      "Parentheses are a clean way to change directory or variables temporarily without affecting the caller.",
      "Only exported variables reach child programs, while plain shell variables are visible only in the shell that holds them and its subshells."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Command Execution Environment", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: Pipelines", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Shell Command Language (POSIX): Command Execution Environment", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "build-ini-config-parser": {
    title: "Build: An INI Config File Parser",
    intuition: "<p>This build combines the units of this module into a tool you can reuse. You will write a small parser for the INI format, the key and value file used by many programs for settings. The parser reads sections, trims whitespace, skips comments, and prints each setting as one flat line, which is an input format that other scripts can filter with grep.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Your parser reads one file, given as its first argument, and prints one line for each key. The output format is <code>section.key=value</code>. The rules are short. Lines that are blank, or whose first non-space character is a hash or a semicolon, are comments and are skipped. A line of the form <code>[name]</code> starts a section. A line with an equals sign is a key and value pair, and spaces around the key and the value are removed. Everything after the first equals sign belongs to the value, so values may contain spaces and more equals signs. Keys that appear before any section have no prefix.</p>' +
      '<pre><code class="language-text">Input:\n# sample\n[server]\nhost = 127.0.0.1\nport=8080\n; comment\n[db]\nname = app data\n\nOutput:\nserver.host=127.0.0.1\nserver.port=8080\ndb.name=app data</code></pre>' +
      '<h2>Design decisions</h2>' +
      '<p>Read the file with a <code>while IFS= read -r line</code> loop. The <code>IFS=</code> keeps leading whitespace, and <code>-r</code> keeps backslashes as they are. The loop must also handle a last line that has no trailing newline, which <code>read</code> reports as a failure even though it stored the text. Testing the line with <code>|| [[ -n $line ]]</code> handles that case.</p>' +
      '<p>Trimming uses parameter expansion from the trimming unit, not <code>sed</code>, so the script starts no extra processes for each line. Removing leading whitespace means deleting everything up to the first non-space character, and removing trailing whitespace means deleting everything from the last non-space character to the end.</p>' +
      '<h2>The reference solution</h2>' +
      '<p>The solution below follows the specification. Read it line by line, and check how each piece of the spec maps to code. It is one possible design, and it is kept short on purpose.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# Usage: ini.sh FILE\n# Prints one section.key=value line for every key in FILE.\nset -euo pipefail\nfile=${1:?usage: ini.sh FILE}\nsection=\nwhile IFS= read -r line || [[ -n $line ]]; do\n  line=${line#"${line%%[![:space:]]*}"}\n  line=${line%"${line##*[![:space:]]}"}\n  case $line in\n    \'\'|\'#\'*|\';\'*) continue ;;\n    \\[*\\]) section=${line:1:-1}; continue ;;\n  esac\n  [[ $line == *=* ]] || continue\n  key=${line%%=*}\n  value=${line#*=}\n  key=${key%"${key##*[![:space:]]}"}\n  value=${value#"${value%%[![:space:]]*}"}\n  printf "%s.%s=%s\\n" "$section" "$key" "$value"\ndone < "$file"</code></pre>' +
      '<p>The first part trims the line in place using two expansions, one for the leading whitespace and one for the trailing. The <code>case</code> statement skips comments and blank lines, and it recognizes a section header by its brackets. The section name is the text between the first and last character, which the substring form <code>${line:1:-1}</code> extracts. A line without an equals sign is skipped rather than printed as a broken key.</p>' +
      '<h2>Why the output is flat</h2>' +
      '<p>A flat format is easy to use with the tools from earlier modules. A caller can find one value with <code>grep "^db.name="</code>, or can cut a section with <code>grep "^server\\."</code>. Choosing a line format rather than a nested structure keeps the parser small and makes its output easy to test with a diff.</p>' +
      '<h2>Testing the parser</h2>' +
      '<p>Test the parser against an input that has every feature in the spec, and against a file with edge cases such as a value containing an equals sign, a key with spaces around it, and a final line without a newline. The lab for this build asks you to write the parser and check it against two files. Use the output of the reference solution to compare your own output, and look for the first line that differs.</p>' +
      '<h2>Extensions to try</h2>' +
      '<p>Once the basic parser works, add a second argument that prints only one section, or make the parser exit with a message when a line has no section and no equals sign. Each extension is a few lines and reinforces one unit of this module, so treat the build as a place to combine what you have learned.</p>' +
      '</div>',
    keyTakeaways: [
      "The INI parser reads lines with IFS= and -r, handles a final line without a newline, and prints a flat section.key=value format.",
      "Trimming and section extraction use parameter expansion, which keeps the script free of extra processes for each line.",
      "Test the parser on edge cases such as values containing equals signs and comments with leading whitespace."
    ],
    furtherReading: [
      { title: "Bash Reference Manual: Shell Parameter Expansion", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "Bash Reference Manual: The Set Builtin", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  }
});
