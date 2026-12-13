---
title: Lists
description: Keep many values together under one name.
order: 8
---

A variable holds one value. A **list** holds many, in order. Write the items
between `[` and `]`, with commas between them:

```minilang
fruits = ["apple", "banana", "cherry"]
print fruits
--- output
["apple", "banana", "cherry"]
```

When miniLang prints a list, it shows text items in quotes, so you can tell
`"5"` and `5` apart.

## Getting one item

Each item has a number, counting from 1. Put the number in `[ ]` after the
list's name to get that item:

```minilang
fruits = ["apple", "banana", "cherry"]
print fruits[1]
print fruits[3]
--- output
apple
cherry
```

> Many programming languages count from 0, so the first item is item 0.
> miniLang counts the way people do: the first item is item 1.

Asking for an item that is not there is an error, which says how many items
there are:

```minilang
fruits = ["apple", "banana", "cherry"]
print fruits[4]
--- output
Error on line 2: there is no item 4, fruits has 3 items
```

## Changing an item

An item can be replaced, just like a variable:

```minilang
fruits = ["apple", "banana", "cherry"]
fruits[2] = "blueberry"
print fruits
--- output
["apple", "blueberry", "cherry"]
```

## Adding, removing and counting

Three **built-in functions** come with miniLang for working with lists:

- `add(list, item)` puts a new item at the end
- `remove(list, number)` takes out the item with that number
- `length(list)` counts the items

```minilang
shopping = ["bread", "milk"]
add(shopping, "eggs")
print shopping
remove(shopping, 1)
print shopping
print length(shopping)
--- output
["bread", "milk", "eggs"]
["milk", "eggs"]
2
```

After `remove`, the items after the removed one move up: `"milk"` is now item 1.

The last item is always `list[length(list)]`:

```minilang
scores = [12, 45, 7, 30]
print scores[length(scores)]
--- output
30
```

## Starting with an empty list

`[]` is a list with nothing in it. It is a good start for a list you fill up
as the program runs:

```minilang
squares = []
for i from 1 to 5 {
    add(squares, i * i)
}
print squares
--- output
[1, 4, 9, 16, 25]
```

## Anything can go in a list

A list can hold numbers, text, `true` and `false`, and even other lists. A long
list can be spread over several lines:

```minilang
mixed = [1, "two", true, [3, 4]]
print mixed[4]
colours = [
    "red",
    "green",
    "blue",
]
print length(colours)
--- output
[3, 4]
3
```

## Try it yourself

Add `"Grace"` to the end of the list, then print how many names there are.

```minilang
names = ["Ada", "Alan"]
print names
--- output
["Ada", "Alan"]
```

<details>
<summary>Show an answer</summary>

```minilang
names = ["Ada", "Alan"]
add(names, "Grace")
print length(names)
--- output
3
```

</details>
