window.QUESTION_BANK = window.QUESTION_BANK || {};

window.QUESTION_BANK["block-devices-and-partitions"] = [
  { id: "block-devices-and-partitions-q1", type: "mcq", difficulty: "recall", title: "Unit of the size attribute",
    prompt: "What unit does the size attribute in /sys/block/NAME/size count?",
    question: "What unit does the size attribute in /sys/block/NAME/size count?",
    options: ["Bytes", "Megabytes", "512-byte sectors", "4 KiB blocks"],
    answer: 2,
    explanation: "The kernel reports the size of a block device in 512-byte sectors in this attribute, so you multiply by 512 to get bytes. The 4 KiB value is a common filesystem block size, which is a different concept from this attribute."
  },
  { id: "block-devices-and-partitions-q2", type: "mcq", difficulty: "apply", title: "Converting the sector count",
    prompt: "The file /sys/block/wda/size contains 49344. What is the size of the disk in bytes?",
    question: "The file /sys/block/wda/size contains 49344. What is the size of the disk in bytes?",
    options: ["49344", "96768", "25264128", "49344000"],
    answer: 2,
    explanation: "Each unit in the attribute is a 512-byte sector, so 49344 multiplied by 512 gives 25264128 bytes. The raw value 49344 is a count of sectors, not bytes, and multiplying by 1000 is a decimal mistake."
  },
  { id: "block-devices-and-partitions-q3", type: "mcq", difficulty: "apply", title: "Listing whole disks",
    prompt: "Which command lists only whole disks, with their name, size, read-only flag, and type?",
    question: "Which command lists only whole disks, with their name, size, read-only flag, and type?",
    options: ["df -P /dev/wda", "findmnt -T /dev/wda", "du -s /sys/block", "lsblk -d -o NAME,SIZE,RO,TYPE"],
    answer: 3,
    explanation: "The -d flag of lsblk hides partitions, and -o selects the columns. The df, findmnt, and du commands report filesystem or directory data, not the device columns the question asks for."
  },
  { id: "block-devices-and-partitions-q4", type: "mcq", difficulty: "analyze", title: "Overwriting a partition table",
    prompt: "An MBR partition table at the start of a disk is overwritten with zeros. Which statement is correct?",
    question: "An MBR partition table at the start of a disk is overwritten with zeros. Which statement is correct?",
    options: ["The files inside the partitions are deleted immediately", "The kernel can no longer find where the partitions start, although the filesystem data may still be on the disk", "The size attribute in /sys/block changes to zero", "Nothing changes, because the partition table is only a copy"],
    answer: 1,
    explanation: "The partition table is only the map of where partitions begin and end, so losing it hides the partitions without erasing the filesystem blocks. The size attribute comes from the hardware, and the table is not a copy of anything."
  }
];

window.QUESTION_BANK["filesystems-and-mount"] = [
  { id: "filesystems-and-mount-q1", type: "mcq", difficulty: "recall", title: "Where active mounts are listed",
    prompt: "Which file lists every active mount with its source, mount point, filesystem type, and options?",
    question: "Which file lists every active mount with its source, mount point, filesystem type, and options?",
    options: ["/etc/fstab", "/proc/mounts", "/sys/block", "/etc/passwd"],
    answer: 1,
    explanation: "/proc/mounts is the kernel's live record of active mounts. /etc/fstab lists mounts the system is configured to make, which may differ from what is active now."
  },
  { id: "filesystems-and-mount-q2", type: "mcq", difficulty: "apply", title: "Files under a mount point",
    prompt: "A filesystem is mounted on a directory that already contained files. What happens to those files while the mount is active?",
    question: "A filesystem is mounted on a directory that already contained files. What happens to those files while the mount is active?",
    options: ["They are deleted by the mount operation", "They are copied into the new filesystem automatically", "They are hidden, and they reappear after the filesystem is unmounted", "They are moved to /tmp"],
    answer: 2,
    explanation: "A mount covers the directory, so the original contents are not visible while it stays mounted. They are not deleted, and nothing is copied or moved by the mount operation."
  },
  { id: "filesystems-and-mount-q3", type: "mcq", difficulty: "apply", title: "Finding the type of a path",
    prompt: "Which command prints only the filesystem type of the filesystem that holds /workspace in the lab?",
    question: "Which command prints only the filesystem type of the filesystem that holds /workspace in the lab?",
    options: ["findmnt -n -o FSTYPE -T /workspace", "ls -l /workspace", "du -sh /workspace", "cat /sys/block/wda/ro"],
    answer: 0,
    explanation: "findmnt with -T walks up to the mount that holds the path, and -n -o FSTYPE prints only the type column. The other commands show file listings, sizes, or device flags rather than the filesystem type."
  },
  { id: "filesystems-and-mount-q4", type: "mcq", difficulty: "analyze", title: "Missing files after a mount",
    prompt: "The directory /srv/data shows no files, but files you saved there earlier still exist on the disk. What is the most likely explanation?",
    question: "The directory /srv/data shows no files, but files you saved there earlier still exist on the disk. What is the most likely explanation?",
    options: ["The mount command deleted the files", "A filesystem is mounted over /srv/data, which hides the original directory contents", "The directory has become a symbolic link to /tmp", "The kernel moved the files into the page cache"],
    answer: 1,
    explanation: "A mount on top of a directory hides its earlier contents until the mount is removed, and the files are still on the underlying filesystem. The mount does not delete anything, and a symbolic link would show the target's contents rather than an empty directory."
  }
];

