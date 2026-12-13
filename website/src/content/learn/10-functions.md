---
title: Functions
description: Give a piece of a program a name, and use it whenever you need it.
order: 10
---

A **function** is a block of code with a name. You write it once, and then
**call** it, by name, as often as you like. You have already used three
functions that come with miniLang: `length`, `add` and `remove`. Now you can
make your own.

```minilang
func greet(name) {
    print "Hello, " + name + "!"
}

greet("Ada")
greet("Alan")
--- output
Hello, Ada!
Hello, Alan!
```

`func greet(name) { … }` makes a function called `greet`. On its own, it does
nothing: the block only runs when the function is called, with `greet(…)`.

`name` is an **input**. Whatever goes in the brackets when the function is
called is saved in `name` while the function runs: first `"Ada"`, then
`"Alan"`.

## Giving back an answer

`return` ends the function and gives a value back to the place it was called
from. That value can be printed, saved or used in a calculation, like any
other.

```minilang
func square(n) {
    return n * n
}

print square(4)
area = square(3) + square(5)
print area
--- output
16
34
```

A function can have several inputs, separated by commas:

```minilang
func average(a, b) {
    return (a + b) / 2
}

print average(3, 8)
--- output
5.5
```

## Functions can make decisions

`return` can appear anywhere in a function. As soon as it runs, the function
ends.

```minilang
func describe(n) {
    if n < 0 {
        return "negative"
    }
    if n == 0 {
        return "zero"
    }
    return "positive"
}

print describe(-7)
print describe(0)
print describe(12)
--- output
negative
zero
positive
```

## A function has its own variables

Variables saved inside a function belong to that call of the function. They do
not change variables outside it, even with the same name:

```minilang
x = 1
func change() {
    x = 99
    print "inside: " + x
}
change()
print "outside: " + x
--- output
inside: 99
outside: 1
```

A function can **read** the variables of the main program, but to send
something back, it uses `return`. The same goes for lists: a function works on
its own copy, and returns the list if the caller needs the changed version.

## Functions that call themselves

A function can call itself. This is called **recursion**. The factorial of 5,
written 5!, is 5 × 4 × 3 × 2 × 1. It is also 5 × 4!, which is how this function
works it out:

```minilang
func factorial(n) {
    if n <= 1 {
        return 1
    }
    return n * factorial(n - 1)
}

print factorial(5)
--- output
120
```

`factorial(5)` needs `factorial(4)`, which needs `factorial(3)`, and so on down
to `factorial(1)`, which simply returns 1. Every call has its own `n`, so they
do not get in each other's way.

## Two rules

A function without a `return` gives back 0. And calling a function with the
wrong number of inputs is an error:

```minilang
func greet(name) {
    print "Hello, " + name
}
greet("Ada", "Alan")
--- output
Error on line 4: 'greet' needs 1 input(s) but was given 2
```

## Try it yourself

Write the body of `bigger`, so that it returns the bigger of its two inputs.

```minilang
func bigger(a, b) {
    return a
}

print bigger(3, 9)
print bigger(10, 2)
--- output
3
10
```

<details>
<summary>Show an answer</summary>

```minilang
func bigger(a, b) {
    if a > b {
        return a
    }
    return b
}

print bigger(3, 9)
print bigger(10, 2)
--- output
9
10
```

</details>
