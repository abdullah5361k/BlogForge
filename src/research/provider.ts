import type { ResearchResult } from "../state.js";

export interface ResearchProvider {
  research(
    topic: string,
    queries: string[],
    audience?: string,
  ): Promise<ResearchResult>;
}
