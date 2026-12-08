// 테스트용 임시 git 레포. 리뷰어 셋(be, md, time)의 설정과 에이전트 정의를 넣고 첫 커밋까지 만든다.
// md-reviewer 의 정의는 실제 레포처럼 .claude/agents/ 의 하위 폴더에 둔다.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { reviewStatus, VERDICTS } from "./shared.mjs";

export const REVIEWERS = {
  "be-reviewer": { paths: ["apps/api/**"], exclude: ["**/*.test.ts"] },
  "md-reviewer": { paths: ["**/*.md"] },
  "time-reviewer": { content: ["Date\\.now\\("] },
};
export { VERDICTS };

// 리뷰어 에이전트 정의의 위치. 적지 않은 리뷰어는 .claude/agents/ 바로 아래에 둔다.
export const AGENT_FILES = {
  "md-reviewer": ".claude/agents/common-reviewer/md-reviewer.md",
};

const temps = [];

export function cleanTemps() {
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function git(root, ...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

export function write(root, file, text) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), text);
}

export const agentDoc = (name, tools) =>
  `---\nname: ${name}\ndescription: x\ntools: ${tools}\n---\n\n본문\n`;

export function repo() {
  const root = mkdtempSync(path.join(tmpdir(), "review-gate-"));
  temps.push(root);
  git(root, "init", "-q", "-b", "main");
  git(root, "config", "user.email", "t@t");
  git(root, "config", "user.name", "t");
  for (const [agent, config] of Object.entries(REVIEWERS)) {
    write(
      root,
      `.claude/hooks/pre-commit-review/reviewers/${agent}/config.json`,
      JSON.stringify(config),
    );
    write(
      root,
      AGENT_FILES[agent] ?? `.claude/agents/${agent}.md`,
      agentDoc(agent, "Read, Grep, Bash"),
    );
  }
  write(root, ".gitignore", `${VERDICTS}/\n`);
  git(root, "add", ".");
  git(root, "commit", "-qm", "init");
  return root;
}

export function stage(root, files) {
  for (const [file, text] of Object.entries(files)) {
    write(root, file, text);
  }
  git(root, "add", ".");
}

export const blocked = (root) =>
  reviewStatus(root)
    .filter((s) => !s.passed)
    .map((s) => s.agent);

// 훅 스크립트를 Claude Code 처럼 stdin JSON 으로 실행한다
export function runHook(script, root, input) {
  return spawnSync(process.execPath, [script], {
    cwd: root,
    input: JSON.stringify({ cwd: root, ...input }),
    encoding: "utf8",
  });
}
