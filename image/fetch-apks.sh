#!/usr/bin/env bash
# Download the packages in image/packages.txt and every dependency, for
# aarch64, from the Alpine release that unkernel's pins.sh names.
#   image/fetch-apks.sh UNKERNEL_DIR OUT_DIR
set -euo pipefail
uk=$1
out=$(realpath -m "$2")
here=$(cd "$(dirname "$0")" && pwd)
# shellcheck disable=SC1091
. "$uk/guest/distro/alpine/pins.sh"
branch="v${ALPINE_VERSION%.*}"
mirror="https://dl-cdn.alpinelinux.org/alpine/$branch"
work=$(mktemp -d)

# apk-tools-static for the build host.
host_arch=$(uname -m)
idx="$mirror/main/$host_arch"
curl -fsSL "$idx/APKINDEX.tar.gz" | tar -xzO APKINDEX > "$work/APKINDEX"
ver=$(awk '/^P:apk-tools-static$/{f=1} f && /^V:/{print substr($0,3); exit}' "$work/APKINDEX")
[ -n "$ver" ] || { echo "fetch-apks: apk-tools-static not found in $idx" >&2; exit 1; }
curl -fsSL "$idx/apk-tools-static-$ver.apk" | tar -xz -C "$work" 2>/dev/null || true
apk="$work/sbin/apk.static"
[ -x "$apk" ] || { echo "fetch-apks: could not unpack apk.static" >&2; exit 1; }

mapfile -t pkgs < <(grep -vE '^\s*(#|$)' "$here/packages.txt")
mkdir -p "$out"
"$apk" fetch --arch aarch64 --allow-untrusted --no-cache \
	-X "$mirror/main" -X "$mirror/community" \
	--recursive -o "$out" "${pkgs[@]}"
echo "fetch-apks: $(ls "$out" | wc -l) packages, $(du -sh "$out" | cut -f1) in $out"
