// Messages between the page and the worker that runs miniLang.

export type ToWorker =
  | { type: "run"; code: string } // run a program, sending what it prints
  | { type: "trace"; code: string }; // take a program through the three stages, keeping every step

export type FromWorker =
  | { type: "ready"; version: string; ms: number }
  | { type: "failed"; message: string }
  | { type: "output"; lines: string[] }
  | { type: "done"; error: string | null; ms: number }
  | { type: "traced"; json: string }; // the result of "trace": see trace.ts
