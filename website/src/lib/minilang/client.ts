// The page's side of the miniLang worker: start it, run programs, stop them.
import type { FromWorker } from "./protocol";

export type Status = "loading" | "ready" | "running" | "failed";

export interface Handlers {
  status: (status: Status, detail?: string) => void;
  output: (lines: string[]) => void;
  done: (error: string | null, ms: number) => void;
  traced?: (json: string) => void; // the answer to trace()
}

export class MiniLang {
  private worker: Worker | null = null;
  private status: Status = "loading";

  constructor(private handlers: Handlers) {
    this.start();
  }

  private setStatus(status: Status, detail?: string) {
    this.status = status;
    this.handlers.status(status, detail);
  }

  private start() {
    this.setStatus("loading");
    const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<FromWorker>) => {
      const message = event.data;
      if (message.type === "ready") this.setStatus("ready", message.version);
      else if (message.type === "failed") this.setStatus("failed", message.message);
      else if (message.type === "output") this.handlers.output(message.lines);
      else if (message.type === "done") {
        this.setStatus("ready");
        this.handlers.done(message.error, message.ms);
      } else if (message.type === "traced") {
        this.setStatus("ready");
        this.handlers.traced?.(message.json);
      }
    };
    worker.onerror = (event) => this.setStatus("failed", event.message);
    this.worker = worker;
  }

  get isReady() {
    return this.status === "ready";
  }

  run(code: string): boolean {
    if (this.status !== "ready" || !this.worker) return false;
    this.setStatus("running");
    this.worker.postMessage({ type: "run", code });
    return true;
  }

  /** Take a program through the three stages, keeping every step. The answer
   *  comes to the traced handler. Returns false if Python is not ready yet. */
  trace(code: string): boolean {
    if (this.status !== "ready" || !this.worker) return false;
    this.setStatus("running");
    this.worker.postMessage({ type: "trace", code });
    return true;
  }

  /** End a running program by replacing the worker with a fresh one. */
  stop() {
    this.worker?.terminate();
    this.start();
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
  }
}
