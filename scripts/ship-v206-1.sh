#!/usr/bin/env bash
set -euo pipefail
die(){ echo "$*" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
archive="$PWD/IMMAJUJU-V206.1-Patch.zip"
test -f "$archive" && test -f src/components/RubiiHubApp.tsx && grep -q immajuju-rubii package.json || die "ตรวจตำแหน่ง ZIP และโปรเจกต์"
test "$(git branch --show-current)" = main || die "กรุณาเปิด main ก่อน"
git status --short
clean(){
 git diff --quiet && git diff --cached --quiet || die "ยังมีงานค้าง หยุดก่อนแก้ไฟล์"
}
clean
check(){
 local f="$1"; shift
 if [[ $1 == new ]]; then
  [[ ! -e "$f" && ! -L "$f" ]] || die "มีไฟล์ $f อยู่แล้ว หยุดเพื่อป้องกันงานเดิม"
 else
  [[ -f "$f" && ! -L "$f" ]] || die "ไม่พบ $f"
  local hash
  hash=$(sha256sum "$f" | cut -d' ' -f1)
  [[ " $* " == *" $hash "* ]] || die "ฐาน $f ต่างจาก V206 ยังไม่ได้ทับไฟล์"
  echo "$f $hash"
 fi
}
check src/components/world203.js 1d476bbcc30bc2fc636c18a535390554f685d2e44149d652cb1bf0d617ee9833
check src/components/actions206.js 9f124c52eaf53f98dee5fd8ac0cb950e29957890fc82ca1cf478ea93117c96fd
check scripts/ship-v206-1.sh new
files=(src/components/world203.js src/components/actions206.js scripts/ship-v206-1.sh)
test -f public/juju206/lives.webp && test -f public/juju203/crew.webp && test -f src/styles/rooms204.css || die "ต้องลง V206 ให้ครบก่อน"
git fetch origin main
base=$(git rev-parse HEAD)
test "$base" = "$(git rev-parse FETCH_HEAD)" || die "main ไม่ตรงกับ GitHub กรุณาซิงก์ก่อน"
node -e 'let [m,n]=process.versions.node.split(".").map(Number);process.exit(m>22||m===22&&n>=12?0:1)' || die "ต้องใช้ Node 22.12 ขึ้นไป แนะนำ 24"
backup="backup/v206-1-$(date +%Y%m%d-%H%M%S)"
git branch "$backup" "$base"
echo "สำรองไว้ที่ $backup"
tmp=$(mktemp -d)
git worktree add --detach "$tmp/test" "$base"
trap 'git worktree remove --force "$tmp/test"; rmdir "$tmp"' EXIT
(
 cd "$tmp/test"
 unzip -oq "$archive" "${files[@]}"
 git add -- "${files[@]}"
 git diff --cached --stat
 npm ci --no-audit --no-fund
 npm run build
 git commit -m 'V206.1 · Little Touch Polish'
)
commit=$(git -C "$tmp/test" rev-parse HEAD)
clean
test "$(git branch --show-current)" = main && test "$(git rev-parse HEAD)" = "$base" || die "สาขาหรือฐานเปลี่ยนระหว่างทดสอบ"
git merge --ff-only "$commit"
git status --short
if [[ ${1:-local} == push ]]; then git push origin main; else echo 'ทดสอบในเครื่องแล้ว ยังไม่ได้ push'; fi
