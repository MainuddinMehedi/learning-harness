import { input } from "@inquirer/prompts";
import { styleText } from "node:util";
import ora from "ora";

const spinner = ora({ text: "thinking", color: "cyan", discardStdin: false });
export function startThinking(): void {
  spinner.stop();
  spinner.text = "thinknig";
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

// Streaming the ai's response with the ai> indication.
let streaming = false;

export function streamText(text: string): void {
  if (!streaming) {
    spinner.stop();
    process.stdout.write("\nai>");
    streaming = true;
  }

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

// Using raw node way.
// import { createInterface, Interface } from "node:readline/promises";
//
// const terminal: Interface = createInterface({
//   input: process.stdin,
//   output: process.stdout,
// });
//
// export async function prompt(): Promise<string> {
//   return await terminal.question("\nyou>> ").catch(() => process.exit(0));
// }
