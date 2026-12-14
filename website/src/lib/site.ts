// Site-wide settings. Add a page to the navigation by adding it here.

export const site = {
  name: "miniLang",
  tagline: "A small programming language you can read from end to end.",
  description:
    "miniLang is a beginner-friendly programming language with its own scanner, compiler and virtual machine, written in Python and inspired by Crafting Interpreters.",
};

// A page's address with the site's base in front (the base is set in
// astro.config.mjs). Every link inside the site goes through this:
// url("/learn") is "/miniLang/learn", and url("/") is "/miniLang/".
const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
export const url = (path: string) => base + path;

export const nav = [
  { href: url("/learn"), label: "Learn" },
  { href: url("/reference"), label: "Reference" },
  { href: url("/how-it-works"), label: "How it works" },
  { href: url("/playground"), label: "Playground" },
  { href: url("/changelog"), label: "Changelog" },
];
