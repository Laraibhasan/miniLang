---
title: Repeating with while
description: Run the same lines again and again, for as long as a condition is true.
order: 6
---

Computers are good at doing the same thing many times without getting bored.
A **loop** runs a block again and again. The simplest is `while`:

```minilang
count = 1
while count <= 5 {
    print count
    count = count + 1
}
print "Done"
--- output
1
2
3
4
5
Done
```

`while` works like an `if` that keeps going back to the start:

1. Check the condition. If it is `false`, skip the block and carry on after it.
2. If it is `true`, run the block, then go back to step 1.

Each time round the loop, `count = count + 1` adds one, so after five times
round, `count <= 5` is `false` and the loop ends.

## Adding things up

A loop and a variable that keeps a running total can add up many numbers. Here
is 1 + 2 + 3 + … + 100:

```minilang
total = 0
number = 1
while number <= 100 {
    total = total + number
    number = number + 1
}
print total
--- output
5050
```

## When you do not know how many times

`while` is useful when you cannot know in advance how many times the loop will
run. How many times can you halve 1000 before it drops below 1?

```minilang
value = 1000
halvings = 0
while value >= 1 {
    value = value / 2
    halvings = halvings + 1
}
print halvings
--- output
10
```

## Loops that never end

If the condition never becomes `false`, the loop never ends. This one forgets
to add to `count`, so `count` stays 1 forever:

```syntax
count = 1
while count <= 5 {
    print count
}
```

If this happens, press **Stop**. On the command line, press Ctrl+C. Every loop
needs something inside it that will, at some point, make the condition `false`.

## Try it yourself

Change the program so it counts down from 10 to 1, then prints `Lift off!`

```minilang
count = 1
while count <= 3 {
    print count
    count = count + 1
}
--- output
1
2
3
```

<details>
<summary>Show an answer</summary>

Start at 10, keep going while the count is at least 1, and take one away each
time:

```minilang
count = 10
while count >= 1 {
    print count
    count = count - 1
}
print "Lift off!"
--- output
10
9
8
7
6
5
4
3
2
1
Lift off!
```

</details>
