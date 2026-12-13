---
title: Running programs
description: Run miniLang in the playground or on your own computer, and watch it work with --trace.
order: 20
group: Running programs
---

## In the browser

The quickest way to run miniLang is the [playground](/playground), or the **Run**
button on any example on this site. They run the real miniLang, the same
Python files as the command line, inside your browser. Nothing you write is
sent anywhere.

## On your own computer

miniLang is written in Python, so it needs [Python](https://www.python.org/)
3 installed. Save a program in a file ending in `.ml`, then run it from the
`language` folder of the project:

```text
python main.py hello.ml
```

On Windows, `mini.bat` saves some typing. In PowerShell:

```text
.\mini hello.ml
```

In Git Bash, `./mini.bat hello.ml` works, or run
`alias mini="$PWD/mini.bat"` once in each new terminal to type `mini hello.ml`.

If something is wrong with the command itself, miniLang says how to use it:

```text
How to use: mini FILE.ml [--trace]
Cannot open nothere.ml: No such file or directory
```

Files are read as UTF-8 text, so letters such as é and symbols such as × work
inside text. To stop a program that never ends, press Ctrl+C.

## Watching it work: --trace

Add `--trace` to see every instruction the virtual machine runs, with the
stack and the variables after each one:

```text
mini program.ml --trace
```

For this program:

```minilang title="program.ml"
x = 2
print x * 3
--- output
6
```

the trace shows:

```text
      0  PUSH 2               stack: [2]
      1  STORE x              stack: []  variables: {x: 2}
      2  LOAD x               stack: [2]  variables: {x: 2}
      3  PUSH 3               stack: [2, 3]  variables: {x: 2}
      4  MUL                  stack: [6]  variables: {x: 2}
6
      5  PRINT                stack: []  variables: {x: 2}
```

The `6` is the program's own output, printed by `PRINT` before its trace line.
[How it works](/how-it-works) explains what these instructions are, and how
miniLang turns a program into them.

## Checking that miniLang works

The `language` folder has a set of automatic tests. They run every sample
program, hundreds of small programs that each test one feature or error
message, and hundreds of random calculations checked against Python:

```text
python tests.py
```

It ends with a line such as `747 of 747 tests passed`.
