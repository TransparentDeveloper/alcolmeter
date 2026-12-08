#!/usr/bin/env node
// 열린 글 주제 후보 이슈(service:articles, type:idea) 하나를 무작위로 골라 {number, title, body} JSON 으로 출력한다.
import { execFileSync } from "node:child_process";
import { randomInt } from "node:crypto";

function fail(message) {
  console.error(message);
  process.exit(1);
}

let issues;
try {
  const out = execFileSync(
    "gh",
    [
      "issue", "list",
      "--state", "open",
      "--label", "service:articles",
      "--label", "type:idea",
      "--limit", "1000",
      "--json", "number,title,body",
    ],
    { cwd: import.meta.dirname, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  issues = JSON.parse(out);
} catch (e) {
  fail(`gh issue list 실패: ${e.stderr?.trim() || e.message}`);
}

if (issues.length === 0) fail("열린 글 주제 이슈(service:articles, type:idea)가 없다.");

const { number, title, body } = issues[randomInt(issues.length)];
console.log(JSON.stringify({ number, title, body }, null, 2));
