---
title: for
description: Count from one number to another, running a block for each.
order: 15
group: Control flow
---

```syntax
for NAME from START to END {
    ...
}
for NAME from START to END step STEP {
    ...
}
```

`for` runs its block once for each number from `START` to `END`, saving the
number in `NAME` each time. Without `step`, it counts up by 1.

```minilang
for i from 1 to 3 {
    print i
}
--- output
1
2
3
```

## Rules

- Both ends are included: `from 1 to 3` gives 1, 2 and 3.
- `step` is added each time. The loop stops before it would pass `END`, so the
  last number is not always `END`.
- A negative step counts down. Without one, a loop never counts down.
- `START`, `END` and `STEP` can be any calculation that gives a number, and
  are worked out once, before the loop starts.
- Changing the counter inside the block does not change the counting.
- After the loop, the counter is one step past the end.
- The counter is an ordinary variable, so it cannot be a
  [keyword](/reference/keywords).

```minilang
for i from 1 to 10 step 4 {
    print i
}
print "after the loop: " + i
--- output
1
5
9
after the loop: 13
```

```minilang
for i from 10 to 0 step -5 {
    print i
}
--- output
10
5
0
```

Decimal steps count accurately, without small errors adding up:

```minilang
for x from 0 to 0.5 step 0.1 {
    print x
}
--- output
0
0.1
0.2
0.3
0.4
0.5
```

## Loops that run zero times

With variables, a loop may not run at all. This is useful:
`for i from 1 to length(list)` does nothing for an empty list.

```minilang
n = 0
for i from 1 to n {
    print "never"
}
print "done"
--- output
done
```

With plain numbers, a loop that could never run is almost certainly a mistake,
so it is an error, which suggests the fix:

```minilang
for i from 10 to 1 {
    print i
}
--- output
Error on line 1: this loop never runs, because 10 is bigger than 1. To count down, add a negative step: for i from 10 to 1 step -1
```

```minilang
for i from 1 to 10 step -1 {
    print i
}
--- output
Error on line 1: this loop never runs, because it counts down but 10 is bigger than 1. To count up, use a positive step
```

## Errors

A step of 0 would never end:

```minilang
for i from 1 to 10 step 0 {
    print i
}
--- output
Error on line 1: 'step' cannot be 0, because the loop would never end
```

```minilang
s = 0
for i from 1 to 10 step s {
    print i
}
--- output
Error on line 2: 'step' cannot be 0, because the loop would never end
```

The start, end and step must be numbers:

```minilang
for i from 1 to "ten" {
    print i
}
--- output
Error on line 1: 'for' needs numbers, not "ten"
```

```minilang
for i from 1 to 10 step "two" {
    print i
}
--- output
Error on line 1: 'step' needs a number, not "two"
```

Forgetting `from` or `to`:

```minilang
for i 1 to 10 {
    print i
}
--- output
Error on line 1: expected 'from' or 'in' after 'i', as in: for i from 1 to 10 or for fruit in fruits
```

```minilang
for i from 1 until 10 {
    print i
}
--- output
Error on line 1: expected 'to', as in: for i from 1 to 10
```

## How it works

A `for` loop is a shorter way of writing a [while](/reference/while) loop.
miniLang turns it into one before running it. The page
[How it works](/how-it-works) shows the instructions it becomes.
