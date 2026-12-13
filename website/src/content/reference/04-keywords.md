---
title: Keywords and symbols
description: Every special word and symbol in miniLang, in one place.
order: 4
group: Basics
---

## Keywords

These 16 words are part of the language. They cannot be used as the names of
variables, functions or inputs.

| Keyword                 | Used for                                    | Reference                          |
| ----------------------- | ------------------------------------------- | ---------------------------------- |
| `print`                 | showing a value                             | [print](/reference/print)          |
| `if`, `else`            | decisions                                   | [if and else](/reference/if)       |
| `while`                 | repeating while something is true           | [while](/reference/while)          |
| `for`, `from`, `to`, `step` | counting                                | [for](/reference/for)              |
| `in`                    | going through a list, with `for`            | [for … in](/reference/for-in)      |
| `func`, `return`        | functions                                   | [Functions](/reference/functions)  |
| `true`, `false`         | the two answers to a yes or no question     | [true and false](/reference/true-and-false) |
| `and`, `or`, `not`      | combining true and false                    | [and, or, not](/reference/logic)   |

## Built-in functions

These come with miniLang. A program cannot define a function with one of these
names.

| Function            | Does                                     |
| ------------------- | ---------------------------------------- |
| `length(x)`         | counts the items in a list, or the characters in text |
| `add(list, item)`   | puts an item at the end of a list        |
| `remove(list, n)`   | takes out item number n                  |

See [Built-in functions](/reference/built-ins).

## Symbols

| Symbol                       | Meaning                                  | Reference                          |
| ---------------------------- | ---------------------------------------- | ---------------------------------- |
| `+` `-` `*` `/`              | add (or join text), take away, times, divide | [Arithmetic](/reference/arithmetic) |
| `<` `>` `<=` `>=` `==` `!=`  | compare two values                       | [Comparisons](/reference/comparisons) |
| `=`                          | save a value in a variable               | [Variables](/reference/variables)  |
| `( )`                        | group a calculation, or call a function  | [Order of operations](/reference/order) |
| `{ }`                        | a block of statements                    | [Programs](/reference/programs#blocks) |
| `[ ]`                        | a list, or one item of a list            | [Lists](/reference/lists)          |
| `,`                          | separates list items and function inputs |                                    |
| `" "` `' '`                  | text                                     | [Text](/reference/text)            |
| `#`                          | a comment, to the end of the line        | [Programs](/reference/programs#comments) |

Any other character outside text and comments is an error, such as `%`, `;`,
`.` on its own, or `!` without `=`.
