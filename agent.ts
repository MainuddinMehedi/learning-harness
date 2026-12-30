import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const MODEL = process.env.MODEL ?? "lfm3:1.7b";

export async function runAgent(messages: Anthropic.MessageParam[]) {
  const stream = await client.messages.stream({
    model: MODEL,
    max_tokens: 16000,
    messages,
    thinking: { type: "disabled" },
  });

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
}
