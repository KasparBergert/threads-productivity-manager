import type { DestinationFactory } from "./destination.js";
import type { ThreadManager } from "./thread-manager.js";

export type DestinationConfig = {
  name: string;
  implementation: string;
  settings: Record<string, unknown>;
};

export type ThreadManagerConfig = {
  destinations: DestinationConfig[];
};

export type LoadConfig = () => Promise<ThreadManagerConfig>;
export type CreateThreadManager = (
  config: ThreadManagerConfig,
  factory: DestinationFactory,
) => Promise<ThreadManager>;

