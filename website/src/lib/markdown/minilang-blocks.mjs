// A Markdown plugin (for Sätteri, Astro's Markdown processor) that turns code
// blocks into the site's code panels:
//
//   ```minilang   a runnable example: coloured code, its output, and buttons
//                 to run it, edit it and open it in the playground. The
//                 buttons are switched on by lib/minilang/examples-client.ts
//   ```syntax     the shape of a statement, coloured but never run
//   ```text       anything else, shown as it is
//
// The format of an example is described in examples.mjs.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineMdastPlugin } from "satteri";
import { highlight } from "../highlight.ts";
import { blockTitle, isErrorLine, parseExample } from "./examples.mjs";

// Astro keeps rendered Markdown between builds, and only renders it again when
// a page or the site's config changes, not when this plugin does. So the
// plugin carries a fingerprint of its own code (and the code it uses) in its
// options, which are part of the config: change the code, and every page is
// rendered again.
const version = createHash("sha256")
  .update(["minilang-blocks.mjs", "examples.mjs", "../highlight.ts"].map((f) => readFileSync(new URL(f, import.meta.url), "utf8")).join("\0"))
  .digest("hex")
  .slice(0, 16);

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function codeLines(code, colour, numbers) {
  return code
    .split("\n")
    .map((line, i) => {
      const number = numbers ? `<span class="ml-ln" aria-hidden="true">${i + 1}</span>` : "";
      return `<span class="ml-line">${number}<span>${(colour ? highlight(line) : escape(line)) || " "}</span></span>`;
    })
    .join("");
}

export function outputLines(lines) {
  if (lines.length === 0) return `<span class="ml-out-line ml-out-note">(prints nothing)</span>`;
  return lines
    .map((line) => {
      const kind = isErrorLine(line) ? " ml-out-error" : "";
      return `<span class="ml-out-line${kind}">${escape(line) || " "}</span>`;
    })
    .join("");
}

function example(value, meta, base) {
  const { code, output } = parseExample(value);
  const title = blockTitle(meta);
  const expected = output ?? [];
  // The buttons start hidden and appear once the page's script is running.
  return `<figure class="ml-panel ml-example not-prose" data-example data-code="${escape(code)}" data-expected="${escape(JSON.stringify(expected))}">
<div class="ml-bar">${bar(title ?? "")}<div class="ml-actions" data-actions hidden>
<button type="button" class="ml-btn" data-edit>Edit</button>
<a class="ml-btn" data-open href="${base}/playground"><span class="ml-wide">Open in playground</span><span class="ml-narrow">Playground</span></a>
<button type="button" class="ml-btn ml-run" data-run><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor"/></svg><span>Run</span></button>
</div></div>
<div class="ml-code" data-code-view><pre><code>${codeLines(code, true, true)}</code></pre></div>
<div class="ml-output"><div class="ml-output-head"><span>Output</span><span class="ml-status" data-status role="status" aria-live="polite"></span></div><pre data-output>${outputLines(expected)}</pre></div>
</figure>`;
}

// The left of a panel's top bar: three dots like an editor window, and the
// file name if the block has one.
const bar = (title) =>
  `<span class="ml-dots" aria-hidden="true"><span></span><span></span><span></span></span>` +
  (title ? `<figcaption class="ml-title">${escape(title)}</figcaption>` : "");

function staticBlock(value, colour, label) {
  return `<figure class="ml-panel not-prose">${label ? `<div class="ml-bar">${bar(label)}</div>` : ""}<div class="ml-code ml-plain"><pre><code>${codeLines(value.replace(/\s+$/, ""), colour, false)}</code></pre></div></figure>`;
}

// base is the site's address prefix (Astro's base, such as "/miniLang"). Links
// in the Markdown that start with "/", such as [for](/reference/for), get it
// in front, so the lessons can be written as if the site were at the root.
export const minilangBlocks = (base = "") => {
  base = base.replace(/\/+$/, "");
  return defineMdastPlugin({
  name: "minilang-blocks",
  options: { version, base },
  link(node, ctx) {
    if (base && node.url.startsWith("/") && !node.url.startsWith("//") && !node.url.startsWith(base + "/"))
      ctx.setProperty(node, "url", base + node.url);
  },
  code(node, ctx) {
    let html;
    if (node.lang === "minilang") html = example(node.value, node.meta, base);
    else if (node.lang === "syntax") html = staticBlock(node.value, true, blockTitle(node.meta) ?? "syntax");
    else html = staticBlock(node.value, false, blockTitle(node.meta));
    ctx.replaceNode(node, { type: "html", value: html });
  },
  });
};
