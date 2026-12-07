// Claude Code SubagentStop 훅. 검토 중 표시가 있는 리뷰어가 끝나면 보고에서 판정 줄을 찾아 판정을 기록한다.
import { existsSync, readFileSync, rmSync } from "node:fs";

import {
  ASK,
  PASS,
  pendingOf,
  pruneVerdicts,
  REJECT,
  recordVerdict,
  reviewStatus,
  runClaudeHook,
  safeParse,
  VERDICT_FORMAT,
} from "../lib/shared.mjs";

// 판정 단어 바로 뒤에 글자·숫자가 붙지 않으면 그 뒤의 설명은 허용한다. 예: "VERDICT: FAIL. 고칠 점은…"
const VERDICTS_ALL = [PASS, REJECT, ASK];
const VERDICT_LINE_RE = new RegExp(
  `^VERDICT:\\s*(${VERDICTS_ALL.join("|")})(?![\\p{L}\\p{N}])`,
  "u",
);
const HANDBACK_TOOL = "SubagentHandback";
const TRANSCRIPT_WAIT_MS = 5000;
const POLL_MS = 100;
const REASON_LIMIT = 4000;

// 리뷰어는 보고를 글로 끝내거나 SubagentHandback 도구의 message 로 넘긴다.
function blockText(c) {
  if (c.type === "text") {
    return c.text;
  }
  if (c.type === "tool_use" && c.name === HANDBACK_TOOL) {
    return typeof c.input?.message === "string" ? c.input.message : "";
  }
  return "";
}

function lastAssistantText(transcript) {
  if (!transcript || !existsSync(transcript)) {
    return "";
  }
  const entries = readFileSync(transcript, "utf8").trim().split("\n");
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = safeParse(entries[i]);
    const content = entry?.type === "assistant" ? entry.message?.content : null;
    const text = Array.isArray(content)
      ? content.map(blockText).filter(Boolean).join("\n")
      : "";
    if (text) {
      return text;
    }
  }
  return "";
}

// "VERDICT: PASS 또는 FAIL" 처럼 판정이 둘 이상 든 줄은 형식 설명으로 보고 무시한다.
function lineVerdict(line) {
  const verdict = line.match(VERDICT_LINE_RE)?.[1];
  if (!verdict || VERDICTS_ALL.filter((v) => line.includes(v)).length > 1) {
    return undefined;
  }
  return verdict;
}

export const verdictOf = (text) =>
  text.split(/\r?\n/).map(lineVerdict).filter(Boolean).at(-1);

// SubagentStop 이 불릴 때 리뷰어 트랜스크립트의 마지막 보고가 아직 파일에 없을 수 있어, 판정 줄이 보일 때까지 다시 읽는다.
function reportOf(input, waitMs) {
  const last = input.last_assistant_message ?? "";
  if (verdictOf(last)) {
    return last;
  }
  const deadline = Date.now() + waitMs;
  for (;;) {
    const text = lastAssistantText(input.agent_transcript_path);
    if (verdictOf(text) || Date.now() >= deadline) {
      return text || last;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, POLL_MS);
  }
}

export function subagentStop(input, root, waitMs = TRANSCRIPT_WAIT_MS) {
  const pending = pendingOf(root, input.agent_id);
  if (!pending) {
    return null;
  }
  const agent = input.agent_type;
  const done = () => {
    rmSync(pending.file, { force: true });
    pruneVerdicts(root);
  };
  const message = reportOf(input, waitMs);
  const verdict = verdictOf(message);
  if (!verdict) {
    if (!input.stop_hook_active) {
      return {
        decision: "block",
        reason: `판정이 없다. 보고의 맨 마지막 줄에 ${VERDICT_FORMAT} 한 줄만 써라.`,
      };
    }
    done();
    return null;
  }
  done();
  const now = reviewStatus(root).find((s) => s.agent === agent);
  if (now?.fingerprint !== pending.fingerprint) {
    return {
      systemMessage: `${agent} 검토 중에 스테이지가 바뀌어 판정을 기록하지 않았다.`,
    };
  }
  recordVerdict(root, pending.tree, agent, {
    verdict,
    fingerprint: pending.fingerprint,
    startedAt: pending.startedAt,
    endedAt: new Date().toISOString(),
    reason: verdict === PASS ? null : message.slice(-REASON_LIMIT),
  });
  return null;
}

runClaudeHook(import.meta.url, "SubagentStop", (input, root) =>
  subagentStop(input, root),
);
