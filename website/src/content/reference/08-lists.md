---
title: Lists
description: Several values in order under one name, numbered from 1.
order: 8
group: Values
---

```syntax
[ITEM, ITEM, ...]
LIST[NUMBER]
LIST[NUMBER] = VALUE
```

A list holds values in order. Write the items in `[ ]`, separated by commas.

```minilang
fruits = ["apple", "banana", "cherry"]
print fruits
print fruits[1]
fruits[2] = "blueberry"
print fruits
--- output
["apple", "banana", "cherry"]
apple
["apple", "blueberry", "cherry"]
```

## Making a list

- `[]` is an empty list.
- Items can be any value, mixed freely, including other lists.
- A list can be spread over several lines, and a comma after the last item is
  allowed.

```minilang
empty = []
mixed = [1, "two", true, [3, 4]]
colours = [
    "red",
    "green",
    "blue",
]
print length(empty)
print mixed
print colours
--- output
0
[1, "two", true, [3, 4]]
["red", "green", "blue"]
```

## Items are numbered from 1

The first item is `list[1]`, and the last is `list[length(list)]`. There are no
negative item numbers. The number in `[ ]` can be any calculation that gives a
whole number:

```minilang
scores = [12, 45, 7, 30]
print scores[1]
print scores[length(scores)]
i = 2
print scores[i + 1]
--- output
12
30
7
```

## Lists inside lists

An item that is a list has items of its own, so `[ ]` can follow `[ ]`:

```minilang
grid = [[1, 2, 3], [4, 5, 6]]
print grid[2]
print grid[2][3]
grid[1][1] = 99
print grid
--- output
[4, 5, 6]
6
[[99, 2, 3], [4, 5, 6]]
```

## Growing and shrinking

`=` can only change an item that is already there. To add or take away items,
use the [built-in functions](/reference/built-ins) `add` and `remove`, and
`length` to count them:

```minilang
queue = ["Ada", "Alan"]
add(queue, "Grace")
remove(queue, 1)
print queue
print length(queue)
--- output
["Alan", "Grace"]
2
```

## Copies

Saving a list always saves a **copy**: in a variable, as an item of another list,
or as a function's input. Changing the copy never changes the original.

```minilang
a = [1, 2]
b = a
add(b, 3)
print a
print b
--- output
[1, 2]
[1, 2, 3]
```

This is the same rule as for every other value, and it means a list can only be
changed through its own name. A function that changes a list it was given works
on its own copy, and gives the result back with `return`:

```minilang
func with_bonus(scores) {
    for i from 1 to length(scores) {
        scores[i] = scores[i] + 5
    }
    return scores
}

marks = [60, 70]
print with_bonus(marks)
print marks
--- output
[65, 75]
[60, 70]
```

## Comparing lists

`==` and `!=` compare lists item by item: two lists are equal when they have the
same items in the same order.

```minilang
print [1, 2] == [1, 2]
print [1, 2] == [2, 1]
print [] == []
--- output
true
false
true
```

`+` does not join lists, and lists cannot be sorted or searched with a built-in
function yet. `for … in` and a loop can do both: see [for … in](/reference/for-in).

## Errors

An item number past the end:

```minilang
fruits = ["apple", "banana"]
print fruits[3]
--- output
Error on line 2: there is no item 3, fruits has 2 items
```

Setting the item just past the end suggests `add`:

```minilang
fruits = ["apple", "banana"]
fruits[3] = "cherry"
--- output
Error on line 2: there is no item 3, fruits has 2 items. Use add to put a new item at the end
```

Item 0:

```minilang
fruits = ["apple", "banana"]
print fruits[0]
--- output
Error on line 2: lists start at 1 in miniLang, so the first item is fruits[1]
```

An item number that is not a whole number:

```minilang
fruits = ["apple", "banana"]
print fruits[1.5]
--- output
Error on line 2: item numbers must be whole numbers, not 1.5
```

`[ ]` after something that is not a list:

```minilang
x = 5
print x[1]
--- output
Error on line 2: '[ ]' needs a list, not 5
```

A list that is never closed:

```minilang
numbers = [1, 2, 3
--- output
Error on line 1: the '[' on line 1 is never closed
```
