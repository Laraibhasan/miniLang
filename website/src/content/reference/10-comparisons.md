---
title: Comparisons
description: Compare two values, and get true or false.
order: 10
group: Operators
---

| Operator | Asks                     | Works with                |
| -------- | ------------------------ | ------------------------- |
| `==`     | equal?                   | any two values            |
| `!=`     | not equal?               | any two values            |
| `<`      | less than?               | numbers                   |
| `>`      | more than?               | numbers                   |
| `<=`     | less than or equal?      | numbers                   |
| `>=`     | more than or equal?      | numbers                   |

Every comparison gives `true` or `false`.

```minilang
x = 7
print x == 7
print x != 7
print x < 10
print x >= 10
--- output
true
false
true
false
```

## What counts as equal

- Numbers are equal if they are the same number. Decimals are compared after
  rounding to 15 digits, so `0.1 + 0.2 == 0.3` is `true`.
- Text is equal if it has exactly the same characters, capital letters
  included.
- Lists are equal if they have equal items in the same order.
- Values of different kinds are never equal: `5 == "5"` and `1 == true` are
  `false`. This is not an error.

```minilang
print 0.1 + 0.2 == 0.3
print "Ada" == "ada"
print [1, [2, 3]] == [1, [2, 3]]
print 5 == "5"
--- output
true
false
true
false
```

## Order comparisons need numbers

`<`, `>`, `<=` and `>=` only compare numbers:

```minilang
print "apple" < "banana"
--- output
Error on line 1: '<' needs two numbers, not "apple" and "banana"
```

## One comparison at a time

A comparison cannot be followed by another, as in maths' `1 < x < 10`. Join
two comparisons with `and` instead:

```minilang
x = 5
print 1 < x and x < 10
--- output
true
```

```minilang
x = 5
print 1 < x < 10
--- output
Error on line 2: expected an operator or the end of the line
```

## = is not ==

`=` saves a value; `==` compares. Using `=` in a condition is an error:

```minilang
x = 5
if x = 5 {
    print "five"
}
--- output
Error on line 2: use '==' to compare two values
```
