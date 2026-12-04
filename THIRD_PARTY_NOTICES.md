# Third-Party Notices & Licensing Disclosures

This project bundles, serves, or interfaces with the following open-source software, fonts, and specifications. The course prose, visualizers, lab scripts, and site code in this repository are original works under the repository [LICENSE](./LICENSE).

---

## 1. Client-Side Libraries & Bundled Assets

### `@innovatorved/code-lab` (`v0.8.0`)
- **License:** MIT License
- **Copyright:** (c) 2026 Ved Gupta (`https://github.com/innovatorved/code-lab`)
- **Usage:** Browser IDE workbench, guided lab stepper, and the Linux terminal extension, bundled under `js/vendor/` and `css/vendor/`.

### unkernel (`0.3.0-261202-b033dc7`)
- **License:** see the unkernel repository; the Linux kernel it contains is GPL-2.0 (below)
- **Usage:** The Linux kernel compiled to WebAssembly that runs the lab machine in the browser. Fetched from npm at the pinned version; built from source commit `b033dc7b5026b31c3eb8491ccb36559e5f2fc306`.

### KaTeX
- **License:** MIT License
- **Copyright:** (c) 2013–2026 Khan Academy and contributors
- **Usage:** Client-side math typesetting (`css/vendor/katex/`, `js/vendor/katex/`).

### Geist & Geist Mono Fonts
- **License:** SIL Open Font License 1.1
- **Copyright:** (c) 2023 Vercel, Inc.
- **Usage:** Self-hosted WOFF2 webfonts under `fonts/`.

---

## 2. The Lab Machine Image (`cmdline.erofs`)

The lab image is an Alpine Linux (aarch64) userland packed as an EROFS filesystem by [`.github/workflows/image.yml`](./.github/workflows/image.yml) and published on this repository's [Releases](https://github.com/innovatorved/cmdline-in-depth/releases) page. Each release includes `packages.txt`, the exact list of every Alpine package and version in that image, and `cmdline.erofs.sha256`.

The image contains unmodified binary packages from the Alpine Linux `main` and `community` repositories. The only changes are configuration (the `user` account's login shell is bash) and the removal of documentation directories (`/usr/share/doc`, `/usr/share/man`, `/usr/share/info`, vim's help files) to fit the 25 MiB file limit.

| Component | License |
|---|---|
| Linux kernel (inside unkernel) | GPL-2.0 |
| bash, coreutils, findutils, grep, sed, gawk, diffutils, tar, gzip, nano, less | GPL-3.0-or-later |
| git, util-linux, procps-ng, psmisc, iproute2, tree, busybox | GPL-2.0 (or -or-later) |
| strace | LGPL-2.1-or-later |
| vim | Vim License (GPL-compatible) |
| tmux | ISC |
| jq, musl libc | MIT |
| file | BSD-2-Clause |
| xz | 0BSD / public domain |

The license of every other package is recorded in its Alpine package metadata (`apk info -L` and `/lib/apk/db/installed` inside the image).

### Corresponding source

For every GPL and LGPL program in the image, the complete corresponding source is the Alpine source package for the exact version listed in that release's `packages.txt`:

- Build recipes (APKBUILDs) and patches: [Alpine aports](https://gitlab.alpinelinux.org/alpine/aports), on the branch matching the image's Alpine release.
- Upstream source tarballs: the `source=` URLs in each APKBUILD, mirrored by Alpine.
- The Linux kernel and the WebAssembly port: the unkernel repository at the commit above.

If any of these sources stop being available, open an issue on this repository and the maintainer will provide the corresponding source for any image published here, for at least three years after that image's release.

---

## 3. Primary Sources

Lessons cite primary sources (POSIX, the GNU manuals, man-pages, the Linux kernel documentation, and RFCs) listed in [`SOURCES.md`](./SOURCES.md). Quoted command syntax and option names are facts about those programs; all explanations are original.
