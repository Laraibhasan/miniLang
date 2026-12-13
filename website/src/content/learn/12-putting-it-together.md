---
title: Putting it all together
description: Build a small program step by step, using everything from the lessons.
order: 12
---

You now know everything miniLang can do: values, variables, decisions, loops,
lists and functions. This lesson builds one program from those pieces, a step
at a time, the way programmers really work: write a little, run it, and only
then add more.

The program is a **report card**. It takes a class's test results and prints
each student's grade, the class average and the best result.

## Step 1: the data

Start with the information the program works on. Two lists, in the same order,
hold the names and the scores. Print them, to check they are right.

```minilang
names = ["Ada", "Alan", "Grace", "Linus"]
scores = [92, 67, 85, 48]
print names
print scores
--- output
["Ada", "Alan", "Grace", "Linus"]
[92, 67, 85, 48]
```

## Step 2: one line per student

Item 1 of `names` belongs with item 1 of `scores`, so loop over the item
numbers, not the items:

```minilang
names = ["Ada", "Alan", "Grace", "Linus"]
scores = [92, 67, 85, 48]
for i from 1 to length(names) {
    print names[i] + ": " + scores[i]
}
--- output
Ada: 92
Alan: 67
Grace: 85
Linus: 48
```

## Step 3: a function for the grade

Turning a score into a grade is a job of its own, so it gets a function. It is
easier to test this way, too: try it with a few scores before using it.

```minilang
func grade(score) {
    if score >= 90 {
        return "A"
    } else if score >= 75 {
        return "B"
    } else if score >= 60 {
        return "C"
    }
    return "not yet"
}

print grade(95)
print grade(75)
print grade(30)
--- output
A
B
not yet
```

Checking the edges, such as exactly 75, is a good habit: that is where
mistakes like `>` instead of `>=` hide.

## Step 4: the average and the best

Two more functions, each doing one thing. Both work on any list of numbers.

```minilang
func average(numbers) {
    total = 0
    for n in numbers {
        total = total + n
    }
    return total / length(numbers)
}

func best(numbers) {
    top = numbers[1]
    for n in numbers {
        if n > top {
            top = n
        }
    }
    return top
}

print average([92, 67, 85, 48])
print best([92, 67, 85, 48])
--- output
73
92
```

## Step 5: the whole program

Put the pieces together. Each part has already been tested, so the whole is
likely to work first time.

```minilang title="report.ml"
names = ["Ada", "Alan", "Grace", "Linus"]
scores = [92, 67, 85, 48]

func grade(score) {
    if score >= 90 {
        return "A"
    } else if score >= 75 {
        return "B"
    } else if score >= 60 {
        return "C"
    }
    return "not yet"
}

func average(numbers) {
    total = 0
    for n in numbers {
        total = total + n
    }
    return total / length(numbers)
}

func best(numbers) {
    top = numbers[1]
    for n in numbers {
        if n > top {
            top = n
        }
    }
    return top
}

print "REPORT CARD"
for i from 1 to length(names) {
    print names[i] + ": " + scores[i] + " (" + grade(scores[i]) + ")"
}
print "Class average: " + average(scores)
print "Best score: " + best(scores)
--- output
REPORT CARD
Ada: 92 (A)
Alan: 67 (C)
Grace: 85 (B)
Linus: 48 (not yet)
Class average: 73
Best score: 92
```

## Ideas to try

Press **Edit**, or **Open in playground** to have more room. Then try one of
these:

- Add a fifth student. Which lines need to change?
- Print how many students got each grade.
- Print the name of the student with the best score, not just the score.
- Make a list of everyone who scored below the average.

## Where next

- The [reference](/reference) describes every part of miniLang in detail, with
  the error messages each part can give.
- The [playground](/playground) is the place for your own programs. The
  **Share** button turns a program into a link you can send to someone.
- [How it works](/how-it-works) shows what happens inside miniLang when your
  program runs: how the text becomes instructions, and how the computer
  follows them.
