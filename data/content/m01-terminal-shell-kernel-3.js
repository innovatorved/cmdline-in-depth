window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m01"] = Object.assign(window.MODULE_CONTENT["m01"] || {}, {

  "case-linux-kernel-in-the-browser": {
    title: "System Deep-Dive: A Real Linux Kernel in Your Browser",
    intuition: "<p>The tab you are reading runs a real Linux kernel, the same kernel source that runs on servers and phones, compiled to WebAssembly. The shell you type into sits on top of it. Treat the lab like any machine you have just been given access to: find out what it is before you change anything, and let the kernel and the filesystem answer your questions. The same habits work on a cloud VM, a container, or a laptop.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What you are running</h2>' +
      '<p>The terminal in this course is not connected to a server somewhere else. It is a Linux machine that exists only inside this browser tab. Its kernel is <strong>unkernel</strong>, which is the actual Linux kernel source compiled to WebAssembly. The lab is built from the <a href="https://github.com/innovatorved/code-lab">code-lab</a> project, and it pins unkernel at version 0.3.0.</p>' +
      '<p>Above the kernel runs an unmodified Alpine Linux aarch64 userland. The shell, coreutils, procps, and the other commands are ordinary Alpine packages built for the aarch64 architecture. You are logged in as the unprivileged user <code>user</code>. Your home directory and working directory is <code>/workspace</code>, and your login shell is <code>/bin/bash</code>, version 5.3.9.</p>' +
      '<p>The browser runs all of this with JSPI (JavaScript Promise Integration). JSPI lets synchronous kernel code pause while asynchronous browser work finishes, such as fetching a block of the disk image, and then resume where it stopped. That is why the lab needs a recent Chromium-based browser.</p>' +
      '<h2>Investigating a machine from inside</h2>' +
      '<p>Start with the questions you would ask about any machine you have just been given. Most of the answers come from the kernel itself, through commands and through the <code>/proc</code> virtual filesystem, which the kernel generates each time you read a file in it.</p>' +
      '<pre><code class="language-bash">uname -a\ncat /proc/version</code></pre>' +
      '<p><code>uname -a</code> prints the kernel name, host name, release, and machine architecture on one line. In this lab the line looks like this:</p>' +
      '<pre><code class="language-text">Linux unkernel 7.3.4+ ... aarch64 GNU/Linux</code></pre>' +
      '<p>The release tells you the kernel version, and <code>aarch64</code> tells you the processor is 64-bit Arm. <code>/proc/version</code> records how the kernel was built. It names clang 22 and LLD, so the kernel was compiled with the LLVM toolchain and linked with the LLVM linker.</p>' +
      '<pre><code class="language-bash">nproc\nfree -m</code></pre>' +
      '<p><code>nproc</code> prints the number of processing units available, which is 1 here. <code>free -m</code> reads <code>/proc/meminfo</code> and reports memory in mebibytes. The total is about 241 MB and swap is zero. <code>cat /proc/cpuinfo</code> shows a single processor entry, which matches <code>nproc</code>. Its field names differ from the x86 output you may have seen, because this is an Arm processor.</p>' +
      '<p>A budget this small changes how you work. A large compile or a memory-hungry program can exhaust RAM, and there is no swap area to spill into. Check <code>free -m</code> before you start anything heavy.</p>' +
      '<h2>The overlay and the read-only image</h2>' +
      '<p>Run <code>mount</code> and <code>df -h</code> to see how storage is arranged. The distro image appears as <code>/dev/wda</code>, mounted read-only with the type <code>erofs</code>. erofs is a compressed, read-only filesystem built for system images, so the packages on it cannot be changed in place.</p>' +
      '<pre><code class="language-bash">mount\ndf -h / /workspace</code></pre>' +
      '<p>The root directory <code>/</code> is an <code>overlay</code> filesystem. An overlay merges several layers into one view. The lower layer here is the read-only image. The upper layer sits on <code>tmpfs</code>, a filesystem held in memory. When a program creates or changes a file, the change lands in the upper layer, and the image itself never changes.</p>' +
      '<p>The consequence matters. Writes live in RAM and disappear when you reload the tab, because the browser discards the in-memory upper layer along with the page. Think of the lab as a machine that starts fresh each time you open it.</p>' +
      '<h2>How the disk reaches your browser</h2>' +
      '<p>The image is 25 MiB, which is too much to download before the shell appears. Instead the browser fetches it lazily. When the kernel reads a region of <code>/dev/wda</code>, the request becomes an HTTP request with a <code>Range</code> header that asks only for the bytes needed. A server that supports ranges answers with <code>206 Partial Content</code> and just that slice.</p>' +
      '<p>The site is served from Cloudflare Pages on the free plan, and that static host ignores Range headers. Every request would return the whole 25 MiB file, which defeats the purpose. A service worker fixes this. It keeps a cached copy of the image and answers each Range request from that copy with a <code>206</code> slice, so the kernel receives only the bytes it asked for.</p>' +
      '<div class="mermaid">flowchart TB\n  a["Browser tab"] --&gt; b["unkernel: Linux kernel compiled to WebAssembly"]\n  b --&gt; c["Alpine userland: shell and commands"]\n  b --&gt; d["Disk block reads, waiting through JSPI"]\n  d --&gt; e["Service worker cache"]\n  e --&gt; f["Static host: 25 MiB image"]</div>' +
      '<h2>Limits and what is still real</h2>' +
      '<p>The lab is a real kernel in a narrow environment. Expect these limits:</p>' +
      '<ul>' +
      '<li><strong>No network.</strong> You cannot reach the internet, so package installs and downloads do not work.</li>' +
      '<li><strong>One CPU.</strong> Parallel builds and parallel pipelines run on a single processor.</li>' +
      '<li><strong>Memory only.</strong> About 241 MB of RAM, no swap, and a tmpfs upper layer that also uses that RAM.</li>' +
      '<li><strong>Slower than native.</strong> The kernel runs as WebAssembly, so timings here do not represent a native Linux machine.</li>' +
      '</ul>' +
      '<p>Everything above the hardware is still real. System calls go through the kernel\'s real syscall interface. Terminal input passes through a real pseudo-terminal, which is why <code>tty</code> reports <code>/dev/pts/0</code>. Processes have real PIDs and real parent-child relationships. File permissions are checked by the kernel, so the unprivileged <code>user</code> is refused where root would be allowed. <code>sudo</code> is not installed, so you cannot escalate privileges.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>This lab has no <code>man</code> or <code>info</code>, and no man page files, because the documentation was removed to keep the image small. Use <code>--help</code>, the <code>help</code> builtin for shell builtins, <code>type</code>, or the man7.org pages online. Containers and cloud images are often stripped the same way, so the habit is worth building now.</p></div>' +
      '<h2>Try it yourself</h2>' +
      '<p>Run these three commands. Expect <code>/dev/pts/0</code>, then <code>xterm-256color</code>, then a process list in which <code>ps</code> is a child of <code>bash</code>.</p>' +
      '<pre><code class="language-bash">tty\necho $TERM\nps -o pid,ppid,tty,comm</code></pre>' +
      '<p>Next, test the in-memory upper layer. Write a file, read it back, then reload the tab and run the same read again.</p>' +
      '<pre><code class="language-bash">echo "hello" &gt; /workspace/scratch.txt\ncat /workspace/scratch.txt</code></pre>' +
      '<p>After the reload, <code>cat</code> should report that the file does not exist. The reload starts a fresh machine from the same read-only image, and only the memory-backed upper layer is discarded.</p>' +
      '</div>',
    keyTakeaways: [
      "The lab runs unkernel, the Linux kernel compiled to WebAssembly, under an unmodified Alpine aarch64 userland.",
      "uname, /proc/version, nproc, free, mount, and ps let you investigate a machine from inside before you change it.",
      "The root filesystem is an overlay: a read-only erofs image as the lower layer and an in-memory tmpfs upper layer, so writes vanish on reload.",
      "The image is fetched with HTTP Range requests, and a service worker answers them with 206 slices because the static host ignores Range.",
      "The lab has no network, one CPU, and about 241 MB of memory, but system calls, ptys, processes, and permission checks are real."
    ],
    furtherReading: [
      { title: "innovatorved/code-lab (the lab project)", url: "https://github.com/innovatorved/code-lab" },
      { title: "syscalls(2): Linux system calls", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" },
      { title: "pty(7): pseudoterminals", url: "https://man7.org/linux/man-pages/man7/pty.7.html" },
      { title: "The Linux kernel documentation", url: "https://docs.kernel.org/" }
    ]
  },

  "build-command-explainer": {
    title: "Build: A Command Explainer Script",
    intuition: "<p>Every name you type at a prompt goes through the same lookup, and the shell follows a precise order to resolve it. A script that reports what a name resolves to is a good way to learn that order, because you have to state exactly what each result means. It also exposes the rule that trips up almost everyone once: aliases belong to the interactive shell, not to the scripts it starts.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The specification</h2>' +
      '<p>Write <code>explain</code>, a bash script in <code>/workspace</code>. It takes command names as arguments. For each name it prints what the shell would run: a kind from <code>type -t</code>. For files it also prints the full path from <code>command -v</code> and the output of <code>file -L</code> on that path. The script exits 0 if every name was found and 1 otherwise.</p>' +
      '<p>Here is the output format for <code>explain cd ls printf [[ nosuchcmd</code>. The <code>file -L</code> line is illustrative, and the exact text and path depend on your system.</p>' +
      '<pre><code class="language-text">cd: builtin\nls: file /bin/ls\n/bin/ls: ... (file -L output)\nprintf: builtin\n[[: keyword\nnosuchcmd: not found</code></pre>' +
      '<p>A missing name is reported, not fatal. The script keeps going through the remaining arguments, and only the exit status records that something was missing.</p>' +
      '<h2>Build it step by step</h2>' +
      '<h3>Start with the shebang and set -u</h3>' +
      '<p>The first line is <code>#!/usr/bin/env bash</code>. The kernel reads the shebang and runs the interpreter it names. Using <code>env</code> finds bash through <code>PATH</code>, so the script works even when bash lives in a different place, such as a Homebrew prefix.</p>' +
      '<p>Next comes <code>set -u</code>. It makes any reference to an unset variable an error, so a typo such as <code>$nmae</code> stops the script instead of quietly expanding to nothing. Bash 5 does not complain about an empty <code>"$@"</code> under this option, so running the script with no arguments is safe.</p>' +
      '<h3>Loop over the arguments</h3>' +
      '<p>Write the loop as <code>for name in "$@"; do</code>. The double quotes matter. <code>"$@"</code> expands to one word per argument, and each argument stays intact even if it contains spaces. An unquoted <code>$@</code> would split arguments again, and an argument containing a glob character such as <code>*</code> would be expanded against the files in the current directory.</p>' +
      '<p>Pass each name to <code>type</code> after <code>--</code>, which stops a name beginning with a hyphen from being read as an option. Keep the variable quoted as <code>"$name"</code> as well.</p>' +
      '<h3>Capture the kind and branch on it</h3>' +
      '<p>Capture the kind with <code>kind=$(type -t -- "$name")</code>. When a name is not found, <code>type -t</code> prints nothing and returns a nonzero status, so <code>$kind</code> ends up empty. An empty value is your signal for "not found". Command substitution also strips trailing newlines, so you do not need to clean up the output.</p>' +
      '<p>Dispatch on the kind with a <code>case</code> statement. The shape is this, and your version should fill in each branch:</p>' +
      '<pre><code class="language-text">case $kind in\n  \'\')   print "not found" and set status to 1\n  file)  print the kind, the path, and file -L output\n  *)     print the kind\nesac</code></pre>' +
      '<p>The empty pattern <code>\'\'</code> matches the not-found case. The <code>file</code> branch needs the path, so it calls <code>command -v -- "$name"</code>. The catch-all <code>*</code> covers alias, keyword, function, and builtin, which print their kind unchanged.</p>' +
      '<h3>Quote the file path</h3>' +
      '<p>The file branch calls <code>file -L "$path"</code>. The <code>-L</code> flag tells <code>file</code> to follow symbolic links, so you see what the link points to rather than the link itself. Quoting the path keeps a directory name with spaces from becoming two arguments.</p>' +
      '<h2>Test it</h2>' +
      '<p>Make the script executable, then run it on the names from the specification. The first run should exit 1 because <code>nosuchcmd</code> is not found. The second run should exit 0.</p>' +
      '<pre><code class="language-bash">chmod +x explain\n./explain cd ls printf "[[" nosuchcmd\necho "status=$?"\n./explain cd ls printf\necho "status=$?"</code></pre>' +
      '<p>Then try a name with a leading hyphen, such as <code>./explain -x</code>. Because of the <code>--</code>, it should print <code>-x: not found</code> rather than an error from <code>type</code>.</p>' +
      '<h2>Stretch goals</h2>' +
      '<h3>Show all definitions with type -a</h3>' +
      '<p>Some names exist twice. <code>echo</code> is a builtin, and <code>/bin/echo</code> is also a program on disk. Running <code>type -a echo</code> prints both, in lookup order: the builtin first, then the file. Extend the script so that when the kind is <code>builtin</code>, it also runs <code>type -a -- "$name"</code> and prints the extra lines it reports.</p>' +
      '<h3>Print the first line of help</h3>' +
      '<p>For file names, <code>"$path" --help 2&gt;&amp;1 | head -n 1</code> often shows a one-line usage summary. For builtins, <code>help "$name" | head -n 1</code> prints the bash synopsis. Not every program supports <code>--help</code>, and some write it to stderr, so keep the redirection in place and handle empty output.</p>' +
      '<h2>Why aliases are invisible to the script</h2>' +
      '<p>Define an alias in your terminal, then ask about it:</p>' +
      '<pre><code class="language-bash">alias ll="ls -l"\ntype -t ll</code></pre>' +
      '<p>The terminal reports <code>alias</code>. Now run <code>./explain ll</code>. It reports <code>ll: not found</code>, and the exit status is 1. The explanation is in how bash works. An alias lives in the memory of an interactive shell, and it is created by the line you type or by <code>~/.bashrc</code> when the interactive shell starts.</p>' +
      '<p>When you run a script, bash starts a new, non-interactive process. That process does not read <code>~/.bashrc</code>, and alias expansion is off by default in non-interactive shells. The script\'s <code>type -t</code> therefore looks in its own empty alias table. It reports on its own shell, not on the shell that launched it.</p>' +
      '<p>To show an alias definition from inside the script, the lookup needs a different source of truth. One option is to ask an interactive child shell with <code>bash -i -c</code>, which reads <code>~/.bashrc</code> and so sees the alias. It is slower and may print startup output, so treat it as an exercise rather than a default.</p>' +
      '<h2>Reference solution</h2>' +
      '<p>This version meets the specification. Save it as <code>/workspace/explain</code>, make it executable, and compare it with your own version. Read each branch and check it against the behavior you saw in the tests.</p>' +
      '<pre><code class="language-bash">#!/usr/bin/env bash\n# explain: report what each command name resolves to.\nset -u\n\nstatus=0\nfor name in "$@"; do\n  kind=$(type -t -- "$name")\n  case $kind in\n    \'\')\n      echo "$name: not found"\n      status=1\n      ;;\n    file)\n      path=$(command -v -- "$name")\n      echo "$name: file $path"\n      file -L "$path"\n      ;;\n    *)\n      echo "$name: $kind"\n      ;;\n  esac\ndone\nexit "$status"</code></pre>' +
      '</div>',
    keyTakeaways: [
      "type -t reports one word per name: alias, keyword, function, builtin, file, or nothing when the name is not found.",
      "Quote \"$@\" and \"$name\", and pass names to type and command after -- so unusual names behave correctly.",
      "An empty result from type -t is the reliable signal that a name was not found, and it lets the script keep going.",
      "Aliases are defined in an interactive shell and are not expanded in a non-interactive script, so a script cannot see your ~/.bashrc aliases by default.",
      "Exit 0 only when every name resolves; a single miss makes the script exit 1."
    ],
    furtherReading: [
      { title: "Bash Reference Manual", url: "https://www.gnu.org/software/bash/manual/bash.html" },
      { title: "POSIX Shell Command Language", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" },
      { title: "POSIX Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  }
});
