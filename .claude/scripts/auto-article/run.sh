#!/bin/bash
# 매일 04:00 KST 에 launchd 가 실행한다. 전용 worktree 를 origin/main 으로 맞추고 claude -p "/auto-article" 을 돌린다.
# 사용법: run.sh [--dry-run]
#   --dry-run: 도구 검사, worktree 준비, pnpm install, 법령 API 점검까지만 하고 claude 는 실행하지 않는다.
set -euo pipefail

DRY_RUN=0
case "${1:-}" in
  "") ;;
  --dry-run) DRY_RUN=1 ;;
  *) echo "알 수 없는 옵션: $1" >&2; exit 2 ;;
esac

: "${HOME:?HOME 이 없다}"
MAIN="$(cd "$(dirname "$0")/../../.." && pwd -P)"
WT="$MAIN/.claude/worktrees/auto-article"
LOG_DIR="$HOME/Library/Logs/alcolmeter"
TODAY="$(TZ=Asia/Seoul date +%Y%m%d)"
LOG="$LOG_DIR/auto-article-$TODAY.log"
LOCK="$MAIN/.claude/worktrees/.auto-article.lock"  # 수동 실행과 launchd 실행이 같은 잠금을 보도록 고정 경로를 쓴다.

mkdir -p "$LOG_DIR" "$(dirname "$LOCK")"
# 터미널에서 돌릴 때는 화면에도 보여준다. launchd 아래에서는 로그 파일에만 쓴다.
if [ -t 1 ]; then
  exec > >(tee -a "$LOG") 2>&1
else
  exec >>"$LOG" 2>&1
fi

log() { echo "[$(TZ=Asia/Seoul date '+%Y-%m-%d %H:%M:%S KST')] $*"; }
die() { log "실패: $*"; exit 1; }

# 동시 실행 방지. 남은 잠금은 그 pid 가 죽었으면 치운다.
if ! mkdir "$LOCK" 2>/dev/null; then
  OLD_PID="$(cat "$LOCK/pid" 2>/dev/null || true)"
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    log "이미 실행 중이다(pid $OLD_PID). 종료한다."
    exit 75
  fi
  rm -rf "$LOCK"
  mkdir "$LOCK" || die "잠금을 만들지 못했다: $LOCK"
fi
echo $$ >"$LOCK/pid"
trap 'rm -rf "$LOCK"' EXIT

log "시작 (dry-run=$DRY_RUN, main=$MAIN)"
find "$LOG_DIR" -name 'auto-article-*.log' -type f -mtime +30 -delete

# launchd 는 셸 프로필을 읽지 않는다. PATH 를 직접 만든다. node 경로는 worktree 준비 뒤 .nvmrc 로 정한다.
BASE_PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export PATH="$BASE_PATH"
command -v git >/dev/null || die "git 이 없다"

# 전용 worktree 준비. 메인 체크아웃의 작업 트리는 건드리지 않는다.
git -C "$MAIN" worktree prune
git -C "$MAIN" fetch origin --prune || die "git fetch 실패"
if [ -e "$WT" ]; then
  [ "$(git -C "$WT" rev-parse --show-toplevel 2>/dev/null)" = "$WT" ] \
    || die "$WT 가 worktree 가 아니다. 직접 확인한다."
  git -C "$WT" checkout --detach --force origin/main
  git -C "$WT" reset --hard origin/main
  # -x 로 무시 파일(dist, 판정 기록)까지 지우되 node_modules 는 남긴다.
  git -C "$WT" clean -fdx -e node_modules
else
  git -C "$MAIN" worktree add --detach "$WT" origin/main
fi
log "worktree: $(git -C "$WT" log -1 --format='%h %s')"

# node: .nvmrc 의 주 버전과 같은 fnm 버전을 쓴다. default 별칭이 맞으면 그것을, 아니면 설치된 같은 주 버전 중 최신을 쓴다.
FNM_DIR="${FNM_DIR:-$HOME/.local/share/fnm}"
WANT="$(tr -d ' v\n' <"$WT/.nvmrc")"
WANT="${WANT%%.*}"
NODE_BIN="$FNM_DIR/aliases/default/bin"
if [ ! -x "$NODE_BIN/node" ] || [ "$("$NODE_BIN/node" -p 'process.versions.node.split(".")[0]')" != "$WANT" ]; then
  NODE_BIN="$(ls -d "$FNM_DIR"/node-versions/v"$WANT".*/installation/bin 2>/dev/null | sort -V | tail -1)"
  [ -n "$NODE_BIN" ] || die "fnm 에 node $WANT 가 없다. fnm install $WANT 로 설치한다."
