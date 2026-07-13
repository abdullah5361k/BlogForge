import { tools } from "@langchain/anthropic";
import type { AIMessage } from "@langchain/core/messages";
import { model } from "../llm.js";
import type { ResearchResult, ResearchSource } from "../state.js";
import type { ResearchProvider } from "./provider.js";

type ContentBlock = {
  type?: string;
  text?: string;
  citations?: Array<{ url?: string; title?: string }>;
  content?: Array<{ url?: string; title?: string }>;
};

function extractResearch(message: AIMessage): Pick<ResearchResult, "summary" | "sources"> {
  if (typeof message.content === "string") {
    return { summary: message.content, sources: [] };
  }

  const blocks = message.content as ContentBlock[];
  const summary = blocks
    .filter((block) => block.type === "text" && block.text)
    .map((block) => block.text)
    .join("\n\n");

  const sources = new Map<string, ResearchSource>();
  for (const block of blocks) {
    for (const source of [...(block.citations ?? []), ...(block.content ?? [])]) {
      if (source.url) {
        sources.set(source.url, {
          title: source.title || new URL(source.url).hostname,
          url: source.url,
        });
      }
    }
  }

  return { summary, sources: [...sources.values()] };
}

export class AnthropicWebSearchProvider implements ResearchProvider {
  async research(
    topic: string,
    queries: string[],
    audience?: string,
  ): Promise<ResearchResult> {
    if (queries.length === 0) {
      throw new Error("Web research requires at least one search query");
    }

    const results = await Promise.all(
      queries.map(async (query) => {
        const response = await model.invoke(
          [
            {
              role: "system",
              content:
                "Investigate one focused query for a larger blog research task. Report " +
                "only useful verified findings, relevant dates, and uncertainties. " +
                "Prefer primary sources, official documentation, and reputable recent " +
                "reporting. Do not draft the blog. Cite every non-obvious claim.",
            },
            {
              role: "user",
              content:
                `Overall topic: ${topic}\n` +
                `Audience: ${audience || "general readers"}\n` +
                `Search query: ${query}`,
            },
          ],
          { tools: [tools.webSearch_20250305({ maxUses: 2 })] },
        );

        const extracted = extractResearch(response);
        if (!extracted.summary.trim() || extracted.sources.length === 0) {
          throw new Error(`Search returned no usable findings for: ${query}`);
        }
        return { query, ...extracted };
      }),
    );

    const sources = new Map<string, ResearchSource>();
    for (const result of results) {
      for (const source of result.sources) sources.set(source.url, source);
    }

    const summary = results
      .map((result) => `### Query: ${result.query}\n\n${result.summary}`)
      .join("\n\n");

    return {
      summary,
      sources: [...sources.values()],
      researchedAt: new Date().toISOString(),
    };
  }
}