window.QUESTION_BANK["disk-usage-df-du"] = [
  { id: "disk-usage-df-du-q1", type: "mcq", difficulty: "recall", title: "Tool for filesystem fullness",
    prompt: "Which tool reports the total, used, and available space of a mounted filesystem without walking its files?",
    question: "Which tool reports the total, used, and available space of a mounted filesystem without walking its files?",
    options: ["du", "df", "ls", "stat"],
    answer: 1,
    explanation: "df asks the filesystem itself for its totals, so it does not need to walk the tree. du adds up the files under a path, which is a different question."
  },
  { id: "disk-usage-df-du-q2", type: "mcq", difficulty: "apply", title: "A script-friendly byte total",
    prompt: "A script needs the total size of the file data under a directory, in bytes. Which command is the right choice?",
    question: "A script needs the total size of the file data under a directory, in bytes. Which command is the right choice?",
    options: ["du -h DIR", "du -sb --apparent-size DIR", "df -h DIR", "du -x DIR"],
    answer: 1,
    explanation: "du -sb --apparent-size prints one total in bytes that describes the file data. du -h prints a rounded human-readable value, df reports the whole filesystem, and du -x only restricts traversal to one filesystem."
  },
  { id: "disk-usage-df-du-q3", type: "mcq", difficulty: "apply", title: "Full disk, small tree",
    prompt: "df reports the filesystem at 100 percent, but du of the directories you can see adds up to much less. Which cause fits best?",
    question: "df reports the filesystem at 100 percent, but du of the directories you can see adds up to much less. Which cause fits best?",
    options: ["A file was deleted while a process still has it open", "The df command is wrong by default", "du has a limit on the number of files it counts", "The directory is a symbolic link"],
    answer: 0,
    explanation: "A deleted file that a process still holds open keeps its blocks, so df counts them while du cannot see the file. The other options describe tools or links that do not change the space a filesystem uses."
  },
  { id: "disk-usage-df-du-q4", type: "mcq", difficulty: "analyze", title: "Finding the three largest directories",
    prompt: "Which pipeline prints the three largest top-level directories under /usr?",
    question: "Which pipeline prints the three largest top-level directories under /usr?",
    options: ["df /usr | sort -r | tail -3", "du -s /usr/* | sort -n | head -3", "du -s /usr/* | sort -n | tail -3", "du -h /usr | wc -l"],
    answer: 2,
    explanation: "sort -n orders the sizes numerically, so tail -3 keeps the three largest entries. head -3 keeps the smallest, and the df and wc pipelines do not rank directories by size."
  }
];

