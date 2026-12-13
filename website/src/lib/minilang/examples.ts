// The sample programs, read straight from language/examples at build time.
// Adding a .ml file there adds it to the playground's menu.

const files = import.meta.glob("../../../../language/examples/*.ml", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// The order the menu shows them in; any others follow alphabetically.
const ORDER = ["hello", "variables", "loops", "booleans", "strings", "lists", "functions", "test"];

export interface Example {
  name: string; // file name without .ml
  file: string; // file name with .ml
  code: string;
}

export const examples: Example[] = Object.entries(files)
  .map(([path, code]) => {
    const file = path.split("/").pop()!;
    return { name: file.replace(/\.ml$/, ""), file, code: code.replace(/^﻿/, "") };
  })
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.name), ib = ORDER.indexOf(b.name);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.name.localeCompare(b.name);
  });

// What a first-time visitor sees in the editor.
export const STARTER = `# Welcome to miniLang! Press Run (or Ctrl+Enter).
names = ["Ada", "Alan", "Grace"]

func greet(name) {
    return "Hello, " + name + "!"
}

for name in names {
    print greet(name)
}

print "Total: " + length(names)
`;
