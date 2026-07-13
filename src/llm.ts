import "dotenv/config";
import { ChatAnthropic } from "@langchain/anthropic";

export const model = new ChatAnthropic({
  model: "claude-sonnet-5",
  temperature: 0.7,
});
