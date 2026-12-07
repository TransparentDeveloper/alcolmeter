// 테스트에서 리뷰어 한 번(SubagentStart → SubagentStop)을 함수 호출로 흉내 낸다.
import { subagentStart } from "./subagent-start.mjs";
import { subagentStop } from "./subagent-stop.mjs";

export function review(root, agent, id, message) {
  const start = subagentStart({ agent_type: agent, agent_id: id }, root);
  const stop = subagentStop(
    { agent_type: agent, agent_id: id, last_assistant_message: message },
    root,
    0,
  );
  return { start, stop };
}
