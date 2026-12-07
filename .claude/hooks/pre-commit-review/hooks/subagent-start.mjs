// Claude Code SubagentStart 훅. 리뷰어가 시작하면 검토 중 표시(.pending.json)를 남기고 검토 범위와 판정 형식을 알려 준다.
import { rmSync } from "node:fs";

import {
  ASK,
  indexTree,
  PENDING,
  pruneVerdicts,
  REJECT,
  reviewStatus,
  runClaudeHook,
  verdictEntries,
  VERDICT_FORMAT,
  writeVerdictFile,
} from "../lib/shared.mjs";

const quote = (s) => `'${s.replaceAll("'", "'\\''")}'`;

export function subagentStart(input, root) {
  const s = reviewStatus(root).find((x) => x.agent === input.agent_type);
  if (!s) {
    return null;
  }
  const tree = indexTree(root);
  // 중단된 리뷰는 SubagentStop 이 오지 않아 표시가 남는다. 같은 리뷰어는 한 번에 하나만 돈다고 보고 지운다.
  for (const e of verdictEntries(root)) {
    if (e.name === `${s.agent}${PENDING}`) {
      rmSync(e.file, { force: true });
    }
  }
  pruneVerdicts(root);
  writeVerdictFile(root, tree, `${s.agent}${PENDING}`, {
    agentId: input.agent_id,
    fingerprint: s.fingerprint,
    startedAt: new Date().toISOString(),
  });
  const files = s.files.map((f) => quote(f.path)).join(" ");
  const lines = [
    "이번 실행은 커밋 전 리뷰다. 파일을 고치지 말고 판정만 한다. 파일 쓰기 도구와 git 상태를 바꾸는 명령은 훅이 막는다.",
    `검토 대상은 스테이지된 아래 파일이다: ${s.files.map((f) => f.path).join(", ")}`,
  ];
  if (s.last?.tree && s.last.fingerprint !== s.fingerprint) {
    lines.push(
      `지난 검토(판정: ${s.last.verdict}) 이후 바뀐 부분만 본다: git diff ${s.last.tree} ${tree} -- ${files}`,
    );
    if (s.last.verdict === REJECT && s.last.reason) {
      lines.push(
        "지난 반려의 지적이 해결됐는지도 확인한다. 지난 반려 내용:",
        s.last.reason,
      );
    }
  } else {
    lines.push(`변경은 git diff --cached -- ${files} 로 본다.`);
  }
  lines.push(
    `보고의 맨 마지막 줄에 ${VERDICT_FORMAT} 한 줄만 쓴다. 그 줄 뒤에는 아무것도 쓰지 않고, 판정을 보고 맨 앞이나 제목에 미리 쓰지 않는다.`,
    `${REJECT}이면 판정 줄 위에 고칠 점을 파일:줄과 함께 쓴다.`,
    `${ASK} 는 파일과 규칙 문서만으로는 판정할 수 없고 작성자의 의도에 달린 지적이 있을 때만 쓴다. 그 위에 사용자에게 물을 점을 파일:줄과 함께 쓴다. 확인할 수 있는 지적이 하나라도 ${REJECT} 감이면 ${REJECT} 를 쓴다.`,
  );
  return {
    hookSpecificOutput: {
      hookEventName: "SubagentStart",
      additionalContext: lines.join("\n"),
    },
  };
}

runClaudeHook(import.meta.url, "SubagentStart", subagentStart);
