import type { ThreadDestination } from "./interfaces/destination.js";
import type { Thread, ThreadContent, ThreadId } from "./interfaces/thread.js";

export class ThreadManager {
  private readonly destinations: readonly ThreadDestination[];

  constructor(destinations: ThreadDestination[]) {
    if (destinations.length === 0) {
      throw new Error("At least one destination is required.");
    }
    this.destinations = [...destinations];
  }

  async createThread(content: ThreadContent): Promise<ThreadId> {
    const thread: Thread = { ...content, id: crypto.randomUUID() };
    for (const destination of this.destinations) {
      await destination.createThread(thread);
    }
    return thread.id;
  }

  async getThread(id: ThreadId): Promise<Thread | null> {
    return this.destinations[0].getThread(id);
  }

  async getThreads(): Promise<Thread[]> {
    return this.destinations[0].getThreads();
  }

  async editThread(id: ThreadId, content: ThreadContent): Promise<void> {
    const thread: Thread = { ...content, id };
    for (const destination of this.destinations) {
      await destination.editThread(thread);
    }
  }

  async deleteThread(id: ThreadId): Promise<void> {
    for (const destination of this.destinations) {
      await destination.deleteThread(id);
    }
  }
}
