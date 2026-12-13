---
title: Functions
description: Define your own functions with func, give back values with return, and call them.
order: 17
group: Functions
---

```syntax
func NAME(INPUT, INPUT, ...) {
    ...
    return VALUE
}

NAME(VALUE, VALUE, ...)
```

`func` defines a function: a named block that runs when it is called. The
inputs are names for the values the call passes in.

```minilang
func area(width, height) {
    return width * height
}

print area(3, 4)
print area(10, 2) + 1
--- output
12
21
```

## Calling a function

- A call is the function's name followed by its inputs in `( )`. A function
  with no inputs is called with empty brackets: `restart()`.
- The values are given to the inputs in order: the first value to the first
  input, and so on. The number of values must match the number of inputs.
- A call can be used as a value, as in `print area(3, 4)`, or as a statement on
  its own line, which ignores the value it gives back.
- A function can be called before the place in the file where it is defined.

```minilang
greet("Ada")

func greet(name) {
    print "Hello, " + name
}
--- output
Hello, Ada
```

## return

`return VALUE` ends the function straight away and gives the value back to the
call. A function that ends without `return`, or with `return` and no value,
gives back 0.

```minilang
func sign(n) {
    if n < 0 {
        return "negative"
    }
    return "not negative"
}

func say_hi() {
    print "hi"
}

print sign(-3)
print say_hi()
--- output
negative
hi
0
```

`return` can only be used inside a function.

## Variables

Every call of a function gets its own, new set of variables. Its inputs, and
any variable it saves with `=`, belong to that call only, and disappear when it
returns.

- A function can **read** the variables of the main program (the ones saved
  outside any function).
- Saving with `=` inside a function never changes a variable outside it, even
  one with the same name.
- A function cannot see the variables of the function that called it.
- Lists from outside are copied, so changing them inside the function does not
  change the original. To pass a changed list back, `return` it.

```minilang
count = 1

func show() {
    print "count is " + count
    count = 50
    print "now count is " + count
}

show()
print "outside, count is still " + count
--- output
count is 1
now count is 50
outside, count is still 1
```

## Recursion

A function can call itself. Each call has its own variables, so the calls do
not disturb one another.

```minilang
func fibonacci(n) {
    if n < 2 {
        return n
    }
    return fibonacci(n - 1) + fibonacci(n - 2)
}

for i from 0 to 9 {
    print fibonacci(i)
}
--- output
0
1
1
2
3
5
8
13
21
34
```

At most 10,000 calls can be waiting for an answer at the same time. A function
that calls itself forever reaches this limit and stops with an error.

## Rules for defining

- Functions are defined at the top level of a program, not inside a block or
  another function.
- Each function has a different name, which is not a
  [built-in function](/reference/built-ins) or a [keyword](/reference/keywords).
- Each input has a different name.

## Errors

The wrong number of inputs:

```minilang
func double(n) {
    return n * 2
}
print double(1, 2)
--- output
Error on line 4: 'double' needs 1 input(s) but was given 2
```

A function that does not exist, often a typo:

```minilang
print dubble(4)
--- output
Error on line 1: there is no function called 'dubble'
```

A function that never stops calling itself:

```minilang
func forever(n) {
    return forever(n + 1)
}
print forever(1)
--- output
Error on line 2: too many function calls inside each other
```

Defining a function inside a block:

```minilang
if true {
    func inside() {
        print "no"
    }
}
--- output
Error on line 2: a function cannot be defined inside a { } block
```

Defining the same name twice, or using a built-in name:

```minilang
func greet() {
    print "hi"
}
func greet() {
    print "hello"
}
--- output
Error on line 4: function 'greet' is already defined
```

```minilang
func length(x) {
    return 0
}
--- output
Error on line 1: 'length' is a built-in function, so another name is needed
```

The same input twice:

```minilang
func add_up(a, a) {
    return a + a
}
--- output
Error on line 1: input 'a' is used twice
```

`return` outside a function:

```minilang
return 5
--- output
Error on line 1: 'return' can only be used inside a function
```

Reading a variable of the calling function:

```minilang
func outer() {
    secret = 42
    inner()
}
func inner() {
    print secret
}
outer()
--- output
Error on line 6: variable 'secret' does not have a value yet
```
