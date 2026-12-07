// git pre-commit 훅(.githooks/pre-commit)이 부른다. 스테이지된 파일을 맡는 리뷰어의 통과 판정이 모두 있어야 커밋을 통과시킨다.
import path from "node:path";

import {
  ASK,
  git,
  REJECT,
  reviewStatus,
  runGitHook,
} from "../lib/shared.mjs";

function describe(s) {
  if (!s.last) {
    return "검토 전";
  }
  return s.last.verdict === REJECT
    ? "반려됨, 지난 검토 이후 바뀐 부분을 다시 본다"
    : "통과 뒤 관할 파일이 바뀌어 바뀐 부분을 다시 본다";
}

export function preCommit(root, env = process.env) {
  const status = reviewStatus(root, env);
  const needed = status.filter((s) => !s.passed);
  if (needed.length === 0) {
    const asked = status.filter((s) => s.last.verdict === ASK);
    if (asked.length === 0) {
      return { code: 0, message: "" };
    }
    const lines = [
      `${ASK} 판정이 있어 커밋은 통과시켰다. 아래 내용이 의도와 맞는지 사용자에게 물어라. 고치기로 하면 추가 커밋으로 고친다.`,
    ];
    for (const s of asked) {
      lines.push("", `- ${s.agent}:`, s.last.reason);
    }
    return { code: 0, message: lines.join("\n") };
  }
  const lines = [
    "리뷰어 판정이 없어 커밋을 막았다. 아래 리뷰어를 Agent 도구로 한 메시지에서 함께 불러 병렬로 검토받아라.",
    "리뷰어에게 주는 프롬프트는 훅이 고정 문장으로 바꾸므로 따로 쓸 필요가 없다.",
    "",
  ];
  for (const s of needed) {
    lines.push(`- ${s.agent}: ${describe(s)}`);
    for (const f of s.files) {
      lines.push(`    ${f.path}`);
    }
  }
  lines.push(
    "",
    "반려되면 지적을 고치고 git add 한 뒤 다시 커밋해라. 관할 파일이 바뀐 리뷰어만 바뀐 부분을 다시 본다.",
  );
  if (env.GIT_INDEX_FILE && path.basename(env.GIT_INDEX_FILE) !== "index") {
    lines.push(
      "git commit -a 나 경로를 지정한 커밋은 리뷰어가 본 인덱스와 다르다. git add 로 스테이지하고 인자 없이 커밋해라.",
    );
  }
  return { code: 1, message: lines.join("\n") };
}

runGitHook(import.meta.url, () => {
  try {
    const { code, message } = preCommit(
      git(process.cwd(), ["rev-parse", "--show-toplevel"]).trim(),
    );
    if (message) {
      console.error(message);
    }
    return code;
  } catch (e) {
    console.error(`코드 리뷰 설정 오류로 커밋을 막았다: ${e.message}`);
    return 1;
  }
});
