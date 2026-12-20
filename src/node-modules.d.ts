declare module "node:fs/promises" {
  export function readFile(path: string, encoding: "utf8"): Promise<string>;
  export function mkdir(path: string, options: { recursive: boolean }): Promise<unknown>;
  export function writeFile(path: string, data: string, options: { flag: string }): Promise<void>;
}

declare module "node:path" {
  export function resolve(...paths: string[]): string;
  export function isAbsolute(path: string): boolean;
}

declare module "node:os" {
  export function homedir(): string;
}

declare module "node:url" {
  export function pathToFileURL(path: string): URL;
}

declare module "node:sqlite" {
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): {
      run(...values: string[]): { changes: number | bigint };
      get(...values: string[]): unknown;
      all(...values: string[]): unknown[];
    };
    close(): void;
  }
}