window.QUESTION_BANK["tmpfs-and-overlayfs"] = [
  { id: "tmpfs-and-overlayfs-q1", type: "mcq", difficulty: "recall", title: "Where tmpfs data lives",
    prompt: "What happens to the files on a tmpfs when it is unmounted?",
    question: "What happens to the files on a tmpfs when it is unmounted?",
    options: ["They are written to a disk automatically", "They are lost, because the contents live in memory and swap", "They are moved into /tmp", "They are compressed and kept"],
    answer: 1,
    explanation: "A tmpfs stores its contents in the page cache and swap, not on a block device, so unmounting discards them. Nothing is written to disk or moved to another directory."
  },
  { id: "tmpfs-and-overlayfs-q2", type: "mcq", difficulty: "apply", title: "Editing a lower-layer file",
    prompt: "In an overlay, you write to a file that exists only in the read-only lower layer. What does the kernel do first?",
    question: "In an overlay, you write to a file that exists only in the read-only lower layer. What does the kernel do first?",
    options: ["It copies the file up into the upper layer, then applies the write there", "It writes the change into the lower layer", "It refuses the write and returns a read-only error", "It deletes the lower file and creates a new one in /tmp"],
    answer: 0,
    explanation: "Copy-up places a writable copy in the upper layer before the first write, and the lower layer is never changed. The lower layer is read-only, so writing into it directly is not possible, and /tmp is unrelated to the overlay."
  },
  { id: "tmpfs-and-overlayfs-q3", type: "mcq", difficulty: "apply", title: "Type of /tmp in the lab",
    prompt: "Which command prints the filesystem type of /tmp in the lab?",
    question: "Which command prints the filesystem type of /tmp in the lab?",
    options: ["ls -l /tmp", "lsblk /tmp", "findmnt -n -o FSTYPE /tmp", "stat /dev/wda"],
    answer: 2,
    explanation: "findmnt -n -o FSTYPE prints only the type of the mount that holds the path, which is tmpfs for /tmp. The listing, the block device tool, and the device stat do not report the filesystem type of /tmp."
  },
  { id: "tmpfs-and-overlayfs-q4", type: "mcq", difficulty: "analyze", title: "Deleting a file from a lower layer",
    prompt: "You delete a file in the merged root that exists in the read-only lower image. Which statement best describes the result?",
    question: "You delete a file in the merged root that exists in the read-only lower image. Which statement best describes the result?",
    options: ["The file is erased from the lower image", "A whiteout hides the file in the merged view, and the lower image still contains it", "The file moves into /tmp", "The file is renamed with a tilde suffix"],
    answer: 1,
    explanation: "The overlay cannot remove a file from a read-only layer, so it records a whiteout in the upper layer that hides the file. The lower image is unchanged, which is why the file reappears after the writable layer is discarded."
  }
];

window.QUESTION_BANK["archiving-with-tar"] = [
  { id: "archiving-with-tar-q1", type: "mcq", difficulty: "recall", title: "The archive name option",
    prompt: "Which tar option names the archive file that tar reads or writes?",
    question: "Which tar option names the archive file that tar reads or writes?",
    options: ["-c", "-f", "-v", "-C"],
    answer: 1,
    explanation: "-f takes the archive name as its argument. -c selects create mode, -v prints names as tar works, and -C changes the directory used for the entries."
  },
  { id: "archiving-with-tar-q2", type: "mcq", difficulty: "apply", title: "Listing without extracting",
    prompt: "Which command lists the entries of backup.tar without extracting any file?",
    question: "Which command lists the entries of backup.tar without extracting any file?",
    options: ["tar -xf backup.tar", "tar -cf backup.tar", "tar -tf backup.tar", "tar -C backup.tar -x"],
    answer: 2,
    explanation: "-t is the list mode and -f names the archive, so tar -tf backup.tar only reads the headers. -x extracts, and -c would create or overwrite an archive."
  },
  { id: "archiving-with-tar-q3", type: "mcq", difficulty: "apply", title: "Names when -C changes directory",
    prompt: "You run tar -cf only-a.tar -C project a.txt and then tar -tf only-a.tar. What do you see?",
    question: "You run tar -cf only-a.tar -C project a.txt and then tar -tf only-a.tar. What do you see?",
    options: ["project/a.txt", "project/", "nothing, because -C is ignored when creating", "a.txt"],
    answer: 3,
    explanation: "-C changes into project before tar reads a.txt, so the stored name has no project/ prefix. The stored path is relative to that directory, which is why the listing shows a.txt alone."
  },
  { id: "archiving-with-tar-q4", type: "mcq", difficulty: "analyze", title: "Verifying a restore",
    prompt: "Which check best confirms that a restored tree matches the original?",
    question: "Which check best confirms that a restored tree matches the original?",
    options: ["Running tar -tf on the archive", "Seeing the restore command exit with status 0", "diff -r original restored/original", "Running ls -l on the restored directory"],
    answer: 2,
    explanation: "diff -r compares names and contents of the two trees, so it detects missing or changed files. A zero exit status from tar only says tar finished, and a listing or ls shows names without comparing contents."
  }
];

