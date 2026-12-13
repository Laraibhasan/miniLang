---
title: true and false
description: The two answers to a yes or no question, and the strict rule for conditions.
order: 7
group: Values
---

`true` and `false` are values, like numbers and text. They are the answers to
yes or no questions, such as the [comparisons](/reference/comparisons).

```minilang
print 3 < 5
finished = false
print finished
print not finished
--- output
true
false
true
```

They are written and printed in lower case.

## Conditions must be true or false

`if`, `while`, `and`, `or` and `not` only accept `true` and `false`. Anything
else, including numbers, text and lists, is an error. Many languages treat 0,
empty text or an empty list as false; miniLang does not.

```minilang
count = 3
if count {
    print "some"
}
--- output
Error on line 2: a condition must be true or false, not 3
```

Write the question out in full instead:

```minilang
count = 3
if count > 0 {
    print "some"
}
--- output
some
```

The same goes for text and lists: ask `if name != ""` or
`if length(items) > 0`.

## true and false are not numbers

`true` is not 1, and `false` is not 0. Arithmetic with them is an error, and
they are never equal to a number:

```minilang
print true == 1
print false == 0
print true == true
--- output
false
false
true
```

```minilang
print true + 1
--- output
Error on line 1: '+' needs two numbers, not true and 1
```

```minilang
print -false
--- output
Error on line 1: '-' needs a number, not false
```

## Where they come from

- Writing `true` or `false`
- [Comparisons](/reference/comparisons): `<`, `>`, `<=`, `>=`, `==`, `!=`
- [and, or, not](/reference/logic), which always give `true` or `false`
- Functions that return them

```minilang
func is_teen(age) {
    return age >= 13 and age <= 19
}

print is_teen(15)
print is_teen(21)
--- output
true
false
```
