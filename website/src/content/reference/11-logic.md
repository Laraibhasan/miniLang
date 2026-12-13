---
title: and, or, not
description: Combine true and false values into one answer.
order: 11
group: Operators
---

| Operator  | Gives `true` when            |
| --------- | ---------------------------- |
| `a and b` | both `a` and `b` are `true`  |
| `a or b`  | `a` or `b`, or both, is `true` |
| `not a`   | `a` is `false`               |

```minilang
print true and false
print true or false
print not true
--- output
false
true
false
```

## Rules

- All three only accept `true` and `false`, and always give `true` or `false`.
- `not` comes before `and`, which comes before `or`. Comparisons come before
  all three, so `x > 0 and x < 10` needs no brackets. See
  [Order of operations](/reference/order).
- `not x == 5` means `not (x == 5)`.

```minilang
age = 15
member = true
print age < 18 and member
print age >= 65 or member
print not age == 15
print not member or age > 10 and age < 20
--- output
true
true
false
true
```

The last line is `(not member) or (age > 10 and age < 20)`.

## Only what is needed

`and` and `or` look at their left side first, and only work out the right side
if it can change the answer:

- `false and …` is always `false`, so the right side is skipped.
- `true or …` is always `true`, so the right side is skipped.

This makes it safe to check something before using it:

```minilang
items = []
if length(items) > 0 and items[1] == "milk" {
    print "milk first"
} else {
    print "no milk first"
}
--- output
no milk first
```

`items[1]` would be an error on an empty list, but it is never worked out.

## Errors

Each side must be `true` or `false`:

```minilang
print 1 and true
--- output
Error on line 1: 'and' needs true or false, not 1
```

```minilang
print false or "yes"
--- output
Error on line 1: 'or' needs true or false, not "yes"
```

```minilang
print not 0
--- output
Error on line 1: 'not' needs true or false, not 0
```
