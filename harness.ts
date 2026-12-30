import Anthropic from "@anthropic-ai/sdk";
import { createInterface } from "node:readline/promises";

const client = new Anthropic();
// const client = new Anthropic({
//   baseURL: "http://localhost:11434",
//   apiKey: "ollama", // Required but not validated, fill in anything
// });
const MODEL = process.env.MODEL ?? "lfm3:1.7b";
const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});
const messages: Anthropic.MessageParam[] = [];

while (true) {
  const ask = await terminal.question("\nyou> ");

  if (!ask.trim()) continue;
  messages.push({ role: "user", content: ask });

  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    messages,
    thinking: { type: "disabled" },
  });
  // messages.push({ role: "assistant", content: response.content });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      process.stdout.write(event.delta.text);
    }
  }

  // After streaming ends, get the complete message to append to history
  const finalMessage = await stream.finalMessage();
  messages.push({ role: "assistant", content: finalMessage.content });
  console.log(); // newline

  // for (const block of response.content)
  //   if (block.type === "text") console.log(`\nai>> ${block.text}`);
}
