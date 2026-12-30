import Anthropic from "@anthropic-ai/sdk";
import { createInterface } from "node:readline/promises";
import { runAgent } from "./agent.ts";

const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});
const messages: Anthropic.MessageParam[] = [];

while (true) {
  const ask = await terminal.question("\nyou> ");
  if (!ask.trim()) continue;
  messages.push({ role: "user", content: ask });

  await runAgent(messages);
}
