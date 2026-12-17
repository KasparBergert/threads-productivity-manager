import type { DestinationConfig } from "./config.js";
import type { Thread, ThreadId } from "./thread.js";

export interface DestinationFactory {
  createDestination(config: DestinationConfig): Promise<ThreadDestination>;
}

// Writes resolve after confirmation; reads return null or an empty list when absent.
// Destination failures reject with the destination's error.
export interface ThreadDestination {
  readonly name: string;
  createThread(thread: Thread): Promise<void>;
  getThread(id: ThreadId): Promise<Thread | null>;
  getThreads(): Promise<Thread[]>;
  editThread(thread: Thread): Promise<void>;
  deleteThread(id: ThreadId): Promise<void>;
}
