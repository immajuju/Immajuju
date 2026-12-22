#!/usr/bin/env bash
set -euo pipefail
die(){ echo "$*" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
archive="$PWD/IMMAJUJU-V203-Patch.zip"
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
  [[ " $* " == *" $hash "* ]] || die "ฐาน $f ต่างจาก V201 และ V201a ยังไม่ได้ทับไฟล์"
  echo "$f $hash"
 fi
}
check src/components/House200.tsx 290f48cc4f02a38350535337c0aa16d19c84e61e88805b068813717f87144d7b 3ea51a6d5e52b47a503797f2b93079919db2dc3dfa1ec19fa379031fdedb1e11
check src/components/Window204.tsx f72dfba2a73c279943f9f51d878c77b3985770f98e0203fef1f912475ff18962 4add76f9cf80ab509679e34f5db0d8a6ecd2027372bec4ea697ddb10399d1574
check src/components/world203.js new
check src/components/routes203.json new
check src/styles/play203.css new
check public/juju203/crew.webp new
check public/juju203/day-cover.webp new
check public/juju203/day.webp new
check public/juju203/duo.webp new
check public/juju203/night-cover.webp new
check public/juju203/night.webp new
check scripts/ship-v203.sh new
files=(src/components/House200.tsx src/components/Window204.tsx src/components/world203.js src/components/routes203.json src/styles/play203.css public/juju203/crew.webp public/juju203/day-cover.webp public/juju203/day.webp public/juju203/duo.webp public/juju203/night-cover.webp public/juju203/night.webp scripts/ship-v203.sh)
git fetch origin main
base=$(git rev-parse HEAD)
test "$base" = "$(git rev-parse FETCH_HEAD)" || die "main ไม่ตรงกับ GitHub กรุณาซิงก์ก่อน"
node -e 'let [m,n]=process.versions.node.split(".").map(Number);process.exit(m>22||m===22&&n>=12?0:1)' || die "ต้องใช้ Node 22.12 ขึ้นไป แนะนำ 24"
backup="backup/v203-$(date +%Y%m%d-%H%M%S)"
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
 git commit -m 'V203 · Living Dollhouse'
)
commit=$(git -C "$tmp/test" rev-parse HEAD)
clean
test "$(git branch --show-current)" = main && test "$(git rev-parse HEAD)" = "$base" || die "สาขาหรือฐานเปลี่ยนระหว่างทดสอบ"
git merge --ff-only "$commit"
git status --short
if [[ ${1:-local} == push ]]; then git push origin main; else echo 'ทดสอบในเครื่องแล้ว ยังไม่ได้ push'; fi