window.QUESTION_BANK["compression-gzip-and-xz"] = [
  { id: "compression-gzip-and-xz-q1", type: "mcq", difficulty: "recall", title: "Keeping the original file",
    prompt: "Which gzip flag keeps the original file when it compresses a file?",
    question: "Which gzip flag keeps the original file when it compresses a file?",
    options: ["-c", "-k", "-d", "-t"],
    answer: 1,
    explanation: "-k keeps the input file. -c writes to standard output, -d decompresses, and -t tests a compressed file without writing it."
  },
  { id: "compression-gzip-and-xz-q2", type: "mcq", difficulty: "apply", title: "Testing without writing",
    prompt: "You want to check that notes.gz is a valid gzip stream without writing any output file. Which command does this?",
    question: "You want to check that notes.gz is a valid gzip stream without writing any output file. Which command does this?",
    options: ["gzip -d notes.gz", "gzip -c notes.gz > notes", "gzip -9 notes.gz", "gzip -t notes.gz"],
    answer: 3,
    explanation: "gzip -t decodes the stream and verifies it without writing the result. The other commands either decompress, write a new file, or compress again."
  },
  { id: "compression-gzip-and-xz-q3", type: "mcq", difficulty: "apply", title: "Proving an exact round trip",
    prompt: "Which command proves that numbers.txt.gz decompresses to exactly the bytes of numbers.txt?",
    question: "Which command proves that numbers.txt.gz decompresses to exactly the bytes of numbers.txt?",
    options: ["gzip -t numbers.txt", "xz -t numbers.txt.gz", "gzip -dc numbers.txt.gz | cmp - numbers.txt", "cmp numbers.txt.gz numbers.txt"],
    answer: 2,
    explanation: "Decompressing to standard output and comparing with cmp checks the decoded bytes against the original, which is the real round-trip test. A compressed file never matches the original byte for byte, so comparing the raw files fails by design."
  },
  { id: "compression-gzip-and-xz-q4", type: "mcq", difficulty: "analyze", title: "Comparing the two compressors",
    prompt: "Which statement about gzip and xz is correct?",
    question: "Which statement about gzip and xz is correct?",
    options: ["Both are lossy, so round trips may change bytes", "Both are lossless, and xz often compresses smaller at a higher CPU and memory cost", "xz is lossless and gzip is lossy", "The compression level decides whether the output decompresses correctly"],
    answer: 1,
    explanation: "Both formats reproduce the input exactly. xz often produces smaller output but uses more CPU time and memory, and the level changes size and cost, not the correctness of the round trip."
  }
];

window.QUESTION_BANK["copying-trees-cp-a"] = [
  { id: "copying-trees-cp-a-q1", type: "mcq", difficulty: "recall", title: "What cp -a expands to",
    prompt: "Which set of options does cp -a stand for?",
    question: "Which set of options does cp -a stand for?",
    options: ["-f, -i, and -v", "-r, -u, and -n", "-d, -R, and --preserve=all", "-L, -H, and -P"],
    answer: 2,
    explanation: "cp -a is shorthand for -dR --preserve=all, which copies recursively, keeps links as links, and preserves metadata. The other sets belong to different cp options that do not describe archive mode."
  },
  { id: "copying-trees-cp-a-q2", type: "mcq", difficulty: "apply", title: "A link in the copy",
    prompt: "A tree contains a symbolic link named shortcut that points to inner/file. After cp -a tree/. mirror/, what is mirror/shortcut?",
    question: "A tree contains a symbolic link named shortcut that points to inner/file. After cp -a tree/. mirror/, what is mirror/shortcut?",
    options: ["A regular file with the same bytes as inner/file", "A symbolic link whose target is still inner/file", "Missing, because cp never copies links", "A hard link to tree/inner/file"],
    answer: 1,
    explanation: "The -d part of -a keeps the link as a link with the same target, so the copy still points to inner/file. A regular file or a hard link would change the structure of the copy."
  },
  { id: "copying-trees-cp-a-q3", type: "mcq", difficulty: "apply", title: "Copying contents into a directory",
    prompt: "Which command copies the contents of src into an existing directory dest without creating dest/src?",
    question: "Which command copies the contents of src into an existing directory dest without creating dest/src?",
    options: ["cp -a src dest", "cp -a src/. dest/", "cp -a src dest/src/", "cp -R src"],
    answer: 1,
    explanation: "The src/. form names the contents of src, so they land directly in dest. Copying src itself into an existing directory creates dest/src, and cp -R without a destination is an error."
  },
  { id: "copying-trees-cp-a-q4", type: "mcq", difficulty: "analyze", title: "Ownership for an ordinary user",
    prompt: "An ordinary user copies a tree with cp -a and compares ownership with stat. What should be true?",
    question: "An ordinary user copies a tree with cp -a and compares ownership with stat. What should be true?",
    options: ["The copy keeps the original owner, because cp always preserves owners", "The copy belongs to the copying user, because only root can give files to another owner", "The copy has no owner, because owners are not stored in files", "The copy is owned by root, because the kernel forces it"],
    answer: 1,
    explanation: "Changing a file's owner requires privilege, so an ordinary user's copies belong to that user even with -a. The other options misstate how ownership works on Linux."
  }
];

