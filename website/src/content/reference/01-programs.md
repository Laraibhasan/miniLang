---
title: Programs and comments
description: "How a program is laid out: lines, blocks, comments and spaces."
order: 1
group: Basics
---

A miniLang program is a text file, usually ending in `.ml`. miniLang runs it
from the first line to the last, one statement at a time.

```minilang title="hello.ml"
# My first program
name = "world"
print "Hello, " + name
--- output
Hello, world
```

## Statements and lines

Each statement goes on its own line, and the end of the line ends it. There
are no semicolons. There are seven kinds of statement:

| Statement                 | Example                     | Reference                              |
| ------------------------- | --------------------------- | -------------------------------------- |
| print a value             | `print x + 1`               | [print](/reference/print)              |
| save a value              | `x = 5`, `fruits[1] = "fig"` | [Variables](/reference/variables)     |
| decide                    | `if x > 0 { … }`            | [if and else](/reference/if)           |
| repeat                    | `while x < 10 { … }`        | [while](/reference/while)              |
| count, or go through a list | `for i from 1 to 10 { … }` | [for](/reference/for), [for … in](/reference/for-in) |
| define a function         | `func double(n) { … }`      | [Functions](/reference/functions)      |
| call a function, or give back a value | `greet("Ada")`, `return n * 2` | [Functions](/reference/functions) |

Blank lines are allowed anywhere, and ignored. Two things may carry on over
several lines: a block in `{ }`, and a list in `[ ]`.

## Blocks

A block is a group of statements in `{ }`. `if`, `while`, `for` and `func` each
take one. The `{` goes at the end of the line that starts the statement:

```minilang
for i from 1 to 2 {
    print "Line " + i
}
--- output
Line 1
Line 2
```

A `}` also ends a statement, so a short block fits on one line:

```minilang
x = 5
if x > 0 { print "positive" }
--- output
positive
```

Every `{` needs a matching `}`. The error names the line of the `{`:

```minilang
if true {
    print "never closed"
--- output
Error on line 2: the '{' on line 1 is never closed
```

## Comments

`#` starts a comment, which lasts to the end of the line. miniLang ignores it.
A comment can have a line to itself, or follow a statement:

```minilang
# Work out the area of a room.
width = 4      # metres
length = 3.5   # metres
print width * length
--- output
14
```

There are no comments that span several lines: start each line with `#`.

## Spaces

Spaces and tabs separate words, and are otherwise ignored, so `x=1+2` and
`x = 1 + 2` mean the same thing. Moving the lines of a block in by four spaces
is a convention that makes programs easier to read; miniLang does not require
it.

Characters that are not part of the language are an error, unless they are
inside text or a comment:

```minilang
print 5 % 2
--- output
Error on line 1: unexpected character '%'
```

## Only the first mistake

miniLang stops at the first mistake it finds. Some mistakes are found before
the program starts, and others only when it reaches them. See
[Error messages](/reference/errors).
