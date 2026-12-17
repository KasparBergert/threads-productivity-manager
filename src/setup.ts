import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { DestinationConfig, ThreadManagerConfig } from "./interfaces/config.js";
import type { DestinationFactory, ThreadDestination } from "./interfaces/destination.js";
import { ThreadManager } from "./thread-manager.js";
import { createSqliteDestination } from "./destinations/sqlite.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDestination(value: unknown): DestinationConfig {
  if (!isRecord(value)) throw new Error("Each destination must be an object.");
  if (typeof value.name !== "string" || !value.name.trim()) {
    throw new Error("Each destination requires a nonempty name.");
  }
  if (typeof value.implementation !== "string" || !value.implementation.trim()) {
    throw new Error(`Destination ${value.name} requires an implementation path.`);
  }
  if (!isRecord(value.settings)) {
    throw new Error(`Destination ${value.name} requires a settings object.`);
  }
  return { name: value.name, implementation: value.implementation, settings: value.settings };
}

export async function loadConfig(): Promise<ThreadManagerConfig> {
  const contents = await readFile("threads.config.json", "utf8");
  const value: unknown = JSON.parse(contents);
  if (!isRecord(value) || !Array.isArray(value.destinations) || value.destinations.length === 0) {
    throw new Error("Configuration must contain at least one destination.");
  }
  const destinations = value.destinations.map(parseDestination);
  const names = new Set(destinations.map((destination) => destination.name));
  if (names.size !== destinations.length) throw new Error("Destination names must be unique.");
  return { destinations };
}

function validateDestination(value: unknown, name: string): asserts value is ThreadDestination {
  if (!isRecord(value) || value.name !== name) {
    throw new Error(`Destination ${name} returned an invalid name or object.`);
  }
  const methods = ["createThread", "getThread", "getThreads", "editThread", "deleteThread"];
  for (const method of methods) {
    if (typeof value[method] !== "function") {
      throw new Error(`Destination ${name} is missing ${method}.`);
    }
  }
}

export const destinationFactory: DestinationFactory = {
  async createDestination(config) {
    if (config.implementation === "sqlite") {
      return createSqliteDestination(config);
    }
    const moduleUrl = pathToFileURL(resolve(config.implementation)).href;
    const module: unknown = await import(moduleUrl);
    if (!isRecord(module) || typeof module.createDestination !== "function") {
      throw new Error(`Destination module ${config.implementation} must export createDestination.`);
    }
    const destination: unknown = await module.createDestination(config);
    validateDestination(destination, config.name);
    return destination;
  },
};

export async function createThreadManager(
  config: ThreadManagerConfig,
  factory: DestinationFactory,
): Promise<ThreadManager> {
  const destinations: ThreadDestination[] = [];
  for (const destinationConfig of config.destinations) {
    const destination = await factory.createDestination(destinationConfig);
    destinations.push(destination);
  }
  return new ThreadManager(destinations);
}
