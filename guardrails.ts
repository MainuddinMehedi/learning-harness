import { confirm } from "./terminal.ts";
import type { Input } from "./tools.ts";

const ASK_FIRST = new Set(["write_file", "edit_file", "bash"]);

export async function gate(name: string, input: Input): Promise<void> {
  if (!ASK_FIRST.has(name)) return;

  const allowed = await confirm(`allow ${name} ${JSON.stringify(input)}?`);

  if (!allowed) {
    throw new Error(
      //   "The person said no. Ask them what to do instead or if you had went ahead to execute.",
      "The person said no. Ask them what to do instead.",
    );
  }
}

const MAX_STEPS = 25;
const MAX_TOKENS = 300_000;

export function budget() {
  let steps = 0;
  let tokens = 0;

  return {
    count(used: number): void {
      steps += 1;
      tokens += used;
    },

    spent(): boolean {
      return steps >= MAX_STEPS || tokens >= MAX_TOKENS;
    },

    toString(): string {
      return `${steps} steps and ${tokens} tokens`;
    },
  };
}
