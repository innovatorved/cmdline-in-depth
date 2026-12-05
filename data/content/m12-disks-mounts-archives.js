window.MODULE_CONTENT = window.MODULE_CONTENT || {};
window.MODULE_CONTENT["m12"] = Object.assign(window.MODULE_CONTENT["m12"] || {}, {
  "block-devices-and-partitions": {
    title: "Block Devices & Partitions",
    intuition: "<p>Every file you have ever saved sits on a storage device that the kernel presents as a block device: a disk that is read and written in fixed-size blocks rather than byte by byte. Before you can understand a mount or the size of a directory, you need to know what the kernel sees when a disk is attached, how a disk is divided into partitions, and where the system records that layout.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Storage as a list of blocks</h2>' +
      '<p>A block device is a device that the kernel reads and writes in units called blocks, usually 512 bytes or 4 KiB each. A solid-state drive, a USB stick, a virtual disk, and a loop device made from a file all look the same from user space once the kernel has registered them. Each one appears as a device node that you can name, read, and in some cases write. Reading a block device directly is possible, but almost nothing does it by hand, because the kernel and the filesystem layer normally sit between your program and the disk.</p>' +
      '<p>The important idea is that a block device has no names, no directories, and no file contents of its own. It is a flat sequence of numbered blocks. A filesystem such as ext4 or XFS is a structure written onto those blocks that gives them meaning: which blocks hold which file, where each directory entry lives, and which blocks are free. The disk does not know your files exist. The filesystem does.</p>' +
      '<h2>Where the kernel shows disks</h2>' +
      '<p>Two places expose block devices. The first is <code>/dev</code>, where each device has a node with a name such as <code>sda</code> or <code>wda</code>. The second is <code>/sys</code>, a virtual filesystem in which the kernel describes its devices as small text files. Each whole disk has a directory under <code>/sys/block</code>, and that directory holds attributes you can read with <code>cat</code>.</p>' +
      '<pre><code class="language-bash">ls /sys/block\ncat /sys/block/wda/size\ncat /sys/block/wda/ro</code></pre>' +
      '<p>The <code>size</code> attribute counts 512-byte sectors, so multiply it by 512 to get bytes. The <code>ro</code> attribute is 1 when the kernel marks the device read-only and 0 when it is writable. These numbers are the kernel talking about the device, not the filesystem on it, which is why they are a reliable way to check the hardware layer first.</p>' +
      '<h2>Partitions and partition tables</h2>' +
      '<p>Most disks are divided into partitions. A partition is a contiguous range of blocks that the system treats as its own device, for example <code>/dev/sda1</code> for the first partition on <code>/dev/sda</code>. The division is recorded in a partition table written at the very start of the disk. The two common formats are the MBR, which is old and limited to small disks, and the GPT, which uses unique identifiers and supports very large disks. The partition table is only a map. It says where each partition starts and how long it is, and it says nothing about what is inside.</p>' +
      '<p>A disk does not have to be partitioned at all. A filesystem can occupy an entire disk, and a virtual disk image often contains a single filesystem with no table. This is one reason the lab disk is so simple: the whole device holds one image, and there is no partition table to read.</p>' +
      '<h2>Reading the layout with lsblk</h2>' +
      '<p><code>lsblk</code> lists block devices and their partitions as a tree. It reads the same information from <code>/sys</code> and prints it in columns. The <code>-d</code> flag hides partitions and shows only whole disks, and <code>-o</code> chooses the columns you want.</p>' +
      '<pre><code class="language-bash">lsblk\nlsblk -d -o NAME,SIZE,RO,TYPE</code></pre>' +
      '<p>In the lab, the output of the second command has one row for the disk <code>wda</code>, a size of about 24 MiB, the read-only flag set, and the type <code>disk</code>. The first column of the full <code>lsblk</code> output also lists the mount points of each device. Those mount points are where the disk is attached to the directory tree, which is the subject of the next lesson.</p>' +
      '<pre><code class="language-text">NAME MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nwda  254:0    0 24.1M  1 disk /run/kw-lower/kw/distro</code></pre>' +
      '<p>The columns are worth memorizing. <code>MAJ:MIN</code> is the major and minor number that the kernel uses internally to identify the device. <code>RM</code> is 1 for removable media. <code>RO</code> is the read-only flag. <code>TYPE</code> says whether the row is a disk, a partition, or a loop device. When something is wrong with a disk, these columns usually tell you the first thing to check.</p>' +
      '<h2>Why the layout matters</h2>' +
      '<p>Knowing the layout tells you what a tool is actually touching. If you run a command against <code>/dev/sda</code> instead of <code>/dev/sda1</code>, you are working on the whole disk, including the partition table. If a partition is marked read-only in <code>/sys</code>, no amount of permission changes on the files inside it will make them writable. The kernel checks the device before the filesystem is consulted.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Writing to a whole-disk device such as <code>/dev/sda</code> with a tool like <code>dd</code> overwrites the partition table and every filesystem on the disk. Read from block devices freely, but treat any write as a deliberate, root-only operation.</p></div>' +
      '<h2>Names are assigned, not promised</h2>' +
      '<p>Device names also follow a pattern. The prefix <code>sd</code> is used for SCSI and SATA disks, <code>nvme</code> for NVMe drives, and <code>vd</code> for virtio disks in virtual machines. The letters are assigned in the order the kernel discovers the devices, which can change between boots. Scripts that must refer to a specific disk should use a stable identifier such as a filesystem UUID or a label rather than the device name.</p>' +
      '<p>Hot plugging adds another wrinkle. A USB disk attached after boot appears in <code>/sys/block</code> at that moment and disappears when it is removed. A listing is therefore a snapshot of the kernel state at one instant, and a second listing taken later can differ from the first. When you see a surprising device, list again before you act on it.</p>' +
      '<h2>Hands-on: inventory the disk</h2>' +
      '<p>Start by listing the names the kernel knows, then compare the size that <code>lsblk</code> reports with the raw attribute in <code>/sys</code>. The raw attribute is a count of sectors, so the byte value is that number times 512. You can calculate it with shell arithmetic.</p>' +
      '<pre><code class="language-bash">ls /sys/block\necho $(( $(cat /sys/block/wda/size) * 512 ))</code></pre>' +
      '<p>The second command prints the size of the disk in bytes. It is a good habit to derive a number two ways before you trust it, because the tool you normally use may format the value for people and hide the raw figure.</p>' +
      '</div>',
    keyTakeaways: [
      "A block device is a flat sequence of numbered blocks; names and files come from the filesystem written on top of it.",
      "The kernel exposes each disk under /dev and describes it under /sys/block, where size counts 512-byte sectors and ro is 1 for read-only.",
      "A partition table is a map of where each partition starts and ends, stored at the start of the disk, and it is separate from any filesystem.",
      "lsblk reads the same kernel data and prints the tree, the sizes, the read-only flag, and the mount points of each device."
    ],
    furtherReading: [
      { title: "lsblk(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/lsblk.8.html" },
      { title: "The Linux kernel documentation: block layer", url: "https://docs.kernel.org/block/index.html" },
      { title: "Bash Reference Manual: Shell Arithmetic", url: "https://www.gnu.org/software/bash/manual/bash.html" }
    ]
  },
  "filesystems-and-mount": {
    title: "Filesystems & mount",
    intuition: "<p>A filesystem is a structure written onto a device, and mounting is the act of attaching that structure to a directory in your single tree of files. Once you know that <code>/</code> is only one mount among many, the output of <code>df</code>, the contents of <code>/proc/mounts</code>, and the odd behavior of a directory that seems to be empty all start to make sense.</p>",
    content: '<div class="lesson-content">' +
      '<h2>One tree, many filesystems</h2>' +
      '<p>Unix presents every file under one root directory, <code>/</code>. Nothing in the path tells you where the bytes actually live. A file under <code>/home</code> may be on a disk partition, <code>/tmp</code> may be in RAM, and <code>/proc</code> may not be stored anywhere at all. The system stitches these together with mounts. A mount attaches a filesystem, which is a tree of files and directories, at an existing directory called the mount point.</p>' +
      '<p>After a mount, the directory at the mount point shows the contents of the mounted filesystem. The files that were in that directory before the mount are hidden, not deleted, and they reappear when the filesystem is unmounted. This is why a directory that seems empty can still hold data, and why you should check the mount table when a path behaves strangely.</p>' +
      '<h2>The mount table</h2>' +
      '<p>The kernel records the mounts that are active in <code>/proc/mounts</code>. Each line has six fields: the source device or name, the mount point, the filesystem type, the mount options, and two legacy fields used by dump and fsck. The file is read-only and always current, which makes it more reliable than the older <code>/etc/mtab</code> that some systems keep for compatibility.</p>' +
      '<pre><code class="language-bash">awk \'$2 == "/" || $2 == "/tmp" { print $2, $3 }\' /proc/mounts</code></pre>' +
      '<p>The command prints the mount point and the filesystem type for the root directory and for <code>/tmp</code>. In the lab, <code>/</code> is an overlay filesystem and <code>/tmp</code> is a tmpfs. The next lesson explains both. The field you usually need is the third one, the type, because the type tells you the behavior: whether data survives a reboot, whether writes are allowed, and whether the filesystem is backed by a real disk at all.</p>' +
      '<h2>Finding the filesystem for a path</h2>' +
      '<p>Given any path, you can ask which filesystem holds it. The <code>findmnt</code> tool from util-linux does this directly. With <code>-T</code> it walks up from the path to the nearest mount point, and with <code>-n</code> and <code>-o</code> it prints only the columns you choose.</p>' +
      '<pre><code class="language-bash">findmnt -n -o TARGET,SOURCE,FSTYPE -T /workspace</code></pre>' +
      '<p>In the lab the answer for <code>/workspace</code> is the root mount, because the home directory is not a separate mount. This is an important point. A directory is not a mount just because it is in your home. Only entries in the mount table are mounts.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The lab has no <code>mount</code> permission for your user. Read the table and learn the commands, but do not try to attach a filesystem yourself. Attaching a filesystem needs root, and on a real system the same mount table is changed by the init system or by <code>/etc/fstab</code> at boot.</p></div>' +
      '<h2>Options that change behavior</h2>' +
      '<p>The options field controls how a mounted filesystem behaves. The most common are <code>ro</code> for read-only, <code>rw</code> for read-write, <code>noexec</code> to forbid running programs from it, and <code>nosuid</code> to ignore set-user-ID bits. A read-only option applies even to root. If a filesystem is mounted <code>ro</code>, no write system call succeeds on it until it is remounted, regardless of the file permission bits.</p>' +
      '<p>You can read the options of the root mount with one short pipeline. The output is long, because overlay options list directory paths, so the lesson shows only the field count.</p>' +
      '<pre><code class="language-bash">awk \'$2 == "/" { print NF, $4 }\' /proc/mounts | cut -c1-80</code></pre>' +
      '<h2>Mounts that come from configuration</h2>' +
      '<p>Most mounts made at boot come from a file named <code>/etc/fstab</code>. Each line describes one mount: the device or label, the mount point, the filesystem type, the options, and the order in which checks run. The init system reads the file and performs each mount, so the table you see after boot reflects both the file and any mounts someone made by hand since then.</p>' +
      '<p>Editing that file is a privileged change with real consequences. A wrong entry can stop a machine from booting, and a wrong option can make a filesystem read-only with no warning in the programs that use it. Reading the file is harmless, and it tells you what the machine intends to have mounted. Comparing it with the live table is the fastest way to find a mount that failed or was never attempted.</p>' +
      '<p>A mount listed in the file but absent from the table means the mount failed or did not run. A mount present in the table but absent from the file was made by hand, or by a program that calls mount itself. Both cases are easy to see with two read-only commands whose output you can compare.</p>' +
      '<pre><code class="language-bash">cat /etc/fstab 2&gt;/dev/null | head -5\nwc -l &lt; /proc/mounts</code></pre>' +
      '<p>The first command prints the start of the file if it exists, and the second counts the live mounts. Neither one changes anything, which is the kind of inspection you should always do before a change.</p>' +
      '<h2>Filesystems are not the same as disks</h2>' +
      '<p>The source column in the mount table is not always a device. For tmpfs the source is the word <code>tmpfs</code>, and for overlay it is the word <code>overlay</code>. Both are filesystems implemented in software. A tmpfs keeps its files in memory and a filesystem like ext4 keeps them on a block device, but both are mounted and checked in the same way. When you see a filesystem type, read it as a description of how the data is stored and how the kernel handles requests for it.</p>' +
      '<h2>Hands-on: read the mount table</h2>' +
      '<p>Use the mount table to answer two questions: what filesystem holds the root, and what filesystem holds <code>/tmp</code>. Compare the answer with what <code>findmnt</code> reports for the same paths. Two independent sources agreeing is the habit that catches mistakes.</p>' +
      '<pre><code class="language-bash">findmnt -n -o TARGET,FSTYPE / /tmp\nawk \'$2 == "/tmp" { print $3 }\' /proc/mounts</code></pre>' +
      '<p>The root line shows <code>overlay</code> and the <code>/tmp</code> line shows <code>tmpfs</code>. The two commands read different sources, the mount table through the kernel and the findmnt library, and they agree because they describe the same kernel state.</p>' +
      '</div>',
    keyTakeaways: [
      "A mount attaches a filesystem to an existing directory, and the files that were under that directory are hidden, not deleted, until unmount.",
      "/proc/mounts lists every active mount with its source, mount point, filesystem type, and options, and it is always current.",
      "findmnt -T PATH reports the filesystem that holds any path by walking up to the nearest mount point.",
      "Filesystem types such as tmpfs and overlay describe behavior, and they are not always backed by a block device."
    ],
    furtherReading: [
      { title: "mount(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/mount.8.html" },
      { title: "The Linux kernel documentation: filesystems", url: "https://docs.kernel.org/filesystems/index.html" },
      { title: "syscalls(2) - Linux manual page", url: "https://man7.org/linux/man-pages/man2/syscalls.2.html" }
    ]
  },
  "disk-usage-df-du": {
    title: "Disk Usage: df & du",
    intuition: "<p>Two questions look similar and have different answers. <code>df</code> asks how full a filesystem is, and <code>du</code> asks how much space a directory tree uses. The first is a property of the filesystem. The second is a sum you calculate by walking the files. Knowing which question you are asking prevents most confusion about a disk that seems full while the files you can see look small.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Two tools, two questions</h2>' +
      '<p><code>df</code>, short for disk free, reports the state of each mounted filesystem. It asks the filesystem for its total size, how much is in use, and how much is available to ordinary users. It does not walk your files. <code>du</code>, short for disk usage, walks a directory tree and adds up the space each file occupies. It is a measurement of paths, and it costs time proportional to the number of files.</p>' +
      '<p>The mismatch between the two is normal. A file that was deleted while a program still has it open takes space that <code>du</code> cannot see but <code>df</code> does count. A directory tree that is a mount point is counted by <code>du</code> only if you cross into it. Each tool is right about its own question.</p>' +
      '<h2>Reading df</h2>' +
      '<p>Pass a path to <code>df</code> and it reports the filesystem that holds that path. The <code>-P</code> flag selects the POSIX output format, which uses one line per filesystem and fixed column order, so it is safe to parse in scripts. The <code>-h</code> flag makes sizes human-readable for people, and it is the format you usually want at a terminal.</p>' +
      '<pre><code class="language-bash">df -P /workspace\ndf -h /workspace</code></pre>' +
      '<p>The first column is the filesystem source, the second is the total size in 1024-byte blocks, the third is the amount used, the fourth is the amount available, and the last column is the mount point. In the lab, the source is <code>overlay</code> and the mount point is <code>/</code>, because the root overlay holds the workspace. The total and available numbers are small, so the lab is a good place to watch them change.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>df -i</code> when a disk reports free space but writes still fail with "No space left on device". That message can also mean the filesystem has run out of inodes, the records that describe files, and <code>df -i</code> shows that count separately.</p></div>' +
      '<h2>Reading du</h2>' +
      '<p><code>du</code> with no options prints the size of every directory under the path it is given. That output is noisy in a large tree, so most people add <code>-s</code> to print a single total and <code>-h</code> for readable units. The <code>--apparent-size</code> flag reports the size of the file data as the program sees it, not the number of blocks the storage uses, and the <code>-b</code> flag is shorthand for bytes with apparent size.</p>' +
      '<pre><code class="language-bash">du -sh /usr/bin\ndu -sb --apparent-size /workspace</code></pre>' +
      '<p>The difference between blocks and apparent size matters for sparse files. A file can claim a size of one gigabyte while occupying almost no blocks, because most of it is holes that were never written. The block count reflects storage, and the apparent size reflects what a program that reads the file will see. For ordinary files on the lab the two numbers are close.</p>' +
      '<h2>Finding the big things</h2>' +
      '<p>When a disk is full, the usual pattern is to ask <code>du</code> for the largest entries one level down and then descend into the largest one. Sorting numerically on the first column does the job. The pattern uses only standard tools, so it works on any system.</p>' +
      '<pre><code class="language-bash">du -s /usr/* 2>/dev/null | sort -n | tail -3</code></pre>' +
      '<p>The sort is numeric, so the last three lines are the three largest directories. You can repeat the command on one of them to go deeper. The <code>2&gt;/dev/null</code> part discards permission errors for directories you cannot read, which otherwise clutter the output.</p>' +
      '<h2>Why the numbers disagree</h2>' +
      '<p>Beginners often expect <code>df</code> and <code>du</code> to agree, and when they do not, they assume one of them is broken. Several ordinary causes explain the gap. Reserved blocks hold back a share of a filesystem for privileged processes, so <code>df</code> can report a disk as full for ordinary users while some space remains. Filesystem metadata, such as the journal and the inode tables, takes space that no file size includes. A file removed while a process still holds it open keeps its blocks until that process closes it.</p>' +
      '<p>Overlay and tmpfs add another layer of interpretation. The space <code>df</code> reports for an overlay is the space of the filesystem underneath it, and a tmpfs reports the limit set by its mount options. A tree that lives on such a filesystem can therefore be far smaller than the free space suggests, or the reverse, depending on which layer you measure.</p>' +
      '<p>The safe habit is to decide the question before you run a command. If you want to know which directory is large, ask <code>du</code>. If you want to know whether a filesystem is about to fail, ask <code>df</code>, and check <code>df -i</code> as well. Both tools are correct about what they measure, and most confusion comes from asking one of them the other tool\'s question.</p>' +
      '<h2>Mounts and du</h2>' +
      '<p>By default, <code>du</code> counts everything under the path it is given, including other filesystems mounted inside it. The <code>-x</code> flag stops it at filesystem boundaries, so a tree that includes a mounted disk reports only the files on the filesystem you asked about. This is useful when the answer should describe one device and not the whole tree.</p>' +
      '<h2>Hands-on: measure a tree you control</h2>' +
      '<p>Build a directory whose size you know, then check it with both tools. The file sizes come from <code>head</code> reading from <code>/dev/zero</code>, which produces an exact number of zero bytes. The directory will contain one megabyte and two kilobytes of data, so its apparent size is at least that many bytes.</p>' +
      '<pre><code class="language-bash">mkdir -p data\nhead -c 1048576 /dev/zero &gt; data/one.bin\nhead -c 2048 /dev/zero &gt; data/two.bin\ndu -sb --apparent-size data</code></pre>' +
      '<p>The output of the last command is at least 1050624, which is the sum of the two files. It can be larger by the size of the directory entry itself, which is the detail that separates a careful reading from a casual one. Compare the apparent size with what <code>df -P</code> reports for the filesystem, and notice that <code>df</code> counts blocks shared by the whole filesystem while <code>du</code> counts only your tree.</p>' +
      '</div>',
    keyTakeaways: [
      "df reports the size and use of a whole filesystem, while du sums the files under a path, so their numbers answer different questions.",
      "df -P gives a stable one-line-per-filesystem format for scripts, and df -i shows inode use when space is reported but writes fail.",
      "du -sh gives a readable total, du -sb --apparent-size gives the size of the data, and du -x stays on one filesystem.",
      "Sort the output of du -s with sort -n to find the largest directories when a disk is full."
    ],
    furtherReading: [
      { title: "df(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/df.1.html" },
      { title: "du(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/du.1.html" },
      { title: "GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "tmpfs-and-overlayfs": {
    title: "tmpfs & overlayfs",
    intuition: "<p>Not every filesystem lives on a disk. A tmpfs keeps its files in memory and forgets them when it is unmounted or the machine stops. An overlay filesystem stacks a read-only layer under a writable one and presents the result as a single tree. Both are ordinary mounts, and both explain behavior that surprises people who assume that every write goes to a durable disk.</p>",
    content: '<div class="lesson-content">' +
      '<h2>tmpfs: files in memory</h2>' +
      '<p>A tmpfs is a filesystem whose contents live in the kernel page cache and swap, not on a block device. Files you create there are fast to read and write, and they disappear at unmount or at shutdown. The directory <code>/tmp</code> is commonly a tmpfs for this reason: scratch files do not need to survive a reboot, and they should not leave debris on the disk.</p>' +
      '<p>A tmpfs has a size limit, which defaults to a fraction of physical memory. Writing past the limit fails with "No space left on device" even if the underlying system has free memory elsewhere. The size is a property of the mount, not of the files, and the kernel enforces it on every write.</p>' +
      '<pre><code class="language-bash">awk \'$2 == "/tmp" { print $1, $3 }\' /proc/mounts</code></pre>' +
      '<p>The source of a tmpfs is the word <code>tmpfs</code>, because there is no device behind it. In the lab, <code>/tmp</code> is a tmpfs, and that is why anything you put there vanishes when you reload the page. Use <code>/workspace</code> for files you want to keep for the rest of the session.</p>' +
      '<p>Choosing tmpfs has real trade-offs. Because the data lives in RAM and swap, heavy writes can push the system into memory pressure, and the kernel may move pages to swap, which is slower than RAM but often faster than a disk. A tmpfs is therefore well suited to scratch space, temporary build output, and lock files. It is a poor place for a database or a long download that you cannot afford to lose.</p>' +
      '<p>The same reasoning explains why a tmpfs has permissions and a size limit but no journal. There is no disk to protect and no crash to recover from, so the filesystem does not carry the structures that a disk filesystem needs to survive a power loss.</p>' +
      '<h2>Overlay: stacking layers</h2>' +
      '<p>An overlay filesystem merges several directory trees into one view. It has a set of lower layers, which are read-only, and one upper layer, which is writable. A lookup finds a file in the upper layer first and then the lower layers. A write to a file that exists only in a lower layer first copies the file up into the upper layer, and then the write happens there. The lower layer is never changed.</p>' +
      '<p>Deletion works through whiteouts. When you delete a file that exists in a lower layer, the overlay cannot remove it from that read-only layer, so it records a special marker in the upper layer that hides the lower file. The file still exists in the lower layer. It is merely invisible through the merged view.</p>' +
      '<p>This model is why container images are cheap. Many containers share the same read-only image layers, and each container adds its own small writable layer. The overlay merges them into a single root. The Linux kernel documentation describes the exact rules, and the lesson links to it below.</p>' +
      '<h2>Finding the overlay in the lab</h2>' +
      '<p>The root of this lab is an overlay. You can see the source, the type, and the options with one command. The options name the lower directories and the upper directory, which is the detail that shows the layering.</p>' +
      '<pre><code class="language-bash">findmnt -n -o SOURCE,FSTYPE / | cut -c1-70</code></pre>' +
      '<p>The type is <code>overlay</code>. The full options list is long, because it names several directories, but its first part reads like a list of lower and upper paths. You do not need to memorize those paths. What matters is the principle: reads come through the stack, writes land in the upper layer, and the lower layers stay fixed.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>A lower layer on this machine is a read-only disk image, so the files that came with the system cannot be edited in place. Writes to them land in a writable layer above, and that layer lives in memory. A reload of the lab page returns the root to its starting state.</p></div>' +
      '<h2>Writing in a layered tree</h2>' +
      '<p>Files that come with the system live in the lower layer, and your user cannot change them. Writes to new paths always land in the writable layer. A file you create in <code>/workspace</code> therefore lives in the upper layer from the first byte, and the demonstration below uses such a file. The copy-up rule still applies to any lower file that a process with the right permissions edits, because the overlay copies the file up before the first write.</p>' +
      '<pre><code class="language-bash">echo hello &gt; notes.txt\nfindmnt -n -o FSTYPE -T notes.txt</code></pre>' +
      '<p>The second command reports <code>overlay</code>, because the file lives in the merged root. Reading the same information from the mount table gives the same answer, and that is the point: the path tells you nothing about the layer, but the mount does.</p>' +
      '<h2>Why this matters when you debug</h2>' +
      '<p>Knowing the layering changes how you investigate a problem. If a file is "missing" after an update, the upper layer may hide a lower file through a whiteout. If a change disappears after a reboot, you were probably writing to a tmpfs or to the upper layer of a stateless system. If a write fails on a read-only disk, look at the lower layer, not at the permissions of the file.</p>' +
      '<h2>Hands-on: classify the mounts</h2>' +
      '<p>Build a short report that lists each mount point with its type for the two kinds of filesystem in this lesson. The report separates the durable overlay root from the memory-backed tmpfs, so you can see which paths will survive a reload.</p>' +
      '<pre><code class="language-bash">awk \'$3 == "tmpfs" || $3 == "overlay" { print $2, $3 }\' /proc/mounts</code></pre>' +
      '<p>The output lists <code>/</code> with <code>overlay</code> and <code>/tmp</code> with <code>tmpfs</code>, and it may list more tmpfs mounts. Read each line and ask whether the data behind it would survive a reload. That question is the practical test for any mount you meet.</p>' +
      '</div>',
    keyTakeaways: [
      "A tmpfs keeps files in memory, has a size limit set by the mount, and loses its contents at unmount or shutdown.",
      "An overlay merges read-only lower layers with one writable upper layer, copies a file up before a write, and uses whiteouts to hide deleted lower files.",
      "In the lab, the root is an overlay and /tmp is a tmpfs, so files in /workspace persist for the session and files in /tmp do not survive a reload.",
      "Use findmnt -T or the mount table to decide whether a path is durable before you trust it with important data."
    ],
    furtherReading: [
      { title: "The Linux kernel documentation: overlayfs", url: "https://docs.kernel.org/filesystems/overlayfs.html" },
      { title: "The Linux kernel documentation: tmpfs", url: "https://docs.kernel.org/filesystems/tmpfs.html" },
      { title: "mount(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/mount.8.html" }
    ]
  },
  "archiving-with-tar": {
    title: "Archiving with tar",
    intuition: "<p>An archive is a single file that holds a tree of other files together with their names, directories, sizes, and modes. The tool that has made this format standard on Unix is <code>tar</code>, short for tape archive. Learning its three basic modes, create, list, and extract, gives you a reliable way to move, back up, and inspect whole directory trees.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What an archive is</h2>' +
      '<p>A tar archive is a sequence of entries. Each entry starts with a header that records the name, the file type, the permissions, the owner, the size, and the modification time. The data for regular files follows the header, padded to a fixed block size. Directories and symbolic links have headers but no data. Because the whole tree is one stream, you can copy it, compress it, send it over a network, or store it on tape without losing the structure.</p>' +
      '<p>The format is simple on purpose. It does not compress anything, it does not index the contents, and it does not check integrity. Those jobs belong to other tools that work on the stream, and later lessons in this module use <code>gzip</code>, <code>xz</code>, and <code>sha256sum</code> for them.</p>' +
      '<h2>The three modes</h2>' +
      '<p>Every tar command needs one mode option. <code>-c</code> creates an archive from the paths you name. <code>-t</code> lists the entries in an archive without extracting them. <code>-x</code> extracts entries into the current directory or the directory you choose with <code>-C</code>. The <code>-f</code> option names the archive file, and <code>-v</code> prints each name as it is processed. A common mistake is leaving out <code>-f</code>, in which case tar reads from or writes to a default device.</p>' +
      '<p>Create a small tree and archive it. The learner in the lab creates files with plain redirection, so every step can be repeated exactly.</p>' +
      '<pre><code class="language-bash">mkdir -p project\necho alpha &gt; project/a.txt\necho beta &gt; project/b.txt\ntar -cf project.tar project</code></pre>' +
      '<p>The archive contains the directory <code>project/</code> and both files. Notice that the paths in the archive are the paths you gave to tar. If you pass a relative path, the archive stores a relative path, and extraction recreates the same relative tree.</p>' +
      '<h2>Listing before you extract</h2>' +
      '<p>Listing an archive first is the safest habit. It shows what the archive will write, and it reveals absolute paths or unexpected top-level names before any file is created. Add <code>-v</code> to see the modes, owners, sizes, and dates as well.</p>' +
      '<pre><code class="language-bash">tar -tf project.tar\ntar -tvf project.tar</code></pre>' +
      '<p>The first form prints names only. The second prints a long listing like <code>ls -l</code>. Both read the archive without touching the disk tree, so they are the correct way to check an unknown archive from the internet.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>An archive can contain absolute paths or <code>../</code> entries. Modern GNU tar strips leading slashes and refuses to write outside the target directory by default, but a list command is still the way to be sure before you extract.</p></div>' +
      '<h2>Extracting into a directory</h2>' +
      '<p>Extraction writes files relative to the current directory unless you choose another with <code>-C</code>. Using <code>-C</code> keeps a restore separate from the original tree, which is what you want when you are testing a backup.</p>' +
      '<pre><code class="language-bash">mkdir -p restore\ntar -xf project.tar -C restore\ndiff -r project restore/project &amp;&amp; echo same</code></pre>' +
      '<p>The <code>diff -r</code> command compares the two trees recursively. When it prints nothing and the message <code>same</code> appears, the restored tree matches the original byte for byte, names and directory structure included. A restore that you have not compared is a guess.</p>' +
      '<h2>Selecting members</h2>' +
      '<p>You can add only some entries to an archive. The <code>-C</code> option also works on create, and it changes directory before reading the next name. The archive then stores names relative to that directory, which keeps paths short and predictable.</p>' +
      '<pre><code class="language-bash">tar -cf only-a.tar -C project a.txt\ntar -tf only-a.tar</code></pre>' +
      '<p>The listing shows only <code>a.txt</code>. The name in the archive has no <code>project/</code> prefix, because the directory change happened before the entry was read. This is the form you will use in backup scripts that gather files from several places.</p>' +
      '<h2>Common mistakes with paths</h2>' +
      '<p>Most restore problems come from paths, not from tar itself. An archive that stores <code>project/a.txt</code> extracts under whatever directory you name with <code>-C</code>, so a restore into the wrong directory creates a second copy without any error. Listing the archive first shows the stored names, so you can decide where they belong before anything is written.</p>' +
      '<p>Absolute paths are the second source of surprises. When you archive a path that starts with a slash, GNU tar removes the leading slash by default, so the stored names are relative and extraction writes under the directory you choose. Keeping the slash would write over the live system when you restore, which is why the default is safe and why you should not override it casually.</p>' +
      '<p>The third mistake is archiving a directory that is still changing. Tar reads files one at a time, so a file that changes during the run can be captured in a mixed state. For a consistent copy, stop the writer or copy from a snapshot, and archive the snapshot.</p>' +
      '<h2>Reading one member without extracting</h2>' +
      '<p>Two forms are useful for peeking at an archive. The first lists entries with a pattern, which narrows the output to the names you care about. The second extracts one file to standard output, so you can read a single member without creating anything on disk.</p>' +
      '<pre><code class="language-bash">tar -tf project.tar \'*/a.txt\'\ntar -xOf project.tar project/a.txt</code></pre>' +
      '<p>The <code>-O</code> option sends the extracted data to standard output, so the second command prints <code>alpha</code> and creates no file. Both forms leave the working directory untouched, so they are safe to use on an archive you have not yet decided to trust. Extraction comes only after the listing looks right.</p>' +
      '<h2>Hands-on: create, list, and restore</h2>' +
      '<p>Combine the three modes. Create an archive of the <code>project</code> directory, list it, and restore it into a new directory. The final comparison is the test that the archive is complete.</p>' +
      '<pre><code class="language-bash">tar -cf backup.tar project\ntar -tf backup.tar\nmkdir check\ntar -xf backup.tar -C check\ndiff -r project check/project &amp;&amp; echo restored</code></pre>' +
      '<p>If the comparison prints the word <code>restored</code>, the archive contains everything the original tree had. Keep this three step rhythm, create then list then restore and compare, for any backup you rely on.</p>' +
      '</div>',
    keyTakeaways: [
      "A tar archive is one stream of headers and data that stores a tree's names, types, modes, and contents, and it does not compress or checksum anything by itself.",
      "Use -c to create, -t to list, and -x to extract, and always name the archive with -f.",
      "List an archive with tar -tf before extracting it, and use -C to choose the directory that receives the files.",
      "Verify a restore with diff -r against the original tree, because a successful extract does not prove the contents match."
    ],
    furtherReading: [
      { title: "GNU tar Manual", url: "https://www.gnu.org/software/tar/manual/tar.html" },
      { title: "The Open Group: Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" },
      { title: "The GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  },
  "compression-gzip-and-xz": {
    title: "Compression: gzip & xz",
    intuition: "<p>Compression rewrites a stream into a shorter one that can be expanded back to the exact original bytes. gzip and xz are two standard compressors with different trade-offs: gzip is quick and widely available, while xz usually produces smaller files at the cost of more time and memory. Both work on a single stream, so they pair naturally with tar.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Lossless compression on a stream</h2>' +
      '<p>A general compressor looks for repeated patterns in its input and encodes them more compactly. The output can be decoded to exactly the input, byte for byte, which is why these tools are called lossless. Text, logs, and source code compress very well because they repeat words and structures. Data that is already compressed, such as JPEG images or encrypted files, barely shrinks at all.</p>' +
      '<p>gzip uses the DEFLATE method, which combines a sliding window of recent data with Huffman coding. xz uses the LZMA2 method, which searches a larger window and produces a more compact encoding. The same input often becomes smaller with xz, and the price is more CPU time while compressing and more memory.</p>' +
      '<h2>gzip basics</h2>' +
      '<p>By default, <code>gzip</code> replaces the file you give it with a file that has a <code>.gz</code> suffix. The <code>-k</code> flag keeps the original, which is useful while you are learning. The <code>-c</code> flag writes the result to standard output instead, and it is the form you use in pipelines.</p>' +
      '<pre><code class="language-bash">seq 1 1000 &gt; numbers.txt\ngzip -k numbers.txt\nls -l numbers.txt numbers.txt.gz</code></pre>' +
      '<p>The listing shows both files. The compressed one is much smaller than the original, because the numbers in the file repeat digits and line endings in a regular pattern. To check the result without writing a copy of the file, use the test mode <code>-t</code>, which decodes the stream and verifies its internal checksum.</p>' +
      '<pre><code class="language-bash">gzip -t numbers.txt.gz &amp;&amp; echo intact</code></pre>' +
      '<h2>Decompressing and comparing</h2>' +
      '<p>Use <code>-d</code> to decompress, or call <code>gunzip</code>, which is the same program under another name. To prove that a round trip is exact, decompress to standard output and compare it with the original using <code>cmp</code>, which prints nothing when the files are identical.</p>' +
      '<pre><code class="language-bash">gzip -dc numbers.txt.gz | cmp - numbers.txt &amp;&amp; echo identical</code></pre>' +
      '<p>The dash tells <code>cmp</code> to read its first file from standard input. The round trip is the strongest test you can run, because a compressor that loses even one byte would fail it.</p>' +
      '<h2>xz and its levels</h2>' +
      '<p><code>xz</code> has the same basic options. The <code>-k</code> flag keeps the original, <code>-d</code> decompresses, and <code>-c</code> writes to standard output. It also takes a compression level from <code>-0</code> to <code>-9</code>, where a higher number uses more memory and time for a smaller result. The default is <code>-6</code>. On this lab machine, level 9 needs more memory than the guest has, so the examples below use level 6, and a run at level 9 here stops with an out-of-memory error. The level affects the size of the output, not whether the output decompresses correctly.</p>' +
      '<pre><code class="language-bash">xz -k -6 numbers.txt\nxz -t numbers.txt.xz &amp;&amp; echo intact\nls -l numbers.txt.gz numbers.txt.xz</code></pre>' +
      '<p>Compare the sizes of the two compressed files. For a file of 1000 short lines, the difference between the two methods can be small, and in a few cases gzip wins. Measure the actual files instead of trusting a rule of thumb, and remember that the test that matters is the round trip.</p>' +
      '<div class="callout callout--tip"><div class="callout__title">Tip</div><p>Use <code>stat -c %s FILE</code> when you want only the size in bytes, which is easier to compare in a script than the long listing from <code>ls -l</code>.</p></div>' +
      '<h2>Compression and tar</h2>' +
      '<p>A tar archive is already a stream, so it is simple to compress it as a whole. The command <code>tar -cf - project | gzip -c</code> writes the archive to standard output and pipes it through gzip. The GNU tar options <code>-z</code> for gzip and <code>-J</code> for xz do the same thing in one step, and the archive then has a name such as <code>project.tar.gz</code>.</p>' +
      '<pre><code class="language-bash">tar -czf project.tar.gz project\ntar -tzf project.tar.gz</code></pre>' +
      '<p>The listing mode needs the same compression flag as the create mode, because tar cannot know the format of an archive without being told. Reading a compressed archive with the wrong flag produces an error that looks like a corrupt file.</p>' +
      '<h2>Choosing a level and a format</h2>' +
      '<p>The level you pick is a trade-off between time, memory, and size. A high xz level can need a lot of memory to decompress as well as to compress, which matters on small machines. For a one-time archive that is read rarely, a high level is worth the cost. For a file that is rewritten often, such as a log rotated every hour, a low level keeps each run cheap.</p>' +
      '<p>The format matters too. gzip is available almost everywhere and is the default in many protocols that carry compressed content. xz is common for source tarballs and packages, where the smaller download repays the extra CPU time. Choose a format your reader can open, and use xz when size is the priority and both ends support it.</p>' +
      '<p>Compression never replaces integrity checks. A compressed file that is damaged on disk may decompress to garbage or fail partway through. Both formats carry internal checks, so <code>gzip -t</code> and <code>xz -t</code> catch many errors. For a file you must keep for years, a separate digest from the checksum lesson is the stronger test.</p>' +
      '<h2>Streams, pipes, and standard input</h2>' +
      '<p>Both tools read standard input when no file is named, and both write to standard output with <code>-c</code>. That lets you compress data as it is produced, without a temporary file on disk. The pipeline below compresses and decompresses a stream and counts its lines, which is the same mechanism log tools use to inspect large compressed files.</p>' +
      '<pre><code class="language-bash">seq 1 500 | gzip -c | gzip -dc | wc -l</code></pre>' +
      '<p>The output is 500. The data was compressed, decompressed, and counted without touching the disk, and the same pattern lets a backup pipeline avoid intermediate copies entirely.</p>' +
      '<h2>Hands-on: compare two compressors</h2>' +
      '<p>Create a text file with 1000 lines, compress it with both tools, verify both results, and record which one is smaller. The check is that each compressed file decodes to the original and that you can say which is smaller with evidence.</p>' +
      '<pre><code class="language-bash">seq 1 1000 &gt; log.txt\ngzip -k -9 log.txt\nxz -k -6 log.txt\nstat -c "%n %s" log.txt.gz log.txt.xz</code></pre>' +
      '<p>The last command prints the name and size of each compressed file. Pick the smaller one, then confirm the round trip with <code>cmp</code> for that method. A size comparison is only useful when the output decodes correctly.</p>' +
      '</div>',
    keyTakeaways: [
      "gzip (DEFLATE) and xz (LZMA2) are lossless: decompressing the output gives back the exact input bytes.",
      "gzip -k keeps the original and gzip -t tests a stream without writing it out; xz accepts the same flags and levels from -0 to -9.",
      "Verify a compressed file with a round trip, for example gzip -dc FILE.gz | cmp - FILE, before you delete the original.",
      "tar -z and tar -J compress an archive in one step, and the listing or extraction command must use the same compression flag."
    ],
    furtherReading: [
      { title: "gzip(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/gzip.1.html" },
      { title: "GNU gzip Manual", url: "https://www.gnu.org/software/gzip/manual/gzip.html" },
      { title: "GNU tar Manual", url: "https://www.gnu.org/software/tar/manual/tar.html" }
    ]
  },
  "copying-trees-cp-a": {
    title: "Copying Trees: cp -a & Preserving Metadata",
    intuition: "<p>Copying a file is simple, but copying a tree is not. A correct copy keeps symbolic links as links, keeps permissions and ownership where it can, and keeps the structure of directories intact. <code>cp -a</code> is the option that asks for all of that at once, and understanding what it preserves tells you when a copy is a real copy.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a file carries besides its bytes</h2>' +
      '<p>A file has more than data. It has a mode, which holds the read, write, and execute bits and special flags, an owner and group, timestamps for access and modification, and sometimes extended attributes. A symbolic link is a file whose data is a path, and a hard link is a second name for the same inode. A copy that loses any of these may still look right at a glance and behave differently later.</p>' +
      '<p>By default, <code>cp</code> copies the contents of a file into a new file and sets the new file mode from the source mode masked by your umask. It does not copy the owner, and it does not copy the timestamps. For a single file that is often what you want. For a tree, the defaults can change the meaning of the data.</p>' +
      '<h2>What -a means</h2>' +
      '<p>The <code>-a</code> option is shorthand for <code>-dR --preserve=all</code>. The <code>-R</code> flag copies directories recursively. The <code>-d</code> flag copies symbolic links as links instead of following them, and it also preserves hard links among the copied files. The <code>--preserve=all</code> flag keeps mode, ownership, timestamps, and as much metadata as the system allows.</p>' +
      '<p>The option matters most for symbolic links. Without <code>-d</code>, copying a link can copy the file it points to, which may be somewhere else entirely or may not exist in the new tree. With <code>-a</code>, the new tree contains a link with the same target, and that is a faithful copy.</p>' +
      '<h2>Building a tree with a link</h2>' +
      '<p>To see the difference, build a small tree that includes a symbolic link, then copy it with <code>cp -a</code>. The tree has one file with a restrictive mode and one link to that file.</p>' +
      '<pre><code class="language-bash">mkdir -p src\necho one &gt; src/a\nchmod 640 src/a\nln -s a src/link\ncp -a src copy</code></pre>' +
      '<p>The copy is complete. The mode of <code>copy/a</code> is still 640, and <code>copy/link</code> is still a symbolic link that points to <code>a</code>. You can check both facts directly with <code>stat</code> and <code>readlink</code>. The first prints the mode in octal, and the second prints the target of the link without following it.</p>' +
      '<pre><code class="language-bash">stat -c "%a %n" copy/a\nreadlink copy/link</code></pre>' +
      '<h2>Verifying a copy</h2>' +
      '<p>A copy is not finished until you compare it. <code>diff -r</code> compares the trees by name and by content. It reports a difference when a file is missing or its bytes change, but it does not compare modes or ownership. For those, use <code>stat</code> on each side, or ask <code>ls -l</code> for a long listing.</p>' +
      '<pre><code class="language-bash">diff -r src copy &amp;&amp; echo tree-matches</code></pre>' +
      '<p>Use the content comparison together with the metadata check. A tree that matches in content but has lost its modes is still a broken copy for programs that depend on execute bits or restricted access.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>Ownership is preserved only when the copying user is allowed to set it. As an ordinary user, <code>cp -a</code> keeps your own ownership and cannot give files to another owner. Root can preserve owners, which is one reason backups are usually taken by a privileged account.</p></div>' +
      '<h2>Copying into a different place</h2>' +
      '<p>If the destination already exists, <code>cp -a src dest</code> creates <code>dest/src</code> when <code>dest</code> is a directory. Be deliberate about the trailing slash. A slash after the source name copies its contents instead of the directory itself. Both forms are useful, but mixing them up is the most common cause of a copy with an extra level of nesting.</p>' +
      '<pre><code class="language-bash">mkdir -p mirror\ncp -a src/. mirror/</code></pre>' +
      '<p>The <code>src/.</code> form copies the contents of <code>src</code> into <code>mirror</code> directly. The result is the same as copying the tree, without the extra directory level.</p>' +
      '<h2>When not to preserve everything</h2>' +
      '<p>Preserving everything is right for a backup, but it is not always right for a copy meant to become a new file. Copying a downloaded program into a shared directory with its original owner may be wrong. Copying files out of another system may carry over settings that do not belong on the target. Read what a copy preserves before you choose the flag, and keep only the attributes the job needs.</p>' +
      '<p>The reverse problem is just as real. A plain <code>cp</code> of a tree can produce links whose targets were not copied, and it applies the umask of the copying shell to every file. These differences are silent. The tree looks fine until a script runs and fails on a missing link or on a file that is no longer executable.</p>' +
      '<h2>Permissions and the umask</h2>' +
      '<p>The umask is a mask that removes bits from the mode of every new file. With the common umask of 022, a file created with a requested mode of 666 receives 644, and a directory created with 777 receives 755. A plain copy applies the same mask to the copy. Preserving the mode keeps the source mode, including bits the mask would remove, which is what <code>-a</code> does for you.</p>' +
      '<p>You can see the effect of your own umask with one command. The mode printed is a three digit octal value, and it shows what a new regular file receives when you do not name a mode.</p>' +
      '<pre><code class="language-bash">umask\ntouch fresh.txt\nstat -c "%a %n" fresh.txt</code></pre>' +
      '<h2>Hands-on: a faithful mirror</h2>' +
      '<p>Make a tree with a link and a restrictive file, mirror it with the contents form of <code>cp -a</code>, and prove the copy is faithful with a content comparison and a link check. The test of a copy is whether the copy behaves the same as the source.</p>' +
      '<pre><code class="language-bash">mkdir -p tree/inner\necho data &gt; tree/inner/file\nln -s inner/file tree/shortcut\ncp -a tree/. mirror2/\ndiff -r tree mirror2 &amp;&amp; readlink mirror2/shortcut</code></pre>' +
      '<p>The final command prints <code>inner/file</code>, which is the target of the link in the copy. A content match together with a link that still points to the same relative path is the result you want from <code>cp -a</code>.</p>' +
      '</div>',
    keyTakeaways: [
      "A file carries mode, owner, timestamps, and links as well as data, and a plain cp may lose some of them.",
      "cp -a is shorthand for -dR --preserve=all, so it copies recursively, keeps symbolic links as links, and preserves hard links and metadata.",
      "Use the trailing form src/. to copy the contents of a directory into an existing destination without an extra level of nesting.",
      "Verify a copy with diff -r for content, and with stat or readlink for modes and links."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual: cp invocation", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "stat(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/stat.1.html" },
      { title: "The Open Group: Utility Conventions", url: "https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap12.html" }
    ]
  },
  "checksums-and-integrity": {
    title: "Checksums & Integrity: sha256sum",
    intuition: "<p>A checksum is a short fingerprint of a file. If even one bit of the file changes, the fingerprint changes too, so you can compare a stored value with a fresh one to detect damage, truncation, or tampering. <code>sha256sum</code> computes a SHA-256 digest, a strong fingerprint that is standard for verifying downloads and backups.</p>",
    content: '<div class="lesson-content">' +
      '<h2>What a checksum proves</h2>' +
      '<p>A cryptographic hash such as SHA-256 maps any input to a fixed-length output of 256 bits, written as 64 hexadecimal digits. The mapping is designed so that two different files almost never produce the same output, and so that you cannot build a file with a chosen output. A matching digest is therefore strong evidence that the bytes are the same. It says nothing about whether the bytes are good, only that they are the bytes whose digest you recorded.</p>' +
      '<p>That distinction matters. A checksum stored next to a file on the same disk can be replaced along with the file. A checksum from a trusted source, such as a vendor publishing it on a separate page, is useful because the attacker would need to change both places.</p>' +
      '<h2>Computing and reading a digest</h2>' +
      '<p><code>sha256sum</code> reads each file and prints its digest followed by the name. The format has two spaces between the digest and the name, and a dash in place of the name means standard input. Use <code>printf</code> rather than <code>echo</code> when you need exact bytes, because <code>echo</code> may or may not add a newline depending on the shell.</p>' +
      '<pre><code class="language-bash">echo hello &gt; msg.txt\nsha256sum msg.txt\nprintf \'hello\\n\' | sha256sum</code></pre>' +
      '<p>The first and last lines print the same digest, because <code>echo hello</code> writes the bytes <code>hello</code> followed by one newline, and the <code>printf</code> form writes the same bytes. The digest is a property of the bytes, not of how you produced them.</p>' +
      '<h2>Saving and verifying a manifest</h2>' +
      '<p>Store the digest in a file and check it later with <code>-c</code>. The check reads each named file, computes its digest, and prints <code>OK</code> or <code>FAILED</code> for each line. The command exits with a nonzero status if any file fails, which makes it usable in scripts.</p>' +
      '<pre><code class="language-bash">sha256sum msg.txt &gt; msg.sha256\nsha256sum -c msg.sha256</code></pre>' +
      '<p>The second command prints <code>msg.txt: OK</code>. The file name in the manifest is the one used at check time, so run the check from the same directory where you created the manifest, or use paths that resolve the same way.</p>' +
      '<h2>Detecting a change</h2>' +
      '<p>To see the check fail, change the file and check again. Appending a single line is enough. The digest changes, and <code>sha256sum -c</code> reports a mismatch with the word <code>FAILED</code> and a nonzero status.</p>' +
      '<pre><code class="language-bash">echo tampered &gt;&gt; msg.txt\nsha256sum -c msg.sha256 || echo "integrity check failed"</code></pre>' +
      '<p>The <code>||</code> runs the message only when the check fails. The pattern of a check followed by an action on failure is the basis of most backup and deployment scripts. Keep it in mind for the module on exit codes that comes later.</p>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Do not use <code>sha256sum -c</code> with a manifest you received from an untrusted copy of the same file and then assume the data is safe. The manifest and the file could both have been replaced. Compare against a digest that came through a separate, trusted channel.</p></div>' +
      '<h2>Digesting a whole tree</h2>' +
      '<p>A manifest for a directory is a list of digests, one per file. Shell globbing produces the file list, and <code>sha256sum</code> takes the list as arguments. Redirecting the output into a file gives you a manifest you can verify later.</p>' +
      '<pre><code class="language-bash">mkdir -p bundle\nprintf \'x\\n\' &gt; bundle/x\nprintf \'y\\n\' &gt; bundle/y\nsha256sum bundle/* &gt; bundle.sha256\nsha256sum -c bundle.sha256</code></pre>' +
      '<p>The manifest now has one line for each file in <code>bundle</code>. Verifying it prints one <code>OK</code> line per file. If a file were missing, the check would report it, which is how a manifest protects a backup from silent gaps.</p>' +
      '<h2>Checksums are not signatures</h2>' +
      '<p>A digest proves that two sets of bytes are identical. It does not prove who produced them. A signature adds a secret key that only the publisher holds, and verification checks the signature against a published public key. Projects that distribute software usually publish both a digest and a signature, and the signature is the stronger guarantee. A digest alone is enough to catch accidental damage, such as a truncated download, and to confirm that a copy matches its original.</p>' +
      '<p>The distinction tells you what to trust. A checksum on the same page as a download protects against transfer errors, but it cannot protect against a page that was changed along with the checksum. A signature made with a key you already trust protects against both, provided the key itself arrived by a reliable route.</p>' +
      '<h2>Partial damage and what it looks like</h2>' +
      '<p>Damaged data is not always a whole file that changed. A disk that returns bad blocks can leave a file of the right length with a few wrong bytes in the middle, and a copy that stopped early leaves a file shorter than expected. A digest catches both cases, because it covers every byte. A size check catches only the second, which is why size checks are a weak substitute for a digest.</p>' +
      '<p>When one line of a manifest fails, do not assume the others are fine. Run the check on the whole manifest, read every line of the output, and compare the failing file with a known good copy. The check tells you which file failed. Only a comparison tells you how it failed. Keep the damaged copy until you have decided what went wrong, because checking the same damaged file again tells you nothing new.</p>' +
      '<h2>Hands-on: fingerprint and detect</h2>' +
      '<p>Create a file, record its digest, change it, and capture the failure in a file. The point of the exercise is the workflow: record a fingerprint when the data is known good, and check the fingerprint whenever the data is used again.</p>' +
      '<pre><code class="language-bash">echo original &gt; record.txt\nsha256sum record.txt &gt; record.sha256\necho changed &gt;&gt; record.txt\nsha256sum -c record.sha256 &gt; verify.txt 2&gt;&amp;1 || true\ncat verify.txt</code></pre>' +
      '<p>The output in <code>verify.txt</code> contains the word <code>FAILED</code>. The redirection with <code>|| true</code> keeps the command from ending early, so the report is saved even though the check failed on purpose.</p>' +
      '</div>',
    keyTakeaways: [
      "A SHA-256 digest is a fixed-length fingerprint, and any change to the bytes changes the digest.",
      "Use sha256sum FILE to compute a digest and sha256sum -c MANIFEST to verify one, which prints OK or FAILED per file and exits nonzero on failure.",
      "A checksum stored next to the data can be replaced with it, so compare against a digest from a separate trusted source when security matters.",
      "Use printf rather than echo when you need exact bytes in a hashing test, because the bytes are what the digest describes."
    ],
    furtherReading: [
      { title: "GNU Coreutils Manual: sha2 checksums", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" },
      { title: "sha256sum(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/sha256sum.1.html" },
      { title: "The Open Group: printf utility", url: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html" }
    ]
  },
  "case-the-overlay-root-of-this-machine": {
    title: "System Deep-Dive: The Overlay Root of This Course's Machine",
    intuition: "<p>The machine you are typing into is not a conventional Linux install. Its root is an overlay that stacks a read-only disk image under a writable memory layer, and it is booted fresh each time you open a lab. Tracing how that stack is built, from the block device to the mount table to the paths you see in your shell, pulls every idea in this module into one concrete system.</p>",
    content: '<div class="lesson-content">' +
      '<h2>Start from the disk</h2>' +
      '<p>At the bottom of the stack is a block device named <code>wda</code>. It is a small read-only image of about 24 MiB, and the kernel reports its read-only flag in <code>/sys/block/wda/ro</code>. The image is formatted with a read-only filesystem designed for compressed, static content, which keeps the download small. Because the device is marked read-only in the kernel, no process in the lab can write to the image, not even root.</p>' +
      '<p>Reading the device from the lab is safe and useful. The first step of any system investigation is to confirm what the hardware layer reports, before you look at any filesystem built on top of it.</p>' +
      '<pre><code class="language-bash">lsblk -d -o NAME,SIZE,RO,TYPE\ncat /sys/block/wda/ro</code></pre>' +
      '<h2>The image is mounted as a lower layer</h2>' +
      '<p>The image is mounted read-only at a path inside the guest. <code>lsblk</code> shows that mount point in its last column, as a location under <code>/run</code>. That directory is not part of the directory tree you use. It is a staging area that the setup code uses to assemble the root. The overlay refers to it as a lower layer, which is the read-only part of the stack.</p>' +
      '<p>The lower layer holds the operating system files, such as the programs in <code>/bin</code> and <code>/usr</code>. Because it is read-only, those files cannot be changed by any program running in the lab, and that is what makes the lab repeatable. Every reload starts from the same image.</p>' +
      '<h2>The writable layer lives in memory</h2>' +
      '<p>On top of the lower layer sits a writable upper layer. Anything you create or change through the root, including the files in <code>/workspace</code>, lands in the upper layer. Because that layer is part of a tmpfs, it lives in memory and disappears when the page reloads. The tmpfs is a separate mount that the setup code combines with the image.</p>' +
      '<p>The combined result is an overlay filesystem mounted at <code>/</code>. Reads of a file consult the upper layer first and then the lower image. A write to a lower file copies it up into memory first. A delete of a lower file adds a whiteout, a marker that hides the file while leaving the image untouched.</p>' +
      '<h2>Reading the stack from the lab</h2>' +
      '<p>You can see the stack from inside the shell. The mount table shows the overlay at the root and the tmpfs at <code>/tmp</code>. The options of the overlay name its lower and upper directories, which correspond to the layers described above.</p>' +
      '<pre><code class="language-bash">findmnt -n -o TARGET,SOURCE,FSTYPE /\nawk \'$2 == "/tmp" { print $2, $3 }\' /proc/mounts</code></pre>' +
      '<p>The first command reports the overlay at <code>/</code>. The second reports the tmpfs at <code>/tmp</code>. The two mounts have different lifetimes, and that difference is the reason some paths survive a session and others do not.</p>' +
      '<div class="callout callout--note"><div class="callout__title">Note</div><p>The exact directory names inside the overlay options are internal to the setup and may change between releases of the course. The principle does not change: a read-only image, a writable memory layer, and one merged root.</p></div>' +
      '<p>The assembly happens early in the boot of the guest, before your shell starts. The setup mounts the image read-only, creates the memory-backed upper layer, and mounts the overlay at the root. Only after those mounts exist do the login processes start. Each step is a mount operation, which is why the mount table is the best place to read the design of the system.</p>' +
      '<h2>What this means for your work</h2>' +
      '<p>A stateless root is a useful model for real systems too. Container images and some appliances use the same idea, with a read-only base and a thin writable layer. The lesson for you is practical. Before you trust a file path, check which mount holds it. A file in <code>/workspace</code> is safe for the session. A file in <code>/tmp</code> is memory only. A file that came with the image is read-only, and an edit to it is a copy-up that vanishes on reload.</p>' +
      '<p>The same reasoning applies to disk-full errors. The overlay size is bounded by the memory available to the tmpfs, so writing a large file can fill the root even though the image is nearly empty. <code>df -P /workspace</code> reports that bound, and <code>du</code> can show which of your files are using it.</p>' +
      '<h2>Hands-on: trace one file through the layers</h2>' +
      '<p>Create a file in <code>/workspace</code> and follow its path through the stack: the directory belongs to the root overlay, the mount is overlay, and the write landed in the writable layer. The commands below collect all three facts with no changes to the system.</p>' +
      '<pre><code class="language-bash">echo layered &gt; stack-demo.txt\nfindmnt -n -o TARGET,FSTYPE -T stack-demo.txt\ndf -P stack-demo.txt | tail -1 | awk \'{ print $1, $6 }\'</code></pre>' +
      '<p>Each command answers one question: which mount holds the file, which type it is, and which filesystem the storage reports. Together they describe the machine you are using, which is an overlay built from a read-only image and a memory-backed upper layer.</p>' +
      '</div>',
    keyTakeaways: [
      "The lab root is an overlay that merges a read-only disk image, which is the lower layer, with a writable memory layer, which is the upper layer.",
      "A file you create in /workspace lives in the upper layer and is lost on reload, while the image itself cannot be changed by any process in the lab.",
      "findmnt and /proc/mounts show the overlay at / and the tmpfs at /tmp, and together they explain which paths survive a session.",
      "The same model of a read-only base with a thin writable layer is used by containers and by stateless appliances."
    ],
    furtherReading: [
      { title: "The Linux kernel documentation: overlayfs", url: "https://docs.kernel.org/filesystems/overlayfs.html" },
      { title: "The Linux kernel documentation: tmpfs", url: "https://docs.kernel.org/filesystems/tmpfs.html" },
      { title: "lsblk(8) - Linux manual page", url: "https://man7.org/linux/man-pages/man8/lsblk.8.html" }
    ]
  },
  "build-incremental-backup": {
    title: "Build: An Incremental Backup with tar",
    intuition: "<p>A full backup copies everything, which is safe and slow. An incremental backup copies only what changed since the last backup, which is fast and needs a record of the previous state. GNU tar keeps that record in a snapshot file, so one tool can produce a full archive, a small incremental archive, and a restore that combines them.</p>",
    content: '<div class="lesson-content">' +
      '<h2>The shape of the backup</h2>' +
      '<p>A backup strategy has three parts: a way to capture data, a record of what was captured, and a way to restore the captured data in the right order. A full backup captures everything and starts a chain. Each incremental backup captures the changes since the previous backup in the chain, and the chain is restored in order, starting from the full archive. The record is what lets the next run know what changed.</p>' +
      '<p>In GNU tar, the record is a snapshot file that you name with <code>--listed-incremental</code>. The first run with a new snapshot file is a full backup, because nothing is recorded yet. Later runs that reuse the file write only what changed and update the file as they go.</p>' +
      '<h2>Step one: a full backup</h2>' +
      '<p>Start with a directory of notes. Create two files, then run tar with a new snapshot file. The archive will contain the directory and both files, and the snapshot file will record their state.</p>' +
      '<pre><code class="language-bash">mkdir -p notes\necho first &gt; notes/a.txt\necho second &gt; notes/b.txt\ntar --listed-incremental=snap.snar -cf full.tar notes</code></pre>' +
      '<p>The archive <code>full.tar</code> is a complete copy of the tree. The file <code>snap.snar</code> is plain text that tar wrote. Do not edit it by hand, and do not delete it, because deleting it makes the next run a full backup again.</p>' +
      '<h2>Step two: an incremental backup</h2>' +
      '<p>Change one file and add another. Reuse the same snapshot file. Tar compares the current state with the recorded state and includes only the entries that differ. The unchanged file is not written to the new archive.</p>' +
      '<pre><code class="language-bash">sleep 1\necho updated &gt;&gt; notes/a.txt\necho third &gt; notes/c.txt\ntar --listed-incremental=snap.snar -cf incr.tar notes</code></pre>' +
      '<p>The <code>sleep 1</code> is a small guard. Snapshot comparisons use file times, and a change made within the same instant as the previous backup can be missed. A pause of a second makes the example reliable. Listing <code>incr.tar</code> should show <code>a.txt</code> and <code>c.txt</code>, and it should not show <code>b.txt</code>.</p>' +
      '<pre><code class="language-bash">tar -tf incr.tar</code></pre>' +
      '<div class="callout callout--warn"><div class="callout__title">Warning</div><p>Reusing one snapshot file for every run makes a chain that is only as good as its order. If you lose the full archive, the incremental archives cannot be restored correctly. Keep each archive and its snapshot together, and store copies off the machine.</p></div>' +
      '<h2>Step three: restore the chain in order</h2>' +
      '<p>Restore by extracting the full archive first and then the incremental archive into the same target directory. The incremental archive then overlays the changes. Extract into a new directory so that the original tree stays untouched, which is what makes the test meaningful.</p>' +
      '<pre><code class="language-bash">mkdir -p restore\ntar -xf full.tar -C restore\ntar -xf incr.tar -C restore\ndiff -r notes restore/notes &amp;&amp; echo restored</code></pre>' +
      '<p>The final comparison is the proof. If the restored tree matches the current notes exactly, the chain is complete. If it does not, the difference shows which step is wrong. A backup that has not been restored and compared is not yet a backup.</p>' +
      '<h2>Design choices that matter</h2>' +
      '<p>The approach above is simple, and it has limits. A deleted file is recorded as deleted in the snapshot, but the plain extraction shown here does not remove files from the restore target, so a restore can keep a file that was deleted after the full backup. For a full restore of a changed tree, extract into an empty directory, as shown. Keep the snapshot file alongside the archives, because it is the only record of which files each run covered.</p>' +
      '<p>A second choice is the naming of archives. Put the date or a sequence number in each name, so the chain is visible. The tool does not need the names, but a person restoring a machine at night does.</p>' +
      '<h2>Automating the chain</h2>' +
      '<p>A backup you run by hand is a backup you eventually forget. A small script can run the same steps on a schedule and keep the snapshot file in one known place. The script should refuse to make an incremental when the full archive is missing, because an incremental without its base cannot be restored. It should also restore into a scratch directory and compare every time it runs, so a broken chain shows up on the day it breaks, not on the day you need it.</p>' +
      '<p>Choose a clear rule for when to start a new full backup, such as once a week or after a large change. Each new full archive gets a new snapshot file, so the old chain stays intact until you retire it. Keep at least one complete chain on a different disk or machine, because a backup on the same disk protects against mistakes but not against the failure of that disk.</p>' +
      '<h2>Hands-on: build, change, and restore</h2>' +
      '<p>Make the full and incremental archives from the steps above, then restore them into an empty directory and compare the result. Use the commands in order, and do not skip the comparison, because it is the part that proves the backup works.</p>' +
      '<pre><code class="language-bash">tar --listed-incremental=snap.snar -cf full.tar notes\nsleep 1\necho more &gt;&gt; notes/b.txt\ntar --listed-incremental=snap.snar -cf incr.tar notes\nmkdir -p check\ntar -xf full.tar -C check\ntar -xf incr.tar -C check\ndiff -r notes check/notes &amp;&amp; echo verified</code></pre>' +
      '<p>If the final line prints <code>verified</code>, the two archives together reproduce the notes tree. You have built the core of an incremental backup from the same tool you use to unpack a tarball.</p>' +
      '</div>',
    keyTakeaways: [
      "A full backup starts a chain, and each incremental backup captures only what changed since the snapshot recorded by the previous run.",
      "GNU tar uses --listed-incremental with a snapshot file, and reusing that file is what makes the next archive incremental.",
      "Restore the full archive first and then the incremental archives, into an empty directory, and compare the result with diff -r.",
      "Never delete or hand-edit the snapshot file, and keep it together with the archives it describes."
    ],
    furtherReading: [
      { title: "GNU tar Manual: incremental dumps", url: "https://www.gnu.org/software/tar/manual/tar.html" },
      { title: "GNU tar Manual: create", url: "https://www.gnu.org/software/tar/manual/tar.html" },
      { title: "The GNU Coreutils Manual", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html" }
    ]
  }
});
