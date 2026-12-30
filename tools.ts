import type Anthropic from "@anthropic-ai/sdk";
import { readdir, readFile } from "node:fs/promises";

export const tools: Anthropic.Tool[] = [
  {
    name: "read_file",
    description:
      "Read a text file from the current project, by its path relative to the project root.",
    input_schema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Like src/index.ts" },
      },
      required: ["path"],
    },
  },
  {
    name: "list_dir",
    description:
      "List the contents of a directory relative to the project root.",
    input_schema: {
      type: "object",
      properties: { path: { type: "string", description: "Like src or ." } },
      required: ["path"],
    },
  },
];

export async function runTool(name: string, input: { path: string }) {
  if (name === "read_file") return await readFile(input.path, "utf8");
  if (name === "list_dir") return (await readdir(input.path)).join("\n");
  throw new Error(`No tool called ${name}`);
}
