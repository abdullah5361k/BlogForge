import { z } from "zod";
import { model } from "../llm.js";
import type { BlogStateType } from "../state.js";

const planSchema = z.object({
  plan: z
    .array(
      z.object({
        title: z.string().describe("Section heading"),
        description: z
          .string()
          .describe("What this section should cover, 1-2 sentences"),
      }),
    )
    .describe("Ordered list of sections that together make a complete blog post"),
});

const planningModel = model.withStructuredOutput(planSchema, {
  name: "blog_plan",
});

export async function orchestrator(
  state: BlogStateType,
): Promise<Partial<BlogStateType>> {
  const { topic, audience, tone } = state;
  const researchContext = state.research
    ? `\n\nResearch brief (${state.research.researchedAt}):\n${state.research.summary}`
    : state.researchError
      ? "\n\nLive research failed. Avoid time-sensitive or unverified factual claims."
      : "";

  const result = await planningModel.invoke([
    {
      role: "system",
      content:
        "You are an expert content strategist planning a blog post. " +
        "Break the topic into a clear, logical set of sections that " +
        "together make a complete, well-structured post. Sections should " +
        "not overlap in content.",
    },
    {
      role: "user",
      content: `Topic: ${topic}\nAudience: ${audience || "general readers"}\nTone: ${tone || "informative and engaging"}${researchContext}`,
    },
  ]);

  return { plan: result.plan };
}
