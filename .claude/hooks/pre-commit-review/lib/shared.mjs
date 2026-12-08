// 커밋 전 리뷰 게이트의 공통 로직. 리뷰어는 reviewers/{에이전트}/config.json, 판정은 verdict/{인덱스 트리}/{에이전트}.json 이다.
// 판정은 리뷰어 관할 파일의 스테이지된 blob 지문에 묶인다. 관할 파일이 바뀌면 그 리뷰어만 바뀐 부분을 다시 본다.
// 훅마다 진입 스크립트가 따로 있다: hooks/pre-commit.mjs(git), hooks/pre-tool-use.mjs, hooks/subagent-start.mjs, hooks/subagent-stop.mjs(Claude Code).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REVIEWERS = ".claude/hooks/pre-commit-review/reviewers";
export const VERDICTS = ".claude/hooks/pre-commit-review/verdict";
export const PENDING = ".pending.json";
const AGENTS = ".claude/agents";
export const SUFFIX = "-reviewer";
export const PASS = "PASS";
export const REJECT = "FAIL";
// ASK 는 커밋을 통과시키되, 커밋 뒤 메인 에이전트가 사용자에게 의도와 맞는지 묻게 한다.
export const ASK = "ASK";
export const VERDICT_FORMAT = `\`VERDICT: ${PASS}\`, \`VERDICT: ${REJECT}\`, \`VERDICT: ${ASK}\` 중 하나`;
export const WRITE_TOOLS = new Set([
  "Edit",
  "Write",
  "MultiEdit",
  "NotebookEdit",
]);

export function git(cwd, args, env = process.env) {
  return execFileSync("git", ["-c", "core.quotePath=false", ...args], {
    cwd,
    env,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*" && glob[i + 1] === "*") {
      const slash = glob[i + 2] === "/";
      re += slash ? "(?:.*/)?" : ".*";
      i += slash ? 2 : 1;
    } else if (c === "*") {
      re += "[^/]*";
    } else if (c === "?") {
      re += "[^/]";
    } else if (c === "{") {
      const end = glob.indexOf("}", i);
      re += `(?:${glob
        .slice(i + 1, end)
        .split(",")
        .map((s) => s.replace(/[.+^$()|[\]\\]/g, "\\$&"))
        .join("|")})`;
      i = end;
    } else {
      re += c.replace(/[.+^$()|[\]\\]/g, "\\$&");
    }
  }
  return new RegExp(`^${re}$`);
}

function list(value, key, agent) {
  if (value === undefined) {
    return [];
  }
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string")) {
    throw new Error(
      `${REVIEWERS}/${agent}/config.json: ${key} 는 문자열 배열이어야 한다`,
    );
  }
  return value;
}

// 파일이 관할이려면 exclude 에 안 맞고, paths 에 맞거나 추가된 줄이 content 정규식에 맞아야 한다.
export function parseReviewer(agent, config) {
  const paths = list(config?.paths, "paths", agent).map(globToRegExp);
  const content = list(config?.content, "content", agent).map(
    (s) => new RegExp(s, "u"),
  );
  const exclude = list(config?.exclude, "exclude", agent).map(globToRegExp);
  if (paths.length === 0 && content.length === 0) {
    throw new Error(
      `${REVIEWERS}/${agent}/config.json: paths 나 content 가 없다`,
    );
  }
  return {
    agent,
    covers: (file) =>
      !exclude.some((re) => re.test(file.path)) &&
      (paths.some((re) => re.test(file.path)) ||
        file.added.some((line) => content.some((re) => re.test(line)))),
  };
}

const subdirs = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : [];

