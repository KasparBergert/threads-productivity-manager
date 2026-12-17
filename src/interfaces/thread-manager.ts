import type { Thread, ThreadContent, ThreadId } from "./thread.js";

// The facade's public contract; its implementation is in ../thread-manager.ts.
export type ThreadManager = {
  createThread(content: ThreadContent): Promise<ThreadId>;
  getThread(id: ThreadId): Promise<Thread | null>;
  getThreads(): Promise<Thread[]>;
  editThread(id: ThreadId, content: ThreadContent): Promise<void>;
  deleteThread(id: ThreadId): Promise<void>;
};
