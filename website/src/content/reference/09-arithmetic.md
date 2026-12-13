---
title: Arithmetic
description: Adding, taking away, multiplying and dividing, and the minus sign.
order: 9
group: Operators
---

| Operator | Does        | Example   | Gives |
| -------- | ----------- | --------- | ----- |
| `+`      | add         | `7 + 2`   | `9`   |
| `-`      | take away   | `7 - 2`   | `5`   |
| `*`      | multiply    | `7 * 2`   | `14`  |
| `/`      | divide      | `7 / 2`   | `3.5` |
| `-` (in front) | negative | `-7`   | `-7`  |

```minilang
print 7 + 2
print 7 - 2
print 7 * 2
print 7 / 2
print -(7 + 2)
--- output
9
5
14
3.5
-9
```

## Rules

- `*` and `/` are worked out before `+` and `-`. Brackets change the order.
  See [Order of operations](/reference/order).
- Operators of the same kind work from left to right: `10 - 4 - 3` is
  `(10 - 4) - 3`, which is 3.
- `/` always gives the exact answer, which may be a decimal. There is no
  separate whole-number division.
- A minus sign in front of a value makes it negative. It can go in front of
  anything that gives a number: `-x`, `-(a + b)`, `2 * -3`.
- `+` also joins text. If either side is text, both are joined as text. See
  [Text](/reference/text#joining-with-).

```minilang
print 10 - 4 - 3
print 100 / 10 / 5
print 2 * -3
print 10 - -4
--- output
3
2
-6
14
```

There is no operator for powers or remainders. A loop can do both:

```minilang
result = 1
for i from 1 to 10 {
    result = result * 2
}
print result
--- output
1024
```

## Errors

Dividing by zero:

```minilang
print 10 / 0
--- output
Error on line 1: cannot divide by zero
```

Anything but `+` with values that are not numbers:

```minilang
print [1, 2] - 1
--- output
Error on line 1: '-' needs two numbers, not [1, 2] and 1
```

```minilang
name = "Ada"
print -name
--- output
Error on line 2: '-' needs a number, not "Ada"
```

`+` with neither side text, and not both numbers:

```minilang
print true + false
--- output
Error on line 1: '+' needs two numbers, not true and false
```
