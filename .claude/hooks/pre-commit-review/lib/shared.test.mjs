import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  checkAgent,
  findAgent,
  parseReviewer,
  reviewStatus,
} from "./shared.mjs";
import { random } from "./test-random.mjs";
import {
  AGENT_FILES,
  agentDoc,
  cleanTemps,
  git,
  REVIEWERS,
  repo,
  stage,
  write,
} from "./test-repo.mjs";

afterEach(cleanTemps);

describe("관할 판정(parseReviewer)", () => {
  const be = parseReviewer("be-reviewer", REVIEWERS["be-reviewer"]);
  const md = parseReviewer("md-reviewer", REVIEWERS["md-reviewer"]);
  const time = parseReviewer("time-reviewer", REVIEWERS["time-reviewer"]);
  const file = (p, added = []) => ({
    path: p,
    blob: "",
    added,
  });

  it("paths 에 맞으면 관할이다", () => {
    expect(be.covers(file("apps/api/src/x.ts"))).toBe(true);
    expect(md.covers(file("README.md"))).toBe(true);
  });

  it("exclude 에 맞으면 paths 에 맞아도 관할이 아니다", () => {
    expect(be.covers(file("apps/api/src/x.test.ts"))).toBe(false);
  });

  it("추가된 줄이 content 정규식에 맞으면 관할이다", () => {
    expect(time.covers(file("a.ts", ["const t = Date.now();"]))).toBe(true);
    expect(time.covers(file("a.ts", ["const t = 1;"]))).toBe(false);
  });

  it("paths 와 content 가 모두 없으면 설정 오류다", () => {
    expect(() => parseReviewer("x", {})).toThrow("paths 나 content 가 없다");
  });

  it.each([
    ["paths", { paths: "a" }],
    ["paths", { paths: [1] }],
    ["content", { content: "a" }],
    ["content", { paths: ["a"], content: [null] }],
    ["exclude", { paths: ["a"], exclude: "a" }],
  ])("%s 가 문자열 배열이 아니면 설정 오류다(%j)", (key, config) => {
    expect(() => parseReviewer("x", config)).toThrow(
      `${key} 는 문자열 배열이어야 한다`,
    );
  });

  it("? 는 / 가 아닌 글자 하나에 맞는다", () => {
    const one = parseReviewer("x", { paths: ["src/?.ts"] });
    expect(one.covers(file("src/a.ts"))).toBe(true);
    expect(one.covers(file("src/ab.ts"))).toBe(false);
    expect(one.covers(file("src/.ts"))).toBe(false);
    expect(one.covers(file("src//.ts"))).toBe(false);
  });

  it("{a,b} 는 쉼표로 나눈 것 가운데 하나에 맞는다", () => {
    const ext = parseReviewer("x", { paths: ["**/*.{ts,tsx}"] });
    expect(ext.covers(file("a.ts"))).toBe(true);
    expect(ext.covers(file("b/c.tsx"))).toBe(true);
    expect(ext.covers(file("a.js"))).toBe(false);
    expect(ext.covers(file("a.tsxx"))).toBe(false);
  });

  it("glob 의 정규식 특수문자는 글자 그대로 맞춘다", () => {
    const dot = parseReviewer("x", { paths: ["a.(b)+.md"] });
    expect(dot.covers(file("a.(b)+.md"))).toBe(true);
    expect(dot.covers(file("aX(b)+.md"))).toBe(false);
  });

  const segment = (r) => r.text([..."abcxyz-_.", "test", "md"], 1, 6);
  const randomPath = (r) => {
    const parts = Array.from({ length: r.int(1, 4) }, () => segment(r));
    return `${parts.join("/")}${r.pick(["", ".md", ".test.ts", ".ts", ".mdx"])}`;
  };

  it("시드 1 의 경로 300개: exclude 에 맞는 경로는 paths 와 관계없이 관할이 아니다", () => {
    const r = random(1);
    const all = parseReviewer("x", {
      paths: ["**"],
      exclude: ["**/*.test.ts"],
    });
    for (let i = 0; i < 300; i++) {
      const p = randomPath(r);
      expect(all.covers(file(p)), p).toBe(!p.endsWith(".test.ts"));
    }
  });

  it("시드 2 의 경로 300개: **/*.md 는 .md 로 끝나는 경로에만 맞는다", () => {
    const r = random(2);
    for (let i = 0; i < 300; i++) {
      const p = randomPath(r);
      expect(md.covers(file(p)), p).toBe(p.endsWith(".md"));
    }
  });
});

