import type { ListFormatter } from "../interfaces/list-formatter.js";
import type { Thread } from "../interfaces/thread.js";

const reset = "\x1b[0m";
const titleColors = [36, 35, 32, 34, 33, 31];

function color(text: string, code: number): string {
  return `\x1b[${code}m${text}${reset}`;
}

function formatInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*(.+?)\*\*/g, (_, content: string) => color(content, 1))
    .replace(/__(.+?)__/g, (_, content: string) => color(content, 1))
    .replace(/`([^`]+)`/g, (_, content: string) => color(content, 36))
    .replace(/\*([^*]+)\*/g, (_, content: string) => color(content, 3));
}

function formatDescription(description: string): string {
  const expanded = description.replace(/\\r\\n|\\n/g, "\n").replace(/\\t/g, "\t");
  return expanded.split("\n").map((line) => {
    const heading = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/);
    if (heading) return color(heading[1], 33);
    return formatInlineMarkdown(line);
  }).join("\n");
}

export class HumanListFormatter implements ListFormatter {
  format(threads: readonly Thread[]): string {
    if (threads.length === 0) return "No threads found.";
    return threads.map((thread, index) => {
      const title = color(thread.title, titleColors[index % titleColors.length]);
      const description = formatDescription(thread.description);
      return `${title}\n${description}\nID: ${thread.id}`;
    }).join("\n\n");
  }
}
