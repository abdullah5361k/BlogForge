import { Send } from "@langchain/langgraph";
import type { BlogStateType, ImagePlanItem } from "../state.js";

export interface ImageGeneratorInput {
  request: ImagePlanItem;
}

export function dispatchImages(
  state: BlogStateType,
): Send[] | "finalizer" {
  const requests = state.imagePlan?.required ? state.imagePlan.images : [];
  if (requests.length === 0) return "finalizer";

  return requests.map(
    (request) => new Send("imageGenerator", { request } satisfies ImageGeneratorInput),
  );
}
