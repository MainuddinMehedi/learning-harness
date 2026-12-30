import Anthropic from "@anthropic-ai/sdk";
import { TOOLS } from "./coding.ts";
import { log, streamText, streamTextEnd } from "./terminal.ts";
import { runTool } from "./tools.ts";

const client = new Anthropic();
const MODEL = process.env.MODEL ?? "lfm3:1.7b";
const tools = TOOLS.map((entry) => entry.definition);

export async function runAgent(
  messages: Anthropic.MessageParam[],
): Promise<void> {
  while (true) {
    const stream = await client.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      messages,
      tools,
      thinking: { type: "disabled" },
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        streamText(event.delta.text);
      }
    }

    // After streaming ends, get the complete message to append to history
    const finalMessage = await stream.finalMessage();
    messages.push({ role: "assistant", content: finalMessage.content });
    streamTextEnd(); // newline

    // console.log(finalMessage.stop_reason);
    // for (const block of finalMessage.content) {
    //   if (block.type === "tool_use") console.log(block.name, block.input);
    // }
    if (finalMessage.stop_reason !== "tool_use") return;
    messages.push({
      role: "user",
      content: await runTools(finalMessage.content),
    });
  }
}

async function runTools(
  content: Anthropic.ContentBlock[],
): Promise<Anthropic.ToolResultBlockParam[]> {
  const results: Anthropic.ToolResultBlockParam[] = [];

  for (const block of content) {
    if (block.type !== "tool_use") continue;

    log(`  ↳ ${block.name} ${JSON.stringify(block.input)}`);
    try {
      const output = await runTool(TOOLS, block.name, block.input as { path: string });
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: output,
      });
    } catch (error) {
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: String(error),
        is_error: true,
      });
    }
  }
  return results;
}
