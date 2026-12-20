import type { ThreadManager } from "./interfaces/thread-manager.js";
import { parseThreadOptions } from "./parse-thread-options.js";
import type { ThreadCommand } from "./parse-thread-options.js";
import { AgentListFormatter } from "./formatters/agent-list-formatter.js";
import { HumanListFormatter } from "./formatters/human-list-formatter.js";
import {
  createThreadManager,
  destinationFactory,
} from "./setup.js";
import { loadConfig } from "./load-config.js";

declare const process: { argv: string[]; exitCode?: number };

const usage: Record<string, string> = {
  create: 'create --title "Title" --description "Description"',
  get: 'get --id "Thread ID"',
  list: "list [--human]",
  edit: 'edit --id "Thread ID" --title "Title" --description "Description"',
  delete: 'delete --id "Thread ID"',
};

function showHelp(command?: string): void {
  if (command !== undefined) {
    console.log(`Usage: threads ${usage[command]}`);
    return;
  }
  console.log("Usage: threads <command> [options]\n\nCommands:");
  for (const example of Object.values(usage)) {
    console.log(`  ${example}`);
  }
  console.log("\nUse threads <command> --help for command-specific usage.");
}

async function runCommand(
  command: Exclude<ThreadCommand, { action: "help" }>,
  manager: ThreadManager,
): Promise<void> {
  switch (command.action) {
    case "create":
      console.log(await manager.createThread(command.content));
      break;
    case "get":
      console.log(JSON.stringify(await manager.getThread(command.id), null, 2));
      break;
    case "list": {
      const formatter = command.human ? new HumanListFormatter() : new AgentListFormatter();
      const threads = await manager.getThreads();
      console.log(formatter.format(threads));
      break;
    }
    case "edit":
      await manager.editThread(command.id, command.content);
      break;
    case "delete":
      await manager.deleteThread(command.id);
      break;
  }
}

export async function main(): Promise<void> {
  try {
    const command = parseThreadOptions(process.argv.slice(2));
    if (command.action === "help") {
      showHelp(command.command);
      return;
    }
    const config = await loadConfig();
    const manager = await createThreadManager(config, destinationFactory);
    await runCommand(command, manager);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

await main();