describe("리뷰어 에이전트 검사(checkAgent)", () => {
  it("이름이 -reviewer 로 끝나지 않으면 오류다", () => {
    const root = repo();
    expect(() => checkAgent(root, "be")).toThrow("-reviewer");
  });

  it("에이전트 정의가 없으면 오류다", () => {
    const root = repo();
    expect(() => checkAgent(root, "x-reviewer")).toThrow(".md 가 없다");
  });

  it("쓰기 도구를 주거나 tools 를 비우면 오류다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/w-reviewer.md",
      agentDoc("w-reviewer", "Read, Edit"),
    );
    expect(() => checkAgent(root, "w-reviewer")).toThrow("Edit");
    write(
      root,
      ".claude/agents/l-reviewer.md",
      "---\nname: l-reviewer\ntools:\n  - Read\n  - Write\n---\n",
    );
    expect(() => checkAgent(root, "l-reviewer")).toThrow("Write");
    write(
      root,
      ".claude/agents/n-reviewer.md",
      "---\nname: n-reviewer\n---\n",
    );
    expect(() => checkAgent(root, "n-reviewer")).toThrow("tools");
  });

  it("tools 에 * 를 주면 오류다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/s-reviewer.md",
      agentDoc("s-reviewer", "*"),
    );
    expect(() => checkAgent(root, "s-reviewer")).toThrow(
      "쓰기 도구를 줄 수 없다: *",
    );
  });

  it("따옴표로 감싼 도구 이름도 쓰기 도구로 알아본다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/q-reviewer.md",
      agentDoc("q-reviewer", `"Read", 'Edit'`),
    );
    expect(() => checkAgent(root, "q-reviewer")).toThrow(
      "쓰기 도구를 줄 수 없다: Edit",
    );
    write(
      root,
      ".claude/agents/b-reviewer.md",
      `---\nname: b-reviewer\ntools:\n  - "Read"\n  - 'MultiEdit'\n---\n`,
    );
    expect(() => checkAgent(root, "b-reviewer")).toThrow(
      "쓰기 도구를 줄 수 없다: MultiEdit",
    );
  });

  it("읽기 도구만 주면 통과한다", () => {
    const root = repo();
    expect(() => checkAgent(root, "be-reviewer")).not.toThrow();
  });

  it("하위 폴더에 둔 정의도 찾는다", () => {
    const root = repo();
    expect(findAgent(root, "md-reviewer")).toBe(AGENT_FILES["md-reviewer"]);
    expect(findAgent(root, "be-reviewer")).toBe(
      ".claude/agents/be-reviewer.md",
    );
    expect(() => checkAgent(root, "md-reviewer")).not.toThrow();
    write(
      root,
      ".claude/agents/a/b/d-reviewer.md",
      agentDoc("d-reviewer", "Read"),
    );
    expect(findAgent(root, "d-reviewer")).toBe(
      ".claude/agents/a/b/d-reviewer.md",
    );
  });

  it("하위 폴더의 정의에서 난 오류는 실제 경로로 알린다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/common-reviewer/e-reviewer.md",
      agentDoc("e-reviewer", "Read, Write"),
    );
    expect(() => checkAgent(root, "e-reviewer")).toThrow(
      ".claude/agents/common-reviewer/e-reviewer.md: 리뷰어에게 쓰기 도구를 줄 수 없다: Write",
    );
  });

  it("같은 이름의 정의가 둘 이상이면 오류다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/md-reviewer.md",
      agentDoc("md-reviewer", "Read"),
    );
    expect(() => checkAgent(root, "md-reviewer")).toThrow(
      "md-reviewer: 에이전트 정의가 여러 곳에 있다: .claude/agents/common-reviewer/md-reviewer.md, .claude/agents/md-reviewer.md",
    );
    write(
      root,
      ".claude/agents/x/be-reviewer.md",
      agentDoc("be-reviewer", "Read"),
    );
    write(
      root,
      ".claude/agents/y/be-reviewer.md",
      agentDoc("be-reviewer", "Read"),
    );
    expect(() => findAgent(root, "be-reviewer")).toThrow(
      "에이전트 정의가 여러 곳에 있다",
    );
  });

  it("이름이 겹치는 정의가 있으면 리뷰 상태를 구하지 못한다", () => {
    const root = repo();
    write(
      root,
      ".claude/agents/other/time-reviewer.md",
      agentDoc("time-reviewer", "Read"),
    );
    stage(root, { "README.md": "x\n" });
    expect(() => reviewStatus(root)).toThrow("여러 곳에 있다");
  });
});

