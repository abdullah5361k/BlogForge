import { graph } from "./graph.js";

const result = await graph.invoke({
  topic: "Why TypeScript's structural typing trips up developers coming from Java",
  audience: "intermediate developers new to TypeScript",
  tone: "friendly and pragmatic",
});

console.log(result.finalPost);
