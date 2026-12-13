---
title: Variables
description: Save a value under a name, and use it again later.
order: 3
group: Basics
---

```syntax
NAME = VALUE
```

`=` works out the value on the right, then saves it under the name on the left.
If the name already has a value, the new value replaces it.

```minilang
count = 1
print count
count = count + 1
print count
--- output
1
2
```

There is no separate step to create a variable: the first `=` creates it.

## Names

A name is one or more letters, digits and underscores (`_`), and does not start
with a digit. Capital letters make a difference: `Score` and `score` are two
names.

```minilang
player_1 = "Ada"
Player_1 = "Alan"
print player_1
--- output
Ada
```

The [keywords](/reference/keywords), such as `print`, `if` and `to`, are part of
the language and cannot be names. Neither can the names of the
[built-in functions](/reference/built-ins) when defining a function.

## A variable holds a value

The value is worked out once, when the line runs. Changing a variable later
does not change values that were worked out from it:

```minilang
price = 10
total = price * 3
price = 12
print total
--- output
30
```

Saving a list makes a copy of it, so two variables never share one list. See
[Lists](/reference/lists#copies).

## Inside functions

A variable saved inside a function belongs to that call of the function, and
disappears when it returns. A function can read the variables of the main
program, but `=` inside it never changes them. See
[Functions](/reference/functions#variables).

## Errors

Using a variable before it has a value:

```minilang
print score
--- output
Error on line 1: variable 'score' does not have a value yet
```

Using a keyword as a name:

```minilang
to = 5
--- output
Error on line 1: 'to' is a special word in miniLang, so it cannot be used as a name
```

Forgetting the `=`, or putting the name on the wrong side:

```minilang
x 5
--- output
Error on line 1: expected '=' or '(' after 'x'
```

```minilang
5 = x
--- output
Error on line 1: expected a statement, such as 'print x' or 'x = 5'
```
