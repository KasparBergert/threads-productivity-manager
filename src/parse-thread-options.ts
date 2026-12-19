import type { ThreadContent } from "./interfaces/thread.js";

export type ThreadCommand =
  | { action: "create"; content: ThreadContent }
  | { action: "get"; id: string }
  | { action: "list"; human: boolean }
  | { action: "edit"; id: string; content: ThreadContent }
  | { action: "delete"; id: string }
  | { action: "help"; command?: string };

const commandOptions: Record<string, string[]> = {
  create: ["--title", "--description"],
  get: ["--id"],
  list: [],
  edit: ["--id", "--title", "--description"],
  delete: ["--id"],
};

function readOptions(args: string[], allowedOptions: string[]): Map<string, string> {
  const options = new Map<string, string>();

  for (let index = 0; index < args.length; index += 2) {
    const option = args[index];
    const value = args[index + 1];
    if (!allowedOptions.includes(option)) {
      throw new Error(`Unknown option: ${option}`);
    }
    if (value === undefined || value.startsWith("--") || value.trim() === "") {
      throw new Error(`Missing value for ${option}.`);
    }
    if (options.has(option)) {
      throw new Error(`Option provided more than once: ${option}`);
    }
    options.set(option, value);
  }
  return options;
}

function requireOption(options: Map<string, string>, name: string): string {
  const value = options.get(name);
  if (value === undefined) {
    throw new Error(`Missing required option: ${name}`);
  }
  return value;
}

function readThreadContent(options: Map<string, string>): ThreadContent {
  const title = requireOption(options, "--title");
  const description = requireOption(options, "--description");
  return { title, description };
}

export function parseThreadOptions(args: string[]): ThreadCommand {
  const [command, ...optionArgs] = args;
  if (command === undefined || (command === "--help" && optionArgs.length === 0)) {
    return { action: "help" };
  }

  const allowedOptions = Object.hasOwn(commandOptions, command) ? commandOptions[command] : undefined;
  if (allowedOptions === undefined) {
    throw new Error(`Unknown command: ${command}`);
  }
  if (optionArgs.length === 1 && optionArgs[0] === "--help") {
    return { action: "help", command };
  }

  if (command === "list") {
    if (optionArgs.length === 0) return { action: "list", human: false };
    if (optionArgs.length === 1 && optionArgs[0] === "--human") {
      return { action: "list", human: true };
    }
    throw new Error(`Unknown list options: ${optionArgs.join(" ")}`);
  }

  const options = readOptions(optionArgs, allowedOptions);
  switch (command) {
    case "create": return { action: "create", content: readThreadContent(options) };
    case "get": return { action: "get", id: requireOption(options, "--id") };
    case "edit": return { action: "edit", id: requireOption(options, "--id"), content: readThreadContent(options) };
    case "delete": return { action: "delete", id: requireOption(options, "--id") };
    default: throw new Error(`Unknown command: ${command}`);
  }
}
