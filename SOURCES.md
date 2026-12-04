# Primary Sources

Every lesson is written from primary sources: the POSIX standard, the GNU manuals, the Linux man-pages, and the Linux kernel documentation. This file is generated from `data/curriculum.js` by `tools/gen-sources.js`; do not edit it by hand.

## Track 1: Foundations: Terminal, Filesystem & Text

### Module 1: Terminal, Shell & Kernel

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [POSIX.1-2024: Shell Command Language](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html)
- [syscalls(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/syscalls.2.html)
- [pty(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/pty.7.html)
- [github.com/pithings/unkernel](https://github.com/pithings/unkernel)

### Module 2: Filesystem Navigation & Inodes

- [Filesystem Hierarchy Standard 3.0](https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html)
- [GNU coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [inode(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/inode.7.html)
- [stat(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/stat.2.html)
- [getdents(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/getdents.2.html)
- [statx(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/statx.2.html)

### Module 3: Viewing Files & Text

- [GNU coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [less(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/less.1.html)
- [utf-8(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/utf-8.7.html)
- [vimhelp.org](https://vimhelp.org/)
- [lseek(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/lseek.2.html)
- [read(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/read.2.html)

## Track 2: Files & Data

### Module 4: File Manipulation, Globbing & find

- [GNU coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [GNU findutils manual](https://www.gnu.org/software/findutils/manual/html_mono/find.html)
- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [rename(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/rename.2.html)

### Module 5: Users, Permissions & sudo

- [GNU coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [credentials(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/credentials.7.html)
- [chmod(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/chmod.2.html)
- [sudo(8) — Linux man-pages](https://man7.org/linux/man-pages/man8/sudo.8.html)
- [path_resolution(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
- [capabilities(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/capabilities.7.html)

### Module 6: Text Processing: grep, sed & awk

- [GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html)
- [GNU sed manual](https://www.gnu.org/software/sed/manual/sed.html)
- [GNU gawk manual](https://www.gnu.org/software/gawk/manual/gawk.html)
- [regex(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/regex.7.html)

## Track 3: Shell Mechanics

### Module 7: Streams, Redirection & Pipes

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [POSIX.1-2024: Shell Command Language](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html)
- [pipe(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/pipe.7.html)
- [dup(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/dup.2.html)
- [open(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/open.2.html)

### Module 8: Expansion, Quoting & Word Splitting

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [POSIX.1-2024: Shell Command Language](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html)

### Module 9: Environment, PATH & Dotfiles

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [environ(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/environ.7.html)
- [execve(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/execve.2.html)
- [locale(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/locale.7.html)

## Track 4: Processes & System

### Module 10: Processes, Signals & Job Control

- [fork(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/fork.2.html)
- [signal(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/signal.7.html)
- [proc(5) — Linux man-pages](https://man7.org/linux/man-pages/man5/proc.5.html)
- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [termios(3) — Linux man-pages](https://man7.org/linux/man-pages/man3/termios.3.html)
- [credentials(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/credentials.7.html)

### Module 11: Packages, Services & Scheduled Jobs

- [wiki.alpinelinux.org/wiki/Alpine_Package_Keeper](https://wiki.alpinelinux.org/wiki/Alpine_Package_Keeper)
- [ld.so(8) — Linux man-pages](https://man7.org/linux/man-pages/man8/ld.so.8.html)
- [crontab(5) — Linux man-pages](https://man7.org/linux/man-pages/man5/crontab.5.html)
- [dmesg(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/dmesg.1.html)
- [elf(5) — Linux man-pages](https://man7.org/linux/man-pages/man5/elf.5.html)

### Module 12: Disks, Mounts & Archives

- [mount(8) — Linux man-pages](https://man7.org/linux/man-pages/man8/mount.8.html)
- [Linux kernel documentation: filesystems/overlayfs.html](https://docs.kernel.org/filesystems/overlayfs.html)
- [GNU tar manual](https://www.gnu.org/software/tar/manual/tar.html)
- [GNU coreutils manual](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [Linux kernel documentation: filesystems/erofs.html](https://docs.kernel.org/filesystems/erofs.html)

## Track 5: Bash Scripting

### Module 13: Scripting Basics & Exit Codes

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [POSIX.1-2024: Shell Command Language](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html)
- [execve(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/execve.2.html)
- [Linux kernel documentation: admin-guide/binfmt-misc.html](https://docs.kernel.org/admin-guide/binfmt-misc.html)

### Module 14: Functions, Arrays & Parameter Expansion

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [fork(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/fork.2.html)

### Module 15: Robust Scripts, Traps & Debugging

- [GNU bash manual](https://www.gnu.org/software/bash/manual/bash.html)
- [www.shellcheck.net/wiki](https://www.shellcheck.net/wiki/)
- [flock(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/flock.1.html)
- [mktemp(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/mktemp.1.html)
- [signal(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/signal.7.html)

## Track 6: Advanced & Internals

### Module 16: Networking Tools

- [ip(8) — Linux man-pages](https://man7.org/linux/man-pages/man8/ip.8.html)
- [ss(8) — Linux man-pages](https://man7.org/linux/man-pages/man8/ss.8.html)
- [socket(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/socket.7.html)
- [curl.se/docs/manpage.html](https://curl.se/docs/manpage.html)
- [socket(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/socket.2.html)
- [tcp(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/tcp.7.html)

### Module 17: Syscalls, Namespaces & cgroups

- [strace(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/strace.1.html)
- [namespaces(7) — Linux man-pages](https://man7.org/linux/man-pages/man7/namespaces.7.html)
- [Linux kernel documentation: admin-guide/cgroup-v2.html](https://docs.kernel.org/admin-guide/cgroup-v2.html)
- [proc(5) — Linux man-pages](https://man7.org/linux/man-pages/man5/proc.5.html)
- [pivot_root(2) — Linux man-pages](https://man7.org/linux/man-pages/man2/pivot_root.2.html)

### Module 18: Performance, Debugging & Power Tools

- [man.openbsd.org/tmux.1](https://man.openbsd.org/tmux.1)
- [vimhelp.org](https://vimhelp.org/)
- [git-scm.com/docs](https://git-scm.com/docs)
- [jqlang.org/manual](https://jqlang.org/manual/)
- [strace(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/strace.1.html)
- [time(1) — Linux man-pages](https://man7.org/linux/man-pages/man1/time.1.html)
