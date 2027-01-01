import { input, confirm as yesNo } from "@inquirer/prompts";
import { styleText } from "node:util";
import ora from "ora";

const spinner = ora({ text: "thinking", color: "cyan", discardStdin: false });

export function startThinking(): void {
  spinner.stop();
  spinner.text = "thinking";
  spinner.start();
}
export function stopSpinner(): void {
  spinner.stop();
}
export function startTool(name: string): void {
  spinner.stop();
  spinner.text = `running ${name}`;
  spinner.start();
}
export function showToolCall(name: string, input: unknown): void {
  spinner.stop();
  log(`  ↳ ${name} ${JSON.stringify(input)}`);
}

// export async function prompt() {
//   const line = await input({ message: "you>" }).catch(() => process.exit(0));
//   return line;
// }
export async function prompt() {
  spinner.stop();
  const line = await input({
    message: "you> ",
    theme: {
      style: {
        answer: (t: string) => styleText("dim", t),
      },
    },
  }).catch(() => process.exit(0));
  spinner.start();
  return line;
}

export async function confirm(question: string): Promise<boolean> {
  spinner.stop();

  const yes = await yesNo({
    message: question,
    default: false,
  }).catch(() => process.exit(0));

  spinner.start();
  return yes;
}

// Streaming the ai's response with the ai> indication.
let streaming = false;

export function beginAiResponse(): void {
  if (streaming) return;

  spinner.stop();
  process.stdout.write("\nai> ");
  streaming = true;
}

export function streamText(text: string): void {
  beginAiResponse();
  process.stdout.write(styleText("cyan", text));
}

export function streamTextBreak(): void {
  if (!streaming) return;

  process.stdout.write("\n");
}

export function streamTextEnd(): void {
  if (!streaming) return;

  process.stdout.write("\n");
  streaming = false;
  spinner.stop();
}

// Every line the agent prints comes through here, and its first mark decides its colour.
export function log(line: string) {
  // spinner.stop();
  console.log(line.split("\n").map(paint).join("\n"));
  // spinner.start();
}

function paint(part: string) {
  const [, bar = "", text = ""] = /^(\s*│ )?(.*)$/.exec(part) ?? [];
  const mark = text.trimStart();
  const look = mark.startsWith("ai>")
    ? styleText("cyan", text)
    : mark.startsWith("↳")
      ? styleText("yellow", text)
      : mark.startsWith("·")
        ? styleText("dim", text)
        : mark.startsWith("!")
          ? styleText("red", text)
          : text;
  return styleText("dim", bar) + look;
}
