import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { cleanTemps, git, repo, stage, write } from "../lib/test-repo.mjs";
import { preCommit } from "./pre-commit.mjs";
import { review } from "./test-review.mjs";

const script = fileURLToPath(new URL("./pre-commit.mjs", import.meta.url));

afterEach(cleanTemps);

function commit(root, env = {}) {
  write(root, ".hooks/pre-commit", `#!/bin/sh\nexec node "${script}"\n`);
  execFileSync("chmod", ["+x", path.join(root, ".hooks/pre-commit")]);
  git(root, "config", "core.hooksPath", ".hooks");
  return spawnSync("git", ["commit", "-qm", "x"], {
    cwd: root,
    encoding: "utf8",
    env: { ...env, PATH: process.env.PATH, HOME: process.env.HOME },
  });
}

describe("커밋 게이트(preCommit)", () => {
  it("관할 파일이 스테이지된 리뷰어만 요구한다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "apps/api/a.test.ts": "1\n" });
    const { code, message } = preCommit(root, {});
    expect(code).toBe(1);
    expect(message).toContain("- be-reviewer: 검토 전");
    expect(message).not.toContain("- md-reviewer:");
    expect(message).not.toContain("a.test.ts");
  });

  it("모든 리뷰어가 통과하면 커밋을 막지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "README.md": "x\n" });
    review(root, "be-reviewer", "a1", "좋다\nVERDICT: PASS");
    expect(preCommit(root, {}).code).toBe(1);
    review(root, "md-reviewer", "a2", "VERDICT: PASS");
    expect(preCommit(root, {})).toEqual({ code: 0, message: "" });
  });

  it("반려와 통과 뒤 변경을 구분해 알린다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "README.md": "x\n" });
    review(root, "be-reviewer", "a1", "VERDICT: FAIL");
    review(root, "md-reviewer", "a2", "VERDICT: PASS");
    stage(root, { "README.md": "y\n" });
    const { message } = preCommit(root, {});
    expect(message).toContain("- be-reviewer: 반려됨");
    expect(message).toContain("- md-reviewer: 통과 뒤 관할 파일이 바뀌어");
  });

  it("ASK 판정은 커밋을 통과시키고 사용자에게 물을 내용을 남긴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "README.md": "x\n" });
    review(root, "be-reviewer", "a1", "a.ts:1 의도한 값인가\nVERDICT: ASK");
    review(root, "md-reviewer", "a2", "VERDICT: PASS");
    const { code, message } = preCommit(root, {});
    expect(code).toBe(0);
    expect(message).toContain("사용자에게 물어라");
    expect(message).toContain("- be-reviewer:");
    expect(message).toContain("a.ts:1 의도한 값인가");
    expect(message).not.toContain("- md-reviewer:");
  });

  it("ASK 뒤 관할 파일이 바뀌면 다시 검토를 요구한다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "a.ts:1 의도한 값인가\nVERDICT: ASK");
    stage(root, { "apps/api/a.ts": "2\n" });
    const { code, message } = preCommit(root, {});
    expect(code).toBe(1);
    expect(message).toContain("- be-reviewer: 통과 뒤 관할 파일이 바뀌어");
  });

  it("경로를 지정한 커밋이면 git add 로 스테이지하라고 알린다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const { message } = preCommit(root, {
      GIT_INDEX_FILE: path.join(root, ".git", "next-index-1.lock"),
    });
    expect(message).toContain("git add 로 스테이지하고 인자 없이 커밋해라");
    expect(preCommit(root, {}).message).not.toContain("인자 없이 커밋해라");
  });

  it("기본 인덱스로 커밋하면 스테이지 안내를 붙이지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const { code, message } = preCommit(root, {
      GIT_INDEX_FILE: path.join(root, ".git", "index"),
    });
    expect(code).toBe(1);
    expect(message).not.toContain("인자 없이 커밋해라");
  });
});

describe("git pre-commit 에서 실행", () => {
  it("판정 전까지 커밋을 막고 판정 뒤에 통과시킨다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const first = commit(root);
    expect(first.status).toBe(1);
    expect(first.stderr).toContain("- be-reviewer:");
    review(root, "be-reviewer", "a1", "VERDICT: PASS");
    expect(commit(root).status).toBe(0);
  });

  it("설정 오류가 있으면 커밋을 막는다", () => {
    const root = repo();
    write(
      root,
      ".claude/hooks/pre-commit-review/reviewers/bad/config.json",
      "{}",
    );
    stage(root, { "a.txt": "1\n" });
    const result = commit(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("코드 리뷰 설정 오류");
  });
});
