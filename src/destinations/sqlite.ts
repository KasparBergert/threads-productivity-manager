import { DatabaseSync } from "node:sqlite";
import type { DestinationConfig } from "../interfaces/config.js";
import type { ThreadDestination } from "../interfaces/destination.js";
import type { Thread, ThreadId } from "../interfaces/thread.js";

export class SqliteDestination implements ThreadDestination {
  readonly name: string;
  private readonly path: string;

  constructor(name: string, path: string) {
    this.name = name;
    this.path = path;
    this.withDatabase((db) => {
      db.exec("CREATE TABLE IF NOT EXISTS threads (id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL)");
    });
  }

  private withDatabase<T>(operation: (db: DatabaseSync) => T): T {
    const db = new DatabaseSync(this.path);
    try {
      return operation(db);
    } finally {
      db.close();
    }
  }

  async createThread(thread: Thread): Promise<void> {
    this.withDatabase((db) => {
      db.prepare("INSERT INTO threads (id, title, description) VALUES (?, ?, ?)")
        .run(thread.id, thread.title, thread.description);
    });
  }

  async getThread(id: ThreadId): Promise<Thread | null> {
    return this.withDatabase((db) => {
      const thread = db.prepare("SELECT id, title, description FROM threads WHERE id = ?").get(id);
      return thread === undefined ? null : thread as Thread;
    });
  }

  async getThreads(): Promise<Thread[]> {
    return this.withDatabase((db) => {
      return db.prepare("SELECT id, title, description FROM threads ORDER BY rowid").all() as Thread[];
    });
  }

  async editThread(thread: Thread): Promise<void> {
    this.withDatabase((db) => {
      const result = db.prepare("UPDATE threads SET title = ?, description = ? WHERE id = ?")
        .run(thread.title, thread.description, thread.id);
      if (result.changes === 0) throw new Error(`Thread not found: ${thread.id}`);
    });
  }

  async deleteThread(id: ThreadId): Promise<void> {
    this.withDatabase((db) => {
      const result = db.prepare("DELETE FROM threads WHERE id = ?").run(id);
      if (result.changes === 0) throw new Error(`Thread not found: ${id}`);
    });
  }
}

export function createSqliteDestination(config: DestinationConfig): SqliteDestination {
  const path = config.settings.path;
  if (typeof path !== "string" || path.trim() === "" || path === ":memory:") {
    throw new Error(`Destination ${config.name} requires a persistent SQLite file path in settings.path.`);
  }
  return new SqliteDestination(config.name, path);
}
