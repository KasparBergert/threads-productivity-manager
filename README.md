# Threads productivity manager

A TypeScript project for managing task threads. The interface design is in `canvas.canvas`.

Install development dependencies with `npm install` and build with `npm run build`. The build type-checks the code and produces one minified Node.js bundle at `dist/threads.mjs` (Node.js 24 or newer).

The contracts are in `src/interfaces`. After building, run `node dist/threads.mjs --help` to see the create, get, list, edit, and delete commands. Create and edit require a title and description. Thread identifiers are generated UUIDs.

The manager stores its configuration and database in `~/.local/share/threads-productivity-manager/` (or `$XDG_DATA_HOME/threads-productivity-manager/` when `XDG_DATA_HOME` is an absolute path). On first use it creates the directory and, if missing, a configuration for local SQLite storage:

```json
{
  "destinations": [
    { "name": "local", "implementation": "sqlite", "settings": { "path": "threads.sqlite" } }
  ]
}
```

Run the program from any directory. Relative SQLite and custom destination paths in the configuration are resolved against the application data directory. The database and its table are created if absent. Data persists between runs. Edit and delete report an error if the ID does not exist. Existing databases in other locations are not migrated automatically.

```sh
node dist/threads.mjs create --title "Fix login" --description "Investigate the error"
node dist/threads.mjs list
node dist/threads.mjs get --id "THREAD_ID"
node dist/threads.mjs edit --id "THREAD_ID" --title "Fix login" --description "Check the API response"
node dist/threads.mjs delete --id "THREAD_ID"
```

Create prints the generated ID; substitute it for `THREAD_ID` in the later commands. Other destinations can be supplied as JavaScript modules: set `implementation` to a path relative to the application data directory. The module must export an async `createDestination(config)` function that returns a `ThreadDestination` with the configured name. Settings are passed to that function.

The manager reads from the first configured destination. It sends writes to every destination in configuration order and stops if one fails. Earlier destinations may already have changed; the manager does not roll them back. Destination errors reach the command line.
