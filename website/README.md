# miniLang website

The website for miniLang, built with Astro, React, MDX and Tailwind CSS.
The language itself lives in `../language`.

## Commands

Run these in this folder (Node.js 22.23.4 or newer):

| Command           | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm install`     | Install the dependencies (once)               |
| `npm run dev`     | Start the dev server at http://localhost:4321 |
| `npm run build`   | Check every example, then build the site into `dist/` |
| `npm run preview` | Serve the built site to check it              |
| `npm run check`   | Check the code for type errors                |
| `npm run check:examples` | Run every example in the Learn, Reference and Changelog pages |

## Where things are

```
src/
  styles/global.css     design tokens (colours, fonts), syntax colours, animations
  lib/site.ts           site name, description and the navigation links
  lib/highlight.ts      miniLang syntax highlighting (keep in step with scanner.py)
  layouts/BaseLayout    the page shell: header, footer, theme, page transitions
  components/           Header, Footer, Logo, ThemeToggle, CodeWindow, ...
  components/playground/Playground.tsx   the playground: editor, toolbar, output
  components/visualizer/Visualizer.tsx   How it works: step through a program
  lib/minilang/         running miniLang in the browser:
    worker.ts           background worker: loads Pyodide and the language files
    runner.py           the Python that runs a program inside Pyodide: run() and trace()
    client.ts           the page's side: start, run, trace, stop
    trace.ts            the shape of what trace() gives back (tokens, bytecode, steps)
    instructions.ts     every VM instruction in plain words, and the step sentences
    editor.ts           CodeMirror colours, suggestions, error-line and step-line markers
    examples.ts         the sample programs, read from ../language/examples
    share.ts            share links (the program is stored in the link)
  pages/                one file per page; the file name is the URL
    learn/, reference/  an index page, and [slug].astro for each Markdown page
  content/              the words of the Learn, Reference and Changelog pages
    learn/*.md          one file per lesson (01-first-program.md is /learn/first-program)
    reference/*.md      one file per feature
    changelog.md        the changelog
  content.config.ts     what each page's frontmatter must contain
  layouts/DocsLayout    the Learn and Reference page shell: sidebar, prev/next links
  lib/docs.ts           lists the Learn and Reference pages in order
  lib/markdown/         turns code blocks into runnable examples:
    examples.mjs        how an example is written (shared with the check script)
    minilang-blocks.mjs the Markdown plugin that builds the example panels
  lib/minilang/examples-client.ts   Run, Stop, Edit and Open in playground
  styles/docs.css       the look of the Markdown pages and the example panels
public/                 files served as they are (favicon)
public/pyodide/         Pyodide, copied from node_modules (not in git)
scripts/copy-pyodide.mjs  does that copy; runs before dev and build
scripts/check-examples.mjs  runs every example; runs before build
```

## How the playground runs miniLang

The playground runs the real `scanner.py`, `compiler.py`, `vm.py` and
`main.py`, imported straight from `../language` when the site is built, inside
Pyodide (Python for the browser). It runs in a background worker, so the page
never freezes; Stop ends the worker and starts a fresh one. Nothing is sent to
a server. Visitors download Pyodide (about 5 MB) the first time they open the
playground, and their browser keeps it after that.

Change the language and the playground changes with it: there is no second
copy. A new `.ml` file in `../language/examples` appears in the sample menu.

- **Add a page:** create `src/pages/name.astro` and add it to `nav` in `src/lib/site.ts`.
- **Change colours:** edit the variables at the top of `src/styles/global.css`.
  Each has a light and a dark value. The palette is Phosphor.
- **Add a keyword to the language:** add it to `KEYWORDS` in `src/lib/highlight.ts` too.
- **Animate something on scroll:** add `data-reveal` to it (and `style="--i:1"` to stagger).

## Writing Learn and Reference pages

Each page is a Markdown file in `src/content/learn` or `src/content/reference`,
with its title, description and position (`order`) at the top. Reference pages
also have a `group`, the sidebar heading they sit under. A new file appears in
the sidebar and in the next and previous links by itself.

A program is written in a code block marked `minilang`, followed by a line
`--- output` and exactly what it prints. If it stops with an error, the error is
the last line, written as the command line shows it:

    ```minilang
    print 10 / 2
    print 1 / 0
    --- output
    5
    Error on line 2: cannot divide by zero
    ```

On the page this becomes an example with Run, Edit and Open in playground.
`title="name.ml"` after `minilang` shows a file name. Two other kinds of code
block are allowed: `syntax`, the shape of a statement (coloured, never run),
and `text`, for anything else, such as terminal commands.

**Documentation that cannot go out of date.** `npm run check:examples` reads
every page with the same Markdown parser as the site, runs every example in
Pyodide with the same `runner.py` as the playground, and fails if any prints
something different from what its page says. It runs before every build, so a
page that is wrong, or a change to the language that makes a page wrong, stops
the build and says which example, on which line, printed what. It also refuses
code blocks that are not marked `minilang`, `syntax` or `text`, so a program
cannot slip in unchecked.

It also steps through every example the way the How it works page does: what
the steps print must match the page too, and every instruction the VM uses must
have an explanation in `instructions.ts`.

Two things on these pages are not checked: the `--trace` output on the
Running programs page (it is a `text` block), and code written inside
sentences, such as `x = 5`.

## How the How it works page steps through a program

`trace()` in `runner.py` runs the real scanner, compiler and VM once, with
`VM(record=True)`, which keeps a snapshot after every instruction: the
instruction, its line, the stack, the variables, the call depth and anything
printed. It sends back the tokens, the bytecode and the list of snapshots as
JSON, stopping after 5,000 steps. `Visualizer.tsx` then only moves through that
list, so stepping back is instant. The sentence for each step comes from
`explain()` in `instructions.ts`.

- **Add an instruction to the VM:** add it to `INSTRUCTIONS` in
  `src/lib/minilang/instructions.ts` too. The check script fails until you do.
- **Add an example to the menu:** add it to `PRESETS` in `Visualizer.tsx`.
