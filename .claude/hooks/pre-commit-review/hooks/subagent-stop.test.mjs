import { spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { random } from "../lib/test-random.mjs";
import {
  blocked,
  cleanTemps,
  git,
  repo,
  runHook,
  stage,
  VERDICTS,
} from "../lib/test-repo.mjs";
import { subagentStart } from "./subagent-start.mjs";
import { subagentStop, verdictOf } from "./subagent-stop.mjs";
import { review } from "./test-review.mjs";

const script = fileURLToPath(new URL("./subagent-stop.mjs", import.meta.url));

afterEach(cleanTemps);

describe("판정 기록(subagentStop)", () => {
  it("판정은 verdict/{인덱스 트리}/{리뷰어}.json 에 리뷰어마다 하나만 남는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "VERDICT: FAIL");
    const first = git(root, "write-tree").trim();
    stage(root, { "apps/api/a.ts": "2\n" });
    review(root, "be-reviewer", "a2", "VERDICT: PASS");
    const second = git(root, "write-tree").trim();
    expect(readdirSync(path.join(root, VERDICTS))).toEqual([second]);
    expect(readdirSync(path.join(root, VERDICTS, second))).toEqual([
      "be-reviewer.json",
    ]);
    expect(first).not.toBe(second);
  });

  it("판정에 리뷰 시작 시각과 종료 시각을 남긴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const before = new Date().toISOString();
    review(root, "be-reviewer", "a1", "VERDICT: PASS");
    const after = new Date().toISOString();
    const tree = git(root, "write-tree").trim();
    const { startedAt, endedAt } = JSON.parse(
      readFileSync(path.join(root, VERDICTS, tree, "be-reviewer.json"), "utf8"),
    );
    expect(before <= startedAt).toBe(true);
    expect(startedAt <= endedAt).toBe(true);
    expect(endedAt <= after).toBe(true);
  });

  it("다른 리뷰어 관할만 고치면 통과한 리뷰어는 다시 보지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n", "README.md": "x\n" });
    review(root, "be-reviewer", "a1", "VERDICT: PASS");
    review(root, "md-reviewer", "a2", "VERDICT: FAIL");
    stage(root, { "README.md": "y\n" });
    expect(blocked(root)).toEqual(["md-reviewer"]);
  });

  it("검토 중 표시가 없는 에이전트가 끝나면 아무것도 하지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    expect(
      subagentStop(
        { agent_type: "Explore", agent_id: "x1", last_assistant_message: "" },
        root,
        0,
      ),
    ).toBe(null);
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });

  it("판정 줄이 없으면 리뷰어를 한 번 더 돌린다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    const input = {
      agent_type: "be-reviewer",
      agent_id: "a1",
      last_assistant_message: "음",
    };
    expect(subagentStop(input, root, 0)).toMatchObject({ decision: "block" });
    expect(subagentStop({ ...input, stop_hook_active: true }, root, 0)).toBe(
      null,
    );
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });

  it("검토 중에 스테이지가 바뀌면 판정을 기록하지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    stage(root, { "apps/api/a.ts": "2\n" });
    const stop = subagentStop(
      {
        agent_type: "be-reviewer",
        agent_id: "a1",
        last_assistant_message: "VERDICT: PASS",
      },
      root,
      0,
    );
    expect(stop).toHaveProperty("systemMessage");
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });
});

