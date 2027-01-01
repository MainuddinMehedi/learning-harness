import Anthropic from "@anthropic-ai/sdk";
import { TOOLS } from "./coding.ts";
import { budget } from "./guardrails.ts";
import {
  beginAiResponse,
  log,
  showToolCall,
  startThinking,
  startTool,
  stopSpinner,
  streamText,
  streamTextBreak,
  streamTextEnd,
} from "./terminal.ts";
import { runTool } from "./tools.ts";

const client = new Anthropic();
const MODEL = process.env.MODEL ?? "lfm3:1.7b";
const tools = TOOLS.map((entry) => entry.definition);

export async function runAgent(
  messages: Anthropic.MessageParam[],
): Promise<void> {
  const used = budget();

  while (true) {
    if (used.spent()) {
      log(`\n! stopped after ${used}. Say "go on" for a fresh continuation.`);
      return;
    }

    startThinking();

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
    const usedTokens =
      finalMessage.usage.input_tokens + finalMessage.usage.output_tokens;

    used.count(usedTokens);

    messages.push({ role: "assistant", content: finalMessage.content });
    // streamTextEnd(); // newline

    if (finalMessage.stop_reason === "max_tokens") {
      log("\n! the answer was cut off at the max_tokens");
    }
    if (finalMessage.stop_reason === "refusal") {
      log("\n! the model declined this one");
    }

    const toolUse = finalMessage.stop_reason === "tool_use";

    if (toolUse) {
      streamTextBreak();
    } else {
      streamTextEnd();
    }

    if (!toolUse) {
      stopSpinner();
      return;
    }

    if (finalMessage.stop_reason !== "tool_use") {
      stopSpinner();
      return;
    }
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

    // log(`  ↳ ${block.name} ${JSON.stringify(block.input)}`);
    beginAiResponse();
    showToolCall(block.name, block.input);
    startTool(block.name);

    try {
      const output = await runTool(
        TOOLS,
        block.name,
        block.input as { path: string },
      );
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
    } finally {
      stopSpinner();
    }
  }
  return results;
}
