---
title: Variables
description: Give a value a name, so you can use it again later.
order: 2
---

A **variable** is a name for a value. You make one with `=`: the name on the
left, the value on the right.

```minilang
age = 12
print age
print age + 1
--- output
12
13
```

`age = 12` does not print anything. It saves the number 12 under the name
`age`. After that, wherever the program says `age`, miniLang uses 12.

> **`=` is not "equals".** In miniLang, `=` means "save the value on the right
> under the name on the left". Comparing two values uses `==`, which comes in
> [lesson 4](/learn/true-and-false).

## Why names help

Names make a program easier to read, and easier to change. Compare these two
programs. They print the same thing, but only one explains itself.

```minilang
print 7 * 4
--- output
28
```

```minilang
width = 7
height = 4
area = width * height
print area
--- output
28
```

## Changing a variable

Saving a new value under a name that is already used replaces the old value.
The right side is worked out first, so a variable can use its own old value:

```minilang
score = 10
print score
score = score + 5
print score
--- output
10
15
```

Read `score = score + 5` as "take the score, add 5, and save the answer as the
new score". You will see this a lot in programs that count things.

## A variable keeps its value

A variable holds a value, not a calculation. Here, `area` is worked out once,
on line 3. Changing `width` afterwards does not change `area`:

```minilang
width = 7
height = 4
area = width * height
width = 100
print area
--- output
28
```

## Choosing names

A name is made of letters, digits and `_`, and starts with a letter or `_`.
Capital letters count: `Total` and `total` are two different names. Good names
say what the value is: `price`, `lives_left`, `total`.

A few words, such as `print` and `if`, are part of the language itself, so they
cannot be names. The [keywords](/reference/keywords) page lists them all.

## Using a name before it has a value

miniLang can only use a variable after a value has been saved in it. Here the
program uses `total` before saying what it is:

```minilang
print total
total = 5
--- output
Error on line 1: variable 'total' does not have a value yet
```

The fix is to put the line that saves the value first.

## Try it yourself

Change the program so it works out the price of 3 tickets instead of 2.

```minilang
ticket_price = 8
tickets = 2
print ticket_price * tickets
--- output
16
```

<details>
<summary>Show an answer</summary>

Only one line needs to change, because the price is used by name:

```minilang
ticket_price = 8
tickets = 3
print ticket_price * tickets
--- output
24
```

</details>
