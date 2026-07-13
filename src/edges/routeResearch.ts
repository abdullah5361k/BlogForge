import type { BlogStateType } from "../state.js";

export function routeResearch(
  state: BlogStateType,
): "researcher" | "orchestrator" {
  return state.researchRequired ? "researcher" : "orchestrator";
}
