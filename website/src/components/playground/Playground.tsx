import { indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { useCallback, useEffect, useRef, useState } from "react";
import { MiniLang, type Status } from "../../lib/minilang/client";
import { errorLine, minilang, setErrorLine, theme } from "../../lib/minilang/editor";
import { examples, STARTER } from "../../lib/minilang/examples";
import { decodeProgram, encodeProgram, programFromHash } from "../../lib/minilang/share";
import { url } from "../../lib/site";

const SAVED = "minilang.playground.code";
const MAX_LINES = 5000; // the output panel keeps the last 5000 lines

type Line = { text: string; kind: "out" | "error" | "note" };
type RunState =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "finished"; ms: number }
  | { kind: "error"; ms: number; line: number | null }
  | { kind: "stopped" };

export default function Playground() {
  const editorHost = useRef<HTMLDivElement>(null);
  const outputBox = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true); // was the output scrolled to the bottom?
  const autoTop = useRef(-1); // where the output last scrolled itself to
  const view = useRef<EditorView | null>(null);
  const engine = useRef<MiniLang | null>(null);
  const queued = useRef<string | null>(null);

  const [status, setStatus] = useState<Status>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [output, setOutput] = useState<{ lines: Line[]; dropped: number }>({ lines: [], dropped: 0 });
  const { lines, dropped } = output;
  const [run, setRun] = useState<RunState>({ kind: "idle" });
  const [notice, setNotice] = useState<string | null>(null);
  const [example, setExample] = useState("");
  const [isMac, setIsMac] = useState(false);

  const addLines = useCallback((more: Line[]) => {
    setOutput((current) => {
      const all = current.lines.concat(more);
      if (all.length <= MAX_LINES) return { lines: all, dropped: current.dropped };
      const extra = all.length - MAX_LINES;
      return { lines: all.slice(extra), dropped: current.dropped + extra };
    });
  }, []);

  const startRun = useCallback((code: string) => {
    view.current?.dispatch({ effects: setErrorLine.of(null) });
    setOutput({ lines: [], dropped: 0 });
    setRun({ kind: "running" });
    if (!engine.current?.run(code)) queued.current = code; // runs once Python is ready
  }, []);

  const runEditor = useCallback(() => {
    if (view.current) startRun(view.current.state.doc.toString());
    return true;
  }, [startRun]);

  // Start Python in the background as soon as the page opens.
  useEffect(() => {
    const ml = new MiniLang({
      status: (s, detail) => {
        setStatus(s);
        if (s === "failed") setLoadError(detail ?? "unknown problem");
        if (s === "ready" && queued.current !== null) {
          const code = queued.current;
          queued.current = null;
          ml.run(code);
        }
      },
      output: (printed) => addLines(printed.map((text) => ({ text, kind: "out" as const }))),
      done: (error, ms) => {
        if (error) {
          addLines([{ text: error, kind: "error" }]);
          const match = error.match(/^Error on line (\d+)/);
          const line = match ? Number(match[1]) : null;
          if (line) view.current?.dispatch({ effects: setErrorLine.of(line) });
          setRun({ kind: "error", ms, line });
        } else {
          setRun({ kind: "finished", ms });
        }
      },
    });
    engine.current = ml;
    return () => ml.dispose();
  }, [addLines]);

  // Create the editor, with the program from a share link, the last session, or the starter.
  useEffect(() => {
    if (!editorHost.current) return;
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));

    const editor = new EditorView({
      parent: editorHost.current,
      state: EditorState.create({
        doc: localStorage.getItem(SAVED) ?? STARTER,
        extensions: [
          keymap.of([
            { key: "Mod-Enter", run: runEditor, preventDefault: true },
            indentWithTab,
          ]),
          basicSetup,
          indentUnit.of("    "),
          EditorState.tabSize.of(4),
          minilang(),
          errorLine,
          theme,
          EditorView.contentAttributes.of({ "aria-label": "miniLang program" }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) localStorage.setItem(SAVED, update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;

    const shared = programFromHash(location.hash);
    if (shared) {
      decodeProgram(shared).then((code) => {
        if (code === null) return;
        editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
        setNotice("Loaded the program from the link.");
      });
    }
    return () => editor.destroy();
  }, [runEditor]);

  // Keep the newest output in view, unless the visitor has scrolled up to
  // read something: then leave the output where they put it.
  useEffect(() => {
    const box = outputBox.current;
    if (box && (atEnd.current || lines.length === 0)) {
      box.scrollTop = box.scrollHeight;
      autoTop.current = box.scrollTop;
      atEnd.current = true;
    }
  }, [lines]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  const stop = () => {
    queued.current = null;
    engine.current?.stop();
    addLines([{ text: "Stopped.", kind: "note" }]);
    setRun({ kind: "stopped" });
  };

  const loadExample = (name: string) => {
    const chosen = examples.find((e) => e.name === name);
    if (!chosen || !view.current) return;
    view.current.dispatch({ changes: { from: 0, to: view.current.state.doc.length, insert: chosen.code } });
    view.current.focus();
    setExample("");
    setNotice(`Loaded ${chosen.file}. Undo (${isMac ? "⌘" : "Ctrl"}+Z) brings back your program.`);
  };

  const share = async () => {
    if (!view.current) return;
    const encoded = await encodeProgram(view.current.state.doc.toString());
    const url = `${location.origin}${location.pathname}#code=${encoded}`;
    history.replaceState(null, "", `#code=${encoded}`);
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied. Anyone who opens it sees this program.");
    } catch {
      setNotice("The link is in the address bar: copy it from there.");
    }
  };

  // Open this program in the step-by-step view on the How it works page.
  const stepThrough = async () => {
    if (!view.current) return;
    const encoded = await encodeProgram(view.current.state.doc.toString());
    location.href = url(`/how-it-works#code=${encoded}`);
  };

  const reset = () => {
    if (!view.current) return;
    view.current.dispatch({ changes: { from: 0, to: view.current.state.doc.length, insert: STARTER } });
    setNotice(`Back to the starting program. Undo (${isMac ? "⌘" : "Ctrl"}+Z) brings back yours.`);
  };

  const running = run.kind === "running";
  const shortcut = isMac ? "⌘ Enter" : "Ctrl Enter";

  let statusText: string;
  if (status === "failed") statusText = "Python could not load. Check your connection, then reload the page.";
  else if (running && status === "loading") statusText = "Loading Python, then running…";
  else if (running) statusText = "Running…";
  else if (status === "loading" && run.kind === "stopped") statusText = "Stopped. Restarting Python…";
  else if (status === "loading") statusText = "Loading Python. The first visit downloads about 5 MB; after that it is instant.";
  else if (run.kind === "finished") statusText = `Finished in ${formatMs(run.ms)}.`;
  else if (run.kind === "error") statusText = run.line ? `Stopped with an error on line ${run.line}.` : "Stopped with an error.";
  else if (run.kind === "stopped") statusText = "Stopped.";
  else statusText = `Ready. Press Run or ${shortcut}.`;

  // What a screen reader says when a run ends: the result, without having to
  // go and read the output.
  let announcement = "";
  if (!running && (run.kind === "finished" || run.kind === "error")) {
    const printed = lines.filter((line) => line.kind === "out");
    const count = printed.length + dropped;
    const last = printed.length ? `The last line is: ${printed[printed.length - 1].text}` : "";
    if (run.kind === "error") {
      const error = lines.find((line) => line.kind === "error")?.text ?? "Stopped with an error.";
      announcement = `${error}. ${count ? `Before that it printed ${count} line${count === 1 ? "" : "s"}.` : ""}`;
    } else {
      announcement = `${statusText} It printed ${count || "no"} line${count === 1 ? "" : "s"}. ${last}`;
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {running ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-semibold text-paper transition hover:-translate-y-0.5"
          >
            <span className="size-2.5 rounded-[2px] bg-current" aria-hidden="true" />
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={runEditor}
            disabled={status === "failed"}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-accent-ink shadow-[0_6px_20px_-8px_var(--accent)] transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            <svg className="size-3.5" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              <path d="M3 1.5v9l7.5-4.5z" />
            </svg>
            Run
            <kbd className="ml-1 hidden rounded-md bg-black/10 px-1.5 py-0.5 font-mono text-[0.7rem] font-medium sm:inline">{shortcut}</kbd>
          </button>
        )}

        <label className="sr-only" htmlFor="example-picker">Load a sample program</label>
        <select
          id="example-picker"
          value={example}
          onChange={(e) => loadExample(e.target.value)}
          className="rounded-full border border-line bg-card px-4 py-2.5 text-sm font-medium text-ink transition hover:border-ink-3"
        >
          <option value="" disabled>Sample programs…</option>
          {examples.map((e) => (
            <option key={e.name} value={e.name}>{e.file}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={share}
          className="rounded-full border border-line bg-card px-4 py-2.5 text-sm font-medium transition hover:border-ink-3"
        >
          Share
        </button>
        <button
          type="button"
          onClick={stepThrough}
          className="rounded-full border border-line bg-card px-4 py-2.5 text-sm font-medium transition hover:border-ink-3"
        >
          Step through
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-full px-3 py-2.5 text-sm font-medium text-ink-2 transition hover:text-ink"
        >
          Start over
        </button>

        <p role="status" aria-live="polite" className="ml-auto text-sm text-ink-2">
          {notice}
        </p>
      </div>

      {/* Editor and output */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="overflow-hidden rounded-2xl bg-code-bg shadow-lift ring-1 ring-black/5">
          <div className="flex items-center gap-3 border-b border-code-line bg-code-bar px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-code-line" />
              <span className="size-2.5 rounded-full bg-code-line" />
              <span className="size-2.5 rounded-full bg-code-line" />
            </span>
            <span className="font-mono text-xs text-code-muted">program.ml</span>
          </div>
          <div ref={editorHost} className="h-[26rem] lg:h-[34rem]" />
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl bg-code-bg shadow-lift ring-1 ring-black/5">
          <div className="flex items-center justify-between border-b border-code-line bg-code-bar px-4 py-2.5">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-code-muted">Output</span>
            {lines.length > 0 && !running && (
              <button
                type="button"
                onClick={() => setOutput({ lines: [], dropped: 0 })}
                className="font-mono text-xs text-code-muted hover:text-code-text"
              >
                clear
              </button>
            )}
          </div>
          <div
            ref={outputBox}
            onScroll={(e) => {
              const box = e.currentTarget;
              // Ignore the scroll the output did itself: more lines may have
              // arrived since, which would make it look as if the visitor
              // had scrolled up.
              if (Math.abs(box.scrollTop - autoTop.current) < 2) return;
              atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
            }}
            className="h-[16rem] overflow-auto [overflow-anchor:none] px-5 py-4 font-mono text-[0.875rem] leading-[1.7] lg:h-[34rem]"
            aria-label="Program output"
            tabIndex={0}
          >
            {dropped > 0 && (
              <p className="text-code-muted">… {dropped.toLocaleString()} earlier lines hidden, showing the last {MAX_LINES.toLocaleString()}</p>
            )}
            {lines.length === 0 && !running && (
              <p className="text-code-muted">What your program prints appears here.</p>
            )}
            <pre className="whitespace-pre-wrap break-words">
              {lines.map((line, i) => (
                <span
                  key={i}
                  className={
                    line.kind === "error" ? "block text-[#ff8f87]" : line.kind === "note" ? "block italic text-code-muted" : "block text-code-text"
                  }
                >
                  {line.text === "" ? " " : line.text}
                </span>
              ))}
            </pre>
          </div>
        </div>
      </div>

      {/* Status line */}
      <p className="flex items-center gap-2 text-sm text-ink-2">
        <span
          className={`size-2 shrink-0 rounded-full ${
            status === "failed" ? "bg-[#d64545]" : status === "loading" || running ? "animate-pulse bg-scan" : "bg-accent"
          }`}
          aria-hidden="true"
        />
        <span>{statusText}</span>
        <span className="sr-only" role="status">{announcement}</span>
        {loadError && <span className="text-ink-3">({loadError})</span>}
      </p>
    </div>
  );
}

function formatMs(ms: number) {
  return ms < 1000 ? `${Math.max(1, Math.round(ms))} ms` : `${(ms / 1000).toFixed(2)} s`;
}
