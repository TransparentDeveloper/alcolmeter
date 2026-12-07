import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  blocked,
  cleanTemps,
  git,
  repo,
  runHook,
  stage,
  VERDICTS,
} from "../lib/test-repo.mjs";
import { preToolUse } from "./pre-tool-use.mjs";
import { subagentStart } from "./subagent-start.mjs";
import { review } from "./test-review.mjs";

const script = fileURLToPath(new URL("./subagent-start.mjs", import.meta.url));

afterEach(cleanTemps);

const contextOf = (start) => start?.hookSpecificOutput.additionalContext ?? "";

describe("리뷰어 시작(subagentStart)", () => {
  it("리뷰어에게 검토 범위와 판정 형식을 넘긴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root),
    );
    expect(context).toContain("git diff --cached -- 'apps/api/a.ts'");
    expect(context).toContain("VERDICT: PASS");
    expect(context).toContain("VERDICT: ASK");
  });

  it("판정은 보고의 맨 마지막 줄에 한 줄만 쓰라고 알린다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root),
    );
    expect(context).toContain("맨 마지막 줄");
    expect(context).toContain("한 줄만");
    expect(context).toContain("맨 앞이나 제목에 미리 쓰지 않는다");
  });

  it("검토 중 표시에 리뷰어 id 와 관할 파일 지문을 남긴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    const tree = git(root, "write-tree").trim();
    const pending = JSON.parse(
      readFileSync(
        path.join(root, VERDICTS, tree, "be-reviewer.pending.json"),
        "utf8",
      ),
    );
    expect(pending.agentId).toBe("a1");
    expect(pending.fingerprint).toMatch(/^[0-9a-f]{64}$/);
  });

  it("관할 파일이 없으면 리뷰어 실행에 끼어들지 않는다", () => {
    const root = repo();
    stage(root, { "README.md": "x\n" });
    expect(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root),
    ).toBe(null);
  });

  it("반려 뒤에는 바뀐 부분과 지난 반려 내용으로 다시 검토한다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "a.ts:1 이름이 모호하다\nVERDICT: FAIL");
    expect(blocked(root)).toEqual(["be-reviewer"]);

    stage(root, { "apps/api/a.ts": "2\n" });
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a2" }, root),
    );
    expect(context).toMatch(
      /git diff [0-9a-f]{40} [0-9a-f]{40} -- 'apps\/api\/a.ts'/,
    );
    expect(context).toContain("a.ts:1 이름이 모호하다");
  });

  it("통과 뒤 관할 파일이 바뀌면 바뀐 부분만 보고 반려 내용은 넘기지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "VERDICT: PASS");
    stage(root, { "apps/api/a.ts": "2\n" });
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a2" }, root),
    );
    expect(context).toMatch(
      /지난 검토\(판정: PASS\) 이후 바뀐 부분만 본다: git diff [0-9a-f]{40} [0-9a-f]{40} -- 'apps\/api\/a.ts'/,
    );
    expect(context).not.toContain("지난 반려 내용");
    expect(context).not.toContain("--cached");
  });

  it("지난 판정 뒤 관할 파일이 그대로면 스테이지된 변경 전체를 본다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "a.ts:1 모호하다\nVERDICT: FAIL");
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a2" }, root),
    );
    expect(context).toContain("git diff --cached -- 'apps/api/a.ts'");
    expect(context).not.toContain("이후 바뀐 부분만 본다");
    expect(context).not.toContain("지난 반려 내용");
  });

  it("작은따옴표가 든 경로도 셸에서 그대로 쓸 수 있게 감싼다", () => {
    const root = repo();
    stage(root, { "apps/api/it's.ts": "1\n" });
    const context = contextOf(
      subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root),
    );
    const command = context.match(/(git diff --cached -- .+) 로 본다/)?.[1];
    expect(command).toBe(`git diff --cached -- 'apps/api/it'\\''s.ts'`);
    const names = command.replace("--cached", "--cached --name-only");
    const out = execFileSync("sh", ["-c", names], {
      cwd: root,
      encoding: "utf8",
    });
    expect(out.trim()).toBe("apps/api/it's.ts");
  });

  it("같은 리뷰어가 다시 시작하면 중단된 리뷰의 표시를 지운다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    stage(root, { "apps/api/a.ts": "2\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a2" }, root);
    const tree = git(root, "write-tree").trim();
    expect(readdirSync(path.join(root, VERDICTS))).toEqual([tree]);
    expect(readdirSync(path.join(root, VERDICTS, tree))).toEqual([
      "be-reviewer.pending.json",
    ]);
    expect(
      preToolUse({ tool_name: "Edit", tool_input: {}, agent_id: "a1" }, root),
    ).toBe(null);
  });
});

describe("스크립트로 실행", () => {
  it("SubagentStart 입력이면 검토 범위를 stdout 에 쓴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const result = runHook(script, root, {
      hook_event_name: "SubagentStart",
      agent_type: "be-reviewer",
      agent_id: "a1",
    });
    expect(result.status).toBe(0);
    expect(contextOf(JSON.parse(result.stdout))).toContain("apps/api/a.ts");
  });

  it("다른 사건의 입력이면 표시를 남기지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const result = runHook(script, root, {
      hook_event_name: "SubagentStop",
      agent_type: "be-reviewer",
      agent_id: "a1",
    });
    expect(result.stdout).toBe("");
    expect(
      preToolUse({ tool_name: "Edit", tool_input: {}, agent_id: "a1" }, root),
    ).toBe(null);
  });
});
