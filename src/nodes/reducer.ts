import type { BlogStateType } from "../state.js";

// Pure/deterministic: no LLM call. Runs once, after LangGraph has waited
// for every Send-spawned worker branch to finish and merge into
// state.sections via the concat reducer.
export function reducer(state: BlogStateType): Partial<BlogStateType> {
  const orderedSections = [...state.sections].sort(
    (a, b) => a.order - b.order,
  );

  const body = orderedSections
    .map((section) => `## ${section.title}\n\n${section.content}`)
    .join("\n\n");

  const sources = state.research?.sources.length
    ? `\n\n## Sources\n\n${state.research.sources
        .map((source) => `- [${source.title}](${source.url})`)
        .join("\n")}`
    : "";

  return { draftPost: `# ${state.topic}\n\n${body}${sources}` };
}
