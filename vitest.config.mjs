import { defineConfig } from "vitest/config";

// git 훅 안에서 돌면 GIT_DIR 등이 물려 와 테스트의 임시 레포 git 명령이 실제 레포를 건드린다.
for (const key of Object.keys(process.env)) {
  if (key.startsWith("GIT_")) {
    delete process.env[key];
  }
}

export default defineConfig({
  test: {
    include: [".claude/hooks/**/*.test.mjs"],
  },
});
