# Threads productivity manager

A TypeScript project for managing task threads. The version 1 interface design is in the Obsidian canvas at `Documents/personal/Fun/threads-productivity-manager/canvas.canvas`.

Install development dependencies with `npm install` and compile with `npm run build`. The compiler currently produces JavaScript in `dist`. Packaging a standalone executable and implementing the thread manager remain to be decided.

The proposed contracts are in `src/interfaces`. After building, run `node dist/index.js --help` to see the create, get, list, edit, and delete commands. Create and edit require a title and description. Configuration loading, facade construction, and destination selection are placeholders that report they are not implemented; thread operations cannot run yet. The `ThreadManager` class is a type declaration only. Thread identifiers are provisionally strings.
