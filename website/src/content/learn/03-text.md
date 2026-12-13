---
title: Text
description: Work with words and sentences, not just numbers.
order: 3
---

Programs often work with words: names, messages, answers. A piece of text goes
between quotes. Programmers call text a **string**, as in a string of letters.

```minilang
print "Hello"
print 'Hello'
--- output
Hello
Hello
```

Double quotes and single quotes mean the same thing. The quotes are not part of
the text: they only show miniLang where it starts and ends.

## Joining text

`+` joins two pieces of text into one:

```minilang
first = "Ada"
last = "Lovelace"
print first + " " + last
--- output
Ada Lovelace
```

Notice the `" "` in the middle: a piece of text that is just a space. Without
it, the names would be joined as `AdaLovelace`.

## Text and numbers together

When one side of `+` is text, the other side is turned into text too, so you
can join numbers into a sentence:

```minilang
age = 36
print "Age: " + age
--- output
Age: 36
```

`+` works from left to right. Once the left side is text, everything after it
is joined as text, so a sum needs brackets:

```minilang
age = 36
print "Next year: " + age + 1
print "Next year: " + (age + 1)
--- output
Next year: 361
Next year: 37
```

The first line joined `"Next year: 36"` and `1`. The brackets make miniLang add
first.

## Quotes inside text

Text ends with the same kind of quote it started with, so to put quotes inside
text, use the other kind outside:

```minilang
print "It's sunny"
print 'She said "hi"'
--- output
It's sunny
She said "hi"
```

## Comparing text

`==` asks whether two values are the same, and `!=` whether they are
different. The answer is `true` or `false`, which is the subject of the next
lesson.

```minilang
name = "Ada"
print name == "Ada"
print name != "Ada"
print "5" == 5
--- output
true
false
false
```

`"5"` is text that happens to look like a number, so it is never equal to the
number 5.

## How long is it?

`length` counts the characters in a piece of text, spaces included:

```minilang
print length("hello")
print length("hello world")
--- output
5
11
```

## Text cannot do sums

Only `+` works with text. Taking away, multiplying or dividing text has no
meaning, so miniLang stops with an error:

```minilang
print "ten" - 1
--- output
Error on line 1: '-' needs two numbers, not "ten" and 1
```

## Try it yourself

Change the program so it prints `Hello, Grace! You are 85.`

```minilang
name = "Grace"
age = 85
print "Hello, " + name
--- output
Hello, Grace
```

<details>
<summary>Show an answer</summary>

```minilang
name = "Grace"
age = 85
print "Hello, " + name + "! You are " + age + "."
--- output
Hello, Grace! You are 85.
```

</details>
