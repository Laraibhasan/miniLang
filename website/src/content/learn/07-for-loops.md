---
title: Counting with for
description: A shorter way to write a loop that counts.
order: 7
---

Counting loops are so common that miniLang has a shorter way to write them.
These two programs print the same numbers:

```minilang
i = 1
while i <= 5 {
    print i
    i = i + 1
}
--- output
1
2
3
4
5
```

```minilang
for i from 1 to 5 {
    print i
}
--- output
1
2
3
4
5
```

`for i from 1 to 5` runs the block once for each number from 1 to 5,
**including** both 1 and 5. Each time, the number is saved in `i`. You can use
any name instead of `i`; programmers often use `i` because it is short.

## Using the number

The block can do anything with `i`. Here is a times table:

```minilang
for i from 1 to 5 {
    print i + " × 7 = " + i * 7
}
--- output
1 × 7 = 7
2 × 7 = 14
3 × 7 = 21
4 × 7 = 28
5 × 7 = 35
```

`*` comes before `+`, so `i * 7` is worked out first, then joined to the text.

## Counting in steps

`step` sets how much is added each time. Without it, the step is 1.

```minilang
for i from 0 to 20 step 5 {
    print i
}
--- output
0
5
10
15
20
```

The loop stops before it would go past the end. With `step 4`, 1 to 10 gives
1, 5 and 9, because 13 would be too far.

## Counting down

A negative step counts down:

```minilang
for i from 3 to 1 step -1 {
    print i
}
print "Go!"
--- output
3
2
1
Go!
```

A `for` loop never counts down unless you ask it to. If you forget the step,
miniLang notices that the loop could never run, and says what to add:

```minilang
for i from 3 to 1 {
    print i
}
--- output
Error on line 1: this loop never runs, because 3 is bigger than 1. To count down, add a negative step: for i from 3 to 1 step -1
```

## The start and end can be calculations

Anything that gives a number can go after `from`, `to` and `step`, including
variables:

```minilang
n = 4
total = 0
for i from 1 to n {
    total = total + i
}
print "1 to " + n + " adds up to " + total
--- output
1 to 4 adds up to 10
```

## Which loop to use

Use `for` when you are counting, or know how many times the loop should run.
Use `while` when the loop should run until something happens, as with the
halving example in the [last lesson](/learn/while-loops).

## Try it yourself

Change the program so it prints the even numbers from 2 to 10.

```minilang
for i from 1 to 5 {
    print i
}
--- output
1
2
3
4
5
```

<details>
<summary>Show an answer</summary>

Count from 2 to 10 in steps of 2:

```minilang
for i from 2 to 10 step 2 {
    print i
}
--- output
2
4
6
8
10
```

Printing `i * 2` with the original loop works too.

</details>
