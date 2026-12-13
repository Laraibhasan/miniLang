---
title: print
description: Show a value in the output.
order: 2
group: Basics
---

```syntax
print VALUE
```

`print` works out the value after it and shows it on a line of its own.

```minilang
print 42
print "Hello"
print 6 * 7 == 42
print [1, "two", true]
--- output
42
Hello
true
[1, "two", true]
```

## How each kind of value is printed

| Value         | Printed as                                    | Example                      |
| ------------- | --------------------------------------------- | ---------------------------- |
| whole number  | as written                                    | `print 7` shows `7`          |
| decimal       | the way a person writes it, with no `.0`      | `print 6 / 3` shows `2`      |
| text          | without its quotes                            | `print "hi"` shows `hi`      |
| true, false   | in lower case                                 | `print 1 < 2` shows `true`   |
| list          | in `[ ]`, with text items in quotes           | `print ["a", 1]` shows `["a", 1]` |

Decimals are rounded to 15 digits, which hides the tiny errors computers make
with decimals. They are never shown with an exponent:

```minilang
print 0.1 + 0.2
print 1 / 3
print 0.0000001
--- output
0.3
0.333333333333333
0.0000001
```

Text inside a list is shown in double quotes, or in single quotes if it
contains a double quote, so that each item is clear:

```minilang
print ["apple", 'say "hi"', "5", 5]
--- output
["apple", 'say "hi"', "5", 5]
```

## Rules

- `print` takes exactly one value. To show several, join them into text:
  `print "x is " + x`.
- Each `print` makes one line. To print an empty line, print empty text:
  `print ""`.
- Output appears as the program runs, so the lines before an error are shown.

## Errors

`print` needs a value after it:

```minilang
print
--- output
Error on line 1: expected a value, a name or '('
```

Two values need joining with `+`:

```minilang
print "Total:" 5
--- output
Error on line 1: expected an operator or the end of the line
```
