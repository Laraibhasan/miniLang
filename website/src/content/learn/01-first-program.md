---
title: Your first program
description: Make the computer print something, and use it as a calculator.
order: 1
---

A program is a list of instructions for the computer, written in a language it
understands. Here is a whole program in miniLang. Press **Run** to try it.

```minilang title="hello.ml"
print "Hello, world!"
--- output
Hello, world!
```

`print` is a special word that tells miniLang to show something. Whatever comes
after it is shown in the **output**, the panel under the program.

Every example on these pages can be run like this. You can also press **Edit**
to change the program, then run your own version. Nothing you do can break
anything, and **Reset** puts the example back as it was.

## One instruction per line

A program can have many lines. miniLang runs them in order, from top to
bottom, one at a time.

```minilang
print "One"
print "Two"
print "Three"
--- output
One
Two
Three
```

Each instruction goes on its own line. There is nothing to put at the end of a
line: the end of the line is the end of the instruction.

## miniLang as a calculator

`print` can also show numbers, and the answers to sums.

```minilang
print 7
print 2 + 3
print 10 - 4
print 6 * 7
print 15 / 3
--- output
7
5
6
42
5
```

The computer uses `*` for times and `/` for divide, because they are easy to
type. Decimals are written with a dot: `2.5`.

```minilang
print 7 / 2
print 2.5 * 4
print 0.1 + 0.2
--- output
3.5
10
0.3
```

## Which part comes first

What do you think `2 + 3 * 4` gives? miniLang follows the same rule as maths:
`*` and `/` are worked out before `+` and `-`. So it is 2 + 12, not 5 × 4.
Brackets change the order, just as on paper.

```minilang
print 2 + 3 * 4
print (2 + 3) * 4
--- output
14
20
```

A minus sign in front of a number makes it negative: `-5`.

## Notes for people

A `#` starts a **comment**. miniLang ignores everything from the `#` to the
end of the line, so comments are notes for the people reading the program.

```minilang
# This program works out how many minutes are in a week.
print 60 * 24 * 7   # minutes in an hour, hours in a day, days in a week
--- output
10080
```

## When something is wrong

If miniLang cannot run a program, it stops and tells you why, and on which
line. Dividing by zero has no answer, so:

```minilang
print 10 / 2
print 10 / 0
print 10 / 5
--- output
5
Error on line 2: cannot divide by zero
```

Line 1 ran, line 2 stopped the program, and line 3 never ran. Error messages
are there to help: read them, and look at the line they point to.
[Lesson 11](/learn/errors) shows the most common ones.

## Try it yourself

Press **Edit** on the program below and change it to print how many seconds
there are in a day.

```minilang
print 60 * 60
--- output
3600
```

<details>
<summary>Show an answer</summary>

There are 60 seconds in a minute, 60 minutes in an hour, and 24 hours in a day:

```minilang
print 60 * 60 * 24
--- output
86400
```

</details>
