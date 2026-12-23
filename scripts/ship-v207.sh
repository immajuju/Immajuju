#!/usr/bin/env bash
set -euo pipefail
die(){ echo "$*" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
archive="$PWD/IMMAJUJU-V207-Patch.zip"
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
  [[ " $* " == *" $hash "* ]] || die "ฐาน $f ต่างจาก V206.1 ยังไม่ได้ทับไฟล์"
  echo "$f $hash"
 fi
}
check src/components/world203.js cdbf95be5dd3f032c3e93100b273eade1680a242cd61481e7b6f33f2df8d91c8
check src/components/actions206.js ebd4b42e8f18cb567eeaccda92d9529dbc517c95d57a34c40cd5a262cf946f6d
check src/components/lives205.js ee2a81f06a99e4b35a5b8cf8da0317ace98f971f938d1f8b6ced4a86eee6e508
check src/components/House200.tsx bce9980f3ec0d9dd0c42d89c0a27ba8757bad9541c0380203bf36ecb20714223
check src/components/companions207.js new
check public/juju207/friends.webp new
check scripts/ship-v207.sh new
files=(src/components/world203.js src/components/actions206.js src/components/lives205.js src/components/House200.tsx src/components/companions207.js public/juju207/friends.webp scripts/ship-v207.sh)
test -f public/juju206/lives.webp && test -f public/juju203/crew.webp && test -f src/styles/rooms204.css || die "ต้องลง V206.1 ให้ครบก่อน"
git fetch origin main
base=$(git rev-parse HEAD)
test "$base" = "$(git rev-parse FETCH_HEAD)" || die "main ไม่ตรงกับ GitHub กรุณาซิงก์ก่อน"
node -e 'let [m,n]=process.versions.node.split(".").map(Number);process.exit(m>22||m===22&&n>=12?0:1)' || die "ต้องใช้ Node 22.12 ขึ้นไป แนะนำ 24"
backup="backup/v207-$(date +%Y%m%d-%H%M%S)"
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
 git commit -m 'V207 · Little Companions'
)
commit=$(git -C "$tmp/test" rev-parse HEAD)
clean
test "$(git branch --show-current)" = main && test "$(git rev-parse HEAD)" = "$base" || die "สาขาหรือฐานเปลี่ยนระหว่างทดสอบ"
git merge --ff-only "$commit"
git status --short
if [[ ${1:-local} == push ]]; then git push origin main; else echo 'ทดสอบในเครื่องแล้ว ยังไม่ได้ push'; fi
