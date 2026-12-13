---
title: Error messages
description: What miniLang's error messages mean, and when they appear.
order: 19
group: Running programs
---

When miniLang cannot run a program, it stops and prints one message:

```text
Error on line 3: cannot divide by zero
```

The line number says where it noticed the problem. The mistake is usually on
that line, and sometimes on the line before, for example when a bracket or a
list was not closed.

## Two kinds of error

**Errors found before running.** miniLang reads the whole program before it
runs any of it. Mistakes in how the program is written, such as a missing
bracket or a call to a function that does not exist, are found then. Nothing
is printed, not even by the lines before the mistake:

```minilang
print "first"
print (2 + 3
--- output
Error on line 2: expected ')'
```

**Errors found while running.** Other mistakes depend on the values, so they are
only found when the program reaches them. Whatever was printed before stays:

```minilang
print "first"
print 1 / 0
--- output
first
Error on line 2: cannot divide by zero
```

Only the first error is reported. After fixing it, run the program again to find
the next.

## Every message

Each message is explained, with an example, on the page of the feature it
belongs to.

### Found before running

| Message begins                                  | See                                      |
| ----------------------------------------------- | ---------------------------------------- |
| unexpected character                            | [Programs](/reference/programs#spaces)   |
| the text starting here is never closed          | [Text](/reference/text#errors)           |
| number too large (a number written in the program) | [Numbers](/reference/numbers#whole-numbers-are-exact) |
| expected …                                      | the examples below                       |
| the '{' on line … is never closed               | [Programs](/reference/programs#blocks)   |
| the '[' on line … is never closed               | [Lists](/reference/lists#errors)         |
| use '==' to compare two values                  | [Comparisons](/reference/comparisons#-is-not-)   |
| '…' is a special word in miniLang               | [Variables](/reference/variables#errors) |
| this loop never runs                            | [for](/reference/for#loops-that-run-zero-times) |
| 'step' cannot be 0                              | [for](/reference/for#errors)             |
| there is no function called …                   | [Functions](/reference/functions#errors) |
| '…' needs … input(s) but was given …            | [Functions](/reference/functions#errors) |
| function '…' is already defined                 | [Functions](/reference/functions#errors) |
| '…' is a built-in function                      | [Functions](/reference/functions#errors) |
| input '…' is used twice                         | [Functions](/reference/functions#errors) |
| a function cannot be defined inside a { } block | [Functions](/reference/functions#errors) |
| 'return' can only be used inside a function     | [Functions](/reference/functions#errors) |
| too many levels of nesting                      | [Order of operations](/reference/order)  |

### Found while running

| Message begins                                  | See                                      |
| ----------------------------------------------- | ---------------------------------------- |
| variable '…' does not have a value yet          | [Variables](/reference/variables#errors) |
| cannot divide by zero                           | [Arithmetic](/reference/arithmetic#errors) |
| '+' needs two numbers (and `-` `*` `/` `<` `>` `<=` `>=`) | [Arithmetic](/reference/arithmetic#errors) |
| '-' needs a number                              | [Arithmetic](/reference/arithmetic#errors) |
| number too large (a calculation)                | [Numbers](/reference/numbers#errors)     |
| a condition must be true or false               | [true and false](/reference/true-and-false#conditions-must-be-true-or-false) |
| 'and' / 'or' / 'not' needs true or false        | [and, or, not](/reference/logic#errors)  |
| 'for' needs numbers                             | [for](/reference/for#errors)             |
| 'step' needs a number                           | [for](/reference/for#errors)             |
| 'for ... in' needs a list                       | [for … in](/reference/for-in#errors)     |
| there is no item …                              | [Lists](/reference/lists#errors)         |
| lists start at 1 in miniLang                    | [Lists](/reference/lists#errors)         |
| item numbers must be whole numbers              | [Lists](/reference/lists#errors)         |
| '[ ]' needs a list                              | [Lists](/reference/lists#errors)         |
| 'length' needs a list or text                   | [Built-in functions](/reference/built-ins#errors) |
| 'add' / 'remove' needs a list first             | [Built-in functions](/reference/built-ins#errors) |
| too many function calls inside each other       | [Functions](/reference/functions#errors) |

## The "expected" messages

These mean the program does not follow the shape of the language. The message
says what miniLang was expecting to find at that point.

```minilang
x = (1 + 2
--- output
Error on line 1: expected ')'
```

```minilang
print 1 2
--- output
Error on line 1: expected an operator or the end of the line
```

```minilang
x = 5 +
--- output
Error on line 1: expected a value, a name or '('
```

```minilang
fruits = ["a" "b"]
--- output
Error on line 1: expected ',' or ']'
```

```minilang
func greet name {
    print name
}
--- output
Error on line 1: expected '(' after 'greet'
```

```minilang
fruits = ["a"]
fruits[1] "b"
--- output
Error on line 2: expected '=', as in: fruits[1] = "apple"
```

```minilang
while true
--- output
Error on line 1: expected '{'
```
