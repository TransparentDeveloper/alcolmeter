# AGENTS.md

이 레포에서 작업하는 모든 AI 에이전트가 작업 시작 시 읽는 규칙 문서다.

프로젝트 소개는 `README.md` 를 참고한다.

## 에이전트

- 정의는 `.claude/agents/{에이전트 이름}.md` 에 있다. 커밋 게이트 리뷰어는 `.claude/agents/pre-commit/{에이전트 이름}.md` 에 둔다.
- `.claude/docs/{에이전트 이름}/` 은 그 에이전트가 자료를 정리하는 공간이다.
- GitHub 이슈를 만들거나 고치거나 닫을 때는 직접 하지 않고 github-issue-manager 에게 맡긴다.
- 규칙을 바꾸면 규칙 문서를 바로 고치고, 결정 이유는 커밋 메시지에 남긴다. 결정 기록 문서는 따로 두지 않는다.

| 에이전트 | 맡는 일 |
| --- | --- |
| blog-designer | 디자인 시스템, 화면·컴포넌트 디자인 리뷰, 서비스 화면 문구 |
| illustrator | 일러스트 기준, 표지·본문 일러스트 제작 |
| github-issue-manager | GitHub 이슈 작성·수정·닫기, 이슈 분류와 본문 형식 규칙 |
