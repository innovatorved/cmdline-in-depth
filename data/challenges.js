// Command Line In Depth: incident challenges. Each one is a broken Linux machine: setup breaks it, check (run as root) verifies the fix.
(function (root) {
  const CHALLENGES_DATA = [
    {
      "id": "chal-01-disk-full-debug-log",
      "title": "Disk full: a debug log ate /workspace",
      "subtitle": "The ingest API fails every write with No space left on device, and the data volume shows 100 percent used.",
      "summary": "An unrotated debug log filled a volume; find the largest file with du and sort, then truncate it in place and turn the debug setting off.",
      "severity": "SEV-2",
      "difficulty": "easy",
      "category": "Disks & files",
      "trackId": "track-1",
      "xp": 100,
      "estimatedMinutes": 12,
      "relatedSlugs": [
        "disk-usage-df-du",
        "finding-files-with-find",
        "output-redirection"
      ],
      "symptoms": [
        "Every write by the ingest API fails with No space left on device.",
        "df shows the volume that holds /workspace at 100 percent used.",
        "Nobody deployed anything in the last 24 hours, so the change is not obvious."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "09:41:02",
            "level": "ERROR",
            "service": "ingest-api",
            "message": "write failed for /workspace/app/data/app.log: No space left on device (ENOSPC)"
          },
          {
            "timestamp": "09:41:02",
            "level": "WARN",
            "service": "ingest-api",
            "message": "flush retry 1 of 3 failed, buffer held in memory"
          },
          {
            "timestamp": "09:41:07",
            "level": "ERROR",
            "service": "ingest-api",
            "message": "checkpoint write failed: ENOSPC"
          },
          {
            "timestamp": "09:41:09",
            "level": "INFO",
            "service": "ingest-api",
            "message": "config reloaded from app.conf, debug output is enabled"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "debug=true was left on in app.conf, so debug.log grew without rotation until the data volume was full. Truncate the file in place and turn debug off.",
          "correct": true,
          "feedback": "Correct: the log is the only large file, and the config still enables it."
        },
        {
          "id": "rc-2",
          "description": "A core dump from a crashed ingest process is filling the data directory. Delete the core files.",
          "correct": false,
          "feedback": "There are no core files under app/data, so this is not the cause."
        },
        {
          "id": "rc-3",
          "description": "The volume ran out of inodes after millions of small files were written. Reformat the volume.",
          "correct": false,
          "feedback": "The volume has one large file and plenty of free inodes, so reformatting would not help."
        },
        {
          "id": "rc-4",
          "description": "The filesystem went read-only after an error, so writes fail. Remount it read-write.",
          "correct": false,
          "feedback": "Writes fail with ENOSPC, not EROFS, so the filesystem is still writable."
        }
      ],
      "hints": [
        "Ask which volume is full, then which directory under it holds the most data. du and sort by size will answer that.",
        "Once you have the big file, read app.conf to see why it grew so fast.",
        "Truncate the file in place with : > file so the running process keeps its handle, then set debug=false in app.conf."
      ],
      "task": "Reclaim the space by truncating /workspace/app/data/debug.log in place, so the file still exists and is under 1 MB. Set debug=false in /workspace/app/data/app.conf. Do not delete debug.log.",
      "setup": "cd /workspace || exit 1\nmkdir -p app/data\nprintf 'service=ingest\\ndebug=true\\nlog_level=trace\\n' > app/data/app.conf\nyes 'DEBUG ingest: partition 7 offset 0018223 flushed batch=512 status=ok' | head -c 20971520 > app/data/debug.log\necho 'INFO ingest: started' > app/data/app.log\n",
      "check": "cd /workspace || exit 1\nf=app/data/debug.log\n[ -f \"$f\" ] || { echo \"debug.log is gone, it should be truncated in place\"; exit 1; }\nsize=$(stat -c %s \"$f\" 2>/dev/null) || { echo \"cannot read the size of debug.log\"; exit 1; }\n[ \"$size\" -lt 1048576 ] || { echo \"debug.log is still 1 MB or larger\"; exit 1; }\ngrep -qx 'debug=false' app/data/app.conf 2>/dev/null || { echo \"app.conf still has debug enabled\"; exit 1; }\nexit 0\n",
      "postmortem": "At 09:41 the ingest API started failing every write with No space left on device. df showed the data volume full, but no code had changed. Running du over the data directory and sorting by size showed one 20 MB debug.log, and app.conf still had debug=true from an old support ticket. The on-call engineer truncated the file in place with a redirect, so the running process kept its open handle and nothing had to restart, then switched debug off. The habit that prevents this is that every debug or trace setting needs an owner and an expiry. Log growth also needs an alert on file size, not only on volume usage, so the problem is seen before the volume fills."
    },
    {
      "id": "chal-02-deleted-open-log",
      "title": "df says full, du says fine: a deleted log is still open",
      "subtitle": "The disk alert fires on /workspace, yet du over the same tree reports only about 1 MB of files.",
      "summary": "A deleted file keeps its blocks until the last descriptor closes; find the holder through /proc/PID/fd and stop or restart that process.",
      "severity": "SEV-1",
      "difficulty": "medium",
      "category": "Disks & files",
      "trackId": "track-1",
      "xp": 150,
      "estimatedMinutes": 18,
      "relatedSlugs": [
        "disk-usage-df-du",
        "open-files-and-the-fd-table",
        "the-proc-filesystem"
      ],
      "symptoms": [
        "df reports /workspace nearly full, but du over the same tree shows only about 1 MB.",
        "The healthcheck is failing, and the on-call engineer cannot see what is using the space.",
        "ls and find under /workspace show no large files."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "14:02:11",
            "level": "WARN",
            "service": "disk-monitor",
            "message": "/workspace is 98 percent used according to df"
          },
          {
            "timestamp": "14:02:11",
            "level": "WARN",
            "service": "disk-monitor",
            "message": "du reports 1.2M under /workspace, usage numbers do not agree"
          },
          {
            "timestamp": "14:02:40",
            "level": "INFO",
            "service": "logrotate-lite",
            "message": "rotated ingest-trace.log (15 MB), removed old file"
          },
          {
            "timestamp": "14:03:40",
            "level": "ERROR",
            "service": "healthcheck",
            "message": "free space below 2 percent threshold on /workspace"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "A rotation step deleted ingest-trace.log while ingest-writer.sh still had it open. The blocks stay allocated until that process closes the file, so the process must be stopped or restarted.",
          "correct": true,
          "feedback": "Correct: the deleted file is still held open, and that explains df and du disagreeing."
        },
        {
          "id": "rc-2",
          "description": "The filesystem reserves five percent of its blocks for root, and that reserve is used up. Lower the reserve with tune2fs.",
          "correct": false,
          "feedback": "tune2fs does not apply to this overlay mount, and a reserve would not explain a gap between du and df."
        },
        {
          "id": "rc-3",
          "description": "The disk monitor is miscounting. Silence the alert until the counter is fixed.",
          "correct": false,
          "feedback": "The alert is correct: df reports real usage that no file visible to du accounts for."
        },
        {
          "id": "rc-4",
          "description": "The ingest-trace.log file is corrupted, and fsck must be run to free its blocks.",
          "correct": false,
          "feedback": "The file was deleted, nothing is corrupt, and fsck does not free blocks held by a running process."
        }
      ],
      "hints": [
        "Compare du and df on the same path. If df reports more used space than the visible files add up to, look for deleted files that are still open.",
        "A deleted file keeps its blocks until the last descriptor closes. ls -l /proc/*/fd 2>/dev/null | grep deleted lists the descriptors that point at deleted files.",
        "Take the PID from that list, check its command line, and stop or restart that process so the space is released."
      ],
      "task": "Stop the process that holds the deleted ingest-trace.log open, so that no process under /workspace has a deleted file open. The ingest-writer.sh process must be gone at the end. Do not recreate or change the log file.",
      "setup": "cd /workspace || exit 1\npkill -f 'ingest-[w]riter' 2>/dev/null\nmkdir -p bin app/logs\ncat > bin/ingest-writer.sh <<'EOF'\n#!/bin/sh\n# ingest-writer: appends trace lines through fd 3\nexec 3>>/workspace/app/logs/ingest-trace.log\nwhile :; do\n  echo \"trace batch=$(date +%s) status=ok\" >&3\n  sleep 1\ndone\nEOF\nyes 'trace batch=0 status=ok' | head -c 15728640 > app/logs/ingest-trace.log\nnohup sh bin/ingest-writer.sh >/dev/null 2>&1 &\npid=$!\ni=0\nuntil [ \"$(readlink /proc/$pid/fd/3 2>/dev/null)\" = \"/workspace/app/logs/ingest-trace.log\" ] || [ \"$i\" -ge 30 ]; do\n  sleep 0.1\n  i=$((i+1))\ndone\nrm -f app/logs/ingest-trace.log\n",
      "check": "cd /workspace || exit 1\nfor fd in /proc/[0-9]*/fd/*; do\n  t=$(readlink \"$fd\" 2>/dev/null) || continue\n  case \"$t\" in\n    \"/workspace/\"*\" (deleted)\") echo \"a process still holds a deleted file under /workspace open\"; exit 1 ;;\n  esac\ndone\nif pgrep -f 'ingest-[w]riter' >/dev/null 2>&1; then echo \"the ingest writer is still running\"; exit 1; fi\nexit 0\n",
      "postmortem": "A disk alert fired on /workspace while du reported about 1 MB of files. df and du disagreed because logrotate-lite had deleted ingest-trace.log while the ingest writer still had it open through a file descriptor. The kernel does not free the blocks until the last descriptor closes, so 15 MB stayed allocated to a file nobody could see. The engineer listed descriptors that pointed at deleted files under /proc, found the writer, and restarted it so it opened a fresh log. The habit: rotate logs by truncating them in place or by signalling the writer to reopen its file. When df and du disagree, check for deleted files still held open before adding space or changing the reserve."
    },
    {
      "id": "chal-03-runaway-cpu-worker",
      "title": "Single CPU pegged by a looping worker",
      "subtitle": "The host sits at 100 percent CPU, everything on it is slow, and the reindex worker has stopped sending heartbeats.",
      "summary": "Find the process with the highest CPU using ps sorted by CPU, stop it with SIGTERM, and record the PID; loops in long-running scripts need a sleep or a blocking read.",
      "severity": "SEV-2",
      "difficulty": "easy",
      "category": "Processes",
      "trackId": "track-2",
      "xp": 100,
      "estimatedMinutes": 10,
      "relatedSlugs": [
        "listing-processes-ps-top-proc",
        "signals-and-kill",
        "cpu-and-memory-pressure"
      ],
      "symptoms": [
        "The host is at 100 percent CPU and every command on it responds slowly.",
        "Load average is near 2 on a single CPU, and the reindex worker has stopped sending heartbeats.",
        "free shows plenty of memory, so the problem is not swapping."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "10:14:01",
            "level": "WARN",
            "service": "node-health",
            "message": "load average 1.97 on 1 CPU"
          },
          {
            "timestamp": "10:14:31",
            "level": "WARN",
            "service": "node-health",
            "message": "CPU user time 99 percent for 60 seconds"
          },
          {
            "timestamp": "10:15:02",
            "level": "ERROR",
            "service": "reindex-api",
            "message": "heartbeat missing from index queue worker for 120 seconds"
          },
          {
            "timestamp": "10:15:10",
            "level": "INFO",
            "service": "reindex-api",
            "message": "GET /search p95 latency 8.4 s"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "A worker script is in a busy loop with no sleep and no blocking call, so it consumes the only CPU. Stop it with SIGTERM and record its PID.",
          "correct": true,
          "feedback": "Correct: ps shows one process using nearly all of the CPU, and it is the worker script."
        },
        {
          "id": "rc-2",
          "description": "Memory pressure is causing swap thrashing, which shows up as high CPU.",
          "correct": false,
          "feedback": "free shows plenty of memory and no swap activity."
        },
        {
          "id": "rc-3",
          "description": "A cron job started too many copies of the reindex task.",
          "correct": false,
          "feedback": "This host has no cron daemon, and no crontab entry starts the worker."
        },
        {
          "id": "rc-4",
          "description": "A cgroup CPU quota is set too low, so the reindex job is throttled.",
          "correct": false,
          "feedback": "A throttled job waits and uses little CPU. This process is using the CPU itself."
        }
      ],
      "hints": [
        "Start with the processes that use the most CPU. ps -eo pid,pcpu,args --sort=-pcpu | head -n 5 is enough.",
        "Look at the args column. The offender is a shell script under /workspace/bin, and it is not doing any useful work.",
        "Write the PID into /workspace/answer.txt first, then send SIGTERM to that PID with kill -TERM."
      ],
      "task": "Stop the runaway worker.sh process with SIGTERM. Then write the PID it had before you stopped it, and nothing else, into /workspace/answer.txt. No worker.sh process may be running at the end.",
      "setup": "cd /workspace || exit 1\npkill -f 'worker[.]sh' 2>/dev/null\nmkdir -p bin\ncat > bin/worker.sh <<'EOF'\n#!/bin/bash\n# worker.sh: reindex worker, polls the index queue\nwhile :; do :; done\nEOF\nchmod 755 bin/worker.sh\nnohup bash bin/worker.sh >/dev/null 2>&1 &\necho $! > /tmp/.worker.pid\n",
      "check": "cd /workspace || exit 1\nif pgrep -f 'worker[.]sh' >/dev/null 2>&1; then echo \"the worker loop is still running\"; exit 1; fi\nwant=$(tr -d '[:space:]' < /tmp/.worker.pid 2>/dev/null)\n[ -n \"$want\" ] || { echo \"cannot verify the worker PID, setup state is missing\"; exit 1; }\ngot=$(tr -d '[:space:]' < /workspace/answer.txt 2>/dev/null)\n[ \"$got\" = \"$want\" ] || { echo \"answer.txt does not hold the worker PID\"; exit 1; }\nexit 0\n",
      "postmortem": "The worker host sat at 100 percent CPU, the reindex queue stopped sending heartbeats, and search latency went past eight seconds. A script under /workspace/bin was running a loop with no sleep and no exit condition, so it took the only CPU. Sorting ps by CPU named it at once, and a SIGTERM stopped it cleanly. The PID was written to answer.txt so the incident could be traced later. The habit: any loop in a long-running script needs a sleep, a blocking read, or a clear exit. Monitoring should alert on sustained CPU per process, because load average alone says the machine is busy but does not say who is busy."
    },
    {
      "id": "chal-04-bashrc-path-overwrite",
      "title": "New shells cannot find ls after a PATH edit",
      "subtitle": "The CI job step that runs ls fails with command not found, and the next steps are skipped.",
      "summary": "A startup file assigned PATH without the old value; prepend to PATH instead of replacing it and test with a fresh shell started in a clean environment.",
      "severity": "SEV-3",
      "difficulty": "easy",
      "category": "Shell & environment",
      "trackId": "track-3",
      "xp": 100,
      "estimatedMinutes": 10,
      "relatedSlugs": [
        "how-path-lookup-works",
        "startup-files-bashrc-profile",
        "shell-vs-environment-variables"
      ],
      "symptoms": [
        "Steps that run ls in a new shell fail with command not found.",
        "Existing sessions still work, so the failure looks intermittent.",
        "The only recent change was a line added to the workspace shell setup."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "08:05:12",
            "level": "ERROR",
            "service": "ci-runner",
            "message": "step 2 failed: ls: command not found"
          },
          {
            "timestamp": "08:05:12",
            "level": "WARN",
            "service": "ci-runner",
            "message": "step 3 skipped because step 2 failed"
          },
          {
            "timestamp": "08:05:13",
            "level": "INFO",
            "service": "ci-runner",
            "message": "sourcing /workspace/.bashrc for interactive step shells"
          },
          {
            "timestamp": "08:05:20",
            "level": "ERROR",
            "service": "ci-runner",
            "message": "job build-7741 finished with status failed"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The line in .bashrc sets PATH to /workspace/bin alone, so new interactive shells lose /bin and /usr/bin. Prepend /workspace/bin to the existing PATH instead.",
          "correct": true,
          "feedback": "Correct: the assignment drops the system directories, and ls lives in one of them."
        },
        {
          "id": "rc-2",
          "description": "The ls binary in /workspace/bin is a broken shim that shadows the system ls.",
          "correct": false,
          "feedback": "There is no ls in /workspace/bin, so nothing is shadowing the system command."
        },
        {
          "id": "rc-3",
          "description": "The deploy script is not executable, so the shell cannot find deploy.",
          "correct": false,
          "feedback": "deploy is mode 755 and runs fine. The failing command in the log is ls."
        },
        {
          "id": "rc-4",
          "description": "/etc/profile unsets PATH for non-login shells.",
          "correct": false,
          "feedback": "The shell reads .bashrc, and the PATH assignment there is what removes /bin."
        }
      ],
      "hints": [
        "Run env -i HOME=/workspace PATH=/usr/bin:/bin bash -ic 'echo $PATH' and compare the output with a normal PATH.",
        "Open /workspace/.bashrc and find the line that assigns PATH.",
        "Keep the existing value by prepending: export PATH=\"/workspace/bin:$PATH\". Then check with bash -ic 'command -v ls deploy'."
      ],
      "task": "Edit /workspace/.bashrc so its PATH line prepends /workspace/bin to the existing PATH instead of replacing it. A new shell started with bash -ic must then find both ls and deploy.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin\nprintf '#!/bin/sh\\necho \"deploy: release 2026.12.05.1 ok\"\\n' > bin/deploy\nchmod 755 bin/deploy\ncat > .bashrc <<'EOF'\n# workspace shell setup\nexport PATH=/workspace/bin\nalias ll='ls -la'\nEOF\n",
      "check": "cd /workspace || exit 1\nif env -i HOME=/workspace PATH=/usr/local/bin:/usr/bin:/bin bash -ic 'command -v ls && command -v deploy' >/dev/null 2>&1; then\n  exit 0\nfi\necho \"a new interactive shell still cannot find ls or deploy\"\nexit 1\n",
      "postmortem": "After the workspace image was updated, every new shell reported that ls was not found, and the CI step that ran ls failed. The cause was one line in .bashrc that assigned PATH to a single directory, which removed /bin and /usr/bin for every new interactive shell. Existing sessions kept working because they had the old PATH, which made the failure look intermittent. The fix is to prepend the new directory to the inherited value, so the system directories stay on the path. The habit: test changes to startup files by starting a fresh shell in a clean environment, for example with env -i, and never assign PATH without including the old value."
    },
    {
      "id": "chal-05-chmod-lockout",
      "title": "Project unreadable after a recursive chmod",
      "subtitle": "The build stage fails with Permission denied on the first cd, even though the files are present.",
      "summary": "A recursive chmod 644 cleared execute bits on directories and scripts; restore 755 on directories and *.sh files and verify with find -perm.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Permissions",
      "trackId": "track-3",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "reading-permission-bits",
        "chmod-symbolic-and-octal",
        "directory-permissions"
      ],
      "symptoms": [
        "The build stage fails immediately with Permission denied, although the files exist.",
        "ls shows the file names under project, but cd into any subdirectory fails.",
        "The last change was a single chmod meant to fix one README file."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "16:20:44",
            "level": "ERROR",
            "service": "build-runner",
            "message": "cd: project/scripts: Permission denied"
          },
          {
            "timestamp": "16:20:44",
            "level": "ERROR",
            "service": "build-runner",
            "message": "./project/scripts/build.sh: Permission denied"
          },
          {
            "timestamp": "16:20:45",
            "level": "WARN",
            "service": "build-runner",
            "message": "cannot list project/src"
          },
          {
            "timestamp": "16:20:45",
            "level": "ERROR",
            "service": "build-runner",
            "message": "stage build failed with exit 126"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "A recursive chmod 644 removed the execute bit from directories and scripts. Restore 755 on the directories and on *.sh files.",
          "correct": true,
          "feedback": "Correct: directories need x to be entered and scripts need x to run, and both were cleared."
        },
        {
          "id": "rc-2",
          "description": "The project is mounted noexec, so scripts cannot run.",
          "correct": false,
          "feedback": "A noexec mount would block running scripts, but it would not stop cd into a directory, and the directory mode does."
        },
        {
          "id": "rc-3",
          "description": "The project files were re-owned to root by a backup restore.",
          "correct": false,
          "feedback": "The owner is still user, and the errors are about mode bits, not ownership."
        },
        {
          "id": "rc-4",
          "description": "The umask was set to 777 for new files.",
          "correct": false,
          "feedback": "umask only affects files created after it changes, and these files were modified by chmod."
        }
      ],
      "hints": [
        "Try cd project/scripts and ls -l project. Which one fails, and what does the error say?",
        "Compare the mode of a directory with what you expect. find project -type d ! -perm 755 lists the directories that are wrong.",
        "Directories need the x bit to be entered. Restore 755 on directories and on *.sh files, then run the check again."
      ],
      "task": "Make every directory under /workspace/project mode 755, and every *.sh file under it mode 755. Other files can keep their current modes.",
      "setup": "cd /workspace || exit 1\nchmod -R 755 project 2>/dev/null\nrm -rf project\nmkdir -p project/src project/scripts project/bin\necho 'alpha' > project/src/main.txt\nprintf '#!/bin/sh\\necho build\\n' > project/scripts/build.sh\nprintf '#!/bin/sh\\necho test\\n' > project/scripts/test.sh\nprintf '#!/bin/sh\\necho release\\n' > project/bin/release.sh\necho '# project' > project/README.md\nfind project -type f -exec chmod 644 {} +\nfind project -depth -type d -exec chmod 644 {} +\n",
      "check": "cd /workspace || exit 1\n[ \"$(find project -type d -perm 755 2>/dev/null | wc -l)\" -ge 4 ] || { echo \"not every directory under project is mode 755\"; exit 1; }\n[ -z \"$(find project -type d ! -perm 755 2>/dev/null)\" ] || { echo \"some directories under project are not mode 755\"; exit 1; }\n[ \"$(find project -type f -name '*.sh' -perm 755 2>/dev/null | wc -l)\" -ge 3 ] || { echo \"scripts under project are missing or not mode 755\"; exit 1; }\n[ -z \"$(find project -type f -name '*.sh' ! -perm 755 2>/dev/null)\" ] || { echo \"some *.sh files under project are not mode 755\"; exit 1; }\nexit 0\n",
      "postmortem": "A recursive chmod was run on the project directory to fix the mode of one README file. It set 644 on every entry, including directories and scripts. A directory without execute permission cannot be entered or searched, and a script without it cannot run, so the build stopped with Permission denied at the first cd. The repair was to restore 755 on directories and on *.sh files, and the mode of the top directory had to come back first so the rest could be found. The habit: when changing modes in bulk, separate directories from files, use chmod X or find with -type, and verify the result with find -perm before running anything."
    },
    {
      "id": "chal-06-zombie-parent",
      "title": "Zombie processes piling up under one parent",
      "subtitle": "The host agent reports the process table filling up with Z-state processes, and the nightly sync cannot start new workers.",
      "summary": "Zombies are exited children that the parent never waited for; kill the parent, not the zombies, and the children are reaped by init.",
      "severity": "SEV-2",
      "difficulty": "hard",
      "category": "Processes",
      "trackId": "track-2",
      "xp": 200,
      "estimatedMinutes": 20,
      "relatedSlugs": [
        "zombies-and-orphans",
        "fork-exec-and-wait",
        "what-is-a-process"
      ],
      "symptoms": [
        "ps shows hundreds of processes in state Z, all started from one command.",
        "kill -9 has no effect on the zombies, and the count keeps rising.",
        "The nightly sync cannot start new workers and the host agent keeps warning about the process count."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "11:30:02",
            "level": "WARN",
            "service": "host-agent",
            "message": "zombie process count 112, threshold 100"
          },
          {
            "timestamp": "11:33:10",
            "level": "WARN",
            "service": "host-agent",
            "message": "zombie process count 214, threshold 100"
          },
          {
            "timestamp": "11:35:41",
            "level": "ERROR",
            "service": "nightly-sync",
            "message": "no worker slots available, job queue stalled"
          },
          {
            "timestamp": "11:35:41",
            "level": "INFO",
            "service": "nightly-sync",
            "message": "retrying in 60 s"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "A parent process starts children and never waits for them, so exited children stay as zombies. Kill the parent; its children are then reparented to init and reaped.",
          "correct": true,
          "feedback": "Correct: zombies are exit records held for a parent that never collects them."
        },
        {
          "id": "rc-2",
          "description": "The host has run out of memory, and zombies are a symptom of swapping.",
          "correct": false,
          "feedback": "free shows plenty of memory, and a zombie holds only a process table entry."
        },
        {
          "id": "rc-3",
          "description": "The nightly cron job is running duplicate copies of the sync.",
          "correct": false,
          "feedback": "This host has no cron daemon, and no crontab entry starts these processes."
        },
        {
          "id": "rc-4",
          "description": "The zombies are stuck in uninterruptible I/O on a stalled NFS mount.",
          "correct": false,
          "feedback": "Stuck I/O shows state D, not Z, and this host has no network mount."
        }
      ],
      "hints": [
        "ps -eo pid,ppid,stat,args lists processes with their parents. Look at the rows with stat Z and at their PPID column.",
        "A zombie cannot be killed, and kill -9 does nothing to it. Only its parent can collect its exit status.",
        "Find the parent PID that all the zombies share and send it SIGTERM. Do not spend time on the zombies themselves."
      ],
      "task": "Kill the parent process that owns the zombie children, using SIGTERM. At the end that parent must be gone, and none of its children may be in state Z.",
      "setup": "cd /workspace || exit 1\npkill -f 'spawner[.]awk' 2>/dev/null\nmkdir -p bin\ncat > bin/spawner.awk <<'EOF'\n# spawner.awk: nightly reindex job launcher, starts one job per second\nBEGIN {\n  n = 0\n  while (1) {\n    n++\n    cmd = \"exit 0 # job \" n\n    cmd | getline line\n    system(\"sleep 1\")\n  }\n}\nEOF\nnohup gawk -f bin/spawner.awk >/dev/null 2>&1 &\necho $! > /tmp/.spawner.pid\n",
      "check": "cd /workspace || exit 1\npid=$(tr -d '[:space:]' < /tmp/.spawner.pid 2>/dev/null)\n[ -n \"$pid\" ] || { echo \"cannot find the parent PID record, rerun setup\"; exit 1; }\nst=$(sed -n 's/^State:[[:space:]]*\\([A-Za-z]\\).*/\\1/p' \"/proc/$pid/status\" 2>/dev/null)\nif [ -n \"$st\" ] && [ \"$st\" != Z ]; then echo \"the parent process is still running\"; exit 1; fi\nif ps -eo ppid,stat 2>/dev/null | awk -v p=\"$pid\" '$1 == p && $2 ~ /^Z/ { found = 1 } END { exit !found }'; then\n  echo \"zombie children are still attached to the parent\"\n  exit 1\nfi\nexit 0\n",
      "postmortem": "The build host showed more than 200 processes in state Z, and the nightly sync could not start new workers. Zombies are finished children whose exit status has not been collected. They cannot be killed, because only the parent can call wait. The parent was a small awk launcher that started a job every second and never collected them. ps with the PPID column pointed to one process, and killing that parent let init reap the children. The habit: any program that spawns children must wait for them or reap them. When zombies appear, look at their parent instead of trying to kill the zombies."
    },
    {
      "id": "chal-07-set-e-silent-exit",
      "title": "Deploy exits silently halfway through",
      "subtitle": "The nightly deploy stops with exit status 1 and no message, so the release gate marks the release as not deployed.",
      "summary": "Under set -e a grep -c with zero matches ends the script; keep set -e and make the zero-count case explicit with || true.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Scripting",
      "trackId": "track-4",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "errexit-nounset-pipefail",
        "when-set-e-does-not-exit",
        "exit-codes-and-logical-operators"
      ],
      "symptoms": [
        "deploy.sh stops after the line that checks release.log and prints nothing more.",
        "The exit status is 1, but there is no error message anywhere.",
        "release.log has no ERROR lines, so the script should have passed."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "15:12:01",
            "level": "INFO",
            "service": "deploy.sh",
            "message": "starting release 2026.12.05.1"
          },
          {
            "timestamp": "15:12:01",
            "level": "INFO",
            "service": "deploy.sh",
            "message": "checking release.log"
          },
          {
            "timestamp": "15:12:01",
            "level": "ERROR",
            "service": "deploy.sh",
            "message": "exited with status 1 before writing deploy.done"
          },
          {
            "timestamp": "15:12:02",
            "level": "WARN",
            "service": "release-gate",
            "message": "deploy.done missing, release marked as not deployed"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "grep -c exits with 1 when it counts zero matches, and set -e ends the script when that command substitution fails. Keep set -e and make the zero-count case explicit, for example with || true.",
          "correct": true,
          "feedback": "Correct: the script exited on a command that was expected to return 1 when there were no errors."
        },
        {
          "id": "rc-2",
          "description": "release.log is corrupt and contains binary data that stops grep.",
          "correct": false,
          "feedback": "The log is plain text, and grep reads it without problems."
        },
        {
          "id": "rc-3",
          "description": "set -u stopped the script on an unset variable.",
          "correct": false,
          "feedback": "set -u prints an unbound variable error, and this run printed nothing."
        },
        {
          "id": "rc-4",
          "description": "The shebang points at sh, which does not support the script.",
          "correct": false,
          "feedback": "The shebang says bash, and the script runs under bash, so the shell is not the problem."
        }
      ],
      "hints": [
        "Run bash -x deploy.sh. The last line printed before the exit is the one that failed.",
        "Check the exit status of the counting command by hand: grep -c ERROR release.log; echo $?",
        "A grep with zero matches exits 1, which set -e treats as a failure. Keep set -e and add || true to the counting line."
      ],
      "task": "Make /workspace/deploy.sh finish with exit status 0 and create /workspace/deploy.done, running it from /workspace with bash deploy.sh. The script must still start with set -e.",
      "setup": "cd /workspace || exit 1\nprintf 'INFO release 2026.12.05.1 build started\\nINFO release artifacts uploaded: 14\\nINFO release manifest validated\\n' > release.log\nrm -f deploy.done\ncat > deploy.sh <<'EOF'\n#!/bin/bash\nset -euo pipefail\ncd /workspace\necho \"deploy: starting release 2026.12.05.1\"\necho \"deploy: checking release.log\"\nerrors=$(grep -c 'ERROR' release.log)\necho \"deploy: $errors error lines in release.log\"\n[ \"$errors\" -eq 0 ] || { echo \"deploy: aborting, errors found\"; exit 1; }\necho \"deploy: ok\" > deploy.done\necho \"deploy: done\"\nEOF\nchmod 755 deploy.sh\n",
      "check": "cd /workspace || exit 1\ngrep -Eq '^set -[a-zA-Z]*e' deploy.sh 2>/dev/null || { echo \"deploy.sh no longer uses set -e\"; exit 1; }\nrm -f deploy.done\nbash deploy.sh >/dev/null 2>&1 || { echo \"deploy.sh still exits non-zero\"; exit 1; }\n[ -f deploy.done ] || { echo \"deploy.sh exited 0 but deploy.done is missing\"; exit 1; }\nexit 0\n",
      "postmortem": "The nightly deploy stopped halfway with exit status 1 and no message, so the release gate recorded the release as not deployed. The script used set -e, and a grep -c that counted zero matches returned 1 inside a command substitution, which ended the script before the next echo ran. Adding || true to the counting line kept set -e in place and let the zero-count case pass through as a normal result. The habit: under set -e, any command that can legitimately return non-zero, including grep with no matches, needs an explicit answer. bash -x shows the last line that ran, which is the fastest way to find it."
    },
    {
      "id": "chal-08-unquoted-rm-glob",
      "title": "Cleanup deleted the wrong directory",
      "subtitle": "The compile step fails because build/src is gone, although cleanup.sh reported success.",
      "summary": "An unquoted expansion containing a space is split into two words before the glob applies, so rm -rf deletes the wrong path; quote the expansion and test on a scratch copy first.",
      "severity": "SEV-1",
      "difficulty": "hard",
      "category": "Scripting",
      "trackId": "track-4",
      "xp": 200,
      "estimatedMinutes": 20,
      "relatedSlugs": [
        "word-splitting-and-ifs",
        "variable-and-parameter-expansion",
        "deleting-safely-with-rm"
      ],
      "symptoms": [
        "The compile step fails because build/src no longer exists.",
        "cleanup.sh finishes without an error and prints a normal done line.",
        "Only build output was supposed to be removed, but the build sources disappeared too."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "12:48:03",
            "level": "INFO",
            "service": "ci-runner",
            "message": "step cleanup started, running cleanup.sh"
          },
          {
            "timestamp": "12:48:03",
            "level": "WARN",
            "service": "ci-runner",
            "message": "build/ directory no longer present"
          },
          {
            "timestamp": "12:48:09",
            "level": "ERROR",
            "service": "ci-runner",
            "message": "compile failed: build/src/main.c not found"
          },
          {
            "timestamp": "12:48:09",
            "level": "ERROR",
            "service": "ci-runner",
            "message": "job 8812 failed at step compile"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "TARGET contains a space and $TARGET/* is unquoted, so the shell splits the word and rm receives build and output/* as arguments. Quote the expansion.",
          "correct": true,
          "feedback": "Correct: word splitting happens before rm sees the arguments, so build was deleted."
        },
        {
          "id": "rc-2",
          "description": "build output is a symlink to build, so rm follows it and deletes the target.",
          "correct": false,
          "feedback": "No symlink exists here. Both names are real directories."
        },
        {
          "id": "rc-3",
          "description": "The glob ran before TARGET was assigned, so it matched the wrong directory.",
          "correct": false,
          "feedback": "TARGET is assigned on the line before rm, and the glob expands after that."
        },
        {
          "id": "rc-4",
          "description": "cleanup.sh has no shebang, so sh ran it with a different rm.",
          "correct": false,
          "feedback": "The file starts with a bash shebang and runs under bash, and the rm command is the same either way."
        }
      ],
      "hints": [
        "Run bash -x cleanup.sh in a scratch copy and read the rm line it builds. It does not match what the comment says.",
        "Work out how the shell splits the value of TARGET before it applies the glob.",
        "Quote the expansion so the whole value is one word: rm -rf \"$TARGET\"/*"
      ],
      "task": "Fix /workspace/cleanup.sh so that running it empties only the directory named build output, and leaves the build directory and its files untouched. The build output directory itself may remain.",
      "setup": "cd /workspace || exit 1\nrm -rf \"build output\" build cleanup.sh\nmkdir -p \"build output/obj\" build/src\necho 'obj' > \"build output/obj/a.o\"\necho 'stale' > \"build output/b.o\"\necho 'int main(void) { return 0; }' > build/src/main.c\necho 'keep' > build/keep.txt\ncat > cleanup.sh <<'EOF'\n#!/bin/bash\n# cleanup.sh: empty the build output directory before a fresh compile\nTARGET=\"build output\"\necho \"cleanup: emptying $TARGET\"\nrm -rf $TARGET/*\necho \"cleanup: done\"\nEOF\nchmod 755 cleanup.sh\n",
      "check": "cd /workspace || exit 1\n[ -f cleanup.sh ] || { echo \"cleanup.sh is missing\"; exit 1; }\nd=$(mktemp -d /tmp/chal08.XXXXXX) || { echo \"cannot create a scratch directory\"; exit 1; }\nmkdir -p \"$d/build output/obj\" \"$d/build/src\"\necho x > \"$d/build output/obj/a.o\"\necho x > \"$d/build output/b.o\"\necho x > \"$d/build/src/main.c\"\necho x > \"$d/build/keep.txt\"\n(cd \"$d\" && bash /workspace/cleanup.sh) >/dev/null 2>&1\nok=0\n[ -f \"$d/build/src/main.c\" ] && [ -f \"$d/build/keep.txt\" ] || ok=1\n[ -z \"$(ls -A \"$d/build output\" 2>/dev/null)\" ] || ok=1\nrm -rf \"$d\"\n[ \"$ok\" -eq 0 ] || { echo \"cleanup.sh removes build files or leaves build output behind\"; exit 1; }\nexit 0\n",
      "postmortem": "A cleanup job meant to empty build output also removed the build directory and its sources, so the compile step failed the next morning. The variable TARGET contained a space, and the unquoted $TARGET/* was split into two words before glob expansion, so rm received build and output/* as its arguments. Quoting the expansion made the whole path one word, and the scratch-copy test confirmed the fix. The habit: quote every variable used in a path, test destructive scripts on a scratch copy with bash -x first, and avoid patterns when a plain path will do."
    },
    {
      "id": "chal-09-crlf-script",
      "title": "Script fails with a carriage return error",
      "subtitle": "report.sh fails on its first blank line with a command not found error that names a carriage return.",
      "summary": "Windows editors save CRLF line endings, so every line ends in a carriage return that bash treats as part of the command; strip the CRs and check with cat -A.",
      "severity": "SEV-3",
      "difficulty": "easy",
      "category": "Scripting",
      "trackId": "track-4",
      "xp": 100,
      "estimatedMinutes": 10,
      "relatedSlugs": [
        "encodings-utf8-and-line-endings",
        "inspecting-files-file-od-hexdump",
        "first-script-and-shebang"
      ],
      "symptoms": [
        "report.sh fails on a blank line with a command not found error that names a carriage return.",
        "The file opens in an editor and looks identical to the version that works.",
        "The script was edited on a Windows laptop and copied to this host."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "07:55:10",
            "level": "INFO",
            "service": "nightly-report",
            "message": "starting report.sh"
          },
          {
            "timestamp": "07:55:10",
            "level": "ERROR",
            "service": "nightly-report",
            "message": "$'\r': command not found"
          },
          {
            "timestamp": "07:55:10",
            "level": "ERROR",
            "service": "nightly-report",
            "message": "report.sh exited with status 127"
          },
          {
            "timestamp": "07:55:11",
            "level": "WARN",
            "service": "nightly-report",
            "message": "report not generated, retrying tomorrow"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The file was saved with CRLF line endings on Windows, so each line ends in a carriage return that bash treats as part of the command. Strip the carriage returns.",
          "correct": true,
          "feedback": "Correct: cat -A shows the ^M at the end of each line, which is the carriage return."
        },
        {
          "id": "rc-2",
          "description": "The file lost its execute bit when it was copied.",
          "correct": false,
          "feedback": "A missing execute bit gives Permission denied, and the script runs when called with bash."
        },
        {
          "id": "rc-3",
          "description": "bash 5.3 no longer accepts empty lines in scripts.",
          "correct": false,
          "feedback": "Empty lines are valid. The problem is the carriage return that makes an empty line non-empty."
        },
        {
          "id": "rc-4",
          "description": "The shebang points to /bin/bash, which is not installed.",
          "correct": false,
          "feedback": "bash is installed, and the error names a character in the file, not a missing interpreter."
        }
      ],
      "hints": [
        "Run cat -A report.sh. Lines that end in ^M$ contain a carriage return.",
        "Remove the carriage return from every line. The commands themselves are fine.",
        "sed -i 's/\\r$//' report.sh, then run bash report.sh to confirm it exits 0."
      ],
      "task": "Remove the carriage return characters from /workspace/report.sh so the file has none, then make sure bash report.sh exits with status 0.",
      "setup": "cd /workspace || exit 1\ncat > report.sh <<'EOF'\n#!/bin/bash\nset -e\n\nfor name in alpha beta gamma; do\n  echo \"report: $name ok\"\ndone\n\necho \"report: done\"\nEOF\nsed -i 's/$/\\r/' report.sh\nchmod 755 report.sh\n",
      "check": "cd /workspace || exit 1\n[ -f report.sh ] || { echo \"report.sh is missing\"; exit 1; }\nif grep -q \"$(printf '\\r')\" report.sh; then echo \"report.sh still has carriage return characters\"; exit 1; fi\nbash report.sh >/dev/null 2>&1 || { echo \"report.sh still fails when run\"; exit 1; }\nexit 0\n",
      "postmortem": "A script edited on a Windows laptop and copied to the Linux host failed on its first blank line with a carriage return command not found error. Windows editors save CRLF line endings, so every line ended in an extra carriage return that bash treated as part of the command. cat -A made the cause visible at once, and stripping the carriage returns with sed fixed it. The habit: keep repository files on LF line endings with a .gitattributes file or an editor setting, and check new scripts with cat -A or a CRLF check in CI before they are copied to a host."
    },
    {
      "id": "chal-10-port-8080-stale-nc",
      "title": "Service cannot bind port 8080",
      "subtitle": "The supervisor keeps restarting serve.sh, and the healthcheck on 127.0.0.1:8080 times out.",
      "summary": "A leftover nc listener owned the port; find the owner with ss -ltnp, stop it, then start the real service.",
      "severity": "SEV-1",
      "difficulty": "medium",
      "category": "Networking",
      "trackId": "track-5",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "sockets-and-ports-with-ss",
        "raw-tcp-with-netcat",
        "signals-and-kill"
      ],
      "symptoms": [
        "The healthcheck on 127.0.0.1:8080 times out, and the supervisor keeps restarting serve.sh.",
        "The bind error says address already in use.",
        "No recent changes were made to the service itself."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "17:40:02",
            "level": "ERROR",
            "service": "svc-supervisor",
            "message": "serve.sh exited: bind 127.0.0.1:8080: Address already in use"
          },
          {
            "timestamp": "17:40:05",
            "level": "WARN",
            "service": "svc-supervisor",
            "message": "restart attempt 3 of 5 failed with the same error"
          },
          {
            "timestamp": "17:40:20",
            "level": "ERROR",
            "service": "healthcheck",
            "message": "GET http://127.0.0.1:8080/ timed out after 5 s"
          },
          {
            "timestamp": "17:40:21",
            "level": "INFO",
            "service": "svc-supervisor",
            "message": "backing off, next restart in 30 s"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "A netcat listener left over from a manual debugging session still holds 127.0.0.1:8080, so the new bind fails. Find its PID with ss -ltnp, stop it, then start serve.sh.",
          "correct": true,
          "feedback": "Correct: the bind error means another socket owns the port, and ss names the owner."
        },
        {
          "id": "rc-2",
          "description": "The iptables rules block port 8080, so the service cannot listen.",
          "correct": false,
          "feedback": "A firewall rule would not produce address already in use. The bind fails before any traffic is filtered."
        },
        {
          "id": "rc-3",
          "description": "The service is configured for IPv6 only, so it cannot bind the IPv4 loopback address.",
          "correct": false,
          "feedback": "serve.sh binds 127.0.0.1 explicitly, and the error is about the port being taken."
        },
        {
          "id": "rc-4",
          "description": "The disk is full, so the socket cannot be created.",
          "correct": false,
          "feedback": "Sockets do not use disk space, and the error would name no space left on device."
        }
      ],
      "hints": [
        "The error says address already in use. Something else already owns the port. Find out who is listening.",
        "ss -ltnp lists listening sockets with the owning process name and PID.",
        "The owner is an nc started by hand. Kill that PID, then start bin/serve.sh in the background with nohup."
      ],
      "task": "Stop the stale nc listener that holds 127.0.0.1:8080, then start /workspace/bin/serve.sh in the background. At the end serve.sh must be running and port 8080 must be listening, with no leftover nc listener.",
      "setup": "cd /workspace || exit 1\npkill -f 'serve[.]sh' 2>/dev/null\npkill -f 'nc -l -s 127[.]0[.]0[.]1 -p 8080' 2>/dev/null\nmkdir -p bin\ncat > bin/serve.sh <<'EOF'\n#!/bin/sh\n# serve.sh: status endpoint on 127.0.0.1:8080\necho \"serve: listening on 127.0.0.1:8080\"\nwhile :; do\n  printf 'HTTP/1.0 200 OK\\r\\n\\r\\nok\\n' | nc -l -s 127.0.0.1 -p 8080 >/dev/null 2>&1 || sleep 1\ndone\nEOF\nchmod 755 bin/serve.sh\nnohup nc -l -s 127.0.0.1 -p 8080 >/dev/null 2>&1 &\necho $! > /tmp/.stale-nc.pid\nsleep 0.3\n",
      "check": "cd /workspace || exit 1\npid=$(tr -d '[:space:]' < /tmp/.stale-nc.pid 2>/dev/null)\nif [ -n \"$pid\" ]; then\n  st=$(sed -n 's/^State:[[:space:]]*\\([A-Za-z]\\).*/\\1/p' \"/proc/$pid/status\" 2>/dev/null)\n  if [ -n \"$st\" ] && [ \"$st\" != Z ]; then echo \"an old listener still holds port 8080\"; exit 1; fi\nfi\npgrep -f 'serve[.]sh' >/dev/null 2>&1 || { echo \"the service script is not running\"; exit 1; }\nss -ltn 2>/dev/null | grep -q ':8080 ' || { echo \"nothing is listening on port 8080\"; exit 1; }\nexit 0\n",
      "postmortem": "The service supervisor could not bind 127.0.0.1:8080, so it restarted serve.sh over and over and the healthcheck timed out. A netcat listener left over from a debugging session still held the port, so each new bind failed with address already in use. ss -ltnp showed the owning process and its PID, and killing that PID let the real service start. The habit: when a bind fails, check the port owner with ss -ltnp before changing firewalls or service configuration, and stop temporary listeners when a debugging session ends."
    },
    {
      "id": "chal-11-dead-cron-job",
      "title": "Dead cron job: nothing ran for three nights",
      "subtitle": "The nightly log archive has not been written since Tuesday, and cron mail shows rotate-logs: not found.",
      "summary": "Cron runs with a minimal PATH and treats an unescaped percent sign as a newline, so the entry needs an absolute path or a PATH line plus escaped percent signs.",
      "severity": "SEV-3",
      "difficulty": "easy",
      "category": "Scheduling",
      "trackId": "track-4",
      "xp": 100,
      "estimatedMinutes": 12,
      "relatedSlugs": [
        "scheduling-with-cron",
        "crontab-syntax-and-pitfalls",
        "how-path-lookup-works"
      ],
      "symptoms": [
        "The archive for /workspace/logs/app.log has not been written for three nights.",
        "The cron mail for the user has one line: sh: rotate-logs: not found.",
        "Running the same command by hand in a shell works, so the script itself looks fine."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "03:00:00",
            "level": "INFO",
            "service": "crond",
            "message": "(user) CMD (rotate-logs /workspace/logs/app.log /workspace/logs/archive-$(date +)"
          },
          {
            "timestamp": "03:00:00",
            "level": "ERROR",
            "service": "crond",
            "message": "sh: rotate-logs: not found"
          },
          {
            "timestamp": "03:05:00",
            "level": "WARN",
            "service": "crond",
            "message": "job rotate-logs exited with status 127 on 3 consecutive nights"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "Cron runs the line with PATH=/usr/bin:/bin, which does not include /workspace/bin, and the unescaped percent sign was read as a newline, so the command was cut short.",
          "correct": true,
          "feedback": "Correct: cron uses a minimal environment, and a percent sign in a crontab entry is special."
        },
        {
          "id": "rc-2",
          "description": "The rotate-logs script has a bug in its date handling and fails only when cron runs it.",
          "correct": false,
          "feedback": "The same arguments succeed when run by hand, so the script is not the problem."
        },
        {
          "id": "rc-3",
          "description": "The logs directory is not writable by the cron user.",
          "correct": false,
          "feedback": "The error is sh: rotate-logs: not found, so the script never started and never reached the directory."
        },
        {
          "id": "rc-4",
          "description": "The crontab file has the wrong ownership, so cron ignores the entry.",
          "correct": false,
          "feedback": "Cron did load the entry, since it appears in the log; the failure is in the command text."
        }
      ],
      "hints": [
        "Copy the command from crontab.txt and run it with env -i PATH=/usr/bin:/bin sh -c to see what cron sees.",
        "In a crontab, an unescaped percent sign turns the rest of the line into standard input for the command. Look at the date part.",
        "Use an absolute path such as /workspace/bin/rotate-logs, or add a PATH= line that includes /workspace/bin, and write date +\\%F."
      ],
      "task": "Edit /workspace/crontab.txt so the rotate-logs entry works under cron's minimal environment. Either use the absolute path /workspace/bin/rotate-logs or add a PATH= line that includes /workspace/bin, and escape every percent sign in the command with a backslash. The check runs the command with env -i, using the PATH from your file (or /usr/bin:/bin if there is none), and expects it to succeed.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin logs\ncat > bin/rotate-logs <<'EOF'\n#!/bin/sh\n# usage: rotate-logs SRC DEST\n[ -f \"$1\" ] || { echo \"rotate-logs: no such file: $1\" >&2; exit 1; }\ncp \"$1\" \"$2\"\nEOF\nchmod +x bin/rotate-logs\n[ -f logs/app.log ] || echo 'app started' > logs/app.log\ncat > crontab.txt <<'EOF'\n# user crontab, read by crond on the old host\n0 3 * * * rotate-logs /workspace/logs/app.log /workspace/logs/archive-$(date +%F).log\nEOF\n",
      "check": "cd /workspace || exit 1\n[ -f crontab.txt ] || { echo \"crontab.txt is missing\"; exit 1; }\nline=$(grep -v '^[[:space:]]*#' crontab.txt | grep 'rotate-logs' | head -n 1)\n[ -n \"$line\" ] || { echo \"no rotate-logs entry in crontab.txt\"; exit 1; }\nif printf '%s\\n' \"$line\" | grep -q '[^\\\\]%'; then echo \"an unescaped percent sign still ends the command early\"; exit 1; fi\np=$(grep '^PATH=' crontab.txt | tail -n 1 | cut -d= -f2-)\n[ -n \"$p\" ] || p=/usr/bin:/bin\ncmd=$(printf '%s\\n' \"$line\" | sed -E 's/^([^ ]+ +){5}//' | sed 's/\\\\%/%/g')\nenv -i PATH=\"$p\" sh -c \"$cmd\" >/dev/null 2>&1 || { echo \"the command fails with cron's environment\"; exit 1; }\n",
      "postmortem": "Cron does not load your login environment. Its PATH is usually just /usr/bin:/bin, so a command that works in an interactive shell because it lives in a personal bin directory is reported as not found. The second problem was the date format. In a crontab, an unescaped percent sign is turned into a newline, so the date part was truncated and the entry was cut short. Nothing crashed and the mail went to a mailbox nobody reads, so the archive simply stopped appearing. The fix was an absolute path or an explicit PATH line, plus escaping percent signs with a backslash. The habit that prevents this is to test a scheduled line the way cron will run it, with env -i and the minimal PATH, before trusting it."
    },
    {
      "id": "chal-12-pipeline-hides-failure",
      "title": "Backup reports success with an empty archive",
      "subtitle": "The nightly backup logs backup ok every night, but the restore team finds the tarball contains no files.",
      "summary": "A pipeline reports the status of its last command, so a failing tar is hidden unless pipefail and errexit are set.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Scripting",
      "trackId": "track-5",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "pipes-and-pipelines",
        "errexit-nounset-pipefail",
        "archiving-with-tar"
      ],
      "symptoms": [
        "The backup job logs backup ok every night with exit status 0.",
        "A restore of /workspace/backups/projects.tar.gz lists no files.",
        "The backup file is much smaller than the previous night's."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "02:00:01",
            "level": "INFO",
            "service": "backup.sh",
            "message": "starting backup of /workspace/data/project"
          },
          {
            "timestamp": "02:00:01",
            "level": "ERROR",
            "service": "tar",
            "message": "tar: /workspace/data/project: Cannot stat: No such file or directory"
          },
          {
            "timestamp": "02:00:02",
            "level": "INFO",
            "service": "backup.sh",
            "message": "backup ok: /workspace/backups/projects.tar.gz"
          },
          {
            "timestamp": "02:00:02",
            "level": "WARN",
            "service": "backup.sh",
            "message": "archive size 41 bytes, previous run was 1.2 MB"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The pipeline status is the status of gzip, which succeeds, so the failure of tar is ignored. pipefail and errexit make the script see it.",
          "correct": true,
          "feedback": "Correct: without pipefail, a pipeline only reports its last command."
        },
        {
          "id": "rc-2",
          "description": "The backup directory /workspace/backups is full, so tar cannot write.",
          "correct": false,
          "feedback": "The archive is written and df shows free space, so the disk is not the cause."
        },
        {
          "id": "rc-3",
          "description": "gzip truncates the output file because the destination is read-only.",
          "correct": false,
          "feedback": "The destination is writable, and gzip reports no error when it writes its input."
        },
        {
          "id": "rc-4",
          "description": "This tar does not support writing an archive to standard output with -c and -f -.",
          "correct": false,
          "feedback": "GNU tar writes to standard output with -f -, and the same command works when the source exists."
        }
      ],
      "hints": [
        "Run the script with a directory that does not exist, then check its exit status with echo $?.",
        "Without pipefail, the exit status of a pipeline is the exit status of its last command.",
        "Add set -e and set -o pipefail near the top of bin/backup.sh, and set the default directory to /workspace/data/projects."
      ],
      "task": "Fix /workspace/bin/backup.sh so it exits non-zero when tar fails, and so its default source directory is /workspace/data/projects. The check runs it with a missing directory, which must exit non-zero. It then runs it with no argument, which must exit 0 and write /workspace/backups/projects.tar.gz that passes gzip -t and contains projects/a.txt.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin backups data/projects\necho 'alpha notes' > data/projects/a.txt\necho 'beta notes' > data/projects/b.txt\nrm -rf data/project\ncat > bin/backup.sh <<'EOF'\n#!/bin/bash\n# usage: backup.sh [SRC_DIR]\nsrc=\"${1:-/workspace/data/project}\"\ndest=/workspace/backups/projects.tar.gz\nmkdir -p /workspace/backups\ntar -cf - -C \"$(dirname \"$src\")\" \"$(basename \"$src\")\" | gzip > \"$dest\"\necho \"backup ok: $dest\"\nEOF\nchmod +x bin/backup.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/backup.sh ] || { echo \"bin/backup.sh is missing\"; exit 1; }\nbash bin/backup.sh /workspace/data/no-such-dir >/dev/null 2>&1 && { echo \"backup still reports success when the source directory is missing\"; exit 1; }\nbash bin/backup.sh >/dev/null 2>&1 || { echo \"backup of the default source directory fails\"; exit 1; }\ngzip -t backups/projects.tar.gz 2>/dev/null || { echo \"backups/projects.tar.gz is not a valid gzip file\"; exit 1; }\ntar -tzf backups/projects.tar.gz 2>/dev/null | grep -qx 'projects/a.txt' || { echo \"the archive does not contain projects/a.txt\"; exit 1; }\n",
      "postmortem": "The backup script ran tar and gzip in a pipeline. A pipeline's exit status is the status of its last command, so when tar could not find its source directory, gzip still succeeded, the script printed backup ok, and cron recorded success. The archive was a valid but empty gzip file. The team found it only when a restore was attempted. Two things were wrong: the default path had a typo, and the script did not check for failures. The fix was set -o pipefail with set -e, plus the corrected path. The habit is to start scripts with strict error settings, test the failure path on purpose with a missing input, and verify the output with a read test such as gzip -t and tar -tzf, not only the exit code of the wrapper."
    },
    {
      "id": "chal-13-subshell-variable-lost",
      "title": "Error counter always reports zero",
      "subtitle": "The alert script says there were 0 errors in the service log, but the on-call engineer can see three ERROR lines.",
      "summary": "A variable set inside a while loop on the right side of a pipe is lost when the loop ends, so use process substitution or grep -c.",
      "severity": "SEV-3",
      "difficulty": "medium",
      "category": "Scripting",
      "trackId": "track-5",
      "xp": 100,
      "estimatedMinutes": 10,
      "relatedSlugs": [
        "process-substitution",
        "pipes-and-pipelines",
        "searching-with-grep"
      ],
      "symptoms": [
        "The alert for the service log never fires, even during the 09:58 incident.",
        "bin/count-errors.sh prints 0 when run by hand against logs/service.log.",
        "grep ERROR logs/service.log shows three matching lines."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "09:58:12",
            "level": "ERROR",
            "service": "worker",
            "message": "upstream timeout on /v1/orders"
          },
          {
            "timestamp": "09:58:31",
            "level": "ERROR",
            "service": "worker",
            "message": "db connection reset"
          },
          {
            "timestamp": "10:00:00",
            "level": "INFO",
            "service": "alerter",
            "message": "error threshold 2 not reached: errors=0 window=10m"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The while loop runs on the right side of a pipe, in a subshell, so the increment of n is lost when the loop ends.",
          "correct": true,
          "feedback": "Correct: each part of a pipeline may run in a subshell, and changes there do not reach the parent shell."
        },
        {
          "id": "rc-2",
          "description": "grep ERROR is case sensitive and misses lines in the log.",
          "correct": false,
          "feedback": "The log uses uppercase ERROR on every matching line, and grep alone finds all three."
        },
        {
          "id": "rc-3",
          "description": "The arithmetic n+1 is wrong because n is not initialised as a number.",
          "correct": false,
          "feedback": "n is set to 0 before the loop, so the arithmetic is fine; the problem is where the loop runs."
        },
        {
          "id": "rc-4",
          "description": "The log has Windows CRLF line endings, so read cannot split the lines.",
          "correct": false,
          "feedback": "The lines end in LF, and read splits them correctly; the counter is what is lost."
        }
      ],
      "hints": [
        "Print the value of n inside the loop and again after it. Compare the two values.",
        "In bash, a pipeline runs its parts in subshells by default, and variable changes made there do not reach the parent shell.",
        "Use done < <(grep ERROR \"$log\") so the loop runs in the current shell, or count with grep -c."
      ],
      "task": "Fix /workspace/bin/count-errors.sh so it prints the number of ERROR lines as its last line. With no argument it must print 3 for /workspace/logs/service.log. With a log path argument it must count that file, and the check uses its own file with 4 ERROR lines.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin logs\ncat > logs/service.log <<'EOF'\n2026-12-05T09:58:01 INFO worker started\n2026-12-05T09:58:07 ERROR upstream timeout on /v1/orders\n2026-12-05T09:58:09 INFO retry 1 of 3\n2026-12-05T09:58:12 ERROR upstream timeout on /v1/orders\n2026-12-05T09:58:20 INFO retry 2 of 3\n2026-12-05T09:58:31 ERROR db connection reset\nEOF\ncat > bin/count-errors.sh <<'EOF'\n#!/bin/bash\n# usage: count-errors.sh [LOGFILE]  -- prints the number of ERROR lines\nlog=\"${1:-/workspace/logs/service.log}\"\nn=0\ngrep ERROR \"$log\" | while read -r line; do\n  n=$((n+1))\ndone\necho \"$n\"\nEOF\nchmod +x bin/count-errors.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/count-errors.sh ] || { echo \"bin/count-errors.sh is missing\"; exit 1; }\ngot=$(bash bin/count-errors.sh 2>/dev/null | tail -n 1)\n[ \"$got\" = 3 ] || { echo \"count-errors.sh reports $got for logs/service.log, expected 3\"; exit 1; }\nt=/tmp/chal13-check.log\nprintf 'ERROR a\\nINFO b\\nERROR c\\nERROR d\\nERROR e\\n' > \"$t\"\ngot2=$(bash bin/count-errors.sh \"$t\" 2>/dev/null | tail -n 1)\nrm -f \"$t\"\n[ \"$got2\" = 4 ] || { echo \"count-errors.sh reports $got2 for a second log, expected 4\"; exit 1; }\n",
      "postmortem": "The script counted errors with a while loop fed by a pipe. In bash, the commands in a pipeline run in subshells by default, so the increment happened in a copy of the shell. When the loop ended, that copy was discarded, and the parent still had n equal to zero. The script printed 0, and the alert never fired. The fix is process substitution, which keeps the loop in the current shell, or grep -c, which counts without a loop. The habit: when a variable set in a loop seems to reset, suspect a pipe, and check it by printing the variable inside and after the loop, or by avoiding the pipe entirely."
    },
    {
      "id": "chal-14-wrong-umask",
      "title": "Service writes world-writable log files",
      "subtitle": "A security scan flags data/app.log and audit.log as writable by any local user after the wrapper restart.",
      "summary": "A umask of 000 gives new files mode 666; set umask 027 for new files and chmod the existing logs to 640.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Permissions",
      "trackId": "track-2",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "umask-and-default-permissions",
        "reading-permission-bits",
        "chmod-symbolic-and-octal"
      ],
      "symptoms": [
        "The security scan lists app.log and audit.log as writable by all users.",
        "Log files created since the last wrapper restart have mode 666.",
        "There are no application errors: the service runs and writes normally."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "09:41:12",
            "level": "INFO",
            "service": "svc-wrap",
            "message": "service wrapper started, pid 4412"
          },
          {
            "timestamp": "09:41:13",
            "level": "WARN",
            "service": "scanner",
            "message": "data/app.log mode 666 is world-writable"
          },
          {
            "timestamp": "09:41:13",
            "level": "WARN",
            "service": "scanner",
            "message": "data/audit.log mode 666 is world-writable"
          },
          {
            "timestamp": "09:41:14",
            "level": "INFO",
            "service": "scanner",
            "message": "2 findings, severity medium, owner app"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The wrapper runs with umask 000, which removes no permission bits, so new files get mode 666, and the existing files were never tightened.",
          "correct": true,
          "feedback": "Correct: umask removes bits from the default mode, and 000 removes none."
        },
        {
          "id": "rc-2",
          "description": "The data directory has mode 777, so every file in it is visible to all users.",
          "correct": false,
          "feedback": "A directory mode does not set the mode of the files inside; these files are 666 on their own."
        },
        {
          "id": "rc-3",
          "description": "The service runs as root and chmods its files to 666 when it starts.",
          "correct": false,
          "feedback": "The service runs as the app user, and the mode comes from the umask at creation time."
        },
        {
          "id": "rc-4",
          "description": "A log rotation tool copies the files with cp -p, which keeps mode 666.",
          "correct": false,
          "feedback": "No rotation runs here; the files were created by the wrapper and got their mode from the umask."
        }
      ],
      "hints": [
        "Compare stat -c %a data/app.log with the mode you expect for a new file, and read bin/svc-wrap.sh.",
        "A umask is subtracted from the default mode: 666 minus 027 leaves 640.",
        "Set umask 027 in bin/svc-wrap.sh, then run chmod 640 on data/*.log."
      ],
      "task": "Change bin/svc-wrap.sh so it creates files with umask 027, so a new file it creates has mode 640. Set the existing data/app.log and data/audit.log to mode 640. The check runs the wrapper once with a probe name and expects mode 640 for the new file and for every data/*.log file.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin data\ncat > bin/svc-wrap.sh <<'EOF'\n#!/bin/bash\n# usage: svc-wrap.sh NAME  -- appends a start line to data/NAME.log\numask 000\nname=\"${1:-service}\"\ncd /workspace/data || exit 1\necho \"$(date +%FT%T) run started\" >> \"$name.log\"\nEOF\nchmod +x bin/svc-wrap.sh\nprintf '2026-12-05T09:40:01 job ok\\n' > data/app.log\nprintf '2026-12-05T09:40:02 audit open\\n' > data/audit.log\nchmod 666 data/app.log data/audit.log\n",
      "check": "cd /workspace || exit 1\nrm -f data/chal14-probe.log\nbash bin/svc-wrap.sh chal14-probe >/dev/null 2>&1\nm=$(stat -c %a data/chal14-probe.log 2>/dev/null)\nrm -f data/chal14-probe.log\n[ \"$m\" = 640 ] || { echo \"a new file from the wrapper has mode ${m:-none}, expected 640\"; exit 1; }\nfor f in data/*.log; do\n  [ -e \"$f\" ] || continue\n  m=$(stat -c %a \"$f\")\n  [ \"$m\" = 640 ] || { echo \"$f is mode $m, expected 640\"; exit 1; }\ndone\n",
      "postmortem": "A service wrapper set umask 000 to avoid permission problems on a shared volume. That made every file it created readable and writable by everyone. The service ran fine, so nobody noticed until a periodic scan flagged the logs. A umask is subtracted from 666 for files and from 777 for directories, so 000 removes nothing. The existing files were never fixed, because umask only affects files created after it is set. The fix was umask 027, which gives new files 640: owner read and write, group read, and no access for others. It also needed one chmod to repair the files already on disk. The habit is to set umask deliberately in every service wrapper and to check a newly created file with stat after any change."
    },
    {
      "id": "chal-15-dangling-current-symlink",
      "title": "Deploy failed: current points at a removed release",
      "subtitle": "The app will not start after the deploy, and the start log says current/app.sh does not exist.",
      "summary": "A symlink to a deleted directory is dangling; repoint it with ln -sfn to an existing release, using a relative target.",
      "severity": "SEV-1",
      "difficulty": "easy",
      "category": "Disks & files",
      "trackId": "track-1",
      "xp": 150,
      "estimatedMinutes": 12,
      "relatedSlugs": [
        "hard-links-and-symlinks",
        "absolute-relative-and-dot-paths"
      ],
      "symptoms": [
        "The app is down: the start step fails with No such file or directory.",
        "The deploy tool reported success, and a cleanup job had removed an old release directory earlier that morning.",
        "ls -l shows current with an arrow, but the target it names does not exist."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "07:10:55",
            "level": "INFO",
            "service": "cleanup",
            "message": "removed releases/v2 (older than 30 days)"
          },
          {
            "timestamp": "07:12:03",
            "level": "INFO",
            "service": "deploy",
            "message": "current -> releases/v2 (latest tag)"
          },
          {
            "timestamp": "07:12:03",
            "level": "INFO",
            "service": "deploy",
            "message": "deploy finished: ok"
          },
          {
            "timestamp": "07:12:09",
            "level": "ERROR",
            "service": "app-start",
            "message": "cannot exec /workspace/app/current/app.sh: No such file or directory"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "current is a symlink to releases/v2, which the cleanup job removed, so the link dangles and app.sh cannot be found.",
          "correct": true,
          "feedback": "Correct: a symlink does not keep its target alive, so removing the target leaves a dangling link."
        },
        {
          "id": "rc-2",
          "description": "app.sh lost its execute bit during the deploy.",
          "correct": false,
          "feedback": "The error is No such file or directory, which is about the path, not the permission."
        },
        {
          "id": "rc-3",
          "description": "The app start uses a relative path that depends on the current directory.",
          "correct": false,
          "feedback": "The error names the absolute path /workspace/app/current/app.sh, and the missing piece is the link target."
        },
        {
          "id": "rc-4",
          "description": "The disk holding /workspace is full, so the link cannot be resolved.",
          "correct": false,
          "feedback": "df shows free space, and a missing target is a different error from a full disk."
        }
      ],
      "hints": [
        "Run ls -l /workspace/app and see where current points, then list that target.",
        "readlink current shows the stored target. Check whether that directory exists.",
        "From /workspace/app, run ln -sfn releases/v3 current to point at the newest existing release using a relative target."
      ],
      "task": "Make /workspace/app/current a symbolic link whose target is releases/v3, the newest release that exists. Use the relative target, not an absolute path. The check expects readlink current to print releases/v3 and expects current/app.sh to run successfully.",
      "setup": "cd /workspace || exit 1\nrm -rf app\nmkdir -p app/releases/v1 app/releases/v3\nfor v in v1 v3; do\ncat > \"app/releases/$v/app.sh\" <<EOF\n#!/bin/sh\necho \"app $v started\"\nEOF\nchmod +x \"app/releases/$v/app.sh\"\ndone\nln -sfn releases/v2 app/current\n",
      "check": "cd /workspace/app || exit 1\n[ -L current ] || { echo \"current is not a symlink\"; exit 1; }\nt=$(readlink current)\n[ \"$t\" = releases/v3 ] || { echo \"current points to '$t', not releases/v3\"; exit 1; }\nsh current/app.sh >/dev/null 2>&1 || { echo \"current/app.sh does not run\"; exit 1; }\n",
      "postmortem": "A cleanup job removed an old release directory, but the current symlink still pointed at it. The next deploy pointed current at a release that no longer existed, so the app failed with a no such file error. A dangling symlink looks normal in a directory listing, and the error names the link path rather than the missing target, which makes it confusing. The fix was to repoint current at a release that exists, using a relative target and ln -sfn from the app directory. The habit is to check for links into a directory before deleting it, for example with find -xtype l after a cleanup, and to have deploy scripts confirm the target exists before switching the link."
    },
    {
      "id": "chal-16-session-glob-cleanup",
      "title": "Session cleanup logged out active users",
      "subtitle": "Users were logged out at 02:00 after the nightly cleanup, and the job log says it removed every session file.",
      "summary": "A glob matches every file and has no age test; select files by age with find -mtime and -delete instead.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Disks & files",
      "trackId": "track-2",
      "xp": 150,
      "estimatedMinutes": 18,
      "relatedSlugs": [
        "finding-files-with-find",
        "find-exec-and-xargs",
        "glob-patterns-and-brace-expansion"
      ],
      "symptoms": [
        "Active users were logged out at 02:00, shortly after the nightly cleanup ran.",
        "sessions/ is nearly empty, and the session store reports zero active sessions.",
        "The cleanup job prints a count and a message, and no error."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "02:00:00",
            "level": "INFO",
            "service": "cleanup-sessions",
            "message": "cleanup: removing 3000 session files"
          },
          {
            "timestamp": "02:00:00",
            "level": "INFO",
            "service": "sessiond",
            "message": "session store: 0 active sessions"
          },
          {
            "timestamp": "02:00:14",
            "level": "WARN",
            "service": "web",
            "message": "401 for 412 requests with valid cookies: session not found"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The cleanup script deletes every file matched by sessions/*, with no test of the file age, so recent sessions are removed too.",
          "correct": true,
          "feedback": "Correct: the glob selects everything, and nothing in the script checks how old a file is."
        },
        {
          "id": "rc-2",
          "description": "The session store reads a stale index file and reports the wrong count.",
          "correct": false,
          "feedback": "The count is zero because the files are gone; the index is not the cause of the missing files."
        },
        {
          "id": "rc-3",
          "description": "The cleanup runs twice, and the second run deletes sessions created by the first.",
          "correct": false,
          "feedback": "The log shows one run at 02:00, so a repeat run is not the cause."
        },
        {
          "id": "rc-4",
          "description": "The cookie domain changed in the last deploy, so browsers send cookies the server rejects.",
          "correct": false,
          "feedback": "The errors say session not found, which means the server lost the files, not that the cookies changed."
        }
      ],
      "hints": [
        "Read bin/cleanup-sessions.sh and ask what sessions/* matches. Is there any age test at all?",
        "Run ls -l sessions | head and compare modification times with the files that are still there.",
        "Replace the rm with find sessions -name '*.sess' -mtime +0 -delete, and keep the count line."
      ],
      "task": "Fix /workspace/bin/cleanup-sessions.sh so it deletes only the .sess files in /workspace/sessions that are more than a day old, using find rather than a glob. The check runs the script and expects no old session files to remain and exactly 1000 recent ones.",
      "setup": "cd /workspace || exit 1\nmkdir -p sessions bin\nrm -f sessions/*.sess\ni=1\nwhile [ \"$i\" -le 2000 ]; do : > \"sessions/old-$i.sess\"; i=$((i+1)); done\ntouch -d '2 days ago' sessions/old-*.sess\ni=1\nwhile [ \"$i\" -le 1000 ]; do : > \"sessions/new-$i.sess\"; i=$((i+1)); done\ncat > bin/cleanup-sessions.sh <<'EOF'\n#!/bin/bash\n# nightly: remove session files older than one day\ncd /workspace || exit 1\nn=$(ls sessions/* 2>/dev/null | wc -l)\necho \"cleanup: removing $n session files\"\nrm -f sessions/*\nEOF\nchmod +x bin/cleanup-sessions.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/cleanup-sessions.sh ] || { echo \"bin/cleanup-sessions.sh is missing\"; exit 1; }\nbash bin/cleanup-sessions.sh >/dev/null 2>&1 || { echo \"cleanup-sessions.sh exits non-zero\"; exit 1; }\nold=$(find sessions -name '*.sess' -mtime +0 | wc -l)\n[ \"$old\" -eq 0 ] || { echo \"$old stale session files are still present\"; exit 1; }\nnew=$(find sessions -name '*.sess' | wc -l)\n[ \"$new\" -eq 1000 ] || { echo \"$new session files are left, expected the 1000 recent ones\"; exit 1; }\n",
      "postmortem": "The cleanup job was meant to remove session files older than a day. It used a shell glob, sessions/*, and removed everything the glob matched, with no age test, so active sessions were deleted along with stale ones. The job logged a count, which looked like progress, and nothing errored, so the damage showed up only as logouts. The fix uses find with -mtime and -delete, which filters by age and does not expand every name into the shell first. The habit is to run a destructive selection on its own before adding the delete: use find with -print or ls, check the count and a sample of the files, and only then add the action."
    },
    {
      "id": "chal-17-locale-sort-mismatch",
      "title": "Added-users report fails: input not sorted",
      "subtitle": "The daily added-users report prints a comm warning about sort order and sends a wrong list.",
      "summary": "comm needs both inputs sorted with the same rules it compares with, so set LC_ALL=C and sort both inputs under it.",
      "severity": "SEV-3",
      "difficulty": "hard",
      "category": "Text & data",
      "trackId": "track-2",
      "xp": 200,
      "estimatedMinutes": 20,
      "relatedSlugs": [
        "sort-and-uniq",
        "comparing-files-diff-cmp-comm",
        "locale-lang-and-lc-all"
      ],
      "symptoms": [
        "The report prints comm: file 1 is not in sorted order, and lists users in the wrong order.",
        "The user snapshot files came from the directory export, which sorts names case-insensitively.",
        "The report went out anyway, so the failure was not noticed for a day."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "06:00:03",
            "level": "INFO",
            "service": "added-users",
            "message": "comparing users-old.txt (5 lines) with users-new.txt (7 lines)"
          },
          {
            "timestamp": "06:00:03",
            "level": "WARN",
            "service": "comm",
            "message": "file 1 is not in sorted order"
          },
          {
            "timestamp": "06:00:04",
            "level": "INFO",
            "service": "report",
            "message": "report sent with 2 added users"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "comm was given inputs sorted with a different collation from the one it compares lines with, so its order check fails and the merge goes wrong.",
          "correct": true,
          "feedback": "Correct: comm assumes both inputs follow the same ordering it uses to compare lines."
        },
        {
          "id": "rc-2",
          "description": "The directory export drops the last line of the snapshot, so the file is incomplete.",
          "correct": false,
          "feedback": "Both files have all their lines; the warning is about their order, not about missing lines."
        },
        {
          "id": "rc-3",
          "description": "The comm binary on this host is older and does not check input order.",
          "correct": false,
          "feedback": "This comm does check order, and the warning shows that the check ran."
        },
        {
          "id": "rc-4",
          "description": "The report script is missing the -3 flag, so it prints the common lines too.",
          "correct": false,
          "feedback": "The -13 flags select only the lines unique to the second file, which is what the report wants."
        }
      ],
      "hints": [
        "Run sort users-old.txt with and without LC_ALL=C, and compare the order of the names.",
        "comm only works when both inputs are sorted by the same rules that comm uses to compare lines.",
        "Add export LC_ALL=C at the top of bin/added-users.sh, and feed comm the output of sort for both files."
      ],
      "task": "Fix /workspace/bin/added-users.sh so it prints the users in data/users-new.txt that are not in data/users-old.txt, in C locale order, with no comm warning. Its standard output must equal data/expected-added.txt, which contains Grace and then frank. Set LC_ALL=C for both sort and comm, and sort both inputs before comm reads them.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin data\nprintf '%s\\n' Erin alice dave Bob carol | LC_ALL=C sort -f > data/users-old.txt\nprintf '%s\\n' Grace frank alice Erin dave Bob carol | LC_ALL=C sort -f > data/users-new.txt\nprintf 'Grace\\nfrank\\n' > data/expected-added.txt\ncat > bin/added-users.sh <<'EOF'\n#!/bin/bash\n# prints users in users-new.txt that are not in users-old.txt\ncd /workspace/data || exit 1\ncomm -13 users-old.txt users-new.txt\nEOF\nchmod +x bin/added-users.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/added-users.sh ] || { echo \"bin/added-users.sh is missing\"; exit 1; }\nbash bin/added-users.sh 2>/dev/null | cmp -s - data/expected-added.txt || { echo \"added-users.sh output does not match data/expected-added.txt\"; exit 1; }\n",
      "postmortem": "The report used comm to compare two user lists. comm requires both inputs to be sorted with the same rules it uses to compare lines. The export tool had sorted the snapshots case-insensitively, while the script ran comm in the current locale, where the two orders disagree. comm warned that file 1 was not sorted, and the merge produced a wrong list. The report still went out, which is why the failure was missed for a day. The fix sets LC_ALL=C in the script, so sort and comm agree, and sorts both inputs explicitly before comm reads them. The habit is to check the locale of every step that produces or consumes a sorted file, and to pin LC_ALL in scripts that depend on sort order."
    },
    {
      "id": "chal-18-jq-null-latency",
      "title": "Latency report crashes on a null service",
      "subtitle": "The health report publishes no total since the db check began returning null latency, and the script prints a jq error.",
      "summary": "jq arithmetic on null is an error, so filter null samples out with select, or give them a default, before doing the math.",
      "severity": "SEV-3",
      "difficulty": "easy",
      "category": "Text & data",
      "trackId": "track-6",
      "xp": 100,
      "estimatedMinutes": 12,
      "relatedSlugs": [
        "processing-json-with-jq",
        "exit-status-basics"
      ],
      "symptoms": [
        "The health report is blank, and the dashboard shows no latency total.",
        "Running the script by hand prints a jq error that mentions null and division.",
        "The JSON file is valid, and the db service reports a null latency, meaning it has no sample yet."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "09:58:00",
            "level": "INFO",
            "service": "healthcheck",
            "message": "wrote data/health.json with 4 services"
          },
          {
            "timestamp": "09:58:01",
            "level": "WARN",
            "service": "healthcheck",
            "message": "db: no latency sample (probe timeout)"
          },
          {
            "timestamp": "09:58:02",
            "level": "ERROR",
            "service": "latency-total",
            "message": "jq: error: null (null) and number (1000) cannot be divided"
          },
          {
            "timestamp": "09:58:02",
            "level": "INFO",
            "service": "report",
            "message": "report not published: no total"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The db service reports latency_ms as null, and dividing null in jq is an error, so the whole expression fails.",
          "correct": true,
          "feedback": "Correct: null is not a number in jq, so arithmetic on it fails."
        },
        {
          "id": "rc-2",
          "description": "The health.json file is truncated, so jq stops reading halfway through.",
          "correct": false,
          "feedback": "jq parsed all four services; the error is the division for one of them."
        },
        {
          "id": "rc-3",
          "description": "Dividing by 1000 is invalid because the unit is wrong.",
          "correct": false,
          "feedback": "Converting milliseconds to seconds is correct; the failure comes from the null value."
        },
        {
          "id": "rc-4",
          "description": "This jq is too old to support the add function.",
          "correct": false,
          "feedback": "add has been in jq since version 1.5, and the expression fails before add runs."
        }
      ],
      "hints": [
        "Run jq '.services' data/health.json and look at the latency_ms values.",
        "In jq, null is not a number, so null / 1000 is an error. Decide what a null sample should mean before you choose a fix.",
        "Filter out null samples with select(.latency_ms != null) before the division, as in bin/latency-total.sh."
      ],
      "task": "Fix /workspace/bin/latency-total.sh so it skips services whose latency_ms is null, and prints the total latency in seconds as its last line. With the current data/health.json the last line must be 6. Use jq select or a default. Do not change data/health.json.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin data\ncat > data/health.json <<'EOF'\n{\"checked_at\":\"2026-12-05T09:58:00Z\",\"services\":[{\"name\":\"api\",\"latency_ms\":3000},{\"name\":\"db\",\"latency_ms\":null},{\"name\":\"cache\",\"latency_ms\":1000},{\"name\":\"queue\",\"latency_ms\":2000}]}\nEOF\ncat > bin/latency-total.sh <<'EOF'\n#!/bin/bash\n# total service latency in seconds, from data/health.json\ncd /workspace/data || exit 1\njq '[.services[].latency_ms / 1000] | add' health.json\nEOF\nchmod +x bin/latency-total.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/latency-total.sh ] || { echo \"bin/latency-total.sh is missing\"; exit 1; }\ngot=$(bash bin/latency-total.sh 2>/dev/null | tail -n 1)\n[ \"$got\" = 6 ] || { echo \"latency-total.sh prints '$got', expected 6\"; exit 1; }\n",
      "postmortem": "The health report summed service latency with jq and divided each value by 1000 to show seconds. One service, db, had no sample yet and reported null. In jq, arithmetic on null is an error, so the whole expression failed. The script printed nothing, the report step saw no total, and the dashboard stayed blank. The JSON itself was valid, and the message named null and division, which pointed to the value. The fix filters out null samples with select, so the total covers only services that reported. Treating null as zero would have quietly understated latency, so the choice should be made explicitly. The habit is to decide what null means for every nullable JSON field, handle it in the filter, and test the script against a sample that contains a null."
    },
    {
      "id": "chal-19-stale-lock-file",
      "title": "Nightly sync refuses to start after a crash",
      "subtitle": "The sync job exits at once with another instance is running, but no sync process is alive.",
      "summary": "A lock file can outlive a killed process; flock on an open file descriptor is released by the kernel when the process exits.",
      "severity": "SEV-2",
      "difficulty": "medium",
      "category": "Processes",
      "trackId": "track-5",
      "xp": 150,
      "estimatedMinutes": 15,
      "relatedSlugs": [
        "locking-with-flock",
        "trap-and-cleanup",
        "open-files-and-the-fd-table"
      ],
      "symptoms": [
        "The nightly sync exits in under a second with the message another instance is running.",
        "pgrep -f nightly-sync.sh finds no process.",
        "run/sync.lock still exists and holds the PID from the crashed run, which is no longer alive."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "00:14:22",
            "level": "WARN",
            "service": "nightly-sync",
            "message": "previous run killed with SIGKILL during host maintenance, EXIT trap did not run"
          },
          {
            "timestamp": "01:00:00",
            "level": "ERROR",
            "service": "nightly-sync",
            "message": "another instance is running (lock: /workspace/run/sync.lock)"
          },
          {
            "timestamp": "01:00:00",
            "level": "ERROR",
            "service": "cron-sync",
            "message": "job nightly-sync exited with status 1"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "The script treats the existence of the lock file as the lock, and the crashed run was killed before its trap could remove the file.",
          "correct": true,
          "feedback": "Correct: a file on disk does not prove that a process holds a lock, and SIGKILL skips EXIT traps."
        },
        {
          "id": "rc-2",
          "description": "Two cron entries start the job at the same time.",
          "correct": false,
          "feedback": "pgrep finds no running instance, so there is no overlap to blame."
        },
        {
          "id": "rc-3",
          "description": "The sleep in the script is too long, so the lock times out.",
          "correct": false,
          "feedback": "The script has no timeout; the file check happens before any sleep."
        },
        {
          "id": "rc-4",
          "description": "The lock directory /workspace/run is read-only.",
          "correct": false,
          "feedback": "The script can create and remove files there, and the message is about an existing lock, not a permission error."
        }
      ],
      "hints": [
        "Run pgrep -f nightly-sync.sh. If nothing is printed, what does the existence of the lock file really tell you?",
        "A trap on EXIT does not run when a process is killed with SIGKILL.",
        "Switch to flock -n on a file descriptor, as in bin/nightly-sync.sh, and remove the stale run/sync.lock."
      ],
      "task": "Change /workspace/bin/nightly-sync.sh to take its lock with flock -n on an open file descriptor, so a crashed run cannot block the next one, and remove the stale /workspace/run/sync.lock. The check expects the script to exit 0 when run on its own. When a second run starts while the first holds the lock, the second must exit non-zero within two seconds.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin run\necho 99999 > run/sync.lock\ncat > bin/nightly-sync.sh <<'EOF'\n#!/bin/bash\n# nightly sync job; a lock file stops two runs from overlapping\nlock=/workspace/run/sync.lock\nif [ -e \"$lock\" ]; then\n  echo \"another instance is running (lock: $lock)\" >&2\n  exit 1\nfi\necho $$ > \"$lock\"\ntrap 'rm -f \"$lock\"' EXIT\nsleep 3\necho \"sync complete\"\nEOF\nchmod +x bin/nightly-sync.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/nightly-sync.sh ] || { echo \"bin/nightly-sync.sh is missing\"; exit 1; }\nbash bin/nightly-sync.sh >/dev/null 2>&1 || { echo \"nightly-sync.sh refuses to start or fails\"; exit 1; }\nbash bin/nightly-sync.sh >/dev/null 2>&1 &\nfirst=$!\nsleep 1\nstart=$(date +%s)\nbash bin/nightly-sync.sh >/dev/null 2>&1\nsecond=$?\nend=$(date +%s)\nwait \"$first\"\nfirstrc=$?\n[ \"$firstrc\" -eq 0 ] || { echo \"the first run of nightly-sync.sh failed\"; exit 1; }\n[ \"$second\" -ne 0 ] || { echo \"a second run started while the first held the lock\"; exit 1; }\n[ $((end - start)) -le 2 ] || { echo \"the second run did not exit quickly\"; exit 1; }\n",
      "postmortem": "The sync job used the existence of a lock file as its lock. A previous run was killed with SIGKILL during host maintenance, so its EXIT trap never ran and the file stayed behind with a PID that no longer existed. Every later run found the file and refused to start, and the message said another instance was running, which made it look like a real overlap. The fix uses flock -n on an open file descriptor. The kernel holds the lock while the descriptor is open, so it is released automatically when the process exits, however it exits. The habit is to avoid treating a file's existence as a lock, to use flock for mutual exclusion, and to check with pgrep and the lock holder before believing a message that says something is already running."
    },
    {
      "id": "chal-20-fd-leak-ulimit",
      "title": "Collector dies with Too many open files",
      "subtitle": "The batch collector stops after about 50 inputs with a too many open files error under its 64 descriptor limit.",
      "summary": "A loop that opens a file on every pass must close each descriptor, or the descriptors pile up until the limit is hit.",
      "severity": "SEV-2",
      "difficulty": "hard",
      "category": "Processes",
      "trackId": "track-6",
      "xp": 200,
      "estimatedMinutes": 18,
      "relatedSlugs": [
        "open-files-and-the-fd-table",
        "resource-limits-and-ulimit"
      ],
      "symptoms": [
        "The collector exits with status 1 after processing about 50 files.",
        "The error is bash: Too many open files, but the batch holds 100 inputs.",
        "The same script works on a batch of 20 files."
      ],
      "metricsAndLogs": {
        "logs": [
          {
            "timestamp": "04:10:00",
            "level": "INFO",
            "service": "collector",
            "message": "batch 2026-12-05 started, inputs=100, soft nofile limit 64"
          },
          {
            "timestamp": "04:10:01",
            "level": "ERROR",
            "service": "collector",
            "message": "cannot open in-055.txt: Too many open files"
          },
          {
            "timestamp": "04:10:01",
            "level": "WARN",
            "service": "collector",
            "message": "exit status 1 after 54 records"
          }
        ]
      },
      "rootCauses": [
        {
          "id": "rc-1",
          "description": "Each loop iteration opens a new descriptor with exec and never closes it, so the descriptors pile up until the limit of 64 is reached.",
          "correct": true,
          "feedback": "Correct: exec with a named descriptor keeps the file open until it is explicitly closed."
        },
        {
          "id": "rc-2",
          "description": "The input directory has too many files, so the glob is too long for the shell.",
          "correct": false,
          "feedback": "A glob of 100 names is far below any argument limit, and the error is about open files, not arguments."
        },
        {
          "id": "rc-3",
          "description": "The read command blocks on a pipe that never closes.",
          "correct": false,
          "feedback": "read returns after one line each time; the error comes from opening the file, not from read waiting."
        },
        {
          "id": "rc-4",
          "description": "The system-wide file limit has been reached by other processes.",
          "correct": false,
          "feedback": "The limit is per process, and the script sets ulimit -n 64 itself, so its own open count is what reached the limit."
        }
      ],
      "hints": [
        "Look at the descriptors while the script runs: add ls /proc/$$/fd inside the loop and watch the list grow.",
        "exec with a variable name, such as exec {fd}<file, opens a descriptor that stays open until you close it.",
        "Close each descriptor right after read with exec {fd}<&- so the loop reuses a small number of descriptors."
      ],
      "task": "Fix /workspace/bin/collect.sh so it reads all 100 files in /workspace/data/inputs under the ulimit -n 64 set in the script, closing each descriptor after reading it. The check expects exit status 0 and the last line of output to be done.",
      "setup": "cd /workspace || exit 1\nmkdir -p bin data/inputs\nrm -f data/inputs/*.txt\ni=1\nwhile [ \"$i\" -le 100 ]; do\n  echo \"record $i\" > \"data/inputs/in-$i.txt\"\n  i=$((i+1))\ndone\ncat > bin/collect.sh <<'EOF'\n#!/bin/bash\n# reads the first line of every input file and reports it\nulimit -n 64\ncd /workspace/data/inputs || exit 1\nfor f in *.txt; do\n  exec {fd}<\"$f\" || { echo \"cannot open $f\" >&2; exit 1; }\n  read -r first <&\"$fd\"\n  echo \"$f: $first\"\ndone\necho done\nEOF\nchmod +x bin/collect.sh\n",
      "check": "cd /workspace || exit 1\n[ -f bin/collect.sh ] || { echo \"bin/collect.sh is missing\"; exit 1; }\nout=$(bash bin/collect.sh 2>&1)\nrc=$?\n[ \"$rc\" -eq 0 ] || { echo \"collect.sh exits $rc with 100 input files\"; exit 1; }\nprintf '%s\\n' \"$out\" | tail -n 1 | grep -qx done || { echo \"collect.sh does not finish by printing done\"; exit 1; }\n",
      "postmortem": "The collector read the first line of each input file using exec with a named descriptor, and it never closed the descriptor. Each iteration added one open file, so after about 54 inputs the process reached its limit of 64 open descriptors and the next exec failed. Under the default limit of 1024 the same bug would have appeared much later, which is why small test batches passed. The fix closes each descriptor right after the read, using the same named descriptor with the closing redirection. The habit is that every exec which opens a descriptor needs a matching close, and that loops should be tested with more inputs than the limit, while watching the open descriptors with ls /proc/$$/fd."
    }
  ];
  CHALLENGES_DATA.challenges = CHALLENGES_DATA;
  root.CHALLENGES_DATA = CHALLENGES_DATA;
  root.ChallengesData = CHALLENGES_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
