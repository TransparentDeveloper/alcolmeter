# AGENTS.md

이 레포에서 작업하는 모든 AI 에이전트가 작업 시작 시 읽는 규칙 문서다.

프로젝트 소개는 `README.md` 를 참고한다.

## 에이전트

- 정의는 `.claude/agents/{에이전트 이름}.md`, `.claude/agents/worker/{에이전트 이름}.md`, `.claude/agents/common-reviewer/{에이전트 이름}.md`, `.claude/agents/article-manager/{에이전트 이름}.md`, `.claude/agents/article-reviewer/{에이전트 이름}.md` 중 하나에 있다.
- 메인 에이전트는 구현, 디자인 확인, 자료 찾기, 웹 검색, 이슈 관리를 직접 하지 않고 worker 에이전트(coder, designer, finder, web-searcher, github-issue-manager)에게 맡긴다. 메인 에이전트가 직접 하는 일은 일 나누기와 결과 취합, 규칙 문서(`DESIGN.md`, `ARCHITECTURE.md`)의 결정, 커밋과 커밋 게이트 리뷰어 호출이다.
- 규칙 문서를 실제로 고치는 일은 coder 가 메인 에이전트의 지시로 한다.
- 디자인 규칙은 루트 `DESIGN.md` 에 있다.
- 규칙을 바꾸면 규칙 문서를 바로 고치고, 결정 이유는 커밋 메시지에 남긴다. 결정 기록 문서는 따로 두지 않는다.

| 에이전트 | 맡는 일 |
| --- | --- |
| designer | 작업이 디자인 원칙에 맞는지 확인(읽기 전용) |
| coder | 지시된 작업을 워크트리에서 구현 |
| finder | 질문에 답할 자료 찾기 |
| web-searcher | 웹 검색 결과 보고(읽기 전용) |
| github-issue-manager | GitHub 이슈 작성·수정·닫기, 이슈 분류와 본문 형식 규칙 |
| article-illustrator | 일러스트 기준, 아티클 표지·본문 일러스트 제작 |
