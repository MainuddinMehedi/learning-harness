import { input } from "@inquirer/prompts";

export async function prompt() {
  return await input({ message: "you> " }).catch(() => process.exit(0));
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
