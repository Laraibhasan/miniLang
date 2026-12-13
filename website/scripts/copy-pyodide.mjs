// Copy the Pyodide files the playground needs into public/pyodide, so the site
// serves them itself instead of loading them from another company's server.
// Runs automatically before "npm run dev" and "npm run build".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const from = path.join(site, "node_modules", "pyodide");
const to = path.join(site, "public", "pyodide");

const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

fs.mkdirSync(to, { recursive: true });
for (const file of files) {
  const source = path.join(from, file);
  const target = path.join(to, file);
  const same =
    fs.existsSync(target) && fs.statSync(target).size === fs.statSync(source).size &&
    fs.statSync(target).mtimeMs >= fs.statSync(source).mtimeMs;
  if (!same) fs.copyFileSync(source, target);
}
const version = JSON.parse(fs.readFileSync(path.join(from, "package.json"), "utf8")).version;
console.log(`Pyodide ${version} is in public/pyodide`);