window.QUESTION_BANK["checksums-and-integrity"] = [
  { id: "checksums-and-integrity-q1", type: "mcq", difficulty: "recall", title: "Output of a failed check",
    prompt: "What does sha256sum -c print for a file whose bytes changed since its digest was recorded?",
    question: "What does sha256sum -c print for a file whose bytes changed since its digest was recorded?",
    options: ["OK", "FAILED", "No output and exit status 0", "A new digest"],
    answer: 1,
    explanation: "A mismatch prints the word FAILED for that line and makes the command exit nonzero. OK means the digest matched, and the check does not print a new digest."
  },
  { id: "checksums-and-integrity-q2", type: "mcq", difficulty: "apply", title: "Writing a manifest",
    prompt: "Which command writes a digest manifest for a file named report.pdf into report.sha256?",
    question: "Which command writes a digest manifest for a file named report.pdf into report.sha256?",
    options: ["sha256sum -c report.pdf", "sha256sum report.pdf | cmp report.sha256", "sha256sum < report.sha256", "sha256sum report.pdf > report.sha256"],
    answer: 3,
    explanation: "Computing the digest and redirecting it into a file creates the manifest. The -c option verifies rather than writes, and cmp and input redirection do not produce a manifest."
  },
  { id: "checksums-and-integrity-q3", type: "mcq", difficulty: "apply", title: "Comparing echo and printf",
    prompt: "You hash the output of echo hello and of printf 'hello\\n' with sha256sum. What do you expect?",
    question: "You hash the output of echo hello and of printf 'hello\\n' with sha256sum. What do you expect?",
    options: ["They always differ, because echo adds quotes", "They match, because both write the bytes hello followed by one newline", "They differ, because echo writes no newline", "They differ only when the shell is bash"],
    answer: 1,
    explanation: "Both commands write hello followed by one newline, so the bytes and the digest are the same. echo does not add quotes or omit the newline in bash, and the shell name does not change the bytes."
  },
  { id: "checksums-and-integrity-q4", type: "mcq", difficulty: "analyze", title: "Why a nearby checksum is weak",
    prompt: "Why is a checksum stored next to the data a weak defense against a deliberate change?",
    question: "Why is a checksum stored next to the data a weak defense against a deliberate change?",
    options: ["Because sha256sum cannot process large files", "Because an attacker who changes the data can also replace the checksum beside it", "Because digests can be reversed to recover the file", "Because the filesystem strips checksums on write"],
    answer: 1,
    explanation: "A digest only proves consistency with whatever value is recorded, so anyone who can write the data can recompute and replace the value. A digest from a separate trusted channel, or a signature, is needed against a deliberate change."
  }
];

