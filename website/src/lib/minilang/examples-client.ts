// Brings the examples on the Learn, Reference and Changelog pages to life:
// Run, Stop, Edit (an editor appears in place of the code) and Open in
// playground. The examples themselves are built from the Markdown by
// lib/markdown/minilang-blocks.mjs, and work as plain text without this.
//
// All examples share one background worker running the real miniLang. It is
// started the first time someone points at a Run button, and it stays loaded
// while they move between pages.
import type { EditorView } from "@codemirror/view";
import { navigate } from "astro:transitions/client";
import { MiniLang, type Status } from "./client";
import { encodeProgram } from "./share";
import { url } from "../site";

const MAX_LINES = 1000; // an example's output panel keeps the last 1000 lines

interface Example {
  root: HTMLElement;
  original: string;
  expected: string[];
  editor: EditorView | null;
  printed: string[]; // what the current run has printed so far
  dropped: number;
}

const examples = new WeakMap<HTMLElement, Example>();
let engine: MiniLang | null = null;
let status: Status = "loading";
let current: Example | null = null; // the example that is running
let waiting: Example | null = null; // the example that runs once Python is ready

const part = <T extends Element>(ex: Example, selector: string) => ex.root.querySelector<T>(selector)!;
const codeOf = (ex: Example) => (ex.editor ? ex.editor.state.doc.toString() : ex.original);

function setStatus(ex: Example, text: string, tone: "" | "good" | "bad" | "busy" = "") {
  const el = part<HTMLElement>(ex, "[data-status]");
  el.textContent = text;
  el.dataset.tone = tone;
}

function setRunning(ex: Example, running: boolean) {
  const button = part<HTMLButtonElement>(ex, "[data-run]");
  button.querySelector("span")!.textContent = running ? "Stop" : "Run";
  button.querySelector("path")!.setAttribute("d", running ? "M2.5 2.5h7v7h-7z" : "M3 1.5v9l7.5-4.5z");
  button.classList.toggle("is-stop", running);
  ex.root.toggleAttribute("data-running", running);
}

function showOutput(ex: Example, error: string | null = null) {
  const lines = error ? [...ex.printed, error] : ex.printed;
  const box = part<HTMLElement>(ex, "[data-output]");
  const html: string[] = [];
  if (ex.dropped) html.push(note(`… ${ex.dropped.toLocaleString()} earlier lines hidden`));
  for (const line of lines) {
    const span = document.createElement("span");
    span.className = "ml-out-line" + (line === error ? " ml-out-error" : "");
    span.textContent = line === "" ? " " : line;
    html.push(span.outerHTML);
  }
  if (!lines.length && current !== ex) html.push(note("(prints nothing)"));
  // Follow the newest line only if the reader was already at the bottom, so
  // scrolling up to read is never undone by the next line printed.
  const atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
  box.innerHTML = html.join("");
  if (atEnd || !lines.length) box.scrollTop = box.scrollHeight;
}

const note = (text: string) => `<span class="ml-out-line ml-out-note">${text}</span>`;

function getEngine(): MiniLang {
  engine ??= new MiniLang({
    status: (s, detail) => {
      status = s;
      if (s === "failed") {
        const ex = waiting ?? current;
        waiting = current = null;
        if (ex) {
          setRunning(ex, false);
          setStatus(ex, `Python could not load (${detail ?? "unknown problem"}). Reload the page to try again.`, "bad");
        }
      }
      if (s === "ready" && waiting) {
        const ex = waiting;
        waiting = null;
        if (ex.root.isConnected) start(ex);
      }
    },
    output: (lines) => {
      const ex = current;
      if (!ex) return;
      ex.printed.push(...lines);
      if (ex.printed.length > MAX_LINES) {
        const extra = ex.printed.length - MAX_LINES;
        ex.printed.splice(0, extra);
        ex.dropped += extra;
      }
      if (ex.root.isConnected) showOutput(ex);
    },
    done: (error, ms) => {
      const ex = current;
      current = null;
      if (ex?.root.isConnected) finish(ex, error, ms);
    },
  });
  return engine;
}

function start(ex: Example) {
  current = ex;
  ex.printed = [];
  ex.dropped = 0;
  showOutput(ex);
  setStatus(ex, "Running…", "busy");
  if (!getEngine().run(codeOf(ex))) {
    // Python is still loading (or restarting after a Stop): run when ready.
    current = null;
    waiting = ex;
    setStatus(ex, "Loading Python… The first time downloads about 5 MB.", "busy");
  }
}