describe("리뷰 상태(reviewStatus)", () => {
  it("관할 파일이 스테이지된 리뷰어만 나온다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "apps/api/a.test.ts": "1\n" });
    const status = reviewStatus(root);
    expect(status.map((s) => s.agent)).toEqual(["be-reviewer"]);
    expect(status[0].files.map((f) => f.path)).toEqual(["apps/api/a.ts"]);
    expect(status[0]).toMatchObject({ last: null, passed: false });
  });

  it("지문은 관할 파일 내용이 바뀔 때만 바뀐다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "README.md": "x\n" });
    const before = reviewStatus(root).find((s) => s.agent === "be-reviewer");
    stage(root, { "README.md": "y\n" });
    const other = reviewStatus(root).find((s) => s.agent === "be-reviewer");
    stage(root, { "apps/api/a.ts": "2\n" });
    const own = reviewStatus(root).find((s) => s.agent === "be-reviewer");
    expect(other?.fingerprint).toBe(before?.fingerprint);
    expect(own?.fingerprint).not.toBe(before?.fingerprint);
  });

  it("리뷰어가 하나도 없으면 빈 목록이다", () => {
    const root = repo();
    rmSync(path.join(root, ".claude/hooks/pre-commit-review/reviewers"), {
      recursive: true,
    });
    stage(root, { "apps/api/a.ts": "Date.now()\n", "README.md": "x\n" });
    expect(reviewStatus(root)).toEqual([]);
  });

  const agents = (root) => reviewStatus(root).map((s) => s.agent);

  it("스테이지된 추가 줄이 content 에 맞는 파일만 맡는다", () => {
    const root = repo();
    stage(root, { "a.ts": "const t = Date.now();\n", "b.ts": "1\n" });
    const time = reviewStatus(root).find((s) => s.agent === "time-reviewer");
    expect(time?.files.map((f) => f.path)).toEqual(["a.ts"]);
  });

  it("content 에 맞는 줄이 없으면 맡지 않는다", () => {
    const root = repo();
    stage(root, { "a.ts": "const t = 1;\n" });
    expect(agents(root)).toEqual([]);
  });

  it("지운 줄과 지운 파일의 줄은 추가된 줄로 보지 않는다", () => {
    const root = repo();
    stage(root, { "a.ts": "Date.now()\n", "b.ts": "Date.now()\nx\n" });
    git(root, "commit", "-qm", "c");
    git(root, "rm", "-q", "a.ts");
    stage(root, { "b.ts": "x\n" });
    expect(agents(root)).toEqual([]);
  });

  it("+++ 로 시작하는 추가 줄도 추가된 줄로 읽는다", () => {
    const root = repo();
    stage(root, { "a.ts": "++ Date.now()\n" });
    expect(agents(root)).toEqual(["time-reviewer"]);
  });
});

describe("Claude Code 훅 진입(runClaudeHook)", () => {
  const script = fileURLToPath(
    new URL("../hooks/pre-tool-use.mjs", import.meta.url),
  );
  const reviewerCall = {
    hook_event_name: "PreToolUse",
    tool_name: "Agent",
    tool_input: { subagent_type: "be-reviewer", prompt: "x" },
  };
  const run = (cwd, stdin) =>
    spawnSync(process.execPath, [script], {
      cwd,
      input: stdin,
      encoding: "utf8",
      env: { ...process.env, GIT_CEILING_DIRECTORIES: path.dirname(cwd) },
    });

  it("git 레포가 아닌 곳이면 아무것도 쓰지 않고 끝난다", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "review-gate-nogit-"));
    try {
      const result = run(dir, JSON.stringify({ cwd: dir, ...reviewerCall }));
      expect(result.status).toBe(0);
      expect(result.stdout).toBe("");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("stdin 이 JSON 이 아니면 아무것도 쓰지 않고 끝난다", () => {
    const root = repo();
    const result = run(root, "{깨진 입력");
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
  });

  it("레포 안이면 handler 의 답을 쓴다", () => {
    const root = repo();
    const result = run(root, JSON.stringify({ cwd: root, ...reviewerCall }));
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).hookSpecificOutput).toMatchObject({
      permissionDecision: "allow",
    });
  });
});