describe("판정 줄 읽기(verdictOf)", () => {
  it("판정 줄이 여럿이면 마지막 줄을 따른다", () => {
    expect(verdictOf("VERDICT: PASS\n다시 보니\nVERDICT: FAIL")).toBe("FAIL");
    expect(verdictOf("VERDICT: FAIL\n고쳤다\nVERDICT: PASS")).toBe("PASS");
  });

  it.each([
    "VERDICT: PASS입니다",
    "> VERDICT: PASS",
    " VERDICT: PASS",
    "VERDICT PASS",
    "VERDICT: HOLD",
    "VERDICT: PASS123",
  ])("판정 줄 형식이 아니면 무시한다(%s)", (line) => {
    expect(verdictOf(`본문\n${line}`)).toBe(undefined);
  });

  it.each([
    ["VERDICT: FAIL. 고칠 점은 두 가지다", "FAIL"],
    ["VERDICT: PASS (고칠 점 없음)", "PASS"],
    ["VERDICT: FAIL — 중복 1건", "FAIL"],
    ["VERDICT: PASS!", "PASS"],
    ["VERDICT: FAIL\r", "FAIL"],
    ["VERDICT: ASK — 의도 확인 1건", "ASK"],
  ])("판정 단어 뒤에 설명이 붙어도 읽는다(%s)", (line, verdict) => {
    expect(verdictOf(`본문\n${line}\n고칠 점: a.md:1`)).toBe(verdict);
  });

  it.each([
    "VERDICT: PASS 또는 FAIL를 정한다",
    "VERDICT: FAIL 또는 PASS",
    "VERDICT: PASS, FAIL, ASK 중 하나",
    "VERDICT: PASS 또는 `VERDICT: FAIL` 를 쓴다",
  ])("두 판정이 함께 든 줄은 형식 설명으로 보고 무시한다(%s)", (line) => {
    expect(verdictOf(`본문\n${line}`)).toBe(undefined);
    expect(verdictOf(`VERDICT: FAIL\n${line}`)).toBe("FAIL");
  });

  it("판정 뒤의 공백은 허용한다", () => {
    expect(verdictOf("VERDICT:PASS  \n")).toBe("PASS");
  });

  it("시드 5 의 본문 300개: 어떤 본문 뒤든 마지막에 붙인 판정 줄을 따른다", () => {
    const r = random(5);
    const words = ["VERDICT", ":", " ", "\n", "PASS", "FAIL", "a", "가", "`"];
    for (let i = 0; i < 300; i++) {
      const body = r.text(words, 0, 40);
      const last = r.pick(["PASS", "FAIL"]);
      const message = `${body}\nVERDICT: ${last}`;
      expect(verdictOf(message), JSON.stringify(message)).toBe(last);
    }
  });
});

describe("반려 사유 기록", () => {
  const reasonOf = (root) => {
    const tree = git(root, "write-tree").trim();
    return JSON.parse(
      readFileSync(path.join(root, VERDICTS, tree, "be-reviewer.json"), "utf8"),
    ).reason;
  };
  const tail = "\nVERDICT: FAIL";

  it.each([
    [3999, 3999],
    [4000, 4000],
    [4001, 4000],
  ])("%i자 보고는 끝에서 %i자를 사유로 남긴다", (length, kept) => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    const message = `${"x".repeat(length - tail.length)}${tail}`;
    review(root, "be-reviewer", "a1", message);
    const reason = reasonOf(root);
    expect(reason).toHaveLength(kept);
    expect(reason).toBe(message.slice(length - kept));
  });

  it("ASK 면 사용자에게 물을 내용을 사유로 남긴다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "a.ts:1 의도한 값인가\nVERDICT: ASK");
    expect(reasonOf(root)).toBe("a.ts:1 의도한 값인가\nVERDICT: ASK");
  });

  it("통과면 사유를 남기지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    review(root, "be-reviewer", "a1", "좋다\nVERDICT: PASS");
    expect(reasonOf(root)).toBe(null);
  });
});