async function finish(ex: Example, error: string | null, ms: number) {
  setRunning(ex, false);
  showOutput(ex, error);
  const line = error?.match(/^Error on line (\d+)/)?.[1];
  if (ex.editor && line) {
    const { setErrorLine } = await import("./editor");
    ex.editor.dispatch({ effects: setErrorLine.of(Number(line)) });
  }
  const time = ms < 1000 ? `${Math.max(1, Math.round(ms))} ms` : `${(ms / 1000).toFixed(2)} s`;
  if (codeOf(ex) === ex.original) {
    const transcript = error ? [...ex.printed, error] : ex.printed;
    const same = !ex.dropped && transcript.length === ex.expected.length && transcript.every((l, i) => l === ex.expected[i]);
    if (same) setStatus(ex, `Ran in your browser in ${time}: the same as the page`, "good");
    else setStatus(ex, `Ran in ${time}, but printed something different from the page`, "bad");
  } else if (line) {
    setStatus(ex, `Stopped with an error on line ${line}`, "bad");
  } else {
    setStatus(ex, `Finished in ${time}`, "good");
  }
}

function stop(ex: Example) {
  if (waiting === ex) waiting = null;
  if (current === ex) {
    current = null;
    getEngine().stop(); // ends the worker and starts a fresh one
  }
  setRunning(ex, false);
  showOutput(ex);
  setStatus(ex, "Stopped");
}

function run(ex: Example) {
  if (current === ex || waiting === ex) return stop(ex);
  // One program runs at a time: starting another stops the one running.
  if (current) stop(current);
  if (waiting) {
    const previous = waiting;
    waiting = null;
    setRunning(previous, false);
    setStatus(previous, "");
  }
  if (status === "failed") {
    setStatus(ex, "Python could not load. Check your connection, then reload the page.", "bad");
    return;
  }
  setRunning(ex, true);
  start(ex);
}

async function edit(ex: Example) {
  const button = part<HTMLButtonElement>(ex, "[data-edit]");
  if (ex.editor) {
    // The button says "Reset" while editing: put the page's program back.
    ex.editor.dispatch({ changes: { from: 0, to: ex.editor.state.doc.length, insert: ex.original } });
    ex.editor.focus();
    return;
  }
  button.disabled = true;
  const [{ EditorView, keymap }, { EditorState }, { basicSetup }, { indentWithTab }, { indentUnit }, editor] = await Promise.all([
    import("@codemirror/view"),
    import("@codemirror/state"),
    import("codemirror"),
    import("@codemirror/commands"),
    import("@codemirror/language"),
    import("./editor"),
  ]);
  const view = part<HTMLElement>(ex, "[data-code-view]");
  const host = document.createElement("div");
  host.className = "ml-editor";
  view.replaceWith(host);
  ex.editor = new EditorView({
    parent: host,
    state: EditorState.create({
      doc: ex.original,
      extensions: [
        keymap.of([{ key: "Mod-Enter", run: () => (run(ex), true), preventDefault: true }, indentWithTab]),
        basicSetup,
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        editor.minilang(),
        editor.errorLine,
        editor.theme,
        EditorView.theme({ "&": { height: "auto", maxHeight: "32rem" }, ".cm-scroller": { overflow: "auto" } }),
        EditorView.contentAttributes.of({ "aria-label": "Example program, editable" }),
      ],
    }),
  });
  ex.root.dataset.editing = "";
  button.textContent = "Reset";
  button.disabled = false;
  setStatus(ex, "Change the program, then press Run.");
  ex.editor.focus();
}

async function openInPlayground(ex: Example) {
  const encoded = await encodeProgram(codeOf(ex));
  navigate(url(`/playground#code=${encoded}`));
}

function setUp(root: HTMLElement) {
  if (examples.has(root)) return;
  const ex: Example = {
    root,
    original: root.dataset.code ?? "",
    expected: JSON.parse(root.dataset.expected ?? "[]"),
    editor: null,
    printed: [],
    dropped: 0,
  };
  examples.set(root, ex);

  const runButton = part<HTMLButtonElement>(ex, "[data-run]");
  runButton.addEventListener("click", () => run(ex));
  // Start loading Python as soon as someone looks like they might press Run.
  runButton.addEventListener("pointerenter", getEngine, { once: true });
  runButton.addEventListener("focus", getEngine, { once: true });
  part<HTMLButtonElement>(ex, "[data-edit]").addEventListener("click", () => edit(ex));
  part<HTMLAnchorElement>(ex, "[data-open]").addEventListener("click", (event) => {
    event.preventDefault();
    openInPlayground(ex);
  });
  part<HTMLElement>(ex, "[data-actions]").hidden = false;
}

document.addEventListener("astro:page-load", () => {
  document.querySelectorAll<HTMLElement>("[data-example]").forEach(setUp);
});