fi
export PATH="$NODE_BIN:$BASE_PATH"

for tool in node pnpm gh git claude rsvg-convert; do
  p="$(command -v "$tool" || true)"
  [ -n "$p" ] || die "$tool 이 PATH 에 없다 ($PATH)"
  log "$tool: $p"
done
log "node $(node --version), pnpm $(cd "$WT" && pnpm --version), claude $(claude --version)"

cd "$WT"
pnpm install --frozen-lockfile || die "pnpm install 실패"

# 법령 API 사전 점검. law.mjs 는 메인 체크아웃의 .env 를 찾아 읽는다.
node .claude/scripts/law.mjs search 주세법 >/dev/null || die "법령 API 점검 실패"
log "법령 API 점검 통과"

if [ "$DRY_RUN" = 1 ]; then
  log "dry-run 이라 claude 는 실행하지 않는다. 성공."
  exit 0
fi

# 허용 목록. 쉼표로 이은 한 인자로 넘기면 Bash 규칙이 먹지 않아 낱개 인자로 넘기고, 뒤 인자를 삼키지 않게 맨 끝에 둔다.
# Bash 규칙은 "명령:*" 문법을 쓴다. "명령 *" 은 일부 명령에서 맞지 않았다. 서브에이전트(리뷰어 등)도 이 권한 안에서 돈다. 목록에 없는 도구는 묻지 않고 거부된다.
ALLOWED=(
  Read Write Edit Glob Grep Agent Task Skill WebSearch WebFetch
  "Bash(git add:*)"
  "Bash(git commit:*)"
  "Bash(git status)" "Bash(git status:*)"
  "Bash(git diff)" "Bash(git diff:*)"
  "Bash(git log)" "Bash(git log:*)"
  "Bash(git show)" "Bash(git show:*)"
  "Bash(git push origin HEAD:main)"
  "Bash(git pull --rebase origin main)"
  "Bash(pnpm -F @alcolmeter/articles build)"
  "Bash(pnpm exec vitest run)" "Bash(pnpm exec vitest run:*)"
  "Bash(node .claude/scripts/law.mjs:*)"
  "Bash(node .claude/scripts/pick-topic.mjs)"
  "Bash(node --test:*)"
  "Bash(gh issue list)" "Bash(gh issue list:*)"
  "Bash(gh issue view:*)"
  "Bash(gh issue close:*)"
  "Bash(gh issue comment:*)"
  "Bash(rsvg-convert:*)"
  "Bash(mkdir:*)"
  "Bash(date)" "Bash(date:*)" "Bash(TZ=Asia/Seoul date:*)"
  "Bash(ls)" "Bash(ls:*)"
)

# 실행 기록 전체(stream-json)를 로그에 남기고, 끝에 마지막 응답(결과 요약)을 글로 다시 적는다.
# 결과 요약이 "결과: 성공" 이 아니면 실패로 끝낸다.
SUMMARY_FILTER='
let last = "";
require("node:readline").createInterface({ input: process.stdin })
  .on("line", (line) => {
    console.log(line);
    try { const e = JSON.parse(line); if (e.type === "result") last = String(e.result ?? ""); } catch {}
  })
  .on("close", () => {
    console.log("\n===== 마지막 응답 =====\n" + last);
    process.exit(/-\s*결과:\s*성공/.test(last) ? 0 : 3);
  });
'

log "claude 실행"
set +e
claude -p "/auto-article" \
  --permission-mode dontAsk \
  --permission-prompts none \
  --output-format stream-json --verbose \
  --allowedTools "${ALLOWED[@]}" \
  </dev/null | node -e "$SUMMARY_FILTER"
CODES=("${PIPESTATUS[@]}")
set -e
log "claude 종료 코드 ${CODES[0]}, 결과 요약 판정 ${CODES[1]} (3 이면 성공 요약 없음)"
[ "${CODES[0]}" = 0 ] || exit "${CODES[0]}"
exit "${CODES[1]}"
