## Step 13 · The website

*In progress: phases 1 to 4 of 5 are done.*

- **Phase 4: How it works.** Type a program and run it one instruction at a
  time, watching the tokens, the bytecode, the stack and the variables. A
  sentence explains each step. `vm.py` can now record its steps as data,
  and there are 747 tests.
- **Phase 3: Learn and Reference.** Twelve lessons for beginners, a reference
  page for every feature, and this changelog. Every example on them can be run
  and edited on the page. A check runs every example through the real miniLang
  before the site is built, and stops the build if any page says something
  miniLang does not really print.
- **Phase 2: the playground.** The real miniLang runs in the browser, using
  Pyodide (Python for the browser). An editor with miniLang colours, Run and
  Stop, the sample programs, and links that share a program.
- **Phase 1: the design.** The site, its colours and its light and dark modes,
  and the home page.

## Step 12 · Lists

Lists of values in `[ ]`, numbered from 1. Items can be changed, and the
built-in functions `length`, `add` and `remove` work with them. `for … in` goes
through a list's items. Saving a list always saves a copy.

```minilang
fruits = ["apple", "banana"]
add(fruits, "cherry")
fruits[1] = "apricot"
for fruit in fruits {
    print fruit
}
print length(fruits)
--- output
apricot
banana
cherry
3
```

## Step 11 · Text

Text in double or single quotes, joined with `+`, which turns numbers into text.
Text can be compared with `==` and `!=`, and measured with `length`.

```minilang
name = "Ada"
print "Hello, " + name + "! You are " + 36 + "."
print 'She said "hi"'
--- output
Hello, Ada! You are 36.
She said "hi"
```

## Step 10 · Easier to use

Three changes that remove surprises for beginners:

- `if`, `while`, `and`, `or` and `not` only accept `true` and `false`, so
  `if 0 { }` is a clear error instead of a silent surprise.
- Numbers print the way people write them: `6 / 3` prints `2`, and
  `0.1 + 0.2` prints `0.3` and equals `0.3`.
- A counting loop: `for i from 1 to 10`, with an optional `step`, which can be
  negative to count down.

```minilang
print 6 / 3
print 0.1 + 0.2 == 0.3
for i from 10 to 1 step -3 {
    print i
}
--- output
2
true
10
7
4
1
```

## Step 9 · Saved tests

`tests.py` checks that every sample program prints what it should, runs
hundreds of small programs that each test one feature or error, and compares
hundreds of random calculations with Python. It now has 732 tests.

## Step 8 · true, false, and, or, not

`true` and `false` became values of their own, not numbers. `and`, `or` and
`not` combine them, and `and` and `or` skip their right side when the left side
already decides the answer.

```minilang
age = 25
print age >= 18 and age < 65
print not (age > 30)
print true == 1
--- output
true
true
false
```

## Step 7 · Functions

`func` defines a function with inputs, `return` gives back a value, and
functions can call themselves. Each call gets its own variables.

```minilang
func factorial(n) {
    if n <= 1 {
        return 1
    }
    return n * factorial(n - 1)
}
print factorial(10)
--- output
3628800
```

## Step 6 · Decisions and loops

Comparisons (`<`, `>`, `<=`, `>=`, `==`, `!=`), `if` with `else if` and
`else`, and `while` loops. Inside, these became jump instructions in the
bytecode.

```minilang
x = 1
while x <= 3 {
    if x == 2 {
        print "two"
    } else {
        print x
    }
    x = x + 1
}
--- output
1
two
3
```

## Step 5 · Variables

`x = 5` saves a value under a name, and the name can be used in place of the
value afterwards.

```minilang
width = 7
height = 4
print width * height
--- output
28
```

## Step 4 · Put it together

`main.py` reads a program from a file and takes it through all three stages,
and `mini.bat` runs it with one short command. Mistakes get a short message
with a line number, and `--trace` shows the virtual machine at work.

At this point miniLang was small but complete: it could run programs from
files.

## Step 3 · The compiler

`compiler.py` reads the tokens and writes bytecode, the instructions for the
virtual machine. It knows that `*` comes before `+`, and that brackets come
first.

```minilang
print 1 + 2 * 3
print (1 + 2) * 3
--- output
7
9
```

## Step 2 · The scanner

`scanner.py` reads the program's text one character at a time, and splits it
into tokens: numbers, symbols and words. `print 1 + 2` becomes `PRINT`, `1`,
`+`, `2`.

## Step 1 · The virtual machine

`vm.py` runs a list of instructions, keeping its working values on a stack. The
first program was written by hand as instructions, and worked out
`1 + 2 * 3` as `7`. Everything since has been built on top of it.
