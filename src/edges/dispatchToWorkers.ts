import { Send } from "@langchain/langgraph";
import type { BlogStateType } from "../state.js";
import type { WorkerInput } from "../nodes/worker.js";

// Runs after Orchestrator. Turns the plan into one Send per section, so
// LangGraph invokes the "worker" node once per section, in parallel.
export function dispatchToWorkers(state: BlogStateType): Send[] {
  return state.plan.map((section, order) => {
    const payload: WorkerInput = {
      section,
      order,
      topic: state.topic,
      audience: state.audience,
      tone: state.tone,
      research: state.research,
      researchError: state.researchError,
    };
    return new Send("worker", payload);
  });
}
