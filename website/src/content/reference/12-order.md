---
title: Order of operations
description: Which part of a calculation is worked out first.
order: 12
group: Operators
---

When a line has several operators, miniLang works some out before others, just
as maths does with × before +. From first to last:

| Order | Operators                     | Example                        |
| ----- | ----------------------------- | ------------------------------ |
| 1     | `( )` brackets, function calls | `(1 + 2)`, `length(x)`        |
| 2     | `[ ]` an item of a list        | `fruits[1]`                   |
| 3     | `-` in front                   | `-x`                          |
| 4     | `*` `/`                        | `2 * 3`                       |
| 5     | `+` `-`                        | `2 + 3`                       |
| 6     | `<` `>` `<=` `>=` `==` `!=`    | `x < 10`                      |
| 7     | `not`                          | `not done`                    |
| 8     | `and`                          | `a and b`                     |
| 9     | `or`                           | `a or b`                      |

Operators on the same row work from left to right.

```minilang
print 1 + 2 * 3
print (1 + 2) * 3
print 2 * 3 - 4 / 2
print -2 * 3
--- output
7
9
4
-6
```

## Reading a long line

Bigger examples work the same way. This line:

```syntax
print 2 + 3 * 4 > 10 and not 1 == 2
```

is worked out as if it had these brackets:

```minilang
print ((2 + (3 * 4)) > 10) and (not (1 == 2))
--- output
true
```

## When in doubt, use brackets

Brackets never hurt, and they make a line easier to read. `(a + b) / 2` and
`a + (b / 2)` are very different, and brackets make it clear which one you
mean:

```minilang
a = 4
b = 8
print a + b / 2
print (a + b) / 2
--- output
8
6
```

There is a limit to how deeply brackets can go inside each other, but it is
far more than any program needs.
