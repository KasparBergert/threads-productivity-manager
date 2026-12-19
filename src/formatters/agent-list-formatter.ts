import type { ListFormatter } from "../interfaces/list-formatter.js";
import type { Thread } from "../interfaces/thread.js";

export class AgentListFormatter implements ListFormatter {
  format(threads: readonly Thread[]): string {
    return JSON.stringify(threads.map((thread) => [thread.id, thread.title, thread.description]));
  }
}
