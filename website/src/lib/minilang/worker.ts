/// <reference lib="webworker" />
// The background worker that runs miniLang. It loads Pyodide (Python for the
// browser), copies in the real language files, and runs programs on request.
// Running here instead of on the page means an endless loop never freezes the
// page: the Stop button simply ends this worker and starts a new one.

import type { PyodideInterface } from "pyodide";
import type { FromWorker, ToWorker } from "./protocol";
import runnerSource from "./runner.py?raw";

// The language itself, straight from the language folder. When the language
// changes, the playground changes with it.
import scannerPy from "../../../../language/scanner.py?raw";
import compilerPy from "../../../../language/compiler.py?raw";
import vmPy from "../../../../language/vm.py?raw";
import mainPy from "../../../../language/main.py?raw";

const LANGUAGE_FILES: Record<string, string> = {
  "scanner.py": scannerPy,
  "compiler.py": compilerPy,
  "vm.py": vmPy,
  "main.py": mainPy,
};

const post = (message: FromWorker) => self.postMessage(message);

// Printed lines are sent in batches, at most every 40 ms, so a program that
// prints thousands of lines does not flood the page with messages.
let pending: string[] = [];
let lastSent = 0;
function sendOutput() {
  if (pending.length) post({ type: "output", lines: pending });
  pending = [];
  lastSent = performance.now();
}

let run: ((source: string) => string | undefined) | null = null;
let trace: ((source: string) => string) | null = null;

async function start() {
  const started = performance.now();
  try {
    const indexURL = new URL(`${import.meta.env.BASE_URL}pyodide/`.replace(/\/{2,}/g, "/"), self.location.origin).href;
    const { loadPyodide } = (await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`)) as typeof import("pyodide");
    const pyodide: PyodideInterface = await loadPyodide({ indexURL });

    const collect = (line: string) => {
      pending.push(line);
      if (performance.now() - lastSent > 40) sendOutput();
    };
    pyodide.setStdout({ batched: collect });
    pyodide.setStderr({ batched: collect });

    pyodide.FS.mkdirTree("/minilang");
    for (const [name, source] of Object.entries(LANGUAGE_FILES)) {
      pyodide.FS.writeFile(`/minilang/${name}`, source);
    }
    pyodide.runPython(runnerSource);
    run = pyodide.globals.get("run");
    trace = pyodide.globals.get("trace");

    post({ type: "ready", version: pyodide.version, ms: performance.now() - started });
  } catch (error) {
    post({ type: "failed", message: error instanceof Error ? error.message : String(error) });
  }
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  if (event.data.type === "trace" && trace) {
    post({ type: "traced", json: trace(event.data.code) });
    return;
  }
  if (event.data.type !== "run" || !run) return;
  const started = performance.now();
  lastSent = started;
  const error = run(event.data.code);
  sendOutput();
  post({ type: "done", error: error ?? null, ms: performance.now() - started });
};

start();
