import type { Thread } from "./thread.js";

export interface ListFormatter {
  format(threads: readonly Thread[]): string;
}
