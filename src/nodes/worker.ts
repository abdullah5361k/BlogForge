import { model } from "../llm.js";
import type { BlogStateType, PlanItem, ResearchResult } from "../state.js";

export interface WorkerInput {
  section: PlanItem;
  order: number;
  topic: string;
  audience: string;
  tone: string;
  research?: ResearchResult;
  researchError?: string;
}

export async function worker(
  input: WorkerInput,
): Promise<Partial<BlogStateType>> {
  const { section, order, topic, audience, tone, research, researchError } = input;
  const researchContext = research
    ? `\n\nVerified research brief:\n${research.summary}\n\nAvailable sources:\n${research.sources
        .map((source) => `- ${source.title}: ${source.url}`)
        .join("\n")}\nUse inline Markdown links for research-derived claims.`
    : researchError
      ? "\n\nLive research was unavailable. Avoid time-sensitive or unverified factual claims."
      : "";

  const response = await model.invoke([
    {
      role: "system",
      content:
        "You are a skilled blog writer. Write a single section of a larger " +
        "blog post. Output only the section's content in markdown — no " +
        "heading, no preamble, no meta-commentary about the section. Match " +
        "the requested tone and audience.",
    },
    {
      role: "user",
      content:
        `Blog topic: ${topic}\n` +
        `Audience: ${audience || "general readers"}\n` +
        `Tone: ${tone || "informative and engaging"}\n\n` +
        `Section to write: "${section.title}"\n` +
        `What it should cover: ${section.description}${researchContext}`,
    },
  ]);

  return {
    sections: [
      {
        title: section.title,
        content: response.content as string,
        order,
      },
    ],
  };
}
