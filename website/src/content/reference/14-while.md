---
title: while
description: Repeat a block for as long as a condition is true.
order: 14
group: Control flow
---

```syntax
while CONDITION {
    ...
}
```

`while` checks the condition. If it is `true`, the block runs, and then the
condition is checked again. This repeats until the condition is `false`, and the
program carries on after the block.

```minilang
n = 1
while n < 100 {
    n = n * 2
}
print n
--- output
128
```

## Rules

- The condition is checked before each time round, including the first. If it
  is `false` to begin with, the block never runs.
- The condition must be `true` or `false`.
- Something in the block must, at some point, make the condition `false`.
  Otherwise the loop runs forever.
- There is no `break` to leave a loop early. Use a variable in the condition
  instead:

```minilang
numbers = [3, 8, -1, 4]
i = 1
found = false
while i <= length(numbers) and not found {
    if numbers[i] < 0 {
        found = true
    } else {
        i = i + 1
    }
}
print "First negative is item " + i
--- output
First negative is item 3
```

## A loop that never ends

```syntax
while true {
    print "again"
}
```

A loop like this never stops by itself. In the playground or in an example,
press **Stop**. On the command line, press Ctrl+C.

## Errors

The condition must be `true` or `false`:

```minilang
count = 3
while count {
    count = count - 1
}
--- output
Error on line 2: a condition must be true or false, not 3
```

For counting, [for](/reference/for) is shorter and harder to get wrong.
