import Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "./agent.ts";
import { prompt } from "./terminal.ts";

const messages: Anthropic.MessageParam[] = [];

while (true) {
  const ask = await prompt();
  if (!ask.trim()) continue;
  messages.push({ role: "user", content: ask });

  await runAgent(messages);
}
