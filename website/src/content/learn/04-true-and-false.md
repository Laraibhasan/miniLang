---
title: true and false
description: Ask questions about values, and get yes or no answers.
order: 4
---

Programs make decisions by asking questions such as "is the score more than
100?" The answer is always one of two values: `true` or `false`.

## Comparing values

These symbols compare two values:

| Symbol | Means                    | Example  | Answer  |
| ------ | ------------------------ | -------- | ------- |
| `<`    | is less than             | `3 < 5`  | `true`  |
| `>`    | is more than             | `3 > 5`  | `false` |
| `<=`   | is less than or equal to | `5 <= 5` | `true`  |
| `>=`   | is more than or equal to | `4 >= 5` | `false` |
| `==`   | is equal to              | `5 == 5` | `true`  |
| `!=`   | is not equal to          | `5 != 5` | `false` |

```minilang
age = 15
print age > 12
print age >= 18
print age == 15
--- output
true
false
true
```

`true` and `false` are values like numbers and text, so they can be saved in
variables too:

```minilang
is_raining = false
print is_raining
--- output
false
```

## and, or, not

Sometimes one question is not enough. Three words combine answers:

- `and` is `true` only if **both** sides are `true`
- `or` is `true` if **either** side is `true` (or both)
- `not` turns `true` into `false`, and `false` into `true`

```minilang
age = 25
print age >= 18 and age < 65
print age < 13 or age > 70
print not (age == 25)
--- output
true
false
false
```

Comparisons are worked out before `and`, `or` and `not`, so
`age >= 18 and age < 65` means what it says, with no brackets needed.

## Only true and false

`and`, `or` and `not` only work on `true` and `false`. A number is neither, so
using one is an error:

```minilang
print 1 and true
--- output
Error on line 1: 'and' needs true or false, not 1
```

Some languages treat 0 as false and other numbers as true. miniLang does not:
one rule with no exceptions is easier to learn, and it catches mistakes.

## Numbers and true are different things

`true` is not a number, so it cannot be added to one, and a number is never
equal to `true`:

```minilang
print 1 == true
print true + 1
--- output
false
Error on line 2: '+' needs two numbers, not true and 1
```

## Try it yourself

A ride is open to people who are at least 120 cm tall **and** at least 8 years
old. Change the program so it checks both.

```minilang
height = 125
age = 7
print height >= 120
--- output
true
```

<details>
<summary>Show an answer</summary>

```minilang
height = 125
age = 7
print height >= 120 and age >= 8
--- output
false
```

</details>
