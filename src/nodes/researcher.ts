import type { BlogStateType } from "../state.js";
import { AnthropicWebSearchProvider } from "../research/anthropicWebSearchProvider.js";

const provider = new AnthropicWebSearchProvider();

export async function researcher(
  state: BlogStateType,
): Promise<Partial<BlogStateType>> {
  try {
    const research = await provider.research(
      state.topic,
      state.researchQueries,
      state.audience,
    );
    return { research };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (process.env.RESEARCH_FAILURE_MODE === "degrade") {
      return { researchError: message };
    }
    throw new Error(`Research required but failed: ${message}`, { cause: error });
  }
}
