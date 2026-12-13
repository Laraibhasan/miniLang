// CodeMirror support for miniLang: syntax colours, word suggestions, an
// error-line marker and a theme that matches the site's code panels.
import { autocompletion, completeFromList } from "@codemirror/autocomplete";
import { HighlightStyle, StreamLanguage, syntaxHighlighting } from "@codemirror/language";
import { StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin, type DecorationSet } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { BUILTINS, KEYWORDS } from "../highlight";

// The same word lists as the rest of the site (and as scanner.py).
const minilangMode = StreamLanguage.define<null>({
  name: "minilang",
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match("#")) {
      stream.skipToEnd();
      return "comment";
    }
    const quote = stream.peek();
    if (quote === '"' || quote === "'") {
      stream.next();
      while (!stream.eol()) if (stream.next() === quote) break;
      return "string";
    }
    if (stream.match(/^\d+(\.\d+)?/)) return "number";
    const word = stream.match(/^[A-Za-z_]\w*/) as RegExpMatchArray | null;
    if (word) {
      if (KEYWORDS.has(word[0])) return "keyword";
      if (BUILTINS.has(word[0])) return "standard";
      return "variableName";
    }
    if (stream.match(/^(==|!=|<=|>=|[+\-*/=<>])/)) return "operator";
    stream.next();
    return "punctuation";
  },
  tokenTable: { standard: tags.standard(tags.variableName) },
  languageData: { commentTokens: { line: "#" } },
});

const colours = HighlightStyle.define([
  { tag: tags.keyword, color: "var(--tok-keyword)", fontWeight: "600" },
  { tag: tags.string, color: "var(--tok-string)" },
  { tag: tags.number, color: "var(--tok-number)" },
  { tag: tags.comment, color: "var(--tok-comment)", fontStyle: "italic" },
  { tag: tags.operator, color: "var(--tok-op)" },
  { tag: tags.punctuation, color: "var(--tok-op)" },
  { tag: tags.standard(tags.variableName), color: "var(--tok-builtin)" },
  { tag: tags.variableName, color: "var(--code-text)" },
]);

const suggestions = completeFromList([
  ...[...KEYWORDS].map((label) => ({ label, type: "keyword" })),
  ...[...BUILTINS].map((label) => ({ label, type: "function", apply: label + "(" })),
]);

export function minilang() {
  return [minilangMode, syntaxHighlighting(colours), autocompletion({ override: [suggestions] })];
}

// Marks the line an error came from.
export const setErrorLine = StateEffect.define<number | null>();

export const errorLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) return Decoration.none; // editing clears it
    for (const effect of transaction.effects) {
      if (effect.is(setErrorLine)) {
        const line = effect.value;
        if (line === null || line < 1 || line > transaction.state.doc.lines) return Decoration.none;
        const from = transaction.state.doc.line(line).from;
        return Decoration.set([Decoration.line({ class: "cm-error-line" }).range(from)]);
      }
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

// Marks the line the step-by-step view is on (How it works page).
export const setStepLine = StateEffect.define<number | null>();

export const stepLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    if (transaction.docChanged) return Decoration.none;
    for (const effect of transaction.effects) {
      if (effect.is(setStepLine)) {
        const line = effect.value;
        if (line === null || line < 1 || line > transaction.state.doc.lines) return Decoration.none;
        const from = transaction.state.doc.line(line).from;
        return Decoration.set([Decoration.line({ class: "cm-step-line" }).range(from)]);
      }
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

// In the editor, Tab indents, so it cannot also move to the next control. The
// way out (Escape, then Tab) is told to screen readers, and shown while the
// editor has focus from the keyboard (with an outline, so the focus can be
// seen). Clicking into the editor shows neither.
let hints = 0;
let pointerAt = 0;
if (typeof document !== "undefined") document.addEventListener("pointerdown", () => (pointerAt = Date.now()), true);
const keyboardHint = ViewPlugin.define((view) => {
  const hint = document.createElement("span");
  hint.id = `cm-keyboard-hint-${++hints}`;
  hint.className = "cm-keyboard-hint";
  hint.setAttribute("aria-hidden", "true"); // read through aria-describedby instead
  hint.textContent = "Tab indents. To leave the editor, press Esc, then Tab.";
  view.dom.appendChild(hint);
  view.contentDOM.setAttribute("aria-describedby", hint.id);
  // A data attribute, because CodeMirror rewrites the editor's class list.
  const onFocus = () => view.dom.toggleAttribute("data-keyboard-focus", Date.now() - pointerAt > 500);
  const onBlur = () => view.dom.removeAttribute("data-keyboard-focus");
  view.contentDOM.addEventListener("focus", onFocus);
  view.contentDOM.addEventListener("blur", onBlur);
  return {
    destroy: () => {
      hint.remove();
      view.contentDOM.removeEventListener("focus", onFocus);
      view.contentDOM.removeEventListener("blur", onBlur);
    },
  };
});

const look = EditorView.theme(
  {
    "&": { backgroundColor: "var(--code-bg)", color: "var(--code-text)", fontSize: "14px", height: "100%" },
    ".cm-scroller": {
      fontFamily: '"JetBrains Mono Variable", ui-monospace, "Cascadia Code", monospace',
      lineHeight: "1.7",
      fontVariantLigatures: "none",
    },
    ".cm-content": { padding: "14px 0", caretColor: "var(--accent)" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--tok-keyword)", borderLeftWidth: "2px" },
    ".cm-gutters": { backgroundColor: "var(--code-bg)", color: "var(--code-muted)", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 16px", color: "var(--code-ln)" },
    ".cm-activeLine": { backgroundColor: "rgb(255 255 255 / 0.035)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--code-text)" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection": {
      backgroundColor: "rgb(110 245 154 / 0.22) !important",
    },
    ".cm-matchingBracket": { backgroundColor: "rgb(255 255 255 / 0.12)", outline: "none" },
    ".cm-step-line": { backgroundColor: "rgb(90 216 234 / 0.14)", boxShadow: "inset 3px 0 0 #5ad8ea" },
    ".cm-error-line": { backgroundColor: "rgb(255 120 110 / 0.16)", boxShadow: "inset 3px 0 0 #ff7a6e" },
    ".cm-tooltip": { backgroundColor: "var(--code-bar)", border: "1px solid var(--code-line)", color: "var(--code-text)" },
    ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--code-line)", color: "var(--code-text)" },
    "&.cm-focused": { outline: "none" },
    "&.cm-focused[data-keyboard-focus]": { outline: "2px solid var(--accent)", outlineOffset: "-2px" },
    ".cm-keyboard-hint": {
      display: "none",
      position: "absolute",
      right: "10px",
      bottom: "8px",
      zIndex: "5",
      padding: "2px 8px",
      borderRadius: "999px",
      backgroundColor: "var(--code-bar)",
      border: "1px solid var(--code-line)",
      color: "var(--code-muted)",
      fontSize: "11px",
      pointerEvents: "none",
    },
    "&.cm-focused[data-keyboard-focus] .cm-keyboard-hint": { display: "block" },
  },
  { dark: true },
);

export const theme = [look, keyboardHint];
