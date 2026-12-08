# auto-article 예약 실행

매일 04:00(맥 시간대, KST)에 launchd 가 `run.sh` 를 실행한다. `run.sh` 는 전용 worktree `.claude/worktrees/auto-article` 을 origin/main 으로 맞추고 `claude -p "/auto-article"` 을 허용 목록 권한으로 돌린다.

## 설치

```sh
mkdir -p ~/Library/Logs/alcolmeter
cp .claude/scripts/auto-article/kr.alcolmeter.auto-article.plist ~/Library/LaunchAgents/
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/kr.alcolmeter.auto-article.plist
```

- plist 의 경로는 이 맥의 절대 경로다. 레포 위치나 사용자가 다르면 고친 뒤 설치한다.
- 04:00 에 맥이 잠자고 있으면 깨어난 뒤 한 번 실행된다. 꺼져 있으면 그날은 건너뛴다.

## 해제

```sh
launchctl bootout gui/$(id -u)/kr.alcolmeter.auto-article
rm ~/Library/LaunchAgents/kr.alcolmeter.auto-article.plist
```

## 수동 실행

```sh
.claude/scripts/auto-article/run.sh            # 전체 실행
.claude/scripts/auto-article/run.sh --dry-run  # claude 없이 도구 검사, worktree 준비, pnpm install, 법령 API 점검만
launchctl kickstart gui/$(id -u)/kr.alcolmeter.auto-article  # 설치한 작업을 지금 실행
```

## 로그

- `~/Library/Logs/alcolmeter/auto-article-YYYYMMDD.log`: 하루치 전체 출력(KST 날짜). claude 실행 기록은 stream-json 이고, 끝에 마지막 응답(결과 요약)을 다시 적는다. 30일 지난 파일은 실행 때 지운다.
- `~/Library/Logs/alcolmeter/launchd.log`: `run.sh` 가 로그 파일을 열기 전의 오류.

## 종료 코드

- 0: 성공. 결과 요약이 "결과: 성공" 이다.
- 3: claude 는 끝났지만 결과 요약이 성공이 아니다.
- 75: 다른 실행이 돌고 있다.
- 그 밖: 준비 단계나 claude 실패.
