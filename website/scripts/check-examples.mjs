// Runs every miniLang example in the Learn, Reference and Changelog pages, and
// fails if any prints something different from what its page says.
//
// It also takes each example through the step-by-step view of the How it
// works page (trace() in runner.py), and fails if the steps print something
// different, or use an instruction that lib/minilang/instructions.ts does not
// describe.
//
//     npm run check:examples        (also runs before every "npm run build")
//
// It reads the pages with the same Markdown parser as the site, and runs the
// examples in Pyodide with the same runner.py as the playground, so it checks
// exactly what visitors will see. See src/lib/markdown/examples.mjs for how an
// example is written.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";
import { markdownToHtml } from "satteri";
import { BLOCK_LANGS, OUTPUT_MARK, parseExample } from "../src/lib/markdown/examples.mjs";
import { INSTRUCTIONS } from "../src/lib/minilang/instructions.ts";

const site = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const language = path.join(site, "..", "language");
const contentDir = path.join(site, "src", "content");

const red = (s) => `\x1b[31m${s}\x1b[0m`;
const green = (s) => `\x1b[32m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

function markdownFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(full);
    return entry.name.endsWith(".md") ? [full] : [];
  });
}

/** Every code block in a page, found by the site's own Markdown parser. */
function codeBlocks(file) {
  const source = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  // Frontmatter (between --- lines at the top) is not Markdown: blank it out,
  // keeping its lines so that line numbers still match the file.
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, (front) => front.replace(/[^\n]/g, ""));
  const blocks = [];
  markdownToHtml(body, {
    mdastPlugins: [
      {
        name: "collect-code",
        code(node) {
          blocks.push({ lang: node.lang ?? "", value: node.value, line: 0 });
        },
      },
    ],
  });
  // The parser does not give line numbers, but it finds the blocks in order:
  // match each one to the next opening fence in the file, for the messages.
  const lines = body.split("\n");
  let next = 0;
  for (const block of blocks) {
    while (next < lines.length && !/^ {0,3}(```|~~~)/.test(lines[next])) next++;
    block.line = next + 1;
    // Skip to the closing fence.
    const fence = (lines[next] ?? "").trim().slice(0, 3);
    next++;
    while (next < lines.length && !lines[next].trim().startsWith(fence)) next++;
    next++;
  }
  return blocks;
}

async function startMiniLang() {
  const pyodide = await loadPyodide();
  let printed = [];
  pyodide.setStdout({ batched: (line) => printed.push(line) });
  pyodide.setStderr({ batched: (line) => printed.push(line) });
  pyodide.FS.mkdirTree("/minilang");
  for (const name of ["scanner.py", "compiler.py", "vm.py", "main.py"]) {
    pyodide.FS.writeFile(`/minilang/${name}`, fs.readFileSync(path.join(language, name), "utf8"));
  }
  pyodide.runPython(fs.readFileSync(path.join(site, "src", "lib", "minilang", "runner.py"), "utf8"));
  const run = pyodide.globals.get("run");
  const trace = pyodide.globals.get("trace");
  return {
    run(code) {
      printed = [];
      const error = run(code);
      return error ? [...printed, error] : printed;
    },
    // What the step-by-step view would show it printing, and its instructions.
    trace(code) {
      const result = JSON.parse(trace(code));
      const lines = result.steps.filter((step) => step.printed !== null).map((step) => step.printed);
      if (result.error) lines.push(result.error.message);
      return { lines, ops: result.code.map((instruction) => instruction.op), cutShort: result.cutShort };
    },
  };
}

const started = performance.now();
const files = markdownFiles(contentDir).sort();
const miniLang = await startMiniLang();

const problems = [];
let examples = 0;

for (const file of files) {
  const where = (line) => `${path.relative(site, file).replace(/\\/g, "/")}:${line}`;
  for (const block of codeBlocks(file)) {
    if (!BLOCK_LANGS.includes(block.lang)) {
      problems.push({
        where: where(block.line),
        message: `a code block must be marked ${BLOCK_LANGS.join(", ")}, not "${block.lang || "nothing"}". Unmarked blocks would never be checked`,
      });
      continue;
    }
    if (block.lang !== "minilang") continue;
    examples++;
    const { code, output } = parseExample(block.value);
    if (output === null) {
      problems.push({ where: where(block.line), message: `this example has no "${OUTPUT_MARK}" line saying what it prints` });
      continue;
    }
    const same = (a, b) => a.length === b.length && a.every((line, i) => line === b[i]);
    const actual = miniLang.run(code);
    if (!same(actual, output)) {
      problems.push({ where: where(block.line), code, expected: output, actual });
      continue;
    }
    const traced = miniLang.trace(code);
    if (!traced.cutShort && !same(traced.lines, output)) {
      problems.push({ where: where(block.line), code, expected: output, actual: traced.lines, note: "the step-by-step view" });
    }
    for (const op of new Set(traced.ops)) {
      if (!INSTRUCTIONS[op]) {
        problems.push({ where: where(block.line), message: `the instruction ${op} has no description in src/lib/minilang/instructions.ts` });
      }
    }
  }
}

const seconds = ((performance.now() - started) / 1000).toFixed(1);

for (const problem of problems) {
  console.log(`\n${red("✗")} ${problem.where}`);
  if (problem.message) {
    console.log(`  ${problem.message}`);
    continue;
  }
  console.log(dim(problem.code.replace(/^/gm, "    ")));
  const width = Math.max(problem.expected.length, problem.actual.length);
  console.log(`  ${"the page says".padEnd(40)} ${problem.note ?? "miniLang"} prints`);
  for (let i = 0; i < width; i++) {
    const expected = problem.expected[i] ?? "";
    const actual = problem.actual[i] ?? "";
    const mark = expected === actual ? " " : red("≠");
    console.log(`${mark} ${JSON.stringify(expected).padEnd(40)} ${JSON.stringify(actual)}`);
  }
}

const summary = `${examples} examples in ${files.length} pages, ${seconds} s`;
if (problems.length) {
  console.log(`\n${red(`${problems.length} problem${problems.length === 1 ? "" : "s"}`)} (${summary}).`);
  console.log("Fix the page, or the language, so that the page says what miniLang really prints.");
  process.exit(1);
}
console.log(`${green("✓")} Every example prints what its page says (${summary}).`);
