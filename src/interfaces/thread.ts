// Identifier representations can be refined when the shared ID scheme is decided.
export type ThreadId = string;

export type ThreadContent = {
  title: string;
  description: string;
};

export type Thread = ThreadContent & { id: ThreadId };
