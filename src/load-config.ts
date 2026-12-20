import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { isAbsolute, resolve } from "node:path";
import type {
  DestinationConfig,
  ThreadManagerConfig,
} from "./interfaces/config.js";

declare const process: { env: Record<string, string | undefined> };

/**
 * Selects the application data directory using the XDG data location when valid.
 * Returns an absolute path independent of the current working directory.
 */
function dataDirectory(): string {
  const configured = process.env.XDG_DATA_HOME;
  if (configured && isAbsolute(configured)) {
    return resolve(configured, "threads-productivity-manager");
  }
  return resolve(homedir(), ".local/share", "threads-productivity-manager");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDestination(value: unknown): DestinationConfig {
  if (!isRecord(value)) throw new Error("Each destination must be an object.");
  if (typeof value.name !== "string" || !value.name.trim()) {
    throw new Error("Each destination requires a nonempty name.");
  }
  if (
    typeof value.implementation !== "string" ||
    !value.implementation.trim()
  ) {
    throw new Error(
      `Destination ${value.name} requires an implementation path.`,
    );
  }
  if (!isRecord(value.settings)) {
    throw new Error(`Destination ${value.name} requires a settings object.`);
  }
  return {
    name: value.name,
    implementation: value.implementation,
    settings: value.settings,
  };
}

/**
 * Creates a default SQLite configuration only when no configuration exists.
 * Leaves existing configuration untouched and propagates other write errors.
 */
async function createDefaultConfig(configPath: string): Promise<void> {
  const config: ThreadManagerConfig = {
    destinations: [
      {
        name: "local",
        implementation: "sqlite",
        settings: { path: "threads.sqlite" },
      },
    ],
  };
  try {
    await writeFile(configPath, JSON.stringify(config, null, 2) + "\n", {
      flag: "wx",
    });
  } catch (error) {
    if (!isRecord(error) || error.code !== "EEXIST") throw error;
  }
}

/**
 * Resolves destination paths relative to the application data directory.
 * Updates the destination in place and leaves invalid SQLite paths for validation.
 */
function resolveDestinationPath(
  destination: DestinationConfig,
  directory: string,
): void {
  if (destination.implementation !== "sqlite") {
    destination.implementation = resolve(directory, destination.implementation);
    return;
  }

  const path = destination.settings.path;
  if (typeof path !== "string") return;
  if (path.trim() === "" || path === ":memory:") return;
  destination.settings.path = resolve(directory, path);
}

/**
 * Loads the thread manager configuration from the user's application data directory.
 * Creates a default SQLite configuration only if the configuration file is missing,
 * then reads and validates the configured destinations and their names.
 * Returns the configuration with known destination paths made absolute.
 */
export async function loadConfig(): Promise<ThreadManagerConfig> {
  const directory = dataDirectory();
  await mkdir(directory, { recursive: true });

  const configPath = resolve(directory, "threads.config.json");
  // This creates the default file only when missing; it never replaces an existing file.
  await createDefaultConfig(configPath);

  const contents = await readFile(configPath, "utf8");
  const value: unknown = JSON.parse(contents);

  if (
    !isRecord(value) ||
    !Array.isArray(value.destinations) ||
    value.destinations.length === 0
  ) {
    throw new Error("Configuration must contain at least one destination.");
  }

  const destinations = value.destinations.map(parseDestination);
  // Resolve SQLite database and custom destination module paths against the data
  // directory. Otherwise, relative paths would depend on where the command runs
  // and could make the same configuration use a different database. This changes
  // the in-memory configuration only; it does not rewrite the configuration file.
  for (const destination of destinations) {
    resolveDestinationPath(destination, directory);
  }
  const names = new Set(destinations.map((destination) => destination.name));
  if (names.size !== destinations.length)
    throw new Error("Destination names must be unique.");
  return { destinations };
}
