import { z } from "zod";
import { model } from "../llm.js";
import type { BlogStateType } from "../state.js";

const decisionSchema = z.object({
  required: z.boolean().describe("Whether live external research is required"),
  reason: z.string().describe("A short explanation of the decision"),
  queries: z
    .array(z.string())
    .max(5)
    .describe(
      "Three to five focused, non-overlapping web search queries when research is required; otherwise an empty array",
    ),
});

const decisionModel = model.withStructuredOutput(decisionSchema, {
  name: "research_decision",
});

// TODO: Proper error handling

export async function researchDecision(
  state: BlogStateType,
): Promise<Partial<BlogStateType>> {
  const result = await decisionModel.invoke([
    {
      role: "system",
      content:
        "Decide whether a blog topic needs live web research for factual accuracy. " +
        "Require research for recent or ongoing events; current people, leadership, " +
        "products, prices, statistics, rankings, schedules, laws, policies, standards, " +
        "or software versions; date-dependent claims; and niche facts you may not know " +
        "reliably. Do not require it for timeless conceptual explanations, established " +
        "foundational knowledge, opinion, or creative writing. When freshness or factual " +
        "reliability is uncertain, require research. If research is required, also create " +
        "3-5 focused, non-overlapping search queries that collectively cover primary " +
        "sources, current facts, and important perspectives. If it is not required, " +
        "return no queries.",
    },
    { role: "user", content: `Blog topic: ${state.topic}` },
  ]);

  const queries = [
    ...new Set(result.queries.map((query) => query.trim())),
  ].filter(Boolean);
  if (result.required && queries.length < 3) {
    throw new Error(
      "Research decision did not generate at least three queries",
    );
  }

  return {
    researchRequired: result.required,
    researchReason: result.reason,
    researchQueries: result.required ? queries : [],
  };
}
