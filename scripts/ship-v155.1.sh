#!/usr/bin/env bash
# Run from the repo root with IMMAJUJU-V155.1-Full.zip next to package.json.
set -euo pipefail
die(){ echo "$1" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
archive="$PWD/IMMAJUJU-V155.1-Full.zip"
test -f "$archive" || die 'วาง IMMAJUJU-V155.1-Full.zip ข้าง package.json'
test "$(git branch --show-current)" = main || die 'หยุด เพราะสาขาปัจจุบันไม่ใช่ main'
test -f src/components/RubiiHubApp.tsx && grep -q '"immajuju-rubii"' package.json || die 'ตรวจชื่อโปรเจกต์อีกครั้ง'
git diff --quiet && git diff --cached --quiet || die 'มีงานที่ยังไม่ commit กรุณาเก็บงานเดิมก่อน'
git fetch origin main
base=$(git rev-parse HEAD)
test "$base" = "$(git rev-parse FETCH_HEAD)" || die 'main ในเครื่องไม่ตรงกับ GitHub กรุณาซิงก์ก่อน'
if ! node -e 'let [m,n]=process.versions.node.split(".").map(Number);process.exit(m>22||m===22&&n>=12?0:1)' ; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  test -s "$NVM_DIR/nvm.sh" || die 'ต้องใช้ Node 22.12 ขึ้นไป แนะนำ Node 24'
  set +u
  source "$NVM_DIR/nvm.sh"
  nvm install 24
  nvm use 24
  set -u
fi
tmp=$(mktemp -d)
git worktree add --detach "$tmp/check" "$base"
trap 'git worktree remove --force "$tmp/check"; rmdir "$tmp"' EXIT
(
 cd "$tmp/check"
 unzip -oq "$archive"
 # Only package files are staged. Keep local ZIPs, secrets and build output out of git.
 unzip -Z1 "$archive" | sed '/\/$/d' | git --literal-pathspecs add --pathspec-from-file=-
 git diff --cached --stat | tail -1
 npm ci --no-audit --no-fund
 npm run build
 if ! git diff --cached --quiet; then git commit -qm "V155.1 · Juju Dollhouse"; fi
)
revision=$(git -C "$tmp/check" rev-parse HEAD)
test "$(git branch --show-current)" = main && test "$(git rev-parse HEAD)" = "$base" || die 'สาขาเปลี่ยนระหว่าง build'
git diff --quiet && git diff --cached --quiet || die 'มีการแก้ไฟล์ระหว่าง build'
git merge --ff-only "$revision"
git push origin main
echo "ส่ง V155.1 ขึ้น GitHub แล้ว ตรวจสถานะใน Vercel · $(git rev-parse --short HEAD)"
