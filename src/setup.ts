import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { ThreadManagerConfig } from "./interfaces/config.js";
import type { DestinationFactory, ThreadDestination } from "./interfaces/destination.js";
import { ThreadManager } from "./thread-manager.js";
import { createSqliteDestination } from "./destinations/sqlite.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateDestination(
  value: unknown,
  name: string,
): asserts value is ThreadDestination {
  if (!isRecord(value) || value.name !== name) {
    throw new Error(`Destination ${name} returned an invalid name or object.`);
  }
  const methods = [
    "createThread",
    "getThread",
    "getThreads",
    "editThread",
    "deleteThread",
  ];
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
      throw new Error(
        `Destination module ${config.implementation} must export createDestination.`,
      );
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