describe("트랜스크립트에서 판정을 읽는다", () => {
  const text = (t) => ({ type: "text", text: t });
  const tool = (name, input) => ({ type: "tool_use", name, input });
  const stopWith = (root, transcript, waitMs = 0, last = "") =>
    subagentStop(
      {
        agent_type: "be-reviewer",
        agent_id: "a1",
        last_assistant_message: last,
        agent_transcript_path: transcript,
      },
      root,
      waitMs,
    );
  // 문자열 항목은 JSON 이 아닌 줄로 그대로 쓴다
  const writeTranscript = (root, contents) => {
    const file = path.join(root, "agent.jsonl");
    const lines = contents.map((content) =>
      typeof content === "string"
        ? content
        : JSON.stringify({ type: "assistant", message: { content } }),
    );
    lines.push(JSON.stringify({ type: "user", message: { content: "ok" } }));
    writeFileSync(file, lines.join("\n"));
    return file;
  };
  const reviewing = () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    return root;
  };

  it.each([
    [
      "SubagentHandback 의 message",
      [
        [text("diff 를 본다")],
        [
          tool("SubagentHandback", {
            message: "고칠 점 없다.\n\nVERDICT: PASS",
          }),
        ],
      ],
    ],
    ["마지막 글", [[text("고칠 점 없다.\n\nVERDICT: PASS")]]],
    [
      "한 메시지의 글 뒤에 이어진 보고",
      [
        [
          text("고칠 점 없다."),
          tool("SubagentHandback", { message: "VERDICT: PASS" }),
        ],
      ],
    ],
    [
      "message 가 글이 아닌 보고를 건너뛴 앞의 글",
      [
        [text("VERDICT: PASS")],
        [tool("SubagentHandback", { message: 1 })],
        [tool("SubagentHandback", {})],
      ],
    ],
    [
      "읽을 글이 없는 블록 여럿을 건너뛴 앞의 글",
      [[text("VERDICT: PASS")], [tool("Bash", {}), tool("SubagentHandback", {})]],
    ],
    ["JSON 이 아닌 줄을 건너뛴 앞의 글", [[text("VERDICT: PASS")], "{깨진 줄"]],
  ])("%s 에서 판정을 읽는다", (_, contents) => {
    const root = reviewing();
    expect(stopWith(root, writeTranscript(root, contents))).toBe(null);
    expect(blocked(root)).toEqual([]);
  });

  it.each([
    [
      "SubagentHandback 이 아닌 도구 입력의 판정 줄",
      (root) =>
        writeTranscript(root, [[tool("Bash", { message: "VERDICT: PASS" })]]),
    ],
    [
      "배열이 아닌 content 의 판정 줄",
      (root) =>
        writeTranscript(
          root,
          ["VERDICT: PASS"].map((t) =>
            JSON.stringify({ type: "assistant", message: { content: t } }),
          ),
        ),
    ],
    ["빈 content", (root) => writeTranscript(root, [[]])],
    [
      "빈 트랜스크립트 파일",
      (root) => {
        const file = path.join(root, "empty.jsonl");
        writeFileSync(file, "");
        return file;
      },
    ],
    ["없는 트랜스크립트 파일", (root) => path.join(root, "none.jsonl")],
    ["트랜스크립트 경로 없음", () => undefined],
    ["빈 트랜스크립트 경로", () => ""],
  ])("%s 이면 판정이 없다고 본다", (_, transcriptOf) => {
    const root = reviewing();
    expect(stopWith(root, transcriptOf(root))).toMatchObject({
      decision: "block",
    });
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });

  it("마지막 글에 판정 줄이 없으면 기다리는 시간이 0 이어도 트랜스크립트를 한 번은 읽는다", () => {
    const root = reviewing();
    const transcript = writeTranscript(root, [
      [tool("SubagentHandback", { message: "VERDICT: PASS" })],
    ]);
    expect(stopWith(root, transcript, 0, "diff 를 본다")).toBe(null);
    expect(blocked(root)).toEqual([]);
  });

  it("마지막 보고가 늦게 써지면 판정 줄이 보일 때까지 다시 읽는다", () => {
    const root = reviewing();
    const transcript = writeTranscript(root, [[text("diff 를 본다")]]);
    const late = JSON.stringify({
      type: "assistant",
      message: {
        content: [tool("SubagentHandback", { message: "VERDICT: PASS" })],
      },
    });
    spawn(
      process.execPath,
      [
        "-e",
        "setTimeout(() => require('node:fs').appendFileSync(process.argv[1], '\\n' + process.argv[2]), 300)",
        transcript,
        late,
      ],
      { detached: true, stdio: "ignore" },
    ).unref();
    expect(stopWith(root, transcript, 5000)).toBe(null);
    expect(blocked(root)).toEqual([]);
  });

  it("기다려도 판정 줄이 없으면 기다린 뒤 판정이 없다고 본다", () => {
    const root = reviewing();
    const transcript = writeTranscript(root, [[text("diff 를 본다")]]);
    const start = Date.now();
    expect(stopWith(root, transcript, 300)).toMatchObject({
      decision: "block",
    });
    expect(Date.now() - start).toBeGreaterThanOrEqual(300);
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });
});

describe("스크립트로 실행", () => {
  it("SubagentStop 입력이면 판정을 기록한다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    const result = runHook(script, root, {
      hook_event_name: "SubagentStop",
      agent_type: "be-reviewer",
      agent_id: "a1",
      last_assistant_message: "VERDICT: PASS",
    });
    expect(result.status).toBe(0);
    expect(blocked(root)).toEqual([]);
  });

  it("다른 사건의 입력이면 판정을 기록하지 않는다", () => {
    const root = repo();
    stage(root, { "apps/api/a.ts": "1\n" });
    subagentStart({ agent_type: "be-reviewer", agent_id: "a1" }, root);
    const result = runHook(script, root, {
      hook_event_name: "SubagentStart",
      agent_type: "be-reviewer",
      agent_id: "a1",
      last_assistant_message: "VERDICT: PASS",
    });
    expect(result.stdout).toBe("");
    expect(blocked(root)).toEqual(["be-reviewer"]);
  });
});