function frontmatterList(text, key) {
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const inline = front.match(new RegExp(`^${key}:[ \\t]*(\\S.*)$`, "m"));
  if (inline) {
    return inline[1]
      .split(",")
      .map((t) => t.trim().replace(/^["']|["']$/g, ""));
  }
  const block = front.match(
    new RegExp(`^${key}:\\s*\\n((?:[ \\t]+-.*\\n?)+)`, "m"),
  );
  return block
    ? block[1]
        .split("\n")
        .map((l) =>
          l
            .replace(/^\s*-\s*/, "")
            .trim()
            .replace(/^["']|["']$/g, ""),
        )
        .filter(Boolean)
    : null;
}

// 에이전트 정의는 .claude/agents/ 바로 아래나 그 하위 폴더에 둔다. 경로는 root 기준 상대 경로로 돌려준다.
// 같은 이름의 정의가 둘 이상이면 어느 것이 쓰일지 알 수 없으므로 오류다.
export function findAgent(root, agent) {
  const name = `${agent}.md`;
  const found = [];
  const walk = (rel) => {
    const dir = path.join(root, rel);
    if (!existsSync(dir)) {
      return;
    }
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const child = `${rel}/${e.name}`;
      if (e.isDirectory()) {
        walk(child);
      } else if (e.isFile() && e.name === name) {
        found.push(child);
      }
    }
  };
  walk(AGENTS);
  if (found.length === 0) {
    throw new Error(`${agent}: ${AGENTS}/ 아래에 ${name} 가 없다`);
  }
  if (found.length > 1) {
    throw new Error(
      `${agent}: 에이전트 정의가 여러 곳에 있다: ${found.sort().join(", ")}`,
    );
  }
  return found[0];
}

// 리뷰어는 이름이 -reviewer 로 끝나고, 프로젝트 에이전트 정의에 쓰기 도구가 없어야 한다.
// tools 를 비우면 모든 도구를 받으므로 비워 둘 수 없다.
export function checkAgent(root, agent) {
  if (!agent.endsWith(SUFFIX)) {
    throw new Error(
      `${REVIEWERS}/${agent}: 리뷰어 이름은 ${SUFFIX} 로 끝나야 한다`,
    );
  }
  const rel = findAgent(root, agent);
  const tools = frontmatterList(
    readFileSync(path.join(root, rel), "utf8"),
    "tools",
  );
  if (!tools) {
    throw new Error(
      `${rel}: tools 를 적어야 한다. 없으면 쓰기 도구까지 모두 받는다`,
    );
  }
  const bad = tools.filter((t) => t === "*" || WRITE_TOOLS.has(t));
  if (bad.length > 0) {
    throw new Error(
      `${rel}: 리뷰어에게 쓰기 도구를 줄 수 없다: ${bad.join(", ")}`,
    );
  }
}

function readReviewers(root) {
  const dir = path.join(root, REVIEWERS);
  return subdirs(dir).map((agent) => {
    checkAgent(root, agent);
    return parseReviewer(
      agent,
      JSON.parse(readFileSync(path.join(dir, agent, "config.json"), "utf8")),
    );
  });
}

function addedLines(root, env) {
  const added = new Map();
  let file = null;
  let header = false;
  const diff = git(
    root,
    ["diff", "--cached", "-U0", "--no-color", "--no-ext-diff", "--no-renames"],
    env,
  );
  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) {
      header = true;
      file = null;
    } else if (header && line.startsWith("+++ ")) {
      file = line.startsWith("+++ b/") ? line.slice(6) : null;
    } else if (line.startsWith("@@")) {
      header = false;
    } else if (!header && file !== null && line.startsWith("+")) {
      if (!added.has(file)) {
        added.set(file, []);
      }
      added.get(file).push(line.slice(1));
    }
  }
  return added;
}

function stagedChanges(root, env = process.env) {
  const raw = git(
    root,
    ["diff", "--cached", "--raw", "-z", "--no-abbrev", "--no-renames"],
    env,
  ).split("\0");
  const added = addedLines(root, env);
  const files = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [, , , blob] = raw[i].split(" ");
    const file = raw[i + 1];
    files.push({ path: file, blob, added: added.get(file) ?? [] });
  }
  return files;
}

function fingerprint(files) {
  const hash = createHash("sha256");
  for (const f of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    hash.update(`${f.path}\0${f.blob}\n`);
  }
  return hash.digest("hex");
}

// 훅 여럿이 동시에 돌고 커밋 중에는 git 이 인덱스를 잠그므로 복사본으로 트리를 만든다.
export function indexTree(root, env = process.env) {
  const index = git(
    root,
    ["rev-parse", "--path-format=absolute", "--git-path", "index"],
    env,
  ).trim();
  const tmp = mkdtempSync(path.join(tmpdir(), "alcolmeter-review-"));
  try {
    const copy = path.join(tmp, "index");
    copyFileSync(path.resolve(root, index), copy);
    return git(root, ["write-tree"], { ...env, GIT_INDEX_FILE: copy }).trim();
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

export function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

export function verdictEntries(root) {
  const dir = path.join(root, VERDICTS);
  return subdirs(dir).flatMap((tree) =>
    readdirSync(path.join(dir, tree)).map((name) => ({
      tree,
      name,
      file: path.join(dir, tree, name),
    })),
  );
}

function lastVerdict(root, agent) {
  const entry = verdictEntries(root).find((e) => e.name === `${agent}.json`);
  const data = entry && readJson(entry.file);
  return data ? { ...data, tree: entry.tree } : null;
}

export function pendingOf(root, agentId) {
  for (const e of verdictEntries(root)) {
    if (e.name.endsWith(PENDING)) {
      const data = readJson(e.file);
      if (data?.agentId === agentId) {
        return { ...data, tree: e.tree, file: e.file };
      }
    }
  }
  return null;
}

export function writeVerdictFile(root, tree, name, data) {
  const dir = path.join(root, VERDICTS, tree);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, name), `${JSON.stringify(data, null, 2)}\n`);
}

// 리뷰어마다 마지막 판정 하나만 남기고, 빈 트리 폴더는 지운다.
export function recordVerdict(root, tree, agent, data) {
  for (const e of verdictEntries(root)) {
    if (e.name === `${agent}.json`) {
      rmSync(e.file, { force: true });
    }
  }
  writeVerdictFile(root, tree, `${agent}.json`, data);
  pruneVerdicts(root);
}

export function pruneVerdicts(root) {
  const dir = path.join(root, VERDICTS);
  for (const tree of subdirs(dir)) {
    if (readdirSync(path.join(dir, tree)).length === 0) {
      rmSync(path.join(dir, tree), { recursive: true, force: true });
    }
  }
}

export function reviewStatus(root, env = process.env) {
  const reviewers = readReviewers(root);
  if (reviewers.length === 0) {
    return [];
  }
  const changes = stagedChanges(root, env);
  return reviewers.flatMap((reviewer) => {
    const files = changes.filter(reviewer.covers);
    if (files.length === 0) {
      return [];
    }
    const fp = fingerprint(files);
    const last = lastVerdict(root, reviewer.agent);
    const passed =
      (last?.verdict === PASS || last?.verdict === ASK) &&
      last.fingerprint === fp;
    return [{ agent: reviewer.agent, files, fingerprint: fp, last, passed }];
  });
}

const isEntry = (url) =>
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(url);

// Claude Code 훅 진입. stdin 의 JSON 이 이 스크립트가 맡은 사건일 때만 handler 를 부르고, 답을 stdout 에 쓴다.
export function runClaudeHook(url, event, handler) {
  if (!isEntry(url)) {
    return;
  }
  const input = safeParse(readFileSync(0, "utf8"));
  if (input?.hook_event_name !== event) {
    process.exit(0);
  }
  let top;
  try {
    top = git(input.cwd || process.cwd(), [
      "rev-parse",
      "--show-toplevel",
    ]).trim();
  } catch {
    process.exit(0);
  }
  const output = handler(input, top);
  if (output) {
    process.stdout.write(JSON.stringify(output));
  }
  process.exit(0);
}

export function runGitHook(url, run) {
  if (isEntry(url)) {
    process.exit(run());
  }
}
