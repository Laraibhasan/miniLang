---
title: Making decisions
description: Run some lines only when something is true, with if and else.
order: 5
---

Until now, every line of a program has run. With `if`, a program can choose:
some lines only run when a condition is `true`.

```minilang
temperature = 30
if temperature > 25 {
    print "It's hot today"
}
print "Have a nice day"
--- output
It's hot today
Have a nice day
```

The lines between `{` and `}` are called a **block**. They run only if the
condition after `if` is `true`. Change `30` to `20` and run it again: the first
message disappears, but the last line still runs, because it is outside the
block.

The lines inside a block are usually moved in by four spaces. miniLang does not
need this, but it makes it easy to see which lines belong to the block.

## Otherwise: else

`else` adds a block that runs when the condition is `false`. Exactly one of the
two blocks runs.

```minilang
age = 15
if age >= 18 {
    print "You can vote"
} else {
    print "You can vote in " + (18 - age) + " years"
}
--- output
You can vote in 3 years
```

## More than two choices: else if

`else if` adds another condition. miniLang checks the conditions from top to
bottom, and runs the block of the **first** one that is `true`. The last
`else` runs if none of them were.

```minilang
score = 75
if score >= 90 {
    print "Excellent"
} else if score >= 60 {
    print "Well done"
} else if score >= 40 {
    print "Nearly there"
} else {
    print "Keep practising"
}
--- output
Well done
```

75 is also more than 40, but only the first matching block runs.

## Blocks inside blocks

A block can contain anything a program can, including another `if`:

```minilang
has_ticket = true
age = 10
if has_ticket {
    if age < 12 {
        print "Welcome! Children sit at the front."
    } else {
        print "Welcome!"
    }
} else {
    print "Please buy a ticket first."
}
--- output
Welcome! Children sit at the front.
```

## Two common mistakes

The condition must be `true` or `false`. A number is not a condition:

```minilang
lives = 3
if lives {
    print "Still playing"
}
--- output
Error on line 2: a condition must be true or false, not 3
```

You probably meant `if lives > 0`. The other mistake is writing `=`, which
saves a value, instead of `==`, which compares:

```minilang
answer = 42
if answer = 42 {
    print "Correct"
}
--- output
Error on line 2: use '==' to compare two values
```

## Try it yourself

Add an `else if` so that a temperature below 5 prints `Wear a coat`.

```minilang
temperature = 2
if temperature > 25 {
    print "Wear a hat"
} else {
    print "Nice weather"
}
--- output
Nice weather
```

<details>
<summary>Show an answer</summary>

```minilang
temperature = 2
if temperature > 25 {
    print "Wear a hat"
} else if temperature < 5 {
    print "Wear a coat"
} else {
    print "Nice weather"
}
--- output
Wear a coat
```

</details>
