// Command Line In Depth: reference builds, one per module, keyed by build unit slug.
// Generated from the verified guided-lab solutions; each build's lab lives in data/guided_labs.js.
window.IMPLEMENTATIONS_CODE = window.IMPLEMENTATIONS_DATA = {
 "build-command-explainer": {
  "id": "build-command-explainer",
  "title": "Build: A Command Explainer Script",
  "language": "bash",
  "summary": "Write /workspace/explain, a script that reports what kind of command each name is.",
  "description": "Write /workspace/explain, a script that reports what kind of command each name is.",
  "primarySlug": "build-command-explainer",
  "relatedSlugs": [
   "what-happens-when-you-type-a-command",
   "terminals-ttys-and-ptys",
   "shell-read-parse-execute-loop",
   "builtins-programs-aliases-functions",
   "arguments-options-and-conventions",
   "reading-man-pages-and-help",
   "system-calls-the-kernel-boundary",
   "exit-status-basics"
  ],
  "category": "Terminal, Shell & Kernel",
  "trackId": "track-1",
  "moduleId": "m01",
  "difficulty": "Beginner",
  "estimatedMinutes": 40,
  "highlights": [
   "An executable script",
   "Report the kind",
   "A meaningful exit status"
  ],
  "tags": [
   "bash",
   "Terminal",
   "Shell",
   "Kernel"
  ],
  "code": "#!/usr/bin/env bash\n# explain: report what each command name resolves to.\nset -u\n\nstatus=0\nfor name in \"$@\"; do\n  kind=$(type -t -- \"$name\")\n  case $kind in\n    '')\n      echo \"$name: not found\"\n      status=1\n      ;;\n    file)\n      path=$(command -v -- \"$name\")\n      echo \"$name: file $path\"\n      file -L \"$path\"\n      ;;\n    *)\n      echo \"$name: $kind\"\n      ;;\n  esac\ndone\nexit \"$status\"\n",
  "files": {
   "README.md": "# Build: A Command Explainer Script\n\nWrite /workspace/explain, a script that reports what kind of command each name is.\n\n## What you will build\n\n### Step 1: An executable script\n\nCreate `explain` in `/workspace` with a `#!/usr/bin/env bash` shebang and make it executable with `chmod +x explain`.\n\n### Step 2: Report the kind\n\nFor every name given, `./explain` prints a line that includes the name and its kind from `type -t`. For files, include the path from `command -v`.\n\nTry `./explain cd ls printf '[['`.\n\n### Step 3: A meaningful exit status\n\n`./explain` exits 0 when every name was found and 1 when any name was not. Try `./explain ls nosuchcmd; echo $?`.\n\n\n## Files\n\n- `explain`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "explain": "#!/usr/bin/env bash\n# explain: report what each command name resolves to.\nset -u\n\nstatus=0\nfor name in \"$@\"; do\n  kind=$(type -t -- \"$name\")\n  case $kind in\n    '')\n      echo \"$name: not found\"\n      status=1\n      ;;\n    file)\n      path=$(command -v -- \"$name\")\n      echo \"$name: file $path\"\n      file -L \"$path\"\n      ;;\n    *)\n      echo \"$name: $kind\"\n      ;;\n  esac\ndone\nexit \"$status\"\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: An executable script\ncat > explain <<'EOF'\n#!/usr/bin/env bash\n# explain: report what each command name resolves to.\nset -u\n\nstatus=0\nfor name in \"$@\"; do\n  kind=$(type -t -- \"$name\")\n  case $kind in\n    '')\n      echo \"$name: not found\"\n      status=1\n      ;;\n    file)\n      path=$(command -v -- \"$name\")\n      echo \"$name: file $path\"\n      file -L \"$path\"\n      ;;\n    *)\n      echo \"$name: $kind\"\n      ;;\n  esac\ndone\nexit \"$status\"\nEOF\nchmod +x explain\n\n# Step 2: Report the kind\ntrue\n\n# Step 3: A meaningful exit status\ntrue\n"
  }
 },
 "build-tree-clone": {
  "id": "build-tree-clone",
  "title": "Build: A tree Clone in Bash",
  "language": "bash",
  "summary": "Create a sample tree, then write a script that prints it with indentation and sorted entries.",
  "description": "Create a sample tree, then write a script that prints it with indentation and sorted entries.",
  "primarySlug": "build-tree-clone",
  "relatedSlugs": [
   "filesystem-hierarchy",
   "absolute-relative-and-dot-paths",
   "cd-pwd-and-the-working-directory",
   "listing-files-with-ls",
   "inodes-and-directory-entries",
   "hard-links-and-symlinks",
   "stat-timestamps-and-metadata",
   "file-types-devices-fifos-sockets"
  ],
  "category": "Filesystem Navigation & Inodes",
  "trackId": "track-1",
  "moduleId": "m02",
  "difficulty": "Beginner",
  "estimatedMinutes": 30,
  "highlights": [
   "Create the sample tree",
   "Write mytree.sh"
  ],
  "tags": [
   "bash",
   "Filesystem Navigation",
   "Inodes"
  ],
  "code": "#!/usr/bin/env bash\nset -eu\nwalk() {\n  local dir=$1 depth=$2 entry name indent\n  indent=$(printf '%*s' $((depth * 2)) '')\n  for entry in \"$dir\"/*; do\n    [ -e \"$entry\" ] || [ -L \"$entry\" ] || continue\n    name=$(basename \"$entry\")\n    if [ -d \"$entry\" ] && [ ! -L \"$entry\" ]; then\n      printf '%s%s/\\n' \"$indent\" \"$name\"\n      walk \"$entry\" $((depth + 1))\n    else\n      printf '%s%s\\n' \"$indent\" \"$name\"\n    fi\n  done\n}\nwalk \"$1\" 0\n",
  "files": {
   "README.md": "# Build: A tree Clone in Bash\n\nCreate a sample tree, then write a script that prints it with indentation and sorted entries.\n\n## What you will build\n\n### Step 1: Create the sample tree\n\nCreate this tree under /workspace: a.txt at the top, sub/b.txt, and sub/deeper/c.txt:\n\n```bash\ncd /workspace\nmkdir -p sample/sub/deeper\necho one > sample/a.txt\necho two > sample/sub/b.txt\necho three > sample/sub/deeper/c.txt\n```\n\n### Step 2: Write mytree.sh\n\nWrite /workspace/mytree.sh. It takes one directory argument and prints the entries under it. Sort them, indent each level by two spaces, add a slash after each directory, skip names that start with a dot, and recurse into directories that are not symbolic links.\n\nStart with a for loop over the directory glob, then move the loop into a function that takes a depth argument.\n\nRun it with: bash mytree.sh sample\n\n\n## Files\n\n- `mytree.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "mytree.sh": "#!/usr/bin/env bash\nset -eu\nwalk() {\n  local dir=$1 depth=$2 entry name indent\n  indent=$(printf '%*s' $((depth * 2)) '')\n  for entry in \"$dir\"/*; do\n    [ -e \"$entry\" ] || [ -L \"$entry\" ] || continue\n    name=$(basename \"$entry\")\n    if [ -d \"$entry\" ] && [ ! -L \"$entry\" ]; then\n      printf '%s%s/\\n' \"$indent\" \"$name\"\n      walk \"$entry\" $((depth + 1))\n    else\n      printf '%s%s\\n' \"$indent\" \"$name\"\n    fi\n  done\n}\nwalk \"$1\" 0\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Create the sample tree\ncd /workspace\nmkdir -p sample/sub/deeper\necho one > sample/a.txt\necho two > sample/sub/b.txt\necho three > sample/sub/deeper/c.txt\n\n# Step 2: Write mytree.sh\ncd /workspace\ncat > mytree.sh <<'EOF'\n#!/usr/bin/env bash\nset -eu\nwalk() {\n  local dir=$1 depth=$2 entry name indent\n  indent=$(printf '%*s' $((depth * 2)) '')\n  for entry in \"$dir\"/*; do\n    [ -e \"$entry\" ] || [ -L \"$entry\" ] || continue\n    name=$(basename \"$entry\")\n    if [ -d \"$entry\" ] && [ ! -L \"$entry\" ]; then\n      printf '%s%s/\\n' \"$indent\" \"$name\"\n      walk \"$entry\" $((depth + 1))\n    else\n      printf '%s%s\\n' \"$indent\" \"$name\"\n    fi\n  done\n}\nwalk \"$1\" 0\nEOF\nbash mytree.sh sample > /dev/null\n"
  }
 },
 "build-wc-clone": {
  "id": "build-wc-clone",
  "title": "Build: A wc Clone in Bash",
  "language": "bash",
  "summary": "Create a sample file, then write a script that prints lines, words, bytes and the name.",
  "description": "Create a sample file, then write a script that prints lines, words, bytes and the name.",
  "primarySlug": "build-wc-clone",
  "relatedSlugs": [
   "cat-tac-and-concatenation",
   "head-tail-and-follow",
   "paging-with-less",
   "counting-with-wc",
   "encodings-utf8-and-line-endings",
   "inspecting-files-file-od-hexdump",
   "comparing-files-diff-cmp-comm",
   "editing-with-nano-and-vim"
  ],
  "category": "Viewing Files & Text",
  "trackId": "track-1",
  "moduleId": "m03",
  "difficulty": "Beginner",
  "estimatedMinutes": 30,
  "highlights": [
   "Create the sample file",
   "Write mywc.sh"
  ],
  "tags": [
   "bash",
   "Viewing Files",
   "Text"
  ],
  "code": "#!/usr/bin/env bash\nset -eu\nset -f\n[ $# -eq 1 ] || { echo \"usage: mywc.sh FILE\" >&2; exit 2; }\nfile=$1\nlines=$(wc -l < \"$file\" | tr -d ' ')\nbytes=$(wc -c < \"$file\" | tr -d ' ')\nwords=0\nwhile IFS= read -r line || [ -n \"$line\" ]; do\n  set -- $line\n  words=$((words + $#))\ndone < \"$file\"\necho \"$lines $words $bytes $file\"\n",
  "files": {
   "README.md": "# Build: A wc Clone in Bash\n\nCreate a sample file, then write a script that prints lines, words, bytes and the name.\n\n## What you will build\n\n### Step 1: Create the sample file\n\nCreate sample.txt with two lines, one two and three:\n\n```bash\ncd /workspace\nprintf 'one two\\nthree\\n' > sample.txt\n```\n\n### Step 2: Write mywc.sh\n\nWrite /workspace/mywc.sh following the specification in the build. Use wc for lines and bytes, and a read loop with set -f for words. Run it with: bash mywc.sh sample.txt\n\nThe output must be exactly: 2 3 14 sample.txt\n\n\n## Files\n\n- `mywc.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "mywc.sh": "#!/usr/bin/env bash\nset -eu\nset -f\n[ $# -eq 1 ] || { echo \"usage: mywc.sh FILE\" >&2; exit 2; }\nfile=$1\nlines=$(wc -l < \"$file\" | tr -d ' ')\nbytes=$(wc -c < \"$file\" | tr -d ' ')\nwords=0\nwhile IFS= read -r line || [ -n \"$line\" ]; do\n  set -- $line\n  words=$((words + $#))\ndone < \"$file\"\necho \"$lines $words $bytes $file\"\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Create the sample file\ncd /workspace\nprintf 'one two\\nthree\\n' > sample.txt\n\n# Step 2: Write mywc.sh\ncd /workspace\ncat > mywc.sh <<'EOF'\n#!/usr/bin/env bash\nset -eu\nset -f\n[ $# -eq 1 ] || { echo \"usage: mywc.sh FILE\" >&2; exit 2; }\nfile=$1\nlines=$(wc -l < \"$file\" | tr -d ' ')\nbytes=$(wc -c < \"$file\" | tr -d ' ')\nwords=0\nwhile IFS= read -r line || [ -n \"$line\" ]; do\n  set -- $line\n  words=$((words + $#))\ndone < \"$file\"\necho \"$lines $words $bytes $file\"\nEOF\nbash mywc.sh sample.txt > /dev/null\n"
  }
 },
 "build-duplicate-file-finder": {
  "id": "build-duplicate-file-finder",
  "title": "Build: A Duplicate File Finder",
  "language": "bash",
  "summary": "Create a tree with two duplicates, then write a script that prints the later copies.",
  "description": "Create a tree with two duplicates, then write a script that prints the later copies.",
  "primarySlug": "build-duplicate-file-finder",
  "relatedSlugs": [
   "creating-files-and-directories",
   "copy-move-and-rename",
   "deleting-safely-with-rm",
   "glob-patterns-and-brace-expansion",
   "extended-globs-dotglob-nullglob",
   "finding-files-with-find",
   "find-exec-and-xargs",
   "locating-commands-and-files"
  ],
  "category": "File Manipulation, Globbing & find",
  "trackId": "track-2",
  "moduleId": "m04",
  "difficulty": "Beginner",
  "estimatedMinutes": 30,
  "highlights": [
   "Create the sample tree",
   "Write dupes.sh"
  ],
  "tags": [
   "bash",
   "File Manipulation",
   "Globbing",
   "find"
  ],
  "code": "#!/usr/bin/env bash\nset -eu\n[ $# -eq 1 ] || { echo \"usage: dupes.sh DIR\" >&2; exit 2; }\ndeclare -A first=()\nwhile IFS= read -r -d '' f; do\n  sum=$(md5sum \"$f\" | cut -d' ' -f1)\n  if [[ -v first[$sum] ]]; then\n    printf '%s\\n' \"$f\"\n  else\n    first[$sum]=$f\n  fi\ndone < <(find \"$1\" -type f -print0 | sort -z)\n",
  "files": {
   "README.md": "# Build: A Duplicate File Finder\n\nCreate a tree with two duplicates, then write a script that prints the later copies.\n\n## What you will build\n\n### Step 1: Create the sample tree\n\nCreate files/a.txt with the text same, then make two copies of it: files/b.txt and files/sub/d.txt. Also create files/c.txt with different text:\n\n```bash\ncd /workspace\nmkdir -p files/sub\nprintf 'same\\n' > files/a.txt\ncp files/a.txt files/b.txt\ncp files/a.txt files/sub/d.txt\nprintf 'other\\n' > files/c.txt\n```\n\n### Step 2: Write dupes.sh\n\nWrite /workspace/dupes.sh. It takes one directory, walks its regular files in sorted order with a NUL-separated list, computes a checksum for each, and prints every file whose checksum already appeared. Use an associative array declared with declare -A.\n\nRun it with: bash dupes.sh files. The output must be exactly the two lines files/b.txt and files/sub/d.txt.\n\n\n## Files\n\n- `dupes.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "dupes.sh": "#!/usr/bin/env bash\nset -eu\n[ $# -eq 1 ] || { echo \"usage: dupes.sh DIR\" >&2; exit 2; }\ndeclare -A first=()\nwhile IFS= read -r -d '' f; do\n  sum=$(md5sum \"$f\" | cut -d' ' -f1)\n  if [[ -v first[$sum] ]]; then\n    printf '%s\\n' \"$f\"\n  else\n    first[$sum]=$f\n  fi\ndone < <(find \"$1\" -type f -print0 | sort -z)\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Create the sample tree\ncd /workspace\nmkdir -p files/sub\nprintf 'same\\n' > files/a.txt\ncp files/a.txt files/b.txt\ncp files/a.txt files/sub/d.txt\nprintf 'other\\n' > files/c.txt\n\n# Step 2: Write dupes.sh\ncd /workspace\ncat > dupes.sh <<'EOF'\n#!/usr/bin/env bash\nset -eu\n[ $# -eq 1 ] || { echo \"usage: dupes.sh DIR\" >&2; exit 2; }\ndeclare -A first=()\nwhile IFS= read -r -d '' f; do\n  sum=$(md5sum \"$f\" | cut -d' ' -f1)\n  if [[ -v first[$sum] ]]; then\n    printf '%s\\n' \"$f\"\n  else\n    first[$sum]=$f\n  fi\ndone < <(find \"$1\" -type f -print0 | sort -z)\nEOF\nbash dupes.sh files > /dev/null\n"
  }
 },
 "build-permission-auditor": {
  "id": "build-permission-auditor",
  "title": "Build: A World-Writable File Auditor",
  "language": "bash",
  "summary": "Write audit.sh to list world-writable files in a directory, then add a --fix mode that prints chmod commands without running them.",
  "description": "Write audit.sh to list world-writable files in a directory, then add a --fix mode that prints chmod commands without running them.",
  "primarySlug": "build-permission-auditor",
  "relatedSlugs": [
   "users-groups-uids-gids",
   "reading-permission-bits",
   "chmod-symbolic-and-octal",
   "chown-and-chgrp",
   "umask-and-default-permissions",
   "directory-permissions",
   "setuid-setgid-sticky-bit",
   "sudo-su-and-root"
  ],
  "category": "Users, Permissions & sudo",
  "trackId": "track-2",
  "moduleId": "m05",
  "difficulty": "Beginner",
  "estimatedMinutes": 30,
  "highlights": [
   "List world-writable files",
   "Add a fix mode that prints chmod lines"
  ],
  "tags": [
   "bash",
   "Users",
   "Permissions",
   "sudo"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: List world-writable files\n# (the lab prepares this first)\n# cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh\ncd /workspace\ncat > audit.sh <<'EOF'\n#!/bin/bash\nfind \"$1\" -type f -perm -002 | sort\nEOF\n\n# Step 2: Add a fix mode that prints chmod lines\n# (the lab prepares this first)\n# cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh\ncd /workspace\ncat > audit.sh <<'EOF'\n#!/bin/bash\nfix=0\nif [ \"$1\" = \"--fix\" ]; then\n  fix=1\n  shift\nfi\ndir=$1\nif [ -z \"$dir\" ] || [ ! -d \"$dir\" ]; then\n  echo \"usage: audit.sh [--fix] DIR\" >&2\n  exit 2\nfi\nfind \"$dir\" -type f -perm -002 | sort | while IFS= read -r path; do\n  if [ \"$fix\" -eq 1 ]; then\n    echo \"chmod o-w $path\"\n  else\n    echo \"$path\"\n  fi\ndone\nEOF\n",
  "files": {
   "README.md": "# Build: A World-Writable File Auditor\n\nWrite audit.sh to list world-writable files in a directory, then add a --fix mode that prints chmod commands without running them.\n\n## What you will build\n\n### Step 1: List world-writable files\n\nThe directory `/workspace/proj` holds files with several modes. Some are world-writable.\n\nCreate `/workspace/audit.sh`. Given a directory argument, it prints the world-writable regular files under that directory, one per line, sorted.\n\n### Step 2: Add a fix mode that prints chmod lines\n\nRewrite `/workspace/audit.sh` so that `bash audit.sh --fix DIR` prints one `chmod o-w PATH` line for each world-writable file, and prints nothing else.\n\nThe plain form without --fix must still print the paths. The modes of the files must not change.\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: List world-writable files\n# (the lab prepares this first)\n# cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh\ncd /workspace\ncat > audit.sh <<'EOF'\n#!/bin/bash\nfind \"$1\" -type f -perm -002 | sort\nEOF\n\n# Step 2: Add a fix mode that prints chmod lines\n# (the lab prepares this first)\n# cd /workspace; rm -rf proj; mkdir -p proj/src proj/tmp; echo a > proj/src/main.c; chmod 644 proj/src/main.c; echo b > proj/tmp/scratch.txt; chmod 666 proj/tmp/scratch.txt; echo c > proj/readme.md; chmod 664 proj/readme.md; echo d > proj/src/open.sh; chmod 777 proj/src/open.sh\ncd /workspace\ncat > audit.sh <<'EOF'\n#!/bin/bash\nfix=0\nif [ \"$1\" = \"--fix\" ]; then\n  fix=1\n  shift\nfi\ndir=$1\nif [ -z \"$dir\" ] || [ ! -d \"$dir\" ]; then\n  echo \"usage: audit.sh [--fix] DIR\" >&2\n  exit 2\nfi\nfind \"$dir\" -type f -perm -002 | sort | while IFS= read -r path; do\n  if [ \"$fix\" -eq 1 ]; then\n    echo \"chmod o-w $path\"\n  else\n    echo \"$path\"\n  fi\ndone\nEOF\n"
  }
 },
 "build-log-analysis-pipeline": {
  "id": "build-log-analysis-pipeline",
  "title": "Build: An Access-Log Analysis Pipeline",
  "language": "bash",
  "summary": "Produce the client and status tables, then write report.sh with its checks.",
  "description": "Produce the client and status tables, then write report.sh with its checks.",
  "primarySlug": "build-log-analysis-pipeline",
  "relatedSlugs": [
   "regular-expressions-bre-ere",
   "searching-with-grep",
   "columns-cut-paste-column",
   "sort-and-uniq",
   "tr-and-character-classes",
   "stream-editing-with-sed",
   "awk-fields-patterns-actions",
   "awk-aggregation-and-reports"
  ],
  "category": "Text Processing: grep, sed & awk",
  "trackId": "track-2",
  "moduleId": "m06",
  "difficulty": "Beginner",
  "estimatedMinutes": 40,
  "highlights": [
   "Rank the top clients",
   "Count status codes in numeric order",
   "Write report.sh with usage checks"
  ],
  "tags": [
   "bash",
   "Text Processing",
   "grep",
   "sed"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Rank the top clients\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\nawk 'NF >= 9 { print $1 }' access.log | sort | uniq -c | sort -rn | head -5 > clients.txt\n\n# Step 2: Count status codes in numeric order\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\nawk 'NF >= 9 { print $9 }' access.log | sort | uniq -c | sort -k2,2n > status.txt\n\n# Step 3: Write report.sh with usage checks\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\ncat > report.sh <<'EOF'\n#!/bin/bash\n[ $# -eq 1 ] || { echo \"usage: report.sh LOGFILE\" >&2; exit 2; }\nlog=$1\n[ -r \"$log\" ] || { echo \"cannot read $log\" >&2; exit 2; }\necho \"Top clients\"\nawk 'NF >= 9 { print $1 }' \"$log\" | sort | uniq -c | sort -rn | head -5\necho \"Status codes\"\nawk 'NF >= 9 { print $9 }' \"$log\" | sort | uniq -c | sort -k2,2n\necho \"Top paths\"\nawk 'NF >= 9 { print $7 }' \"$log\" | sort | uniq -c | sort -rn | head -3\nEOF\n",
  "files": {
   "README.md": "# Build: An Access-Log Analysis Pipeline\n\nProduce the client and status tables, then write report.sh with its checks.\n\n## What you will build\n\n### Step 1: Rank the top clients\n\naccess.log is a common-format web log with a time zone in the timestamp, so the client address is field 1, the status is field 9, and the path is field 7. Save the top clients with their counts, skipping short or blank lines:\n\n```bash\nawk 'NF >= 9 { print $1 }' access.log | sort | uniq -c | sort -rn | head -5 > clients.txt\n```\n\n### Step 2: Count status codes in numeric order\n\nCount each status code, and sort the result by the code itself, not by the count:\n\n```bash\nawk 'NF >= 9 { print $9 }' access.log | sort | uniq -c | sort -k2,2n > status.txt\n```\n\n### Step 3: Write report.sh with usage checks\n\nWrite report.sh in /workspace. It takes one log path, prints the headings Top clients, Status codes, and Top paths with their tables, and exits with status 2 when the argument is missing or unreadable. Use the pipelines from the previous steps as the core of each section. Run it on access.log to test it:\n\n```bash\nbash report.sh access.log\n```\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Rank the top clients\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\nawk 'NF >= 9 { print $1 }' access.log | sort | uniq -c | sort -rn | head -5 > clients.txt\n\n# Step 2: Count status codes in numeric order\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\nawk 'NF >= 9 { print $9 }' access.log | sort | uniq -c | sort -k2,2n > status.txt\n\n# Step 3: Write report.sh with usage checks\n# (the lab prepares this first)\n# printf '%s\\n' '203.0.113.5 - - [05/Dec/2026:10:00:01 +0000] \"GET /index.html HTTP/1.1\" 200 512' '203.0.113.5 - - [05/Dec/2026:10:00:02 +0000] \"GET /about.html HTTP/1.1\" 200 128' '198.51.100.7 - - [05/Dec/2026:10:00:03 +0000] \"GET /index.html HTTP/1.1\" 200 512' '198.51.100.7 - - [05/Dec/2026:10:00:04 +0000] \"POST /login HTTP/1.1\" 302 0' '203.0.113.5 - - [05/Dec/2026:10:00:05 +0000] \"GET /missing HTTP/1.1\" 404 0' '192.0.2.9 - - [05/Dec/2026:10:00:06 +0000] \"GET /index.html HTTP/1.1\" 200 512' '' '203.0.113.5 - - [05/Dec/2026:10:00:08 +0000] \"GET /index.html HTTP/1.1\" 200 512' > access.log\ncat > report.sh <<'EOF'\n#!/bin/bash\n[ $# -eq 1 ] || { echo \"usage: report.sh LOGFILE\" >&2; exit 2; }\nlog=$1\n[ -r \"$log\" ] || { echo \"cannot read $log\" >&2; exit 2; }\necho \"Top clients\"\nawk 'NF >= 9 { print $1 }' \"$log\" | sort | uniq -c | sort -rn | head -5\necho \"Status codes\"\nawk 'NF >= 9 { print $9 }' \"$log\" | sort | uniq -c | sort -k2,2n\necho \"Top paths\"\nawk 'NF >= 9 { print $7 }' \"$log\" | sort | uniq -c | sort -rn | head -3\nEOF\n"
  }
 },
 "build-timestamping-logger": {
  "id": "build-timestamping-logger",
  "title": "Build: A Timestamping Logger",
  "language": "bash",
  "summary": "Write stamp.sh, then check how it handles a missing file.",
  "description": "Write stamp.sh, then check how it handles a missing file.",
  "primarySlug": "build-timestamping-logger",
  "relatedSlugs": [
   "stdin-stdout-stderr",
   "output-redirection",
   "input-redirection-and-here-docs",
   "redirecting-stderr",
   "pipes-and-pipelines",
   "tee-and-splitting-output",
   "process-substitution",
   "named-pipes-fifos"
  ],
  "category": "Streams, Redirection & Pipes",
  "trackId": "track-3",
  "moduleId": "m07",
  "difficulty": "Intermediate",
  "estimatedMinutes": 30,
  "highlights": [
   "Write stamp.sh",
   "Check the missing-file path"
  ],
  "tags": [
   "bash",
   "Streams",
   "Redirection",
   "Pipes"
  ],
  "code": "#!/bin/bash\nin=/dev/stdin\nif [ $# -ge 1 ]; then\n  [ -r \"$1\" ] || { echo \"cannot read $1\" >&2; exit 1; }\n  in=$1\nfi\nwhile IFS= read -r line; do\n  printf '%s %s\\n' \"$(date +%H:%M:%S)\" \"$line\"\ndone < \"$in\"\n",
  "files": {
   "README.md": "# Build: A Timestamping Logger\n\nWrite stamp.sh, then check how it handles a missing file.\n\n## What you will build\n\n### Step 1: Write stamp.sh\n\nWrite stamp.sh so that it prefixes each line of standard input with the current time in HH:MM:SS. It also accepts an optional file name to read instead of standard input, and exits with status 1 with a message on standard error if that file cannot be read. Keep each line exact, then run it on three lines, one of which is indented:\n\n```bash\nprintf 'first\\n  indented\\nlast\\n' | bash stamp.sh > stamped.txt\n```\n\nThe output must have three lines, and the indented line must keep its two leading spaces after the time.\n\n### Step 2: Check the missing-file path\n\nRun the logger on a file that does not exist. Save its standard output, its standard error, and its status:\n\n```bash\nbash stamp.sh nope.txt > m.out 2> m.err\necho $? > m.status\n```\n\nThe status should be 1, the standard output should be empty, and the error should be on standard error.\n\n\n## Files\n\n- `stamp.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "stamp.sh": "#!/bin/bash\nin=/dev/stdin\nif [ $# -ge 1 ]; then\n  [ -r \"$1\" ] || { echo \"cannot read $1\" >&2; exit 1; }\n  in=$1\nfi\nwhile IFS= read -r line; do\n  printf '%s %s\\n' \"$(date +%H:%M:%S)\" \"$line\"\ndone < \"$in\"\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Write stamp.sh\ncat > stamp.sh <<'EOF'\n#!/bin/bash\nin=/dev/stdin\nif [ $# -ge 1 ]; then\n  [ -r \"$1\" ] || { echo \"cannot read $1\" >&2; exit 1; }\n  in=$1\nfi\nwhile IFS= read -r line; do\n  printf '%s %s\\n' \"$(date +%H:%M:%S)\" \"$line\"\ndone < \"$in\"\nEOF\nprintf 'first\\n  indented\\nlast\\n' | bash stamp.sh > stamped.txt\n\n# Step 2: Check the missing-file path\nbash stamp.sh nope.txt > m.out 2> m.err\necho $? > m.status\n"
  }
 },
 "build-safe-batch-renamer": {
  "id": "build-safe-batch-renamer",
  "title": "Build: A Safe Batch File Renamer",
  "language": "bash",
  "summary": "List planned renames NUL-safely, perform one rename with the end-of-options marker, and skip a collision without overwriting.",
  "description": "List planned renames NUL-safely, perform one rename with the end-of-options marker, and skip a collision without overwriting.",
  "primarySlug": "build-safe-batch-renamer",
  "relatedSlugs": [
   "order-of-shell-expansions",
   "variable-and-parameter-expansion",
   "command-substitution",
   "arithmetic-expansion",
   "word-splitting-and-ifs",
   "single-double-and-ansi-c-quotes",
   "filenames-with-spaces-and-dashes",
   "escaping-and-backslashes"
  ],
  "category": "Expansion, Quoting & Word Splitting",
  "trackId": "track-3",
  "moduleId": "m08",
  "difficulty": "Intermediate",
  "estimatedMinutes": 40,
  "highlights": [
   "List matching names with a NUL-safe loop",
   "Rename matches with mv and quoted names",
   "Skip a rename when the target exists"
  ],
  "tags": [
   "bash",
   "Expansion",
   "Quoting",
   "Word Splitting"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: List matching names with a NUL-safe loop\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos plan.txt\n# mkdir photos\n# cd photos\n# touch 'draft one.txt' draft-two.txt final.txt\n# \ncd /workspace/photos\nwhile IFS= read -r -d '' f; do\n  case ${f##*/} in\n    *draft*) printf '%s\\n' \"${f##*/}\" ;;\n  esac\ndone < <(find . -mindepth 1 -maxdepth 1 -print0) > /workspace/plan.txt\n\n# Step 2: Rename matches with mv and quoted names\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos plan.txt\n# mkdir photos\n# cd photos\n# touch 'draft one.txt' draft-two.txt final.txt\n# \ncd /workspace/photos\nfor f in *draft*; do mv -- \"$f\" \"${f//draft/done}\"; done\n\n# Step 3: Skip a rename when the target exists\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos conflict.txt\n# mkdir photos\n# cd photos\n# printf 'old' > done-x.txt\n# printf 'new' > draft-x.txt\n# \ncd /workspace/photos\nif [ -e done-x.txt ]; then\n  echo 'skip: done-x.txt exists' > /workspace/conflict.txt\nelse\n  mv -- draft-x.txt done-x.txt\nfi\n",
  "files": {
   "README.md": "# Build: A Safe Batch File Renamer\n\nList planned renames NUL-safely, perform one rename with the end-of-options marker, and skip a collision without overwriting.\n\n## What you will build\n\n### Step 1: List matching names with a NUL-safe loop\n\nThe directory photos holds three entries, including one with a space. The loop reads each name whole, and the case statement keeps the names that contain the word draft. Run this in /workspace.\n\n```bash\ncd /workspace/photos\nwhile IFS= read -r -d '' f; do\n  case ${f##*/} in\n    *draft*) printf '%s\\n' \"${f##*/}\" ;;\n  esac\ndone < <(find . -mindepth 1 -maxdepth 1 -print0) > /workspace/plan.txt\n```\n\nRun cat /workspace/plan.txt. It should list two names, one with a space and one with a dash.\n\n### Step 2: Rename matches with mv and quoted names\n\nA glob is safe for this job because each matching name arrives as one word. The end-of-options marker protects names that begin with a dash, and the quotes protect the space. Run this in /workspace.\n\n```bash\ncd /workspace/photos\nfor f in *draft*; do mv -- \"$f\" \"${f//draft/done}\"; done\n```\n\nRun ls in the photos directory. You should see done one.txt and done-two.txt, and final.txt unchanged.\n\n### Step 3: Skip a rename when the target exists\n\nThe directory photos holds draft-x.txt and done-x.txt. Renaming the first to the second would overwrite the existing file, so the script must test first. This branch records the skip instead of moving the file.\n\n```bash\ncd /workspace/photos\nif [ -e done-x.txt ]; then\n  echo 'skip: done-x.txt exists' > /workspace/conflict.txt\nelse\n  mv -- draft-x.txt done-x.txt\nfi\n```\n\nRun cat /workspace/conflict.txt. The draft file should still be there.\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: List matching names with a NUL-safe loop\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos plan.txt\n# mkdir photos\n# cd photos\n# touch 'draft one.txt' draft-two.txt final.txt\n# \ncd /workspace/photos\nwhile IFS= read -r -d '' f; do\n  case ${f##*/} in\n    *draft*) printf '%s\\n' \"${f##*/}\" ;;\n  esac\ndone < <(find . -mindepth 1 -maxdepth 1 -print0) > /workspace/plan.txt\n\n# Step 2: Rename matches with mv and quoted names\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos plan.txt\n# mkdir photos\n# cd photos\n# touch 'draft one.txt' draft-two.txt final.txt\n# \ncd /workspace/photos\nfor f in *draft*; do mv -- \"$f\" \"${f//draft/done}\"; done\n\n# Step 3: Skip a rename when the target exists\n# (the lab prepares this first)\n# cd /workspace\n# rm -rf photos conflict.txt\n# mkdir photos\n# cd photos\n# printf 'old' > done-x.txt\n# printf 'new' > draft-x.txt\n# \ncd /workspace/photos\nif [ -e done-x.txt ]; then\n  echo 'skip: done-x.txt exists' > /workspace/conflict.txt\nelse\n  mv -- draft-x.txt done-x.txt\nfi\n"
  }
 },
 "build-dotfiles-installer": {
  "id": "build-dotfiles-installer",
  "title": "Build: A Dotfiles Installer with Backups",
  "language": "bash",
  "summary": "Build install.sh in three steps: link dotfiles, move conflicting files into a backup, and refuse a missing source.",
  "description": "Build install.sh in three steps: link dotfiles, move conflicting files into a backup, and refuse a missing source.",
  "primarySlug": "build-dotfiles-installer",
  "relatedSlugs": [
   "shell-vs-environment-variables",
   "export-and-inheritance",
   "how-path-lookup-works",
   "login-and-interactive-shells",
   "startup-files-bashrc-profile",
   "aliases-vs-functions",
   "customising-the-prompt-ps1",
   "locale-lang-and-lc-all"
  ],
  "category": "Environment, PATH & Dotfiles",
  "trackId": "track-3",
  "moduleId": "m09",
  "difficulty": "Intermediate",
  "estimatedMinutes": 40,
  "highlights": [
   "Link every dotfile",
   "Move conflicting files into a backup",
   "Refuse a missing source directory"
  ],
  "tags": [
   "bash",
   "Environment",
   "PATH",
   "Dotfiles"
  ],
  "code": "#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d \"$src\" ] || { echo \"no such source directory: $src\" >&2; exit 1; }\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\n",
  "files": {
   "README.md": "# Build: A Dotfiles Installer with Backups\n\nBuild install.sh in three steps: link dotfiles, move conflicting files into a backup, and refuse a missing source.\n\n## What you will build\n\n### Step 1: Link every dotfile\n\nCreate `install.sh` in `/workspace`. It takes a source directory and a destination directory, and it links every dotfile from the source into the destination:\n\n```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  name=$(basename \"$f\")\n  ln -sfn \"$(readlink -f \"$f\")\" \"$dest/$name\"\n  echo \"linked $name\"\ndone\nEOF\n```\n\nRun `bash install.sh /workspace/src /workspace/home`. Then `/workspace/home/.bashrc` and `/workspace/home/.vimrc` should be symbolic links.\n\n### Step 2: Move conflicting files into a backup\n\nReplace `install.sh` with a version that moves any existing entry that does not already link to the source into `.dotfiles-backup`, and then creates the link. Rerunning must leave correct links alone:\n\n```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n```\n\nThe setup creates a real `/workspace/home/.bashrc` that holds `export OLD=1`. After you run the script, the backup should hold that original file, and `.bashrc` should be a link to the source.\n\n### Step 3: Refuse a missing source directory\n\nReplace `install.sh` with the final version. It stops with a message and a non-zero status when the source directory does not exist, and it creates nothing in that case:\n\n```bash\ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d \"$src\" ] || { echo \"no such source directory: $src\" >&2; exit 1; }\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n```\n\nRun `bash install.sh /workspace/nope /workspace/home-x`. It should fail and leave no `/workspace/home-x` directory.\n\n\n## Files\n\n- `install.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "install.sh": "#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d \"$src\" ] || { echo \"no such source directory: $src\" >&2; exit 1; }\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Link every dotfile\n# (the lab prepares this first)\n# rm -rf /workspace/src /workspace/home /workspace/home-x\n# mkdir -p /workspace/src /workspace/home\n# printf 'export NEW=1\\n' > /workspace/src/.bashrc\n# printf 'set -o vi\\n' > /workspace/src/.vimrc\n# \ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  name=$(basename \"$f\")\n  ln -sfn \"$(readlink -f \"$f\")\" \"$dest/$name\"\n  echo \"linked $name\"\ndone\nEOF\n\n# Step 2: Move conflicting files into a backup\n# (the lab prepares this first)\n# rm -rf /workspace/src /workspace/home /workspace/home-x\n# mkdir -p /workspace/src /workspace/home\n# printf 'export NEW=1\\n' > /workspace/src/.bashrc\n# printf 'set -o vi\\n' > /workspace/src/.vimrc\n# printf 'export OLD=1\\n' > /workspace/home/.bashrc\n# \ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\nset -eu\nsrc=$1\ndest=$2\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n\n# Step 3: Refuse a missing source directory\n# (the lab prepares this first)\n# rm -rf /workspace/src /workspace/home /workspace/home-x\n# mkdir -p /workspace/src /workspace/home\n# printf 'export NEW=1\\n' > /workspace/src/.bashrc\n# printf 'set -o vi\\n' > /workspace/src/.vimrc\n# printf 'export OLD=1\\n' > /workspace/home/.bashrc\n# \ncat > /workspace/install.sh <<'EOF'\n#!/bin/bash\n# usage: install.sh SRC_DIR DEST_DIR\nset -eu\nsrc=${1:?usage: install.sh SRC_DIR DEST_DIR}\ndest=${2:?usage: install.sh SRC_DIR DEST_DIR}\n[ -d \"$src\" ] || { echo \"no such source directory: $src\" >&2; exit 1; }\nbackup=\"$dest/.dotfiles-backup\"\nmkdir -p \"$dest\"\nfor f in \"$src\"/.[!.]*; do\n  [ -e \"$f\" ] || continue\n  name=$(basename \"$f\")\n  target=\"$dest/$name\"\n  if [ -L \"$target\" ] && [ \"$(readlink -f \"$target\")\" = \"$(readlink -f \"$f\")\" ]; then continue; fi\n  if [ -e \"$target\" ] || [ -L \"$target\" ]; then mkdir -p \"$backup\"; mv \"$target\" \"$backup/$name\"; fi\n  ln -s \"$(readlink -f \"$f\")\" \"$target\"\n  echo \"linked $name\"\ndone\nEOF\n"
  }
 },
 "build-process-supervisor": {
  "id": "build-process-supervisor",
  "title": "Build: A Process Supervisor That Restarts on Crash",
  "language": "bash",
  "summary": "Write supervise.sh to the spec, then run it with a failing command and check its log.",
  "description": "Write supervise.sh to the spec, then run it with a failing command and check its log.",
  "primarySlug": "build-process-supervisor",
  "relatedSlugs": [
   "what-is-a-process",
   "listing-processes-ps-top-proc",
   "fork-exec-and-wait",
   "signals-and-kill",
   "foreground-and-background-jobs",
   "nohup-disown-and-sighup",
   "zombies-and-orphans",
   "resource-limits-and-ulimit"
  ],
  "category": "Processes, Signals & Job Control",
  "trackId": "track-4",
  "moduleId": "m10",
  "difficulty": "Intermediate",
  "estimatedMinutes": 30,
  "highlights": [
   "Write supervise.sh to the spec",
   "Run a failing command and read the log"
  ],
  "tags": [
   "bash",
   "Processes",
   "Signals",
   "Job Control"
  ],
  "code": "#!/bin/bash\n# usage: supervise.sh MAX_RESTARTS COMMAND [ARGS...]\nmax=$1; shift\nif [ \"$#\" -eq 0 ]; then echo \"no command\" >&2; exit 2; fi\nrestarts=0\nwhile true; do\n  \"$@\"\n  status=$?\n  if [ \"$status\" -eq 0 ]; then\n    exit 0\n  fi\n  if [ \"$restarts\" -ge \"$max\" ]; then\n    echo \"giving up after $restarts restarts, status $status\" >&2\n    exit \"$status\"\n  fi\n  restarts=$((restarts + 1))\n  echo \"restart $restarts after status $status\" >&2\n  sleep 0.1\ndone\n",
  "files": {
   "README.md": "# Build: A Process Supervisor That Restarts on Crash\n\nWrite supervise.sh to the spec, then run it with a failing command and check its log.\n\n## What you will build\n\n### Step 1: Write supervise.sh to the spec\n\nCreate supervise.sh in /workspace. Its first argument is the maximum number of restarts and the rest is the command. Print each restart as a line on standard error. Exit with the status of the command.\n\nThe reference solution from the unit is the model. Write it with a heredoc, then run it once with a command that succeeds.\n\n```bash\ncat > supervise.sh <<'EOF'\n#!/bin/bash\nmax=$1; shift\nrestarts=0\nwhile true; do\n  \"$@\"\n  status=$?\n  if [ \"$status\" -eq 0 ]; then exit 0; fi\n  if [ \"$restarts\" -ge \"$max\" ]; then exit \"$status\"; fi\n  restarts=$((restarts + 1))\n  echo \"restart $restarts after status $status\" >&2\n  sleep 0.1\ndone\nEOF\n```\n\n### Step 2: Run a failing command and read the log\n\nRun supervise.sh with a maximum of two restarts and the command false. Send its standard error to supervise.log, and write the final status in run.txt in the form status N.\n\n```bash\nbash supervise.sh 2 false 2> supervise.log; echo \"status $?\" > run.txt\n```\n\nThe log should show two restart lines and one giving-up line. The status is 1.\n\n\n## Files\n\n- `supervise.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "supervise.sh": "#!/bin/bash\n# usage: supervise.sh MAX_RESTARTS COMMAND [ARGS...]\nmax=$1; shift\nif [ \"$#\" -eq 0 ]; then echo \"no command\" >&2; exit 2; fi\nrestarts=0\nwhile true; do\n  \"$@\"\n  status=$?\n  if [ \"$status\" -eq 0 ]; then\n    exit 0\n  fi\n  if [ \"$restarts\" -ge \"$max\" ]; then\n    echo \"giving up after $restarts restarts, status $status\" >&2\n    exit \"$status\"\n  fi\n  restarts=$((restarts + 1))\n  echo \"restart $restarts after status $status\" >&2\n  sleep 0.1\ndone\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Write supervise.sh to the spec\ncd /workspace\ncat > supervise.sh <<'EOF'\n#!/bin/bash\n# usage: supervise.sh MAX_RESTARTS COMMAND [ARGS...]\nmax=$1; shift\nif [ \"$#\" -eq 0 ]; then echo \"no command\" >&2; exit 2; fi\nrestarts=0\nwhile true; do\n  \"$@\"\n  status=$?\n  if [ \"$status\" -eq 0 ]; then\n    exit 0\n  fi\n  if [ \"$restarts\" -ge \"$max\" ]; then\n    echo \"giving up after $restarts restarts, status $status\" >&2\n    exit \"$status\"\n  fi\n  restarts=$((restarts + 1))\n  echo \"restart $restarts after status $status\" >&2\n  sleep 0.1\ndone\nEOF\n\n# Step 2: Run a failing command and read the log\ncd /workspace\nbash supervise.sh 2 false 2> supervise.log; echo \"status $?\" > run.txt\n"
  }
 },
 "build-backup-rotator": {
  "id": "build-backup-rotator",
  "title": "Build: A Scheduled Backup Rotator",
  "language": "bash",
  "summary": "Write rotate.sh to the spec, then run it three times and check that only the newest two archives remain.",
  "description": "Write rotate.sh to the spec, then run it three times and check that only the newest two archives remain.",
  "primarySlug": "build-backup-rotator",
  "relatedSlugs": [
   "package-managers-apk-and-apt",
   "installing-from-source",
   "shared-libraries-and-ldd",
   "init-systems-and-services",
   "system-logs-and-dmesg",
   "scheduling-with-cron",
   "crontab-syntax-and-pitfalls",
   "one-off-and-delayed-jobs"
  ],
  "category": "Packages, Services & Scheduled Jobs",
  "trackId": "track-4",
  "moduleId": "m11",
  "difficulty": "Intermediate",
  "estimatedMinutes": 30,
  "highlights": [
   "Write rotate.sh to the spec",
   "Run three backups and keep two"
  ],
  "tags": [
   "bash",
   "Packages",
   "Services",
   "Scheduled Jobs"
  ],
  "code": "#!/bin/bash\n# usage: rotate.sh SOURCE_DIR DEST_DIR KEEP\nif [ \"$#\" -ne 3 ]; then echo \"usage: rotate.sh SOURCE DEST KEEP\" >&2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p \"$dest\" || exit 1\nname=\"backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz\"\ntar -czf \"$dest/$name\" -C \"$src\" . || exit 1\ni=0\nfor f in $(ls -1 \"$dest\"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ \"$i\" -gt \"$keep\" ]; then rm -f -- \"$f\"; fi\ndone\n",
  "files": {
   "README.md": "# Build: A Scheduled Backup Rotator\n\nWrite rotate.sh to the spec, then run it three times and check that only the newest two archives remain.\n\n## What you will build\n\n### Step 1: Write rotate.sh to the spec\n\nCreate rotate.sh in /workspace. It takes a source directory, a destination directory, and a keep count. It creates a time-stamped gzip tar archive, and it deletes archives beyond the keep count only after tar succeeds.\n\nWrite it with a heredoc, using the reference logic from the unit.\n\n```bash\ncat > rotate.sh <<'EOF'\n#!/bin/bash\nif [ \"$#\" -ne 3 ]; then echo \"usage: rotate.sh SOURCE DEST KEEP\" >&2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p \"$dest\" || exit 1\nname=\"backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz\"\ntar -czf \"$dest/$name\" -C \"$src\" . || exit 1\ni=0\nfor f in $(ls -1 \"$dest\"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ \"$i\" -gt \"$keep\" ]; then rm -f -- \"$f\"; fi\ndone\nEOF\n```\n\n### Step 2: Run three backups and keep two\n\nCreate a source directory named src with one file in it. Run rotate.sh three times with keep set to 2, with a one-second pause between runs, so that the archives get different names. Then count the archives in backups.\n\n```bash\nmkdir -p src && echo data > src/a.txt\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2\nls backups | wc -l\n```\n\nThe count printed at the end should be 2.\n\n\n## Files\n\n- `rotate.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "rotate.sh": "#!/bin/bash\n# usage: rotate.sh SOURCE_DIR DEST_DIR KEEP\nif [ \"$#\" -ne 3 ]; then echo \"usage: rotate.sh SOURCE DEST KEEP\" >&2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p \"$dest\" || exit 1\nname=\"backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz\"\ntar -czf \"$dest/$name\" -C \"$src\" . || exit 1\ni=0\nfor f in $(ls -1 \"$dest\"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ \"$i\" -gt \"$keep\" ]; then rm -f -- \"$f\"; fi\ndone\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Write rotate.sh to the spec\ncd /workspace\ncat > rotate.sh <<'EOF'\n#!/bin/bash\n# usage: rotate.sh SOURCE_DIR DEST_DIR KEEP\nif [ \"$#\" -ne 3 ]; then echo \"usage: rotate.sh SOURCE DEST KEEP\" >&2; exit 2; fi\nsrc=$1; dest=$2; keep=$3\nmkdir -p \"$dest\" || exit 1\nname=\"backup-$(date +%Y%m%d-%H%M%S-%N).tar.gz\"\ntar -czf \"$dest/$name\" -C \"$src\" . || exit 1\ni=0\nfor f in $(ls -1 \"$dest\"/backup-*.tar.gz | sort -r); do\n  i=$((i + 1))\n  if [ \"$i\" -gt \"$keep\" ]; then rm -f -- \"$f\"; fi\ndone\nEOF\n\n# Step 2: Run three backups and keep two\n# (the lab prepares this first)\n# cd /workspace\n# mkdir -p src && echo data > src/a.txt\n# \ncd /workspace\nmkdir -p src && echo data > src/a.txt\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2; sleep 1\nbash rotate.sh src backups 2\n"
  }
 },
 "build-incremental-backup": {
  "id": "build-incremental-backup",
  "title": "Build: An Incremental Backup with tar",
  "language": "bash",
  "summary": "Make a full archive, an incremental archive that holds only changes, and restore the chain.",
  "description": "Make a full archive, an incremental archive that holds only changes, and restore the chain.",
  "primarySlug": "build-incremental-backup",
  "relatedSlugs": [
   "block-devices-and-partitions",
   "filesystems-and-mount",
   "disk-usage-df-du",
   "tmpfs-and-overlayfs",
   "archiving-with-tar",
   "compression-gzip-and-xz",
   "copying-trees-cp-a",
   "checksums-and-integrity"
  ],
  "category": "Disks, Mounts & Archives",
  "trackId": "track-4",
  "moduleId": "m12",
  "difficulty": "Intermediate",
  "estimatedMinutes": 40,
  "highlights": [
   "Make the full backup",
   "Make an incremental backup",
   "Restore the chain in order"
  ],
  "tags": [
   "bash",
   "Disks",
   "Mounts",
   "Archives"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Make the full backup\ncd /workspace && mkdir -p notes && echo first > notes/a.txt && echo second > notes/b.txt && tar --listed-incremental=snap.snar -cf full.tar notes\n\n# Step 2: Make an incremental backup\ncd /workspace && sleep 1 && echo more >> notes/a.txt && echo third > notes/c.txt && tar --listed-incremental=snap.snar -cf incr.tar notes\n\n# Step 3: Restore the chain in order\ncd /workspace && mkdir -p restore && tar -xf full.tar -C restore && tar -xf incr.tar -C restore\n",
  "files": {
   "README.md": "# Build: An Incremental Backup with tar\n\nMake a full archive, an incremental archive that holds only changes, and restore the chain.\n\n## What you will build\n\n### Step 1: Make the full backup\n\nCreate a directory named notes with two files, a.txt and b.txt. Make a full archive named full.tar with a new snapshot file named snap.snar. The snapshot file is what makes the next run incremental.\n\n```bash\nmkdir -p notes\necho first > notes/a.txt\necho second > notes/b.txt\ntar --listed-incremental=snap.snar -cf full.tar notes\n```\n\n### Step 2: Make an incremental backup\n\nWait one second, then change a.txt and create c.txt. Run tar with the same snapshot file to make incr.tar. The archive should hold a.txt and c.txt, but not b.txt, which did not change.\n\n```bash\nsleep 1\necho more >> notes/a.txt\necho third > notes/c.txt\ntar --listed-incremental=snap.snar -cf incr.tar notes\ntar -tf incr.tar\n```\n\n### Step 3: Restore the chain in order\n\nExtract full.tar and then incr.tar into an empty directory named restore. Compare the restored notes with the current notes using diff -r.\n\n```bash\nmkdir -p restore\ntar -xf full.tar -C restore\ntar -xf incr.tar -C restore\ndiff -r notes restore/notes && echo restored\n```\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Make the full backup\ncd /workspace && mkdir -p notes && echo first > notes/a.txt && echo second > notes/b.txt && tar --listed-incremental=snap.snar -cf full.tar notes\n\n# Step 2: Make an incremental backup\ncd /workspace && sleep 1 && echo more >> notes/a.txt && echo third > notes/c.txt && tar --listed-incremental=snap.snar -cf incr.tar notes\n\n# Step 3: Restore the chain in order\ncd /workspace && mkdir -p restore && tar -xf full.tar -C restore && tar -xf incr.tar -C restore\n"
  }
 },
 "build-cli-todo-app": {
  "id": "build-cli-todo-app",
  "title": "Build: A Command-Line Todo App",
  "language": "bash",
  "summary": "Build todo.sh in three steps: add and list, then done, then usage and error statuses.",
  "description": "Build todo.sh in three steps: add and list, then done, then usage and error statuses.",
  "primarySlug": "build-cli-todo-app",
  "relatedSlugs": [
   "first-script-and-shebang",
   "positional-parameters",
   "test-brackets-and-double-brackets",
   "if-elif-and-case",
   "loops-for-while-until",
   "reading-input-with-read",
   "exit-codes-and-logical-operators",
   "option-parsing-with-getopts"
  ],
  "category": "Scripting Basics & Exit Codes",
  "trackId": "track-5",
  "moduleId": "m13",
  "difficulty": "Advanced",
  "estimatedMinutes": 40,
  "highlights": [
   "Add tasks and list them",
   "Remove a task with done",
   "Report usage and bad task numbers"
  ],
  "tags": [
   "bash",
   "Scripting Basics",
   "Exit Codes"
  ],
  "code": "#!/bin/bash\n# Usage: todo.sh add TEXT... | list | done N\nset -u\nfile=${TODO_FILE:-todo.txt}\nusage() { echo \"usage: todo.sh add TEXT... | list | done N\" >&2; exit 2; }\ncmd=${1:-}\n[ $# -gt 0 ] && shift\ncase $cmd in\n  add)\n    [ $# -gt 0 ] || usage\n    printf '%s\\n' \"$*\" >> \"$file\" ;;\n  list)\n    [ -f \"$file\" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf '%d. %s\\n' \"$n\" \"$line\"\n    done < \"$file\" ;;\n  done)\n    [[ ${1:-} =~ ^[1-9][0-9]*$ ]] || usage\n    text=$(sed -n \"${1}p\" \"$file\" 2>/dev/null)\n    [ -n \"$text\" ] || { echo \"no task $1\" >&2; exit 1; }\n    sed -i \"${1}d\" \"$file\"\n    echo \"removed: $text\" ;;\n  *) usage ;;\nesac\n",
  "files": {
   "README.md": "# Build: A Command-Line Todo App\n\nBuild todo.sh in three steps: add and list, then done, then usage and error statuses.\n\n## What you will build\n\n### Step 1: Add tasks and list them\n\nBuild a todo tool in one script, todo.sh, in /workspace. This step covers add and list. The file that stores tasks comes from the TODO_FILE environment variable, and it defaults to todo.txt. add TEXT... appends the words joined by single spaces as one line. list prints each task as N. TEXT, numbered from 1. When the file does not exist, list prints nothing and exits with status 0.\n\nTest it with a temporary TODO_FILE, adding buy milk and call mom, and then listing the tasks.\n\n### Step 2: Remove a task with done\n\nAdd the done command to todo.sh. done N removes task number N from the file and prints removed: followed by the task text. Tasks are numbered as list shows them, so after task 1 is removed, the task that was number 2 becomes number 1.\n\nTest it by adding two tasks, running done 1, and then listing the file.\n\n### Step 3: Report usage and bad task numbers\n\nFinish todo.sh with its error behavior. A missing or unknown command prints usage: todo.sh add TEXT... | list | done N to standard error and exits with status 2. done with a value that is not a positive whole number is a usage error with status 2. done with a number that has no task prints no task N to standard error and exits with status 1.\n\nTest each case: no arguments, the unknown command frob, done 9 when only two tasks exist, and done x. Also confirm that done 1 still works.\n\n\n## Files\n\n- `todo.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "todo.sh": "#!/bin/bash\n# Usage: todo.sh add TEXT... | list | done N\nset -u\nfile=${TODO_FILE:-todo.txt}\nusage() { echo \"usage: todo.sh add TEXT... | list | done N\" >&2; exit 2; }\ncmd=${1:-}\n[ $# -gt 0 ] && shift\ncase $cmd in\n  add)\n    [ $# -gt 0 ] || usage\n    printf '%s\\n' \"$*\" >> \"$file\" ;;\n  list)\n    [ -f \"$file\" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf '%d. %s\\n' \"$n\" \"$line\"\n    done < \"$file\" ;;\n  done)\n    [[ ${1:-} =~ ^[1-9][0-9]*$ ]] || usage\n    text=$(sed -n \"${1}p\" \"$file\" 2>/dev/null)\n    [ -n \"$text\" ] || { echo \"no task $1\" >&2; exit 1; }\n    sed -i \"${1}d\" \"$file\"\n    echo \"removed: $text\" ;;\n  *) usage ;;\nesac\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Add tasks and list them\ncat > /workspace/todo.sh <<'EOF'\nfile=${TODO_FILE:-todo.txt}\ncase ${1:-} in\n  add)\n    shift\n    printf '%s\\n' \"$*\" >> \"$file\" ;;\n  list)\n    [ -f \"$file\" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf '%d. %s\\n' \"$n\" \"$line\"\n    done < \"$file\" ;;\nesac\nEOF\n\n# Step 2: Remove a task with done\ncat > /workspace/todo.sh <<'EOF'\nfile=${TODO_FILE:-todo.txt}\ncase ${1:-} in\n  add)\n    shift\n    printf '%s\\n' \"$*\" >> \"$file\" ;;\n  list)\n    [ -f \"$file\" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf '%d. %s\\n' \"$n\" \"$line\"\n    done < \"$file\" ;;\n  done)\n    text=$(sed -n \"${2}p\" \"$file\")\n    sed -i \"${2}d\" \"$file\"\n    echo \"removed: $text\" ;;\nesac\nEOF\n\n# Step 3: Report usage and bad task numbers\ncat > /workspace/todo.sh <<'EOF'\n#!/bin/bash\n# Usage: todo.sh add TEXT... | list | done N\nset -u\nfile=${TODO_FILE:-todo.txt}\nusage() { echo \"usage: todo.sh add TEXT... | list | done N\" >&2; exit 2; }\ncmd=${1:-}\n[ $# -gt 0 ] && shift\ncase $cmd in\n  add)\n    [ $# -gt 0 ] || usage\n    printf '%s\\n' \"$*\" >> \"$file\" ;;\n  list)\n    [ -f \"$file\" ] || exit 0\n    n=0\n    while IFS= read -r line; do\n      n=$((n + 1))\n      printf '%d. %s\\n' \"$n\" \"$line\"\n    done < \"$file\" ;;\n  done)\n    [[ ${1:-} =~ ^[1-9][0-9]*$ ]] || usage\n    text=$(sed -n \"${1}p\" \"$file\" 2>/dev/null)\n    [ -n \"$text\" ] || { echo \"no task $1\" >&2; exit 1; }\n    sed -i \"${1}d\" \"$file\"\n    echo \"removed: $text\" ;;\n  *) usage ;;\nesac\nEOF\n"
  }
 },
 "build-ini-config-parser": {
  "id": "build-ini-config-parser",
  "title": "Build: An INI Config File Parser",
  "language": "bash",
  "summary": "Write the parser, then test it on a file with comments, spaces, equals signs and no final newline.",
  "description": "Write the parser, then test it on a file with comments, spaces, equals signs and no final newline.",
  "primarySlug": "build-ini-config-parser",
  "relatedSlugs": [
   "defining-functions-and-return-values",
   "local-variables-and-scope",
   "indexed-arrays",
   "associative-arrays",
   "defaults-and-alternates",
   "trimming-and-substitution",
   "length-substrings-and-case",
   "formatted-output-with-printf"
  ],
  "category": "Functions, Arrays & Parameter Expansion",
  "trackId": "track-5",
  "moduleId": "m14",
  "difficulty": "Advanced",
  "estimatedMinutes": 30,
  "highlights": [
   "Parse a simple INI file",
   "Handle messy input"
  ],
  "tags": [
   "bash",
   "Functions",
   "Arrays",
   "Parameter Expansion"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Parse a simple INI file\n# (the lab prepares this first)\n# cat > /workspace/app.ini <<'EOF'\n# # sample\n# [server]\n# host = 127.0.0.1\n# port=8080\n# ; comment\n# [db]\n# name = app data\n# EOF\ncat > /workspace/ini.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: ini.sh FILE\n# Prints one section.key=value line for every key in FILE.\nset -euo pipefail\nfile=${1:?usage: ini.sh FILE}\nsection=\nwhile IFS= read -r line || [[ -n $line ]]; do\n  line=${line#\"${line%%[![:space:]]*}\"}\n  line=${line%\"${line##*[![:space:]]}\"}\n  case $line in\n    ''|'#'*|';'*) continue ;;\n    \\[*\\]) section=${line:1:-1}; continue ;;\n  esac\n  [[ $line == *=* ]] || continue\n  key=${line%%=*}\n  value=${line#*=}\n  key=${key%\"${key##*[![:space:]]}\"}\n  value=${value#\"${value%%[![:space:]]*}\"}\n  printf \"%s.%s=%s\\n\" \"$section\" \"$key\" \"$value\"\ndone < \"$file\"\nEOF\n\n# Step 2: Handle messy input\n# (the lab prepares this first)\n# printf '  ; indented comment\\n[web]\\n  name   =   site   \\npath=/a=b\\n[empty]\\nnoequals line\\nlast = final' > /workspace/messy.ini\ncat > /workspace/ini.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: ini.sh FILE\n# Prints one section.key=value line for every key in FILE.\nset -euo pipefail\nfile=${1:?usage: ini.sh FILE}\nsection=\nwhile IFS= read -r line || [[ -n $line ]]; do\n  line=${line#\"${line%%[![:space:]]*}\"}\n  line=${line%\"${line##*[![:space:]]}\"}\n  case $line in\n    ''|'#'*|';'*) continue ;;\n    \\[*\\]) section=${line:1:-1}; continue ;;\n  esac\n  [[ $line == *=* ]] || continue\n  key=${line%%=*}\n  value=${line#*=}\n  key=${key%\"${key##*[![:space:]]}\"}\n  value=${value#\"${value%%[![:space:]]*}\"}\n  printf \"%s.%s=%s\\n\" \"$section\" \"$key\" \"$value\"\ndone < \"$file\"\nEOF\n",
  "files": {
   "README.md": "# Build: An INI Config File Parser\n\nWrite the parser, then test it on a file with comments, spaces, equals signs and no final newline.\n\n## What you will build\n\n### Step 1: Parse a simple INI file\n\nThe file app.ini is already in /workspace. Write ini.sh, a script that takes a file name and prints one section.key=value line for each setting. Use the reference solution in the build unit as your guide and write the script with a heredoc. Then run bash ini.sh app.ini and compare the output to the spec.\n\nThe three lines should be server.host=127.0.0.1, server.port=8080 and db.name=app data.\n\n### Step 2: Handle messy input\n\nRun your ini.sh on messy.ini, which is in /workspace. It has an indented comment, spaces around keys and values, a value that contains an equals sign, a line without an equals sign, and a final line with no newline after it.\n\nThe output must be web.name=site, web.path=/a=b and empty.last=final, in that order. Lines without an equals sign must be skipped, not printed.\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Parse a simple INI file\n# (the lab prepares this first)\n# cat > /workspace/app.ini <<'EOF'\n# # sample\n# [server]\n# host = 127.0.0.1\n# port=8080\n# ; comment\n# [db]\n# name = app data\n# EOF\ncat > /workspace/ini.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: ini.sh FILE\n# Prints one section.key=value line for every key in FILE.\nset -euo pipefail\nfile=${1:?usage: ini.sh FILE}\nsection=\nwhile IFS= read -r line || [[ -n $line ]]; do\n  line=${line#\"${line%%[![:space:]]*}\"}\n  line=${line%\"${line##*[![:space:]]}\"}\n  case $line in\n    ''|'#'*|';'*) continue ;;\n    \\[*\\]) section=${line:1:-1}; continue ;;\n  esac\n  [[ $line == *=* ]] || continue\n  key=${line%%=*}\n  value=${line#*=}\n  key=${key%\"${key##*[![:space:]]}\"}\n  value=${value#\"${value%%[![:space:]]*}\"}\n  printf \"%s.%s=%s\\n\" \"$section\" \"$key\" \"$value\"\ndone < \"$file\"\nEOF\n\n# Step 2: Handle messy input\n# (the lab prepares this first)\n# printf '  ; indented comment\\n[web]\\n  name   =   site   \\npath=/a=b\\n[empty]\\nnoequals line\\nlast = final' > /workspace/messy.ini\ncat > /workspace/ini.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: ini.sh FILE\n# Prints one section.key=value line for every key in FILE.\nset -euo pipefail\nfile=${1:?usage: ini.sh FILE}\nsection=\nwhile IFS= read -r line || [[ -n $line ]]; do\n  line=${line#\"${line%%[![:space:]]*}\"}\n  line=${line%\"${line##*[![:space:]]}\"}\n  case $line in\n    ''|'#'*|';'*) continue ;;\n    \\[*\\]) section=${line:1:-1}; continue ;;\n  esac\n  [[ $line == *=* ]] || continue\n  key=${line%%=*}\n  value=${line#*=}\n  key=${key%\"${key##*[![:space:]]}\"}\n  value=${value#\"${value%%[![:space:]]*}\"}\n  printf \"%s.%s=%s\\n\" \"$section\" \"$key\" \"$value\"\ndone < \"$file\"\nEOF\n"
  }
 },
 "build-safe-deploy-script": {
  "id": "build-safe-deploy-script",
  "title": "Build: A Safe Deploy Script with Rollback",
  "language": "bash",
  "summary": "Write the deploy script in two stages, first switching and checking a release, then restoring the previous release when the check fails.",
  "description": "Write the deploy script in two stages, first switching and checking a release, then restoring the previous release when the check fails.",
  "primarySlug": "build-safe-deploy-script",
  "relatedSlugs": [
   "errexit-nounset-pipefail",
   "when-set-e-does-not-exit",
   "trap-and-cleanup",
   "temporary-files-with-mktemp",
   "debugging-with-xtrace",
   "linting-with-shellcheck",
   "locking-with-flock",
   "portable-sh-vs-bash"
  ],
  "category": "Robust Scripts, Traps & Debugging",
  "trackId": "track-5",
  "moduleId": "m15",
  "difficulty": "Advanced",
  "estimatedMinutes": 30,
  "highlights": [
   "Switch to a healthy release",
   "Restore the previous release on failure"
  ],
  "tags": [
   "bash",
   "Robust Scripts",
   "Traps",
   "Debugging"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Switch to a healthy release\n# (the lab prepares this first)\n# mkdir -p /workspace/releases/r1 /workspace/releases/r2\n# touch /workspace/releases/r1/ok\ncat > /workspace/deploy.sh <<'EOF'\n#!/usr/bin/env bash\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then echo \"deployed $release\"; exit 0; fi\necho \"health check failed for $release\" >&2\nexit 1\nEOF\n\n# Step 2: Restore the previous release on failure\ncat > /workspace/deploy.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: deploy.sh RELEASE_DIR\n# Points /workspace/site/current at RELEASE_DIR, checks it, and rolls back on failure.\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nprev=$(readlink \"$site/current\" 2>/dev/null || true)\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then\n  echo \"deployed $release\"\n  exit 0\nfi\necho \"health check failed for $release\" >&2\nif [[ -n $prev ]]; then\n  ln -sfn \"$prev\" \"$site/current\"\n  echo \"rolled back to $prev\" >&2\nelse\n  rm -f \"$site/current\"\nfi\nexit 1\nEOF\n",
  "files": {
   "README.md": "# Build: A Safe Deploy Script with Rollback\n\nWrite the deploy script in two stages, first switching and checking a release, then restoring the previous release when the check fails.\n\n## What you will build\n\n### Step 1: Switch to a healthy release\n\nCreate deploy.sh in /workspace. It takes one argument, the release directory. It uses strict mode, creates /workspace/site, points /workspace/site/current at the release with ln -sfn, and checks that the release has an ok file. It prints deployed followed by the release when the file exists, and otherwise prints a health check failure to standard error and exits 1:\n\n```bash\ncat > deploy.sh <<'EOF'\n#!/usr/bin/env bash\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then echo \"deployed $release\"; exit 0; fi\necho \"health check failed for $release\" >&2\nexit 1\nEOF\n```\n\n### Step 2: Restore the previous release on failure\n\nChange deploy.sh so that it records the previous target of current before it switches, and restores that target when the health check fails. Print rolled back to followed by the previous target to standard error. If there was no previous target, remove the link instead. Keep the exit status 1 for a failed check.\n\nThen deploy r1 successfully and deploy r2, which has no ok file. The link must still point at r1 afterward.\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Switch to a healthy release\n# (the lab prepares this first)\n# mkdir -p /workspace/releases/r1 /workspace/releases/r2\n# touch /workspace/releases/r1/ok\ncat > /workspace/deploy.sh <<'EOF'\n#!/usr/bin/env bash\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then echo \"deployed $release\"; exit 0; fi\necho \"health check failed for $release\" >&2\nexit 1\nEOF\n\n# Step 2: Restore the previous release on failure\ncat > /workspace/deploy.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: deploy.sh RELEASE_DIR\n# Points /workspace/site/current at RELEASE_DIR, checks it, and rolls back on failure.\nset -euo pipefail\nrelease=${1:?usage: deploy.sh RELEASE_DIR}\nsite=/workspace/site\nmkdir -p \"$site\"\nprev=$(readlink \"$site/current\" 2>/dev/null || true)\nln -sfn \"$release\" \"$site/current\"\nif [[ -f \"$release/ok\" ]]; then\n  echo \"deployed $release\"\n  exit 0\nfi\necho \"health check failed for $release\" >&2\nif [[ -n $prev ]]; then\n  ln -sfn \"$prev\" \"$site/current\"\n  echo \"rolled back to $prev\" >&2\nelse\n  rm -f \"$site/current\"\nfi\nexit 1\nEOF\n"
  }
 },
 "build-port-health-checker": {
  "id": "build-port-health-checker",
  "title": "Build: A Port Health Checker",
  "language": "bash",
  "summary": "Write a checker for one port first, then extend it to many ports with a usage message and the right exit statuses.",
  "description": "Write a checker for one port first, then extend it to many ports with a usage message and the right exit statuses.",
  "primarySlug": "build-port-health-checker",
  "relatedSlugs": [
   "ip-addresses-and-interfaces",
   "routes-and-dns-resolution",
   "sockets-and-ports-with-ss",
   "http-from-the-shell-with-curl",
   "raw-tcp-with-netcat",
   "ssh-keys-and-config",
   "copying-over-ssh",
   "packet-filtering-basics"
  ],
  "category": "Networking Tools",
  "trackId": "track-6",
  "moduleId": "m16",
  "difficulty": "Advanced",
  "estimatedMinutes": 30,
  "highlights": [
   "Check one port",
   "Check many ports with usage"
  ],
  "tags": [
   "bash",
   "Networking Tools"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Check one port\ncat > /workspace/portcheck.sh <<'EOF'\n#!/usr/bin/env bash\nport=$1\nif timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n  echo \"$port open\"\n  exit 0\nfi\necho \"$port closed\"\nexit 1\nEOF\n\n# Step 2: Check many ports with usage\ncat > /workspace/portcheck.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: portcheck.sh PORT...\nset -u\nif [ \"$#\" -eq 0 ]; then\n  echo \"usage: portcheck.sh PORT...\" >&2\n  exit 2\nfi\nstatus=0\nfor port in \"$@\"; do\n  if timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n    echo \"$port open\"\n  else\n    echo \"$port closed\"\n    status=1\n  fi\ndone\nexit \"$status\"\nEOF\n",
  "files": {
   "README.md": "# Build: A Port Health Checker\n\nWrite a checker for one port first, then extend it to many ports with a usage message and the right exit statuses.\n\n## What you will build\n\n### Step 1: Check one port\n\nCreate portcheck.sh in /workspace. It takes one port number as its argument. It tries to connect to 127.0.0.1 on that port within one second, prints the port and open when the connection works and the port and closed when it does not, and exits 0 for open and 1 for closed:\n\n```bash\ncat > portcheck.sh <<'EOF'\n#!/usr/bin/env bash\nport=$1\nif timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n  echo \"$port open\"\n  exit 0\nfi\necho \"$port closed\"\nexit 1\nEOF\n```\n\n### Step 2: Check many ports with usage\n\nReplace portcheck.sh with a version that accepts any number of ports. For each port, print a line with the port and open or closed, and keep going after a closed port. Exit 1 if any port is closed, and exit 2 with a usage message on standard error when no arguments are given. Use a loop over the arguments and a status variable:\n\n```bash\n#!/usr/bin/env bash\n# Usage: portcheck.sh PORT...\nset -u\nif [ \"$#\" -eq 0 ]; then\n  echo \"usage: portcheck.sh PORT...\" >&2\n  exit 2\nfi\nstatus=0\nfor port in \"$@\"; do\n  if timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n    echo \"$port open\"\n  else\n    echo \"$port closed\"\n    status=1\n  fi\ndone\nexit \"$status\"\n```\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Check one port\ncat > /workspace/portcheck.sh <<'EOF'\n#!/usr/bin/env bash\nport=$1\nif timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n  echo \"$port open\"\n  exit 0\nfi\necho \"$port closed\"\nexit 1\nEOF\n\n# Step 2: Check many ports with usage\ncat > /workspace/portcheck.sh <<'EOF'\n#!/usr/bin/env bash\n# Usage: portcheck.sh PORT...\nset -u\nif [ \"$#\" -eq 0 ]; then\n  echo \"usage: portcheck.sh PORT...\" >&2\n  exit 2\nfi\nstatus=0\nfor port in \"$@\"; do\n  if timeout 1 bash -c \"exec 3<>/dev/tcp/127.0.0.1/$port\" 2>/dev/null; then\n    echo \"$port open\"\n  else\n    echo \"$port closed\"\n    status=1\n  fi\ndone\nexit \"$status\"\nEOF\n"
  }
 },
 "build-mini-container": {
  "id": "build-mini-container",
  "title": "Build: A Mini Container with unshare and chroot",
  "language": "bash",
  "summary": "Create a root filesystem skeleton, write a launcher script with unshare and chroot, and check its syntax.",
  "description": "Create a root filesystem skeleton, write a launcher script with unshare and chroot, and check its syntax.",
  "primarySlug": "build-mini-container",
  "relatedSlugs": [
   "tracing-syscalls-with-strace",
   "the-proc-filesystem",
   "open-files-and-the-fd-table",
   "memory-maps-and-vmas",
   "namespaces-overview",
   "unshare-and-nsenter",
   "cgroups-v2-basics",
   "chroot-and-pivot-root"
  ],
  "category": "Syscalls, Namespaces & cgroups",
  "trackId": "track-6",
  "moduleId": "m17",
  "difficulty": "Advanced",
  "estimatedMinutes": 40,
  "highlights": [
   "Create the root filesystem skeleton",
   "Write the launcher script",
   "Check the script without running it"
  ],
  "tags": [
   "bash",
   "Syscalls",
   "Namespaces",
   "cgroups"
  ],
  "code": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Create the root filesystem skeleton\ncd /workspace\nmkdir -p rootfs/bin rootfs/proc rootfs/etc\necho mini > rootfs/etc/hostname\n\n# Step 2: Write the launcher script\ncat > /workspace/run-box.sh <<'EOF'\n#!/bin/bash\nset -eu\nunshare --uts --mount --fork chroot /workspace/rootfs /bin/sh\nEOF\n\n# Step 3: Check the script without running it\ncd /workspace\nbash -n run-box.sh && echo \"syntax ok\" > syntax.txt\n",
  "files": {
   "README.md": "# Build: A Mini Container with unshare and chroot\n\nCreate a root filesystem skeleton, write a launcher script with unshare and chroot, and check its syntax.\n\n## What you will build\n\n### Step 1: Create the root filesystem skeleton\n\nA container root needs a few directories. Create them under rootfs and give the box a hostname file:\n\n```bash\nmkdir -p rootfs/bin rootfs/proc rootfs/etc\necho mini > rootfs/etc/hostname\n```\n\nRun ls -R rootfs to confirm the directories exist.\n\n### Step 2: Write the launcher script\n\nWrite run-box.sh. It asks for new namespaces with unshare and then runs a shell inside rootfs with chroot. Running it is optional here, because an unprivileged user usually gets a permission error:\n\n```bash\ncat > run-box.sh <<'EOF'\n#!/bin/bash\nset -eu\nunshare --uts --mount --fork chroot /workspace/rootfs /bin/sh\nEOF\n```\n\nThe file must mention both unshare and chroot. Keep the script readable, one command per line.\n\n### Step 3: Check the script without running it\n\nbash -n reads a script and reports syntax errors without running any command. Run it and save a note when it passes:\n\n```bash\nbash -n run-box.sh && echo \"syntax ok\" > syntax.txt\n```\n\nOpen syntax.txt. It should say syntax ok.\n\n\n## Files\n\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Create the root filesystem skeleton\ncd /workspace\nmkdir -p rootfs/bin rootfs/proc rootfs/etc\necho mini > rootfs/etc/hostname\n\n# Step 2: Write the launcher script\ncat > /workspace/run-box.sh <<'EOF'\n#!/bin/bash\nset -eu\nunshare --uts --mount --fork chroot /workspace/rootfs /bin/sh\nEOF\n\n# Step 3: Check the script without running it\ncd /workspace\nbash -n run-box.sh && echo \"syntax ok\" > syntax.txt\n"
  }
 },
 "build-system-health-report": {
  "id": "build-system-health-report",
  "title": "Build: A System Health Report Script",
  "language": "bash",
  "summary": "Write a health report script with sections, strict mode, and an output file option.",
  "description": "Write a health report script with sections, strict mode, and an output file option.",
  "primarySlug": "build-system-health-report",
  "relatedSlugs": [
   "measuring-with-time",
   "cpu-and-memory-pressure",
   "tmux-sessions-windows-panes",
   "vim-motions-operators-text-objects",
   "git-from-the-command-line",
   "processing-json-with-jq",
   "history-and-readline",
   "building-your-own-toolkit"
  ],
  "category": "Performance, Debugging & Power Tools",
  "trackId": "track-6",
  "moduleId": "m18",
  "difficulty": "Advanced",
  "estimatedMinutes": 40,
  "highlights": [
   "Write the report with three sections",
   "Turn on strict mode",
   "Write to a file with -o"
  ],
  "tags": [
   "bash",
   "Performance",
   "Debugging",
   "Power Tools"
  ],
  "code": "#!/bin/bash\nset -euo pipefail\nout=/dev/stdout\nif [ \"${1:-}\" = \"-o\" ]; then out=\"$2\"; fi\n{\n  echo \"== Memory ==\"\n  free -m\n  echo \"== Disk ==\"\n  df -h /workspace\n  echo \"== Load ==\"\n  cat /proc/loadavg\n} > \"$out\"\n",
  "files": {
   "README.md": "# Build: A System Health Report Script\n\nWrite a health report script with sections, strict mode, and an output file option.\n\n## What you will build\n\n### Step 1: Write the report with three sections\n\nWrite health.sh. It prints a heading and the output of one command for memory, disk, and load:\n\n```bash\ncat > health.sh <<'EOF'\n#!/bin/bash\necho \"== Memory ==\"\nfree -m\necho \"== Disk ==\"\ndf -h /workspace\necho \"== Load ==\"\ncat /proc/loadavg\nEOF\nbash health.sh > report.txt\n```\n\nOpen report.txt. It should have the headings Memory, Disk, and Load.\n\n### Step 2: Turn on strict mode\n\nStrict mode stops a script early when something fails. Add set -euo pipefail on the line after the shebang:\n\n```bash\nsed -i '1a set -euo pipefail' health.sh\nbash health.sh > report.txt\necho \"exit status: $?\"\n```\n\nThe report should still show all three headings, and the script should finish with status 0.\n\n### Step 3: Write to a file with -o\n\nLet the user choose the output file. Rewrite health.sh so that -o FILE sends the report to FILE, and with no option it prints to standard output:\n\n```bash\n#!/bin/bash\nset -euo pipefail\nout=/dev/stdout\nif [ \"${1:-}\" = \"-o\" ]; then out=\"$2\"; fi\n{\n  echo \"== Memory ==\"\n  free -m\n  echo \"== Disk ==\"\n  df -h /workspace\n  echo \"== Load ==\"\n  cat /proc/loadavg\n} > \"$out\"\n```\n\nRun bash health.sh -o summary.txt and open summary.txt.\n\n\n## Files\n\n- `health.sh`: the finished script.\n- `walkthrough.sh`: every step of the reference solution, in order.\n\n## How it is checked\n\nEach step in the guided lab has a check script that runs on the lab machine after you finish. It passes only when the files and output it expects are there, so the lab cannot be completed by reading alone.\n",
   "health.sh": "#!/bin/bash\nset -euo pipefail\nout=/dev/stdout\nif [ \"${1:-}\" = \"-o\" ]; then out=\"$2\"; fi\n{\n  echo \"== Memory ==\"\n  free -m\n  echo \"== Disk ==\"\n  df -h /workspace\n  echo \"== Load ==\"\n  cat /proc/loadavg\n} > \"$out\"\n",
   "walkthrough.sh": "#!/usr/bin/env bash\n# Reference solution for every step of the guided lab, in order.\n\n# Step 1: Write the report with three sections\ncat > /workspace/health.sh <<'EOF'\n#!/bin/bash\necho \"== Memory ==\"\nfree -m\necho \"== Disk ==\"\ndf -h /workspace\necho \"== Load ==\"\ncat /proc/loadavg\nEOF\nbash /workspace/health.sh > /workspace/report.txt\n\n# Step 2: Turn on strict mode\ncd /workspace\nsed -i '1a set -euo pipefail' health.sh\nbash health.sh > /workspace/report.txt\n\n# Step 3: Write to a file with -o\ncd /workspace\ncat > health.sh <<'EOF'\n#!/bin/bash\nset -euo pipefail\nout=/dev/stdout\nif [ \"${1:-}\" = \"-o\" ]; then out=\"$2\"; fi\n{\n  echo \"== Memory ==\"\n  free -m\n  echo \"== Disk ==\"\n  df -h /workspace\n  echo \"== Load ==\"\n  cat /proc/loadavg\n} > \"$out\"\nEOF\nbash health.sh -o summary.txt\n"
  }
 }
};
