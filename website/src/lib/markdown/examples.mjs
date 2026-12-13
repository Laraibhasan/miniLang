// Runnable examples in the site's Markdown, shared by the page builder
// (minilang-blocks.mjs) and the check script (scripts/check-examples.mjs), so
// both read an example in exactly the same way.
//
// An example is a code block marked "minilang". The program comes first, then
// a line "--- output", then exactly what the program prints. If it stops with
// an error, the error is the last line, as the command line shows it:
//
//     ```minilang
//     print 10 / 2
//     print 1 / 0
//     --- output
//     5
//     Error on line 2: cannot divide by zero
//     ```
//
// Other code blocks: "syntax" shows the shape of a statement (coloured, never
// run), and "text" shows anything else, such as terminal commands.

export const OUTPUT_MARK = "--- output";

/** The kinds of code block the site accepts. The check script refuses others. */
export const BLOCK_LANGS = ["minilang", "syntax", "text"];

/**
 * Split an example into its program and its expected output.
 * output is null when the block has no "--- output" line.
 */
export function parseExample(value) {
  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  const mark = lines.findIndex((line) => line.trimEnd() === OUTPUT_MARK);
  if (mark < 0) return { code: lines.join("\n").trimEnd(), output: null };
  const output = lines.slice(mark + 1);
  while (output.length && output[output.length - 1] === "") output.pop();
  return { code: lines.slice(0, mark).join("\n").trimEnd(), output };
}

/** Is this output line an error message? */
export const isErrorLine = (line) => /^Error on line \d+: /.test(line);

/** Reads title="..." from a code block's info string, e.g. ```minilang title="greet.ml" */
export function blockTitle(meta) {
  const match = /title="([^"]*)"/.exec(meta ?? "");
  return match ? match[1] : null;
}
