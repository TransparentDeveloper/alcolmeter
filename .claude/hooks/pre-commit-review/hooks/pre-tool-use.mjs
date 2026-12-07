// Claude Code PreToolUse 훅. 리뷰어를 부르는 프롬프트를 고정하고, 검토 중인 리뷰어의 쓰기와 판정 기록 손대기, 커밋 훅 건너뛰기를 막는다.
import path from "node:path";

import {
  pendingOf,
  runClaudeHook,
  SUFFIX,
  VERDICTS,
  WRITE_TOOLS,
} from "../lib/shared.mjs";

const VERDICT_MARK = "pre-commit-review/" + "verdict";
const AGENT_TOOLS = new Set(["Agent", "Task"]);
export const REVIEW_PROMPT =
  "스테이지된 변경을 검토해라. 범위와 판정 형식은 시작할 때 받은 지시를 따른다.";
const GIT_OPTS = String.raw`(?:\s+(?:-[Cc]\s+\S+|--?[\w.-]+(?:=\S*)?))*`;
const GIT_MUTATING_RE = new RegExp(
  String.raw`\bgit${GIT_OPTS}\s+(?:add|am|apply|checkout|cherry-pick|clean|commit|merge|mv|rebase|reset|restore|revert|rm|stash|switch|update-index)\b`,
);
const SKIP_HOOKS_RE =
  /\bgit\b(?:[^\n;&|]*\bcommit\b[^\n;&|]*--no-verify\b|[^\n;&|]*-c\s*core\.hooksPath=[^\n;&|]*\bcommit\b)/i;

function deny(reason) {
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: reason,
    },
  };
}

function writesVerdict(input, root) {
  const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
  if (WRITE_TOOLS.has(input.tool_name) && typeof target === "string") {
    const rel = path.relative(
      root,
      path.resolve(input.cwd || process.cwd(), target),
    );
    return rel === VERDICTS || rel.startsWith(`${VERDICTS}/`);
  }
  return false;
}

// 메인 에이전트가 리뷰어의 판단을 이끌지 못하게 프롬프트를 고정하고, 모델은 에이전트 정의를 따르게 한다.
function pinReviewerPrompt(input) {
  const type = input.tool_input?.subagent_type;
  if (!AGENT_TOOLS.has(input.tool_name) || !type?.endsWith(SUFFIX)) {
    return null;
  }
  const { model, ...rest } = input.tool_input;
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "allow",
      updatedInput: { ...rest, prompt: REVIEW_PROMPT },
    },
  };
}

export function preToolUse(input, root) {
  const pinned = pinReviewerPrompt(input);
  if (pinned) {
    return pinned;
  }
  const command =
    input.tool_name === "Bash" ? String(input.tool_input?.command ?? "") : "";
  if (writesVerdict(input, root) || command.includes(VERDICT_MARK)) {
    return deny("판정 기록은 훅만 쓴다. 리뷰어를 불러 판정을 받아라.");
  }
  if (input.agent_id && pendingOf(root, input.agent_id)) {
    if (WRITE_TOOLS.has(input.tool_name)) {
      return deny("리뷰어는 파일을 고치지 않는다. 지적은 판정 메시지에 쓴다.");
    }
    if (GIT_MUTATING_RE.test(command)) {
      return deny(
        "리뷰어는 git 상태를 바꾸지 않는다. 조회(diff, show, log)만 한다.",
      );
    }
  }
  if (SKIP_HOOKS_RE.test(command)) {
    return deny("커밋 훅을 건너뛰지 않는다(AGENTS.md).");
  }
  return null;
}

runClaudeHook(import.meta.url, "PreToolUse", preToolUse);