window.QUESTION_BANK["case-the-overlay-root-of-this-machine"] = [
  { id: "case-the-overlay-root-of-this-machine-q1", type: "mcq", difficulty: "recall", title: "The lab's lower layer",
    prompt: "What does the lab use as its read-only lower layer?",
    question: "What does the lab use as its read-only lower layer?",
    options: ["A tmpfs in RAM", "A read-only disk image exposed as wda", "The network", "The /tmp directory"],
    answer: 1,
    explanation: "The lower layer is a read-only disk image, which the kernel reports as the block device wda with its read-only flag set. The tmpfs is the writable upper layer, and /tmp is a separate mount."
  },
  { id: "case-the-overlay-root-of-this-machine-q2", type: "mcq", difficulty: "apply", title: "After a reload",
    prompt: "You create /workspace/notes.txt in the lab and then reload the page. What should you expect?",
    question: "You create /workspace/notes.txt in the lab and then reload the page. What should you expect?",
    options: ["The file is still there, because it lives on the lower layer", "The file is gone, because it was written to the memory-backed upper layer", "The file is stored on /dev/wda", "The file is moved to /tmp"],
    answer: 1,
    explanation: "New files go to the writable upper layer, which is memory-backed, and a reload starts from the image again. The image is read-only, so the file cannot have been stored there."
  },
  { id: "case-the-overlay-root-of-this-machine-q3", type: "mcq", difficulty: "apply", title: "Reading the read-only flag",
    prompt: "Which command reads the read-only flag of the lab disk?",
    question: "Which command reads the read-only flag of the lab disk?",
    options: ["df -i /dev/wda", "cat /proc/wda", "cat /sys/block/wda/ro", "tar -tf /dev/wda"],
    answer: 2,
    explanation: "The kernel exposes the read-only flag as the ro attribute under /sys/block, so cat on that file prints 1 for a read-only disk. The other commands report inode counts, a process file, or an archive listing."
  },
  { id: "case-the-overlay-root-of-this-machine-q4", type: "mcq", difficulty: "analyze", title: "Why a lower file stays unchanged",
    prompt: "Which statement best explains why editing a file from the image does not change the image?",
    question: "Which statement best explains why editing a file from the image does not change the image?",
    options: ["The kernel refuses all writes to / by design", "The write copies the file up into the writable upper layer first, and the lower image is never modified", "The file is protected by a lock on wda", "The write goes to /tmp and is then renamed"],
    answer: 1,
    explanation: "Copy-up places a writable copy above the read-only image before the write, so the image keeps its original bytes. Writes to the root are not refused in general, and the write does not pass through /tmp."
  }
];

window.QUESTION_BANK["build-incremental-backup"] = [
  { id: "build-incremental-backup-q1", type: "mcq", difficulty: "recall", title: "The incremental option",
    prompt: "Which GNU tar option names the snapshot file that makes a backup incremental?",
    question: "Which GNU tar option names the snapshot file that makes a backup incremental?",
    options: ["--snapshot", "--delta", "--incremental-file", "--listed-incremental"],
    answer: 3,
    explanation: "--listed-incremental takes the snapshot file that records the state of the previous run. The other names are not GNU tar options for this purpose."
  },
  { id: "build-incremental-backup-q2", type: "mcq", difficulty: "apply", title: "What an incremental holds",
    prompt: "After a full backup, you change only notes/a.txt and run the same tar command with the same snapshot file. Which file data should incr.tar hold?",
    question: "After a full backup, you change only notes/a.txt and run the same tar command with the same snapshot file. Which file data should incr.tar hold?",
    options: ["Every file in notes", "Only notes/a.txt", "Only notes/b.txt", "Nothing, because snapshots are read-only"],
    answer: 1,
    explanation: "The snapshot records the state of the earlier run, so only entries that changed are written as file data. The unchanged file notes/b.txt is not repeated, and snapshots are updated by each run."
  },
  { id: "build-incremental-backup-q3", type: "mcq", difficulty: "apply", title: "Restore order",
    prompt: "Which restore order is correct for a full archive and one incremental archive?",
    question: "Which restore order is correct for a full archive and one incremental archive?",
    options: ["incr.tar first, then full.tar", "Each archive into its own unrelated directory", "full.tar, then incr.tar, both extracted into an empty directory", "full.tar only, because it contains everything after the increment"],
    answer: 2,
    explanation: "The full archive is the base, and the incremental archive is applied on top of it in the same target. The reverse order or separate directories break the chain, and the full archive does not contain changes made after it was written."
  },
  { id: "build-incremental-backup-q4", type: "mcq", difficulty: "analyze", title: "Deleting the snapshot file",
    prompt: "Why is deleting snap.snar in the middle of an existing backup chain a mistake?",
    question: "Why is deleting snap.snar in the middle of an existing backup chain a mistake?",
    options: ["It makes the archive files unreadable", "The next run has no record of earlier state, so it becomes a full backup and the planned incremental chain is broken", "tar stores the password in the snapshot file", "It makes compressed archives impossible to create"],
    answer: 1,
    explanation: "Without the snapshot, tar has no baseline and writes everything, so the chain you planned no longer matches the archives on disk. The existing archives remain readable, and the snapshot holds no secrets."
  }
];
