// The step-by-step view on the How it works page. Type a program and watch it
// go through miniLang's three stages: the scanner's tokens, the compiler's
// bytecode, and the virtual machine running it, one instruction at a time.
//
// The data comes from the real miniLang, running in the background worker:
// trace() in lib/minilang/runner.py takes the program through scanner.py,
// compiler.py and vm.py (with VM(record=True)) and returns every step.
import { indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { basicSetup } from "codemirror";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { MiniLang, type Status } from "../../lib/minilang/client";
import { errorLine, minilang, setErrorLine, setStepLine, stepLine, theme } from "../../lib/minilang/editor";
import { explain } from "../../lib/minilang/instructions";
import { decodeProgram, programFromHash } from "../../lib/minilang/share";
import type { Step, Token, Trace } from "../../lib/minilang/trace";

// Small programs that each show one idea. Every one runs in miniLang.
const PRESETS: { name: string; code: string }[] = [
  { name: "Arithmetic", code: "print 1 + 2 * 3\n" },
  { name: "Variables", code: "width = 7\nheight = 4\narea = width * height\nprint area\n" },
  { name: "if and else", code: 'age = 15\nif age >= 18 {\n    print "adult"\n} else {\n    print "young"\n}\n' },
  { name: "while loop", code: "n = 1\nwhile n <= 3 {\n    print n\n    n = n + 1\n}\n" },
  { name: "for loop", code: "for i from 1 to 3 {\n    print i * 10\n}\n" },
  { name: "and, or", code: "x = 5\nprint x > 0 and x < 10\nprint x < 0 and x > 10\n" },
  { name: "Text", code: 'name = "Ada"\nprint "Hello, " + name\n' },
  { name: "Lists", code: 'fruits = ["apple", "fig"]\nadd(fruits, "kiwi")\nfor fruit in fruits {\n    print fruit\n}\n' },
  { name: "A function", code: "func double(n) {\n    return n * 2\n}\n\nprint double(21)\n" },
  { name: "Recursion", code: "func factorial(n) {\n    if n <= 1 {\n        return 1\n    }\n    return n * factorial(n - 1)\n}\n\nprint factorial(3)\n" },
];

const SPEEDS = [
  { label: "Slow", perSecond: 1 },
  { label: "Normal", perSecond: 3 },
  { label: "Fast", perSecond: 10 },
  { label: "Very fast", perSecond: 40 },
];

export default function Visualizer() {
  const editorHost = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const engine = useRef<MiniLang | null>(null);
  const waiting = useRef<string | null>(null); // a program to trace once the worker is free
  const busy = useRef(false);

  const [status, setStatus] = useState<Status>("loading");
  const [trace, setTrace] = useState<Trace | null>(null);
  const [at, setAt] = useState(0); // how many steps have run
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [preset, setPreset] = useState("");
  // Goes up by one each time the visitor moves through the program. The
  // panels then follow the current step again, even if they were scrolled.
  const [followSignal, setFollowSignal] = useState(0);
  const controls = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [controlsHeight, setControlsHeight] = useState(140);

  // The panels fill the rest of the screen below the controls, so that on a
  // laptop or desktop everything can be seen at once.
  useEffect(() => {
    const el = controls.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setControlsHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Ask the worker for a trace. Only one at a time: while one is being made,
  // the newest request waits.
  const requestTrace = useCallback((code: string) => {
    if (busy.current || !engine.current?.trace(code)) {
      waiting.current = code;
      return;
    }
    busy.current = true;
  }, []);

  useEffect(() => {
    const ml = new MiniLang({
      status: (s) => {
        setStatus(s);
        if (s === "ready" && !busy.current && waiting.current !== null) {
          const code = waiting.current;
          waiting.current = null;
          if (ml.trace(code)) busy.current = true;
        }
      },
      output: () => {},
      done: () => {},
      traced: (json) => {
        busy.current = false;
        setTrace(JSON.parse(json) as Trace);
        setAt(0);
        setPlaying(false);
      },
    });
    engine.current = ml;
    return () => ml.dispose();
  }, []);

  // The editor. Changing the program traces it again after a short pause.
  useEffect(() => {
    if (!editorHost.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const editor = new EditorView({
      parent: editorHost.current,
      state: EditorState.create({
        doc: PRESETS[0].code,
        extensions: [
          keymap.of([indentWithTab]),
          basicSetup,
          indentUnit.of("    "),
          EditorState.tabSize.of(4),
          minilang(),
          errorLine,
          stepLine,
          theme,
          EditorView.contentAttributes.of({ "aria-label": "Program to step through" }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            clearTimeout(timer);
            timer = setTimeout(() => requestTrace(update.state.doc.toString()), 450);
          }),
        ],
      }),
    });
    view.current = editor;
    requestTrace(PRESETS[0].code);

    // A link from elsewhere on the site can bring a program: #code=...
    const shared = programFromHash(location.hash);
    if (shared) {
      decodeProgram(shared).then((code) => {
        if (code !== null) editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
      });
    }
    return () => {
      clearTimeout(timer);
      editor.destroy();
    };
  }, [requestTrace]);

  const steps = trace?.steps ?? [];
  const total = steps.length;
  const step: Step | null = at > 0 ? steps[at - 1] : null;
  const before = at > 1 ? steps[at - 2].stack : [];
  const next = at < total ? steps[at].position : null;
  const atEnd = at === total;
  const error = trace?.error ?? null;
  const showError = error !== null && (error.stage !== "vm" || atEnd);
  const line = showError ? null : (step?.line ?? null);

  const output = useMemo(() => steps.slice(0, at).filter((s) => s.printed !== null).map((s) => s.printed!), [steps, at]);
  const outputFollow = useFollow(output.length || null, followSignal, { align: "end" });

  // Mark the current line, or the line of the error, in the editor.
  useEffect(() => {
    view.current?.dispatch({
      effects: [setStepLine.of(line), setErrorLine.of(showError ? (error?.line ?? null) : null)],
    });
  }, [line, showError, error]);

  const editorFollow = useFollow(line, followSignal, {
    scroller: (box) => box.querySelector<HTMLElement>(".cm-scroller"),
    locate: (scroller) => {
      const editor = view.current;
      if (!editor || line === null || line > editor.state.doc.lines) return null;
      const block = editor.lineBlockAt(editor.state.doc.line(line).from);
      return { top: block.top + editor.documentTop - scroller.getBoundingClientRect().top + scroller.scrollTop, height: block.height };
    },
  });

  // Play: one step at a time, at the chosen speed.
  useEffect(() => {
    if (!playing) return;
    if (at >= total) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setAt((n) => Math.min(n + 1, total)), 1000 / SPEEDS[speed].perSecond);
    return () => clearTimeout(timer);
  }, [playing, at, total, speed]);

  // On a wide screen, scroll the page so the controls and all the panels are
  // on screen together, if they are not already.
  const bringIntoView = useCallback(() => {
    const grid = stage.current?.getBoundingClientRect();
    const bar = controls.current?.getBoundingClientRect();
    if (!grid || !bar || !matchMedia("(min-width: 1024px)").matches) return;
    if (grid.top >= bar.bottom - 1 && grid.bottom <= innerHeight + 1) return;
    const wrapperTop = controls.current!.parentElement!.getBoundingClientRect().top;
    window.scrollTo({ top: scrollY + wrapperTop - HEADER_HEIGHT, behavior: smooth() });
  }, []);

  // The visitor moved through the program: follow the current step again.
  const move = useCallback(() => {
    setFollowSignal((n) => n + 1);
    bringIntoView();
  }, [bringIntoView]);

  const go = useCallback((n: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(n, total)));
    move();
  }, [total, move]);

  // Arrow keys step back and forward, unless the focus is in the editor or a
  // control, or the visualizer is scrolled off the screen.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest(".cm-editor, input, select, textarea, button")) return;
      const grid = stage.current?.getBoundingClientRect();
      if (!grid || grid.bottom < 0 || grid.top > innerHeight) return;
      if (event.key === "ArrowRight") go(at + 1);
      else if (event.key === "ArrowLeft") go(at - 1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, go]);

  const loadPreset = (name: string) => {
    const chosen = PRESETS.find((p) => p.name === name);
    if (!chosen || !view.current) return;
    view.current.dispatch({ changes: { from: 0, to: view.current.state.doc.length, insert: chosen.code } });
    setPreset("");
  };

  let sentence: ReactNode;
  if (!trace) sentence = status === "failed" ? "Python could not load. Check your connection, then reload the page." : "Loading Python, the language miniLang is written in…";
  else if (showError) sentence = <span className="text-[#ff8f87]">{error!.message}</span>;
  else if (step) sentence = explain(step, before, next, trace.code, trace.functions);
  else if (total === 0) sentence = "This program has no instructions to run.";
  else sentence = "Nothing has run yet. Press Next, or the → key, to run the first instruction.";
  if (trace && atEnd && !showError && total > 0) {
    sentence = (
      <>
        {sentence}{" "}
        <strong className="text-code-text">{trace.cutShort ? `That is the first ${trace.maxSteps.toLocaleString()} steps: the program is longer, so it was cut short here.` : "The program has finished."}</strong>
      </>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-3">
        {/* Controls */}
        <div ref={controls} className="sticky top-16 z-20 -mx-2 rounded-2xl border border-line bg-paper/90 px-2 py-2 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Step through the program">
              <IconButton label="Back to the start" onClick={() => go(0)} disabled={!trace || at === 0}>
                <path d="M3 2v8M10 2 5 6l5 4z" />
              </IconButton>
              <IconButton label="Previous step" onClick={() => go(at - 1)} disabled={!trace || at === 0}>
                <path d="M8.5 2 4 6l4.5 4z" />
              </IconButton>
              <button
                type="button"
                onClick={() => {
                  if (atEnd) setAt(0); // Replay from the start
                  setPlaying(atEnd || !playing);
                  move();
                }}
                disabled={!trace || total === 0}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink transition hover:-translate-y-0.5 disabled:opacity-40"
              >
                <svg className="size-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                  {playing ? <path d="M2.5 2h2.5v8H2.5zM7 2h2.5v8H7z" /> : <path d="M3 1.5v9l7.5-4.5z" />}
                </svg>
                {playing ? "Pause" : atEnd && total > 0 ? "Replay" : "Play"}
              </button>
              <button
                type="button"
                onClick={() => go(at + 1)}
                disabled={!trace || atEnd}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-4 text-sm font-semibold transition hover:border-ink-3 disabled:opacity-40"
              >
                Next
                <svg className="size-3" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3.5 2 8 6l-4.5 4z" /></svg>
              </button>
              <IconButton label="Go to the end" onClick={() => go(total)} disabled={!trace || atEnd}>
                <path d="M9 2v8M2 2l5 4-5 4z" />
              </IconButton>
            </div>

            <label className="flex min-w-[10rem] flex-1 items-center gap-3 px-2">
              <span className="sr-only">Step</span>
              <input
                type="range"
                min={0}
                max={Math.max(total, 1)}
                value={at}
                aria-valuetext={`Step ${at} of ${total}`}
                disabled={!trace || total === 0}
                onChange={(e) => go(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
              <span className="shrink-0 font-mono text-xs tabular-nums text-ink-2">
                {at} / {total}
              </span>
            </label>

            <label className="flex items-center gap-2 text-sm text-ink-2">
              <span className="hidden sm:inline">Speed</span>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="rounded-full border border-line bg-card px-3 py-1.5 text-sm text-ink"
                aria-label="Speed"
              >
                {SPEEDS.map((s, i) => (
                  <option key={s.label} value={i}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>

          <p className="mt-2 min-h-[2.75rem] rounded-xl bg-code-bg lg:min-h-[4rem] px-4 py-2.5 font-mono text-[0.83rem] leading-relaxed text-code-text" aria-live={playing ? "off" : "polite"}>
            {step && !showError && (
              <span className="mr-2 rounded bg-compile/25 px-1.5 py-0.5 font-semibold text-[#c9b8ff]">{step.position} {step.instruction}</span>
            )}
            {sentence}
          </p>

          {/* On a narrow screen the panels are one below the other, so the
              stack and the output are repeated here, where they stay in view. */}
          <div className="mt-2 grid grid-cols-[3fr_2fr] gap-2 font-mono text-xs lg:hidden" aria-hidden="true">
            <p className="truncate rounded-lg bg-code-bg px-3 py-1.5 text-code-text">
              <span className="mr-1.5 text-code-muted">Stack</span>
              {step && step.stack.length > 0 ? (
                // The top comes first (highlighted, as in the panel), so a long
                // stack loses its bottom, not its top.
                [...step.stack].reverse().map((value, i) => (
                  <span key={i} className={i === 0 ? "rounded bg-[#5ad8ea]/20 px-1 text-[#5ad8ea]" : "ml-1.5 text-code-text/80"}>{value}</span>
                ))
              ) : (
                <span className="italic text-code-muted">empty</span>
              )}
            </p>
            <p className="truncate rounded-lg bg-code-bg px-3 py-1.5 text-[#7af5a0]">
              <span className="text-code-muted">Printed </span>
              {output.length > 0 ? output[output.length - 1] : <span className="italic text-code-muted">none</span>}
            </p>
          </div>
        </div>

        {/* The three stages */}
        <div
          ref={stage}
          className="grid gap-3 lg:h-[var(--stage-h)] lg:grid-cols-3"
          style={{ "--stage-h": `clamp(24rem, calc(100dvh - ${controlsHeight}px - ${HEADER_HEIGHT}px - 1.75rem), 46rem)` } as CSSProperties}
        >
          <div className="flex min-h-0 flex-col gap-3">
            <Panel
              number="0"
              title="Your program"
              file=".ml"
              tone="ink"
              className="h-72 lg:h-auto lg:flex-1"
              action={
                <>
                  <label className="sr-only" htmlFor="preset-picker">Load an example</label>
                  <select
                    id="preset-picker"
                    value={preset}
                    onChange={(e) => loadPreset(e.target.value)}
                    className="max-w-[9rem] rounded-full border border-code-line bg-code-bg px-2.5 py-1 text-xs text-code-text"
                  >
                    <option value="" disabled>Examples…</option>
                    {PRESETS.map((p) => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </>
              }
            >
              <FollowFrame follow={editorFollow} scroll={false}>
                <div ref={editorHost} className="h-full" />
              </FollowFrame>
            </Panel>
            <Panel number="1" title="Scanner" file="scanner.py" tone="scan" className="h-56 lg:h-[38%]">
              <Tokens trace={trace} line={line} signal={followSignal} />
            </Panel>
          </div>

          <Panel number="2" title="Compiler" file="compiler.py" tone="compile" className="h-[26rem] lg:h-auto">
            <Bytecode signal={followSignal} trace={trace} ran={showError ? null : (step?.position ?? null)} next={showError ? null : next} failed={showError && error?.stage === "vm" ? error.position : null} />
          </Panel>

          <div className="flex min-h-0 flex-col gap-3">
            <Panel
              number="3"
              title="Virtual machine"
              file="vm.py"
              tone="run"
              className="h-80 lg:h-auto lg:flex-1"
            >
              <Machine step={step} previous={at > 1 ? steps[at - 2] : null} signal={followSignal} />
            </Panel>
            <Panel number="" title="Output" tone="ink" className="h-32 lg:h-36">
              <FollowFrame follow={outputFollow} className="px-4 py-2 font-mono text-[0.83rem] leading-[1.6]">
                {output.length === 0 && <p className="italic text-code-muted">Nothing printed yet.</p>}
                {output.map((text, i) => (
                  <p
                    key={i}
                    data-current={i === output.length - 1 ? "" : undefined}
                    className={i === output.length - 1 && step?.printed !== null ? "text-[#7af5a0]" : "text-code-text"}
                  >
                    {text === "" ? " " : text}
                  </p>
                ))}
              </FollowFrame>
            </Panel>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-9 place-items-center rounded-full border border-line bg-card text-ink transition hover:border-ink-3 disabled:opacity-40"
    >
      <svg className="size-3" viewBox="0 0 12 12" fill="currentColor" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}

const TONES = {
  ink: "bg-code-line text-code-text",
  scan: "bg-[#f5c451]/20 text-[#f5c451]",
  compile: "bg-[#b9a2ff]/20 text-[#b9a2ff]",
  run: "bg-[#5ad8ea]/20 text-[#5ad8ea]",
};

function Panel({ number, title, file, tone, className = "", action, children }: {
  number: string; title: string; file?: string; tone: keyof typeof TONES; className?: string; action?: ReactNode; children: ReactNode;
}) {
  return (
    <section className={`flex min-h-0 flex-col overflow-hidden rounded-2xl bg-code-bg shadow-lift ring-1 ring-black/5 ${className}`} aria-label={title}>
      <header className="flex shrink-0 items-center gap-2.5 border-b border-code-line bg-code-bar px-3 py-2">
        {number && <span className={`grid size-6 place-items-center rounded-md font-mono text-xs font-bold ${TONES[tone]}`}>{number}</span>}
        <h2 className="font-display text-[0.95rem] font-bold tracking-normal text-code-text">{title}</h2>
        {file && <span className="font-mono text-[0.7rem] text-code-muted">{file}</span>}
        <span className="ml-auto">{action}</span>
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

const HEADER_HEIGHT = 64; // the site header, which stays at the top of the screen
const smooth = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

type Spot = { top: number; height: number };
type Follow = { box: RefObject<HTMLDivElement | null>; lost: boolean; resume: () => void };

/** Where the row marked data-current is, inside the scrolling box. */
function markedRow(scroller: HTMLElement): Spot | null {
  const row = scroller.querySelector<HTMLElement>("[data-current]");
  if (!row) return null;
  const rowBox = row.getBoundingClientRect();
  return { top: rowBox.top - scroller.getBoundingClientRect().top + scroller.scrollTop, height: rowBox.height };
}

/**
 * Keep the current step in view inside a scrolling panel, without moving the
 * page. If the visitor scrolls the panel themselves, it stops following, so it
 * never pulls them back while they read. It follows again when they move
 * through the program (signal changes) or press "Follow the current step".
 */
function useFollow(
  target: unknown,
  signal: number,
  { align = "middle", locate = markedRow, scroller: find }: {
    align?: "middle" | "end";
    locate?: (scroller: HTMLElement) => Spot | null;
    scroller?: (box: HTMLElement) => HTMLElement | null;
  } = {},
): Follow {
  const box = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  const scrollerOf = () => (box.current && find ? find(box.current) : box.current);

  // Notice the visitor scrolling: the wheel, a finger, the scroll bar, or keys.
  useEffect(() => {
    const el = scrollerOf();
    if (!el) return;
    const stop = () => {
      if (el.scrollHeight > el.clientHeight + 1) setFollowing(false);
    };
    const onPointer = (event: PointerEvent) => event.target === el && stop();
    const onKey = (event: KeyboardEvent) => event.target === el && SCROLL_KEYS.has(event.key) && stop();
    el.addEventListener("wheel", stop, { passive: true });
    el.addEventListener("touchmove", stop, { passive: true });
    el.addEventListener("pointerdown", onPointer);
    el.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("wheel", stop);
      el.removeEventListener("touchmove", stop);
      el.removeEventListener("pointerdown", onPointer);
      el.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => setFollowing(true), [signal]);

  useEffect(() => {
    const el = scrollerOf();
    if (!el || !following) return;
    const spot = locate(el);
    if (!spot) return;
    const height = el.clientHeight;
    if (align === "end") {
      if (spot.top + spot.height > el.scrollTop + height) el.scrollTo({ top: el.scrollHeight, behavior: smooth() });
      return;
    }
    // Scroll when the row comes near the top or bottom edge, and leave room
    // below it for what comes next. A row that is right out of view (after a
    // jump or a call) is shown at once rather than with a slow scroll.
    if (spot.top < el.scrollTop + height * 0.12 || spot.top + spot.height > el.scrollTop + height * 0.8) {
      const outOfView = spot.top + spot.height < el.scrollTop || spot.top > el.scrollTop + height;
      el.scrollTo({ top: Math.max(0, spot.top - height / 3), behavior: outOfView ? "auto" : smooth() });
    }
  }, [target, following, signal]);

  return { box, lost: !following && target !== null && target !== undefined, resume: () => setFollowing(true) };
}

/** A scrolling panel body that follows the current step (see useFollow). */
// fill: take the panel's whole height. Otherwise it is as tall as its
// content, up to the height its parent allows, and scrolls beyond that.
function FollowFrame({ follow, scroll = true, fill = true, className = "", children }: {
  follow: Follow; scroll?: boolean; fill?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <div className={fill ? "relative h-full" : "relative flex min-h-0 flex-col"}>
      {/* tabIndex: a keyboard user can move to the panel and scroll it with the arrow keys. */}
      <div
        ref={follow.box}
        tabIndex={scroll ? 0 : undefined}
        className={`${fill ? "h-full" : "min-h-0"} ${scroll ? "overflow-auto [overflow-anchor:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent" : ""} ${className}`}
      >
        {children}
      </div>
      {follow.lost && (
        <button
          type="button"
          onClick={follow.resume}
          className="absolute bottom-2 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 font-sans text-xs font-semibold text-accent-ink shadow-lift transition hover:-translate-y-0.5"
        >
          <svg className="size-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 1.5v8M2.5 6 6 9.5 9.5 6" /></svg>
          Follow the current step
        </button>
      )}
    </div>
  );
}

function Tokens({ trace, line, signal }: { trace: Trace | null; line: number | null; signal: number }) {
  const follow = useFollow(line, signal);
  const rows = useMemo(() => {
    const byLine = new Map<number, Token[]>();
    for (const token of trace?.tokens ?? []) {
      if (!byLine.has(token.line)) byLine.set(token.line, []);
      byLine.get(token.line)!.push(token);
    }
    return [...byLine.entries()];
  }, [trace]);
  const error = trace?.error?.stage === "scanner" ? trace.error : null;

  return (
    <FollowFrame follow={follow} className="px-2 py-2">
      {error && <p className="mx-2 mb-2 rounded-lg bg-[#ff8f87]/10 px-3 py-2 font-mono text-xs text-[#ff8f87]">The scanner stopped: {error.message}</p>}
      {rows.map(([number, tokens]) => (
        <div
          key={number}
          data-current={number === line ? "" : undefined}
          className={`flex gap-2 rounded-lg px-2 py-1 transition-colors ${number === line ? "bg-[#f5c451]/12 ring-1 ring-[#f5c451]/40" : ""}`}
        >
          <span className="w-5 shrink-0 pt-0.5 text-right font-mono text-[0.7rem] text-code-muted">{number}</span>
          <div className="flex flex-wrap gap-1">
            {tokens.map((token, i) => (
              <span
                key={i}
                className={`rounded-md border px-1.5 py-0.5 font-mono text-[0.72rem] ${
                  token.kind === "NEWLINE" || token.kind === "EOF" ? "border-code-line text-code-muted" : "border-[#f5c451]/25 bg-[#f5c451]/8 text-code-text"
                }`}
              >
                <span className={token.kind === "NEWLINE" || token.kind === "EOF" ? "" : "font-semibold text-[#f5c451]"}>{token.kind === "NEWLINE" ? "↵ NEWLINE" : token.kind}</span>
                {token.text !== null && <span className="ml-1">{token.text}</span>}
              </span>
            ))}
          </div>
        </div>
      ))}
    </FollowFrame>
  );
}

function Bytecode({ trace, ran, next, failed, signal }: { trace: Trace | null; ran: number | null; next: number | null; failed: number | null; signal: number }) {
  const follow = useFollow(failed ?? ran ?? next, signal);
  const starts = useMemo(() => {
    const names = new Map<number, string>();
    for (const [name, start] of Object.entries(trace?.functions ?? {})) names.set(start, name);
    return names;
  }, [trace]);

  if (trace?.error && trace.error.stage !== "vm") {
    return (
      <p className="m-3 rounded-lg bg-[#ff8f87]/10 px-3 py-2 font-mono text-xs text-[#ff8f87]">
        {trace.error.stage === "compiler" ? "The compiler stopped, so there is no bytecode: " : "The scanner stopped, so the compiler had nothing to read: "}
        {trace.error.message}
      </p>
    );
  }
  const code = trace?.code ?? [];
  const current = failed ?? ran ?? next;

  return (
    <FollowFrame follow={follow} className="py-2 font-mono text-[0.8rem]">
      {code.map((instruction, i) => {
        const state = i === failed ? "failed" : i === ran ? "ran" : i === next ? "next" : "";
        return (
          <div key={i}>
            {starts.has(i) && (
              <p className="mx-2 mt-2 border-t border-code-line px-2 pt-1.5 text-[0.7rem] text-code-muted">
                func <span className="text-[#93c5fd]">{starts.get(i)}</span> starts here
              </p>
            )}
            <div
              data-current={i === current ? "" : undefined}
              className={`mx-2 grid grid-cols-[2rem_1fr_auto] items-baseline gap-2 rounded-md px-2 py-[3px] ${
                state === "ran"
                  ? "bg-[#b9a2ff]/22 ring-1 ring-[#b9a2ff]/60"
                  : state === "failed"
                    ? "bg-[#ff8f87]/15 ring-1 ring-[#ff8f87]/60"
                    : state === "next"
                      ? "outline outline-1 outline-dashed outline-code-muted/50"
                      : ""
              }`}
            >
              <span className="text-right text-code-muted">{i}</span>
              <span className="truncate">
                <span className={state === "ran" ? "font-semibold text-code-text" : "font-semibold text-[#b9a2ff]"}>{instruction.op}</span>
                {instruction.arg !== null && <span className="ml-2 text-code-text">{instruction.arg}</span>}
              </span>
              <span className="text-[0.68rem] text-code-muted">
                {instruction.target !== null && <span className="mr-2 text-[#b9a2ff]/80">→ {instruction.target}</span>}
                line {instruction.line}
              </span>
            </div>
          </div>
        );
      })}
    </FollowFrame>
  );
}

function Machine({ step, previous, signal }: { step: Step | null; previous: Step | null; signal: number }) {
  const stack = step?.stack ?? [];
  const variables = Object.entries(step?.variables ?? {});
  const before = previous?.variables ?? {};
  // Only mark a variable as changed within the same function call: after a
  // CALL or RETURN the whole set of variables is a different one.
  const sameCall = step !== null && (previous === null || (previous.calls === step.calls && previous.function === step.function));
  const changedName = sameCall ? (variables.find(([name, value]) => before[name] !== value)?.[0] ?? null) : null;
  const follow = useFollow(changedName, signal);

  return (
    <div className="grid h-full grid-rows-[minmax(0,1fr)_auto]">
      <div className="flex min-h-0 flex-col px-4 pb-3 pt-2">
        <p className="flex justify-between gap-3 font-mono text-[0.68rem] text-code-muted">
          <span className="uppercase tracking-[0.16em]">Stack</span>
          <span>{step?.function ? `inside ${step.function} · ${step.calls} call${step.calls === 1 ? "" : "s"} deep` : "main program"}</span>
        </p>
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden pt-2">
          <ul className="flex flex-col-reverse gap-1.5" aria-label="Stack, top last">
            <AnimatePresence initial={false} mode="popLayout">
              {stack.map((value, i) => (
                <motion.li
                  key={`${i}:${value}`}
                  layout
                  initial={{ opacity: 0, y: -18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                  className={`truncate rounded-lg border px-3 py-1.5 text-center font-mono text-[0.85rem] ${
                    i === stack.length - 1 ? "border-[#5ad8ea]/60 bg-[#5ad8ea]/15 text-code-text" : "border-code-line bg-code-bar text-code-text/80"
                  }`}
                >
                  {value}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {stack.length === 0 && <p className="pb-1.5 text-center font-mono text-xs italic text-code-muted">empty</p>}
          <div className="mt-1.5 h-1 rounded-full bg-code-line" aria-hidden="true" />
        </div>
      </div>

      <div className="flex max-h-[45%] min-h-0 flex-col border-t border-code-line">
        <FollowFrame follow={follow} fill={false} className="px-4 py-2">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-code-muted">
          Variables{step?.function ? ` of ${step.function}` : ""}
        </p>
        {variables.length === 0 ? (
          <p className="py-1 font-mono text-xs italic text-code-muted">none yet</p>
        ) : (
          <table className="mt-1 w-full font-mono text-[0.8rem]">
            <tbody>
              {variables.map(([name, value]) => {
                const changed = sameCall && before[name] !== value;
                const hidden = name.includes(".");
                return (
                  <tr key={name} data-current={name === changedName ? "" : undefined} className={changed ? "bg-[#5ad8ea]/12" : ""}>
                    <td className={`whitespace-nowrap py-0.5 pl-1 pr-3 align-top ${hidden ? "text-code-muted" : "text-code-text"}`}>
                      {name}
                      {hidden && <span className="ml-1.5 text-[0.65rem]">hidden</span>}
                    </td>
                    <td className="break-all py-0.5 text-[#5ad8ea]">{value}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        </FollowFrame>
      </div>
    </div>
  );
}
