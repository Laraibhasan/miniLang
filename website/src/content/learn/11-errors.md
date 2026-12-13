---
title: When things go wrong
description: How to read an error message, and fix the most common mistakes.
order: 11
---

Everyone who writes programs makes mistakes, all the time. Programmers call
them **bugs**. The skill is not avoiding mistakes; it is finding them quickly.
miniLang helps by stopping at the first problem and saying what it is.

## Reading an error message

Every error message has the same shape:

```text
Error on line 4: there is no function called 'grete'
```

1. **The line number.** Start there. The mistake is usually on that line, or
   just before it.
2. **What went wrong.** Read it slowly: it often says exactly what to change.

In the playground, the line with the error is also marked in red.

## Mistakes miniLang finds before running

Some mistakes stop a program before it starts, because miniLang cannot make
sense of it. Nothing is printed, even from the lines before:

```minilang
print "This line is fine"
print (1 + 2
--- output
Error on line 2: expected ')'
```

A bracket was opened and never closed. The same happens with quotes:

```minilang
print "Hello
--- output
Error on line 1: the text starting here is never closed. Add a " at the end of it
```

and with blocks, where the error names the line of the `{` that is missing its
`}`:

```minilang
for i from 1 to 3 {
    print i

print "done"
--- output
Error on line 4: the '{' on line 1 is never closed
```

A typo in a function's name is found before running, too:

```minilang
func greet(name) {
    print "Hi " + name
}
grete("Ada")
--- output
Error on line 4: there is no function called 'grete'
```

## Mistakes found while running

Other mistakes can only be found while the program runs. The lines before them
have already run, so their output is shown:

```minilang
fruits = ["apple", "banana"]
print fruits[1]
print fruits[0]
--- output
apple
Error on line 3: lists start at 1 in miniLang, so the first item is fruits[1]
```

A typo in a variable's name looks like a variable that was never given a value:

```minilang
total = 10
print totl
--- output
Error on line 2: variable 'totl' does not have a value yet
```

## Mistakes miniLang cannot find

Some programs run without an error but do the wrong thing. miniLang cannot
know what you meant, only what you wrote. This program should print the
average of 4 and 8, which is 6:

```minilang
print 4 + 8 / 2
--- output
8
```

`/` comes before `+`, so this is 4 + 4. It needs brackets: `(4 + 8) / 2`.

When the output is wrong, these help:

- **Check the result by hand** for a small example, and compare.
- **Print the values** in the middle of the program, to see where they start to
  go wrong. Take the extra prints out afterwards.
- **Make the program smaller.** Remove lines until the problem disappears; the
  last line you removed is involved.

## Try it yourself

This program has two mistakes. Run it, fix the problem the error points to,
and run it again until it prints `Total: 6`.

```minilang
numbers = [1, 2, 3
total = 0
for n in numbers {
    total = totl + n
}
print "Total: " + total
--- output
Error on line 2: expected ',' or ']'
```

<details>
<summary>Show an answer</summary>

The list on line 1 needs its closing `]`. The error says line 2 because a list
can carry on over several lines, so miniLang only noticed something was wrong
when line 2 did not look like the next item. That is why it is worth looking
at the line before, too. The second mistake is `totl`, which should be `total`.

```minilang
numbers = [1, 2, 3]
total = 0
for n in numbers {
    total = total + n
}
print "Total: " + total
--- output
Total: 6
```

</details>
