import type { ThreadDestination } from "./destination.js";
import type { Thread, ThreadContent, ThreadId } from "./thread.js";

// Declaration of the single shared facade; its implementation is still to be written.
export declare class ThreadManager {
  constructor(destinations: ThreadDestination[]);
  createThread(content: ThreadContent): Promise<ThreadId>;
  getThread(id: ThreadId): Promise<Thread | null>;
  getThreads(): Promise<Thread[]>;
  editThread(id: ThreadId, content: ThreadContent): Promise<void>;
  deleteThread(id: ThreadId): Promise<void>;
}
