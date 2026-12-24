#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ "${1:-}" != "--legacy" ]]; then
  exec gradle -p "$ROOT/gradle-app" :app:lintRelease :app:assembleRelease
fi
# Archived 2.7.4 Apktool workflow, opt in with --legacy.
OUT="$ROOT/build"
for tool in apktool zipalign; do
  command -v "$tool" >/dev/null || { echo "Missing tool: $tool" >&2; exit 1; }
done
mkdir -p "$OUT"
apktool b --use-aapt2 "$ROOT/android" -o "$OUT/unsigned.apk"
zipalign -f -p 4 "$OUT/unsigned.apk" "$OUT/DeepSeek-Chat-2.7.4-aligned.apk"
if [[ -n "${APK_KEYSTORE:-}" ]]; then
  command -v apksigner >/dev/null || { echo 'Missing tool: apksigner' >&2; exit 1; }
  : "${APK_KEY_ALIAS:?Set APK_KEY_ALIAS}"
  : "${APK_STORE_PASSWORD:?Set APK_STORE_PASSWORD}"
  export APK_STORE_PASSWORD
  export APK_KEY_PASSWORD="${APK_KEY_PASSWORD:-$APK_STORE_PASSWORD}"
  apksigner sign --ks "$APK_KEYSTORE" --ks-key-alias "$APK_KEY_ALIAS" \
    --ks-pass env:APK_STORE_PASSWORD --key-pass env:APK_KEY_PASSWORD \
    --out "$OUT/DeepSeek-Chat-2.7.4.apk" "$OUT/DeepSeek-Chat-2.7.4-aligned.apk"
  apksigner verify --verbose "$OUT/DeepSeek-Chat-2.7.4.apk"
  printf 'Signed APK: %s\n' "$OUT/DeepSeek-Chat-2.7.4.apk"
else
  printf 'Unsigned aligned APK: %s\n' "$OUT/DeepSeek-Chat-2.7.4-aligned.apk"
fi
