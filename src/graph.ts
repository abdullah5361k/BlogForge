import { StateGraph, START, END } from "@langchain/langgraph";
import { BlogState } from "./state.js";
import { orchestrator } from "./nodes/orchestrator.js";
import { worker } from "./nodes/worker.js";
import { reducer } from "./nodes/reducer.js";
import { dispatchToWorkers } from "./edges/dispatchToWorkers.js";
import { researchDecision } from "./nodes/researchDecision.js";
import { researcher } from "./nodes/researcher.js";
import { routeResearch } from "./edges/routeResearch.js";
import { imagePlanner } from "./nodes/imagePlanner.js";
import { imageGenerator } from "./nodes/imageGenerator.js";
import { finalizer } from "./nodes/finalizer.js";
import { dispatchImages } from "./edges/dispatchImages.js";

export const graph = new StateGraph(BlogState)
  .addNode("orchestrator", orchestrator)
  .addNode("researchDecision", researchDecision)
  .addNode("researcher", researcher)
  .addNode("worker", worker)
  .addNode("reducer", reducer)
  .addNode("imagePlanner", imagePlanner)
  .addNode("imageGenerator", imageGenerator)
  .addNode("finalizer", finalizer)
  .addEdge(START, "researchDecision")
  .addConditionalEdges("researchDecision", routeResearch, [
    "researcher",
    "orchestrator",
  ])
  .addEdge("researcher", "orchestrator")
  .addConditionalEdges("orchestrator", dispatchToWorkers, ["worker"])
  .addEdge("worker", "reducer")
  .addEdge("reducer", "imagePlanner")
  .addConditionalEdges("imagePlanner", dispatchImages, [
    "imageGenerator",
    "finalizer",
  ])
  .addEdge("imageGenerator", "finalizer")
  .addEdge("finalizer", END)
  .compile();
