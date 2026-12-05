/* ═══════════════════════════════════════════════════════════════
   Command Line In Depth — Track 6 visualizers (modules 16–18)
   Socket states, route and fd numbers, PIDs, inode numbers and
   memory addresses are illustrative; the "Try it" command prints
   the real values on the lab machine.
   ═══════════════════════════════════════════════════════════════ */

(() => {
  const { term, table, flow, tree, cells, stack, facts, createShellSim } = window.Simulators;
  const F = (stage, note) => ({ stage, note });

  /* ── 1. TCP on loopback: handshake and close ──────────────── */
  const HS = [
    ['server: listen()', '-', '-', 'LISTEN (listener)'],
    ['client: connect()', 'SYN  seq=1000', 'SYN-SENT', '-'],
    ['server kernel replies', 'SYN-ACK  seq=5000 ack=1001', 'SYN-SENT', 'SYN-RECV'],
    ['client kernel replies', 'ACK  ack=5001', 'ESTAB', 'SYN-RECV'],
    ['server gets final ACK', '-', 'ESTAB', 'ESTAB']
  ];
  const hs = n => table(['Step', 'Packet', 'Client socket', 'Server connection'], HS.slice(0, n), { [n - 1]: 'on' }, 'Three-way handshake, as ss shows it');

  // Each entry: state of the client socket and of the server's accepted socket (null = gone).
  const CL = [
    { c: 'ESTAB', s: 'ESTAB' },
    { c: 'FIN-WAIT-1', s: 'ESTAB' },
    { c: 'FIN-WAIT-2', s: 'CLOSE-WAIT' },
    { c: 'FIN-WAIT-2', s: 'LAST-ACK' },
    { c: 'TIME-WAIT', s: null }
  ];
  const closeTable = i => {
    const rows = [['client', '127.0.0.1:51234', '127.0.0.1:9000', CL[i].c]];
    if (CL[i].s) rows.push(['server', '127.0.0.1:9000', '127.0.0.1:51234', CL[i].s]);
    const hi = i === 2 || i === 3 ? { 1: 'on' } : { 0: 'on' };
    return table(['Side', 'Local', 'Peer', 'ss State'], rows, hi, 'ss -tan, port 9000 connection');
  };

  createShellSim({
    id: 'sim-tcp-loopback-handshake',
    title: 'A TCP connection on loopback, from listen to close',
    blurb: 'A TCP connection starts with a three-packet handshake and ends with a four-packet close. Watch the kernel state of each socket as the packets pass, the way `ss -tan` shows them.',
    slugs: ['sockets-and-ports-with-ss', 'raw-tcp-with-netcat', 'case-the-socket-api-on-loopback'],
    presets: [
      {
        label: 'Handshake: connect() to a listener',
        live: 'nc -l -s 127.0.0.1 -p 9000 & pid=$!; sleep 0.3; ss -tlnp | grep 9000; kill $pid',
        frames: [
          F(flow(['socket()', 'bind(127.0.0.1:9000)', { label: 'listen(backlog)', state: 'on' }, 'accept() waits']) + hs(1),
            'The server calls `socket()`, then `bind()` to pick the address and port, then `listen()`. `listen()` makes the socket a passive listener with a queue for finished connections. Only the listener exists so far.'),
          F(flow([{ label: 'client socket()' }, { label: 'connect(127.0.0.1:9000)', state: 'on' }, 'kernel picks an ephemeral port']) + hs(2),
            '`connect()` makes the kernel send a SYN. The client socket is SYN-SENT and waits for a reply. The client did not call `bind()`: the kernel chose a free port for it, for example 51234.'),
          F(flow(['SYN received', { label: 'SYN-ACK sent', state: 'on' }, 'half-open entry']) + hs(3),
            'The server’s kernel answers with SYN-ACK and keeps a half-open entry in SYN-RECV. The listener stays LISTEN. Nothing has reached `accept()` yet.'),
          F(flow(['SYN-ACK received', { label: 'ACK sent', state: 'on' }, 'connect() returns 0']) + hs(4),
            'The client sends the final ACK and is ESTABLISHED, so its `connect()` returns 0. The server still has the connection half done until that ACK arrives.'),
          F(flow(['final ACK received', { label: 'queued for accept()', state: 'on' }, 'accept() returns fd 4']) + hs(5),
            'The connection moves to the listener’s accept queue. `accept()` returns a new file descriptor, for example 4, for this one connection. The listener keeps listening for more clients. `ss -tan` prints ESTAB for the kernel state ESTABLISHED.')
        ]
      },
      {
        label: 'Close: who ends up in TIME-WAIT',
        live: 'nc -l -s 127.0.0.1 -p 9002 & pid=$!; sleep 0.3; printf x | nc -w 1 127.0.0.1 9002; ss -tan | grep 9002; kill $pid 2>/dev/null',
        frames: [
          F(closeTable(0), 'Both ends are ESTAB. The client will close first. This is the textbook order; the live command shows whatever states remain when it finishes.'),
          F(closeTable(1), 'The client calls `close()`, which sends a FIN. The client is FIN-WAIT-1, waiting for an ACK. The server has not closed yet, so it is still ESTAB.'),
          F(closeTable(2), 'The server ACKs the FIN, and the client moves to FIN-WAIT-2. The server is CLOSE-WAIT: its `read()` returns 0 (end of file), but its socket stays open until the program calls `close()`.'),
          F(closeTable(3), 'The server calls `close()`, sends its own FIN, and waits in LAST-ACK for the client’s final ACK.'),
          F(closeTable(4), 'The client sends the last ACK and enters TIME-WAIT. The server socket is gone. On Linux TIME-WAIT lasts 60 seconds. The side that closed first keeps it, so that exact address and port pair stays busy for that long.')
        ]
      }
    ]
  });

  /* ── 2. Names and routes ───────────────────────────────────── */
  createShellSim({
    id: 'sim-names-and-routes',
    title: 'From a name to an address, then to a route',
    blurb: 'Two decisions come before any packet leaves: the name lookup picks an IP address, and the routing table picks the interface and next hop for that address.',
    slugs: ['routes-and-dns-resolution', 'ip-addresses-and-interfaces'],
    presets: [
      {
        label: 'Name lookup: localhost, then an unknown name',
        live: 'cat /etc/hosts; cat /etc/resolv.conf 2>/dev/null || echo "no resolv.conf"',
        frames: [
          F(flow(['getaddrinfo("localhost")', { label: 'C library', state: 'on' }, 'name sources', 'address']),
            'A program asks the C library to turn a name into addresses, through `getaddrinfo()`. `curl`, `ssh` and `ping` all do this. No packet has been sent yet.'),
          F(stack('Name sources, in order', [
            { key: '1', label: '/etc/hosts: a line "127.0.0.1 localhost"', state: 'on' },
            { key: '2', label: 'DNS: nameserver listed in /etc/resolv.conf', state: 'dim' }
          ]) + table(['Source', 'Result'], [['/etc/hosts', 'match: 127.0.0.1']], { 0: 'on' }),
            'On glibc the order comes from `/etc/nsswitch.conf`, where `hosts: files dns` is the common default. musl, the C library on Alpine, does not read nsswitch.conf; it checks /etc/hosts and then DNS. Either way, `localhost` is answered from the hosts file.'),
          F(stack('Name sources, in order', [
            { key: '1', label: '/etc/hosts: match, search stops', state: 'done' },
            { key: '2', label: 'DNS: not reached', state: 'dim' }
          ]) + facts([['address', '127.0.0.1'], ['packets sent', 'none']]),
            'The name matched, so the search stops. The answer is loopback, which stays inside the machine.'),
          F(stack('Name sources, in order', [
            { key: '1', label: '/etc/hosts: no line for db.example.test', state: 'done' },
            { key: '2', label: 'DNS query to the nameserver in resolv.conf, for example 10.0.2.3', state: 'err' }
          ]),
            'An unknown name falls through to DNS, which sends a query to the nameserver. The lab has no network, so that query times out or fails. Only names in /etc/hosts resolve here.')
        ]
      },
      {
        label: 'Route lookup: longest prefix wins',
        live: 'ip -4 addr show lo; ip route get 127.0.0.1',
        frames: [
          F(table(['Route', 'Prefix', 'Matches 10.1.2.3', 'Next hop'], [
            ['10.0.0.0/8', '8', 'yes', 'via 192.168.1.2 dev eth0'],
            ['10.1.0.0/16', '16', 'yes', 'via 192.168.1.254 dev eth0'],
            ['192.168.1.0/24', '24', 'no', 'dev eth0 (directly connected)'],
            ['0.0.0.0/0 (default)', '0', 'yes', 'via 192.168.1.1 dev eth0']
          ], {}, 'Example routing table for destination 10.1.2.3'),
            'Each route covers a range of addresses. The prefix length is how many leading bits must match. The kernel checks the destination against every route.'),
          F(table(['Route', 'Prefix', 'Matches 10.1.2.3', 'Next hop'], [
            ['10.0.0.0/8', '8', 'yes', 'via 192.168.1.2 dev eth0'],
            ['10.1.0.0/16', '16', 'yes', 'via 192.168.1.254 dev eth0'],
            ['192.168.1.0/24', '24', 'no', 'dev eth0 (directly connected)'],
            ['0.0.0.0/0 (default)', '0', 'yes', 'via 192.168.1.1 dev eth0']
          ], { 0: 'warn', 1: 'warn', 3: 'warn' }, 'Candidates'),
            'Three routes match. The kernel does not take the first match in the list. It takes the longest prefix, the most specific route.'),
          F(table(['Route', 'Prefix', 'Matches 10.1.2.3', 'Next hop'], [
            ['10.0.0.0/8', '8', 'yes', 'via 192.168.1.2 dev eth0'],
            ['10.1.0.0/16', '16', 'yes', 'via 192.168.1.254 dev eth0'],
            ['192.168.1.0/24', '24', 'no', 'dev eth0 (directly connected)'],
            ['0.0.0.0/0 (default)', '0', 'yes', 'via 192.168.1.1 dev eth0']
          ], { 1: 'on' }, 'Winner'),
            'The /16 has the longest prefix, so it wins, and the packet goes via 192.168.1.254 out `eth0`. The default route matches everything, so it is used only when no longer route matches.'),
          F(facts([['destination', '127.0.0.1'], ['route', 'local table (loopback)'], ['dev', 'lo'], ['src', '127.0.0.1']]),
            'On the lab machine, loopback addresses are delivered by a local route, so nothing reaches a real interface. `ip route` shows only the main table and can look empty; `ip route get` asks the kernel directly.')
        ]
      }
    ]
  });

  /* ── 3. strace timeline ───────────────────────────────────── */
  const CAT = [
    'execve("/usr/bin/cat", ["cat", "/etc/hostname"], 0x7ffd5c2b8f30 /* 9 vars */) = 0',
    'mmap(NULL, 8192, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7f1c3a2f1000',
    'openat(AT_FDCWD, "/etc/hostname", O_RDONLY) = 3',
    'read(3, "myhost\\n", 131072) = 7',
    'write(1, "myhost\\n", 7) = 7',
    'read(3, "", 131072) = 0',
    'close(3) = 0',
    'exit_group(0) = ?',
    '+++ exited with 0 +++'
  ];
  const trace = upto => term(CAT.slice(0, upto + 1).map((t, k) => ({ t, state: k === upto ? 'on' : '' })), 'strace of cat /etc/hostname (trimmed)');

  createShellSim({
    id: 'sim-strace-timeline',
    title: 'What cat /etc/hostname asks the kernel',
    blurb: 'Every program is a list of system calls. `strace` prints each call with its arguments and return value, so you can read what a command really does, in order.',
    slugs: ['tracing-syscalls-with-strace', 'open-files-and-the-fd-table'],
    presets: [
      {
        label: 'A successful run: cat /etc/hostname',
        live: 'strace -e trace=execve,openat,read,write,close,exit_group cat /etc/hostname 2>&1 | tail -n 9',
        frames: [
          F(trace(0), 'This trace is trimmed to the calls that matter. `execve()` replaces the forked child’s program with `cat`. The quoted strings are `argv`. The trailing `= 0` is `execve()` reporting success; strace prints it once the new program is loaded.'),
          F(trace(2), '`openat()` opens `/etc/hostname` read only. It returns 3, the lowest free descriptor. Descriptors 0, 1 and 2 were already open: stdin, stdout and stderr.'),
          F(trace(3), '`read(3, …)` asks for up to 131072 bytes and gets 7, the file’s length. The return value is a count. The bytes themselves are in the buffer `cat` passed.'),
          F(trace(4), '`write(1, …)` sends the same 7 bytes to descriptor 1, which is standard output. Only the descriptor number says where the bytes go.'),
          F(trace(5), 'A second `read()` returns 0. That is end of file, so `cat` stops reading.'),
          F(trace(8), '`close(3)` releases the descriptor, `exit_group(0)` ends the process with status 0, and strace prints how it exited. A real trace has more calls, and the exact memory calls depend on the C library.')
        ]
      },
      {
        label: 'A failing call: cat /nope',
        live: 'strace -e trace=openat cat /nope 2>&1 | tail -n 3',
        frames: [
          F(term(['$ strace -e trace=openat cat /nope']), '`-e trace=openat` limits strace to one call, so the output stays short. Only file opens are printed.'),
          F(term([{ t: 'openat(AT_FDCWD, "/nope", O_RDONLY) = -1 ENOENT (No such file or directory)', state: 'err' }]), 'A failing call still returns. The return value is -1, and strace adds the error name `ENOENT` and its message. The program checks for -1 and reads `errno`.'),
          F(term([{ t: 'openat(AT_FDCWD, "/nope", O_RDONLY) = -1 ENOENT (No such file or directory)' }, { t: 'cat: /nope: No such file or directory', state: 'err' }]), '`cat` prints its own message to stderr. strace does not trace that write, so the text comes from `cat`, not from the kernel. Both appear in the same terminal.'),
          F(term([{ t: 'openat(AT_FDCWD, "/nope", O_RDONLY) = -1 ENOENT (No such file or directory)' }, { t: 'cat: /nope: No such file or directory' }, { t: '+++ exited with 1 +++', state: 'warn' }]) + facts([['$?', '1'], ['meaning', 'cat reports failure']]),
            '`cat` exits with status 1, and strace reports the exit. The shell stores that in `$?`, which is what `&&` and `||` check.')
        ]
      }
    ]
  });

  /* ── 4. The fd table and memory maps ───────────────────────── */
  const MAPS = [
    ['55d0c1a00000-55d0c1a2b000', 'r--p', '/bin/bash', 'ELF headers, read only'],
    ['55d0c1a2b000-55d0c1b3c000', 'r-xp', '/bin/bash', 'text: machine code'],
    ['55d0c1b3c000-55d0c1b47000', 'r--p', '/bin/bash', 'read-only data'],
    ['55d0c1b48000-55d0c1b4c000', 'rw-p', '/bin/bash', 'data and bss, writable'],
    ['55d0c2e1f000-55d0c2f60000', 'rw-p', '[heap]', 'malloc() memory, grows with brk()'],
    ['7f2a1c000000-7f2a1c1d0000', 'r-xp', '/lib/ld-musl-aarch64.so.1', 'shared library code'],
    ['7ffd8e2f1000-7ffd8e312000', 'rw-p', '[stack]', 'the main thread’s stack'],
    ['7ffd8e3a0000-7ffd8e3a4000', 'r--p', '[vvar]', 'kernel data exposed to user code'],
    ['7ffd8e3a4000-7ffd8e3a6000', 'r-xp', '[vdso]', 'kernel-supplied code, e.g. clock_gettime']
  ];
  const mapTable = hi => table(['Address range', 'Perms', 'Backed by', 'What it is'], MAPS, hi, 'Example /proc/PID/maps for a shell');

  createShellSim({
    id: 'sim-fd-table-and-maps',
    title: 'Inside a process: its file table and its memory',
    blurb: 'Every process keeps a table of open files and a map of its memory. Both are visible as plain files under `/proc`, so you can read what the kernel knows about a running shell.',
    slugs: ['the-proc-filesystem', 'memory-maps-and-vmas'],
    presets: [
      {
        label: 'The fd table: exec 3< /etc/hostname',
        live: 'exec 3< /etc/hostname; ls -l /proc/$$/fd; exec 3<&-',
        frames: [
          F(stack('fd table of this shell', [
            { key: '0', label: '/dev/pts/0 (stdin)' },
            { key: '1', label: '/dev/pts/0 (stdout)' },
            { key: '2', label: '/dev/pts/0 (stderr)' }
          ]),
            'Each process has an fd table: a small array of numbers, each pointing at an open file. In a terminal session, the first three are inherited: 0 for input, 1 for output, 2 for errors.'),
          F(stack('fd table of this shell', [
            { key: '0', label: '/dev/pts/0 (stdin)' },
            { key: '1', label: '/dev/pts/0 (stdout)' },
            { key: '2', label: '/dev/pts/0 (stderr)' },
            { key: '3', label: '/etc/hostname (opened by exec 3<)', state: 'on' }
          ]),
            '`open()` returns the lowest number not in use, so `exec 3< /etc/hostname` gets 3. The number is only an index. The entry points at a kernel open-file record that holds the offset and flags.'),
          F(stack('fd table of this shell', [
            { key: '0', label: '/dev/pts/0 (stdin)' },
            { key: '1', label: '/dev/pts/0 (stdout)' },
            { key: '2', label: '/dev/pts/0 (stderr)' },
            { key: '3', label: '(closed by exec 3<&-)', state: 'done' }
          ]),
            '`exec 3<&-` closes fd 3, so the number is free again and the next `open()` gets 3 again. A long-running shell keeps its descriptors until you close them. The `ls` output may also show extra entries the shell uses internally.')
        ]
      },
      {
        label: 'Memory map: /proc/PID/maps',
        live: "awk '{print $1, $2, $6}' /proc/$$/maps | head -n 12",
        frames: [
          F(mapTable({}),
            '`/proc/PID/maps` lists the process’s virtual memory areas (VMAs): ranges of addresses that share one set of permissions and one backing. Each line is address, perms, offset, device, inode, then the path.'),
          F(mapTable({ 1: 'on' }),
            'The text is mapped `r-xp`: readable and executable, not writable. A stray write into code is an error, so a bug cannot silently rewrite the program.'),
          F(mapTable({ 3: 'on' }),
            'The data is `rw-p`: readable and writable. `p` means private: a write makes a copy for this process. The `r--p` rows before it are read-only headers and constants.'),
          F(mapTable({ 4: 'on' }),
            'The `[heap]` is the memory `malloc()` hands out, and it grows through `brk()`. Large allocations are usually separate `mmap()` regions, which show as rows with no path.'),
          F(mapTable({ 5: 'on', 8: 'on' }),
            'Shared libraries are mapped into each process that uses them. The `[vdso]` is a small page the kernel supplies, so some time calls run in user space without a full system call.'),
          F(mapTable({ 6: 'on' }),
            'The `[stack]` grows downward on demand. Each thread has its own stack, and local variables and return addresses live there.')
        ]
      }
    ]
  });

  /* ── 5. Namespaces, cgroups and root directories ───────────── */
  createShellSim({
    id: 'sim-container-anatomy',
    title: 'What a container really is: namespaces, cgroups and a root',
    blurb: 'A container is not a special kind of object. It is ordinary processes inside namespaces that limit what they can see, cgroups that limit what they can use, and a root directory of their own.',
    slugs: ['namespaces-overview', 'unshare-and-nsenter', 'cgroups-v2-basics', 'chroot-and-pivot-root', 'case-what-a-container-really-is', 'build-mini-container'],
    presets: [
      {
        label: 'Namespaces: one kind of isolation each',
        live: 'ls -l /proc/$$/ns',
        frames: [
          F(stack('ls -l /proc/PID/ns, one link per namespace (inode numbers are examples)', [
            { key: 'cgroup', label: 'cgroup:[4026531835]' },
            { key: 'ipc', label: 'ipc:[4026531839]' },
            { key: 'mnt', label: 'mnt:[4026531841]' },
            { key: 'net', label: 'net:[4026531840]' },
            { key: 'pid', label: 'pid:[4026531836]' },
            { key: 'user', label: 'user:[4026531837]' },
            { key: 'uts', label: 'uts:[4026531838]' }
          ]),
            'Each process points at one namespace of each kind. Two processes with the same inode number share that namespace. This shell uses the default, host-wide ones.'),
          F(table(['Flag', 'Namespace', 'What it isolates'], [
            ['-m', 'mount', 'the list of mounted filesystems'],
            ['-u', 'UTS', 'hostname and domain name'],
            ['-i', 'IPC', 'System V IPC and POSIX message queues'],
            ['-p', 'PID', 'process IDs; the first process is PID 1'],
            ['-n', 'network', 'interfaces, routes, ports, firewall rules'],
            ['-U', 'user', 'user and group IDs; root inside can be nobody outside'],
            ['-C', 'cgroup', 'what the cgroup root looks like from inside']
          ], {}, 'Namespace types and the unshare flags'),
            'Each namespace isolates one thing. A process can be in new copies of some of them and the old copies of the rest. That is why a container can have its own hostname and PID 1 while sharing the host kernel.'),
          F(stack('New namespaces for the unshare process', [
            { key: 'user', label: 'new user namespace', state: 'on' },
            { key: 'mnt', label: 'new mount namespace', state: 'on' },
            { key: 'pid', label: 'new PID namespace (for children)', state: 'on' },
            { key: 'net', label: 'new network namespace: no interfaces except lo', state: 'on' },
            { key: 'ipc', label: 'shared with host', state: 'dim' },
            { key: 'uts', label: 'shared with host', state: 'dim' }
          ]),
            '`unshare -U -m -p -n --fork` gives this process new user, mount, PID and network namespaces. The IPC and UTS namespaces are not listed, so they stay shared with the host. `unshare` needs root on the lab machine, so this frame is a reading, not a live run.'),
          F(tree([
            { d: 0, label: 'bash', sub: 'host PID 4120' },
            { d: 1, label: 'unshare --fork', sub: 'host PID 4131' },
            { d: 2, label: 'bash', sub: 'PID 1 inside, host PID 4132', state: 'on' }
          ]),
            '`--fork` is needed for `-p`: a PID namespace applies to the children of the process that makes it. The child becomes PID 1 inside. The same process has one PID per namespace it is visible in. Inside, `ps` needs a new `/proc` to show only the new tree.')
        ]
      },
      {
        label: 'cgroups v2: limits as plain files',
        live: 'cat /proc/$$/cgroup; ls /sys/fs/cgroup 2>/dev/null | head -n 6',
        frames: [
          F(tree([
            { d: 0, label: '/sys/fs/cgroup', sub: 'root group' },
            { d: 1, label: 'demo/', sub: 'your group, made with mkdir', state: 'on' },
            { d: 2, label: 'cgroup.procs', sub: 'PIDs in this group' },
            { d: 2, label: 'memory.max' },
            { d: 2, label: 'cpu.max' },
            { d: 2, label: 'pids.max' }
          ]),
            'cgroups v2 is one tree of directories. A process belongs to exactly one group. Each controller, such as memory, CPU or the process count, is set by writing to a file in the group.'),
          F(table(['File', 'Example value', 'Meaning'], [
            ['memory.max', '268435456', 'hard limit in bytes, here 256 MiB; "max" means no limit. Above it, the kernel first tries to reclaim memory, then may OOM-kill a process in the group.'],
            ['cpu.max', '50000 100000', 'quota then period, in microseconds: 50 ms of CPU per 100 ms, so half of one CPU.'],
            ['pids.max', '64', 'most tasks the group may hold. Further fork() calls fail with EAGAIN.']
          ], {}, 'Limit files in a cgroup directory'),
            'Each file takes a value. The limit applies to every process in the group, and the kernel enforces it with no help from the programs.'),
          F(flow([{ label: 'echo 50000 100000 > cpu.max' }, { label: 'echo $$ > cgroup.procs', state: 'on' }, 'the shell is limited']) ,
            'Writing a limit and then a PID into `cgroup.procs` moves a process under it. Both writes need root, so this is shown here, not run.'),
          F(term(['$ cat /proc/4132/cgroup', '0::/demo'], 'what the kernel reports') + facts([['format', 'hierarchy-id : controllers : path'], ['0::', 'cgroup v2 (unified)'], ['/', 'root group, no limits']]),
            'On cgroup v2 each process has one line in `/proc/PID/cgroup`. On the lab machine you should see `0::/`, which is the root group, with no limits applied.')
        ]
      },
      {
        label: 'Root directory: chroot and pivot_root',
        live: 'ls -l /proc/$$/root',
        frames: [
          F(flow([{ label: 'host /', sub: 'the real root' }, { label: 'chroot("/srv/rootfs")', state: 'on' }, { label: 'process /', sub: 'is /srv/rootfs on the host' }]),
            '`chroot()` changes the directory that a process treats as `/`. Only that process and its children are affected. Paths are resolved from the new root, so `/etc` now means `/srv/rootfs/etc`.'),
          F(facts([['chroot', 'changes where / is for one process'], ['limit', 'not a security boundary'], ['why not', 'a root process can climb out with an open directory fd or a second chroot']]),
            'chroot alone does not isolate a process well. It is only a layer. Containers combine it with namespaces and capability limits, so a process cannot simply climb out.'),
          F(flow([{ label: 'mount namespace (unshare -m)' }, { label: 'pivot_root(new, put_old)', state: 'on' }, { label: 'old root moved to put_old' }, { label: 'umount put_old', state: 'done' }]),
            '`pivot_root()` swaps the root mount of the process’s mount namespace, and the old root moves under `put_old`. Unmounting that path removes the host’s root from the process’s view. It needs a mount namespace and, in practice, root.')
        ]
      }
    ]
  });

  /* ── 6. Real, user and sys time ───────────────────────────── */
  createShellSim({
    id: 'sim-time-real-user-sys',
    title: 'Real, user and sys: where the time went',
    blurb: '`time` reports three clocks. Reading them tells you whether a command was waiting, computing, or making system calls.',
    slugs: ['measuring-with-time', 'cpu-and-memory-pressure', 'case-profiling-a-slow-pipeline'],
    presets: [
      {
        label: 'Waiting: time sleep 1',
        live: 'time sleep 1',
        frames: [
          F(table(['Clock', 'Counts', 'For sleep 1'], [
            ['real', 'wall clock time, start to finish', 'about 1 s'],
            ['user', 'CPU time spent in the program’s own code', 'about 0 s'],
            ['sys', 'CPU time spent in the kernel for its system calls', 'about 0 s']
          ], {}, 'The three numbers `time` prints'),
            '`time` prints three numbers once the command ends. `real` is the wall clock. `user` and `sys` add up the CPU time the process actually used.'),
          F(stack('sleep 1 right now', [
            { key: 'state', label: 'sleeping in nanosleep(): not runnable, using no CPU', state: 'on' }
          ]),
            '`sleep` asks the kernel to wake it after one second. While it waits, the scheduler does not run it, so it adds no user or sys time. Only the wall clock keeps moving.'),
          F(term([
            { t: '$ time sleep 1' },
            { t: 'real    0m1.004s', state: 'on' },
            { t: 'user    0m0.001s', state: 'done' },
            { t: 'sys     0m0.002s', state: 'done' }
          ]) + facts([['real', 'about one second'], ['user + sys', 'a few milliseconds of startup and exit']]),
            'Real is about one second, while user and sys are a few milliseconds. A large `real` with tiny `user` and `sys` means the program was waiting, not computing.')
        ]
      },
      {
        label: 'Computing: a CPU loop on one CPU',
        live: 'time (i=0; while [ $i -lt 20000 ]; do i=$((i+1)); done)',
        frames: [
          F(term(['$ time (i=0; while [ $i -lt 20000 ]; do i=$((i+1)); done)']),
            'This loop never waits. Each pass changes a number and tests it, so the process is busy for the whole run.'),
          F(stack('The machine: 1 CPU', [
            { key: 'cpu0', label: 'running the loop in user mode', state: 'on' },
            { key: 'cpu0', label: 'idle: nothing else runnable', state: 'dim' }
          ]),
            'The machine has one CPU. The loop keeps it busy, so nearly every second of wall clock is spent running the program’s own code. That time is counted as `user`.'),
          F(term([
            { t: 'real    0m0.412s' },
            { t: 'user    0m0.398s', state: 'on' },
            { t: 'sys     0m0.009s' }
          ]) + facts([['user vs real', 'nearly equal: CPU-bound'], ['sys', 'small: few system calls']]),
            '`user` is close to `real` because the loop uses the CPU continuously. `sys` is small because the loop makes almost no system calls.'),
          F(table(['Process', 'real', 'user', 'sys'], [
            ['loop A', '0m0.81s', '0m0.40s', '0m0.01s'],
            ['loop B', '0m0.81s', '0m0.40s', '0m0.01s']
          ], { 0: 'warn', 1: 'warn' }, 'Two loops started together on one CPU'),
            'Now start a second loop at the same time on the same CPU. Each gets about half the CPU, so each `real` is about twice its `user`. The difference is time spent ready to run but waiting for the CPU, which is what pressure on the CPU looks like.')
        ]
      }
    ]
  });
})();
