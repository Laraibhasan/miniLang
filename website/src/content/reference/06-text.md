---
title: Text
description: Text in quotes, joining it with +, comparing it and measuring it.
order: 6
group: Values
---

```syntax
"TEXT"
'TEXT'
```

Text, also called a string, is written between double quotes or single quotes.
The two mean exactly the same thing.

```minilang
print "Hello"
print 'Hello'
print "Hello" == 'Hello'
--- output
Hello
Hello
true
```

## Rules

- Text ends at the same kind of quote it started with. So text in double quotes
  can contain single quotes, and the other way round.
- Text is exactly what is typed between the quotes. There are no special
  characters: a backslash `\` is just a backslash.
- Text must end on the line it starts on. For several lines, use several
  `print`s.
- Text can contain any character, including `#`, which only starts a comment
  outside text.

```minilang
print "It's 5 o'clock"
print 'She said "hi"'
print "C:\new\folder"
print "# not a comment"
--- output
It's 5 o'clock
She said "hi"
C:\new\folder
# not a comment
```

To make text with both kinds of quote, join pieces:

```minilang
print 'She said "' + "it's" + ' fine"'
--- output
She said "it's fine"
```

## Joining with +

`+` joins two pieces of text. If only one side is text, the other side is
turned into text first, written as `print` would show it:

```minilang
name = "Ada"
print "Hello, " + name + "!"
print "Score: " + 42
print "Done: " + true
print "Items: " + [1, 2]
--- output
Hello, Ada!
Score: 42
Done: true
Items: [1, 2]
```

`+` works from left to right, so put a calculation in brackets:

```minilang
print "Sum: " + 1 + 2
print "Sum: " + (1 + 2)
print 1 + 2 + " is the sum"
--- output
Sum: 12
Sum: 3
3 is the sum
```

## Comparing text

Text can be compared with `==` and `!=`. Capital letters make a difference,
and text is never equal to a number:

```minilang
print "cat" == "cat"
print "cat" == "Cat"
print "5" == 5
print "a" != "b"
--- output
true
false
false
true
```

Alphabetical order (`<` and `>`) is not available for text.

## Length

`length(text)` counts its characters, including spaces:

```minilang
print length("miniLang")
print length("")
--- output
8
0
```

## Errors

Only `+`, `==` and `!=` work with text:

```minilang
print "ab" * 2
--- output
Error on line 1: '*' needs two numbers, not "ab" and 2
```

```minilang
print "apple" < "banana"
--- output
Error on line 1: '<' needs two numbers, not "apple" and "banana"
```

Text that never ends:

```minilang
print "Hello
--- output
Error on line 1: the text starting here is never closed. Add a " at the end of it
```

Text is not a condition: see [true and false](/reference/true-and-false). And
`for … in` goes through lists, not text: see [for … in](/reference/for-in).
