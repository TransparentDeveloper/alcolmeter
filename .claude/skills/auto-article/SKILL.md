---
name: auto-article
description: 무인 실행에서 글 주제 이슈 하나를 골라 새 글을 쓰고 그림을 넣어 ready 로 올리고, 커밋 게이트를 통과시켜 main 에 push 한다. 매일 예약 실행되는 `claude -p` 가 쓴다.
---

# 새 글 자동 작성

실행 스크립트가 origin/main 으로 맞춰 둔 전용 worktree 에서 돈다. 사용자에게 묻지 않고 끝까지 스스로 판단한다.

## 지킬 것

- 메인은 글과 그림을 직접 쓰거나 고치지 않는다. 고칠 일은 아래 에이전트에게 넘긴다. 메인이 직접 고치는 것은 5단계의 `status`, `readyAt` 두 줄이다.
- 새 글 폴더 `apps/articles/src/content/posts/{N}/` 만 바꾸고 스테이지한다.
- `--no-verify`, force push, main 외 브랜치 push 를 하지 않는다.
- 멈추는 경우에도 마지막에 "결과 요약" 을 출력한다.

## 에이전트

| 에이전트 | 입력 | 결과 |
| --- | --- | --- |
| article-researcher | N, 이슈 제목, 이슈 본문(범위 섹션 포함), 보탤 항목 | `research.md`(맨 앞 `## 범위`) |
| article-writer | N, 고칠 지적 원문 | `index.mdx`(draft), `evidence.md`. 노트가 부족하면 부족한 항목을 돌려준다 |
| article-illustrator | N, 고칠 지적 원문 | 표지(`cover.svg`, `cover.png`, `coverAlt`), 필요하면 본문 그림 |
| github-issue-manager | 이슈 번호, 글 번호·제목, 커밋 해시 | 이슈 닫기와 댓글 |

## 절차

1. 사전 점검: `node .claude/scripts/law.mjs search 주세법` 이 실패하면 멈춘다.
2. 주제 고르기: `node .claude/scripts/pick-topic.mjs` 가 낸 `{number, title, body}` 를 쓴다. 실패하면 멈춘다.
3. 글 번호: `apps/articles/src/content/posts/` 아래 정수 폴더 중 최댓값 + 1 을 N 으로 하고 폴더를 만든다.
4. 작성: Agent 도구로 차례로 부른다.
   1. article-researcher
   2. article-writer. 부족한 항목을 돌려주면 그 항목을 article-researcher 에게 넘긴 뒤 다시 article-writer 를 부른다.
   3. article-illustrator
5. ready 로 올리기: `index.mdx` frontmatter 를 `status: ready` 와 `readyAt: {지금 KST}` 로 바꾼다. 값은 `TZ=Asia/Seoul date +%Y-%m-%dT%H:%M+09:00` 로 만든다. 필드 규칙은 `apps/articles/README.md` "글 상태" 를 따른다.
6. 빌드: `pnpm -F @alcolmeter/articles build`. 실패하면 오류 원문을 원인 파일을 만든 에이전트에게 넘겨 고치고 다시 빌드한다.
7. 커밋: 글 폴더를 `git add` 하고, 경로 인자 없이 문단마다 `-m` 을 하나씩 써서 커밋한다. heredoc 과 `-F` 는 쓰지 않는다.

   ```
   git commit -m 'feat: {N}번 글 "{제목}" 을 ready 로 올린다' -m '이슈: {이슈 제목} (#{번호})' -m 'Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'
   ```

8. 게이트 대응: 커밋 게이트(`.githooks/pre-commit`)의 출력에 따라 아래처럼 한다.
   - 커밋이 막히면 출력에 나온 리뷰어(article-content/fact/format/judicial-reviewer)를 Agent 도구로 한 메시지에서 함께 부른다. 프롬프트는 게이트가 고정 문장으로 바꾸므로 아무 문장이나 쓴다. 판정이 모두 나오면 다시 커밋한다.
   - FAIL 이 있으면 커밋이 다시 막힌다. 9로 고치고 6의 빌드를 거쳐 `git add` 한 뒤 다시 커밋한다.
   - "ASK 판정이 있어 커밋은 통과시켰다" 가 나오면 사용자에게 묻지 않고 FAIL 처럼 다룬다. 9로 고치고 6의 빌드를 거쳐 `git add` 한 뒤 추가 커밋을 만든다. 메시지 제목은 `fix: {N}번 글 "{제목}" 의 리뷰 지적을 고친다` 로 쓴다.
   - ASK 와 FAIL 없이 커밋이 통과하면 11로 간다.
9. 지적 배분: 리뷰어 지적 원문을 그대로 넘긴다.

   | 지적 | 맡는 에이전트 |
   | --- | --- |
   | 문장, 구성, 형식, 범위, 법령, 사실 서술 | article-writer |
   | 출처 부족, 출처를 못 찾음 | article-researcher 가 노트를 보탠 뒤 article-writer |
   | 그림, alt, 캡션, 그림 속 라벨 | article-illustrator |

   ASK 의 물을 점은 파일과 이슈로 정할 수 있으면 정해서 넘긴다. 정할 수 없으면 그 주장을 글에서 빼라고 article-writer 에게 지시한다.
10. 회차 제한: FAIL 이나 ASK 가 나온 판정 회차를 센다. 3회차까지 고치고, 4회차 판정에도 FAIL 이나 ASK 가 있으면 push 하지 않고 멈춘다.
11. push: `git push origin HEAD:main`. 원격이 앞서 거절되면 `git pull --rebase origin main` 뒤 한 번 더 push 한다. 그래도 실패하면 멈춘다.
12. 이슈 닫기: push 가 성공하면 Agent 도구로 github-issue-manager 를 불러 그 이슈를 닫게 한다. 닫기에 실패해도 push 는 되돌리지 않고 결과는 성공으로 둔다. 닫기 결과와 실패 이유는 결과 요약의 "이슈 닫기" 칸에 적는다.

## 결과 요약

출력의 맨 끝에 아래 블록을 남긴다. 실행 스크립트가 로그로 남긴다. 해당 없는 칸은 `-` 로 쓴다.

```
## 결과 요약
- 결과: 성공 | 실패
- 글: {N}번 "{제목}"
- 이슈: {이슈 제목} (#{번호})
- 커밋: {push 한 커밋 해시 목록}
- 이슈 닫기: 닫음 | 실패({이유}) | -
- 실패 사유: {멈춘 단계와 이유}
- 회차별 지적:
  - 1회차: {리뷰어}: {지적 요약}
```
