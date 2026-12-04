#!/usr/bin/env bash
# Derive unkernel's guest/distro/cmdline from its Alpine recipe, in an
# unkernel checkout: same minirootfs, plus the packages in $APK_DIR, with
# bash as the user's login shell.
#   image/make-distro.sh UNKERNEL_DIR APK_DIR
set -euo pipefail
uk=$1
apk_dir=$(realpath "$2")
src="$uk/guest/distro/alpine"
dst="$uk/guest/distro/cmdline"
rm -rf "$dst"
cp -R "$src" "$dst"

sed -i 's/ALPINE_/CMDLINE_/g' "$dst/pins.sh"

b="$dst/build.sh"
replace() {
	grep -qF -- "$1" "$b" || { echo "make-distro: pattern not found: $1" >&2; exit 1; }
	python3 - "$b" "$1" "$2" <<'PY'
import sys
p, a, r = sys.argv[1:]
s = open(p, encoding="utf8").read()
open(p, "w", encoding="utf8").write(s.replace(a, r))
PY
}
replace 'distro_unpack alpine ALPINE' 'distro_unpack cmdline CMDLINE'
sed -i 's/ALPINE_/CMDLINE_/g' "$b"
replace 'distro/alpine' 'distro/cmdline'
replace 'gen=alpine-apkgen' 'gen=cmdline-apkgen'
replace 'done <<< "$CMDLINE_APKS"' "done <<< \"\$CMDLINE_APKS\"
	cp \"$apk_dir\"/*.apk \"\$stage/kw-apks/\""
replace '--timeout 300' '--timeout 2400'
replace 'install_user "$stage" /bin/sh' 'install_user "$stage" /bin/bash'
replace 'install_readme "$stage" alpine NAME="Alpine Linux"' 'install_readme "$stage" cmdline NAME="Command Line In Depth (Alpine Linux)"'
replace 'USERLAND="musl, busybox"' 'USERLAND="musl, GNU coreutils, bash"'
replace 'distro_images alpine "$stage"' 'distro_images cmdline "$stage"'
# Cloudflare Pages caps a file at 25 MiB: drop documentation the guest
# never shows (lessons use --help and the online manuals), then report the
# largest directories so the next trim is easy to pick.
replace 'distro_images cmdline "$stage"' 'rm -rf "$stage"/usr/share/vim/vim*/doc "$stage"/usr/share/doc "$stage"/usr/share/info "$stage"/usr/share/man
du -sk "$stage"/usr/share/* "$stage"/usr/lib/* "$stage"/usr/libexec/* 2>/dev/null | sort -rn | head -15 || true
distro_images cmdline "$stage"'
replace '"alpine-$CMDLINE_VERSION"' '"cmdline-$CMDLINE_VERSION"'
echo "make-distro: wrote $dst"
