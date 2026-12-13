// A small miniLang highlighter for code shown on the site.
// The word lists mirror KEYWORDS in language/scanner.py and the built-in
// functions in language/compiler.py: update them together.

export const KEYWORDS = new Set([
  "print", "if", "else", "while", "for", "from", "to", "step", "in",
  "func", "return", "true", "false", "and", "or", "not",
]);

export const BUILTINS = new Set(["length", "add", "remove"]);

export type TokenKind = "keyword" | "builtin" | "string" | "number" | "comment" | "op" | "name" | "space";

export interface Piece {
  kind: TokenKind;
  text: string;
}

const PATTERN =
  /(#[^\n]*)|("[^"\n]*"?|'[^'\n]*'?)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(==|!=|<=|>=|[+\-*/()=<>{}[\],])|(\s+)|(.)/g;

export function tokenize(source: string): Piece[] {
  const pieces: Piece[] = [];
  for (const m of source.matchAll(PATTERN)) {
    const [text, comment, str, num, word, op] = m;
    let kind: TokenKind;
    if (comment) kind = "comment";
    else if (str) kind = "string";
    else if (num) kind = "number";
    else if (word) kind = KEYWORDS.has(word) ? "keyword" : BUILTINS.has(word) ? "builtin" : "name";
    else if (op) kind = "op";
    else if (/^\s+$/.test(text)) kind = "space";
    else kind = "name";
    pieces.push({ kind, text });
  }
  return pieces;
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Returns HTML with each token wrapped in a span.tok-* element. */
export function highlight(source: string): string {
  return tokenize(source)
    .map(({ kind, text }) => (kind === "space" ? escape(text) : `<span class="tok-${kind}">${escape(text)}</span>`))
    .join("");
}
