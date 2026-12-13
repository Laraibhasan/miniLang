---
title: Built-in functions
description: length, add and remove, which come with miniLang.
order: 18
group: Functions
---

Three functions come with miniLang. They are called like any other function,
but cannot be redefined.

| Function            | Gives back                                           |
| ------------------- | ---------------------------------------------------- |
| `length(x)`         | the number of items in a list, or characters in text |
| `add(list, item)`   | the list, with the item added at the end             |
| `remove(list, n)`   | the list, with item number n taken out               |

## length

```syntax
length(LIST)
length(TEXT)
```

```minilang
print length([10, 20, 30])
print length([])
print length("hello")
print length([[1, 2], [3]])
--- output
3
0
5
2
```

A list inside a list counts as one item.

## add

```syntax
add(LIST, ITEM)
```

`add` puts the item at the end of the list. It changes the list, and also gives
it back, so both of these work:

```minilang
fruits = ["apple"]
add(fruits, "banana")
print fruits
fruits = add(fruits, "cherry")
print fruits
print add([1, 2], 3)
--- output
["apple", "banana"]
["apple", "banana", "cherry"]
[1, 2, 3]
```

## remove

```syntax
remove(LIST, NUMBER)
```

`remove` takes out the item with that number, counting from 1. The items after
it move up one place. Like `add`, it changes the list and gives it back.

```minilang
letters = ["a", "b", "c", "d"]
remove(letters, 2)
print letters
remove(letters, length(letters))
print letters
--- output
["a", "c", "d"]
["a", "c"]
```

## Inside functions

A function works on a copy of the lists it is given, so `add` and `remove`
inside a function change only that copy. Return the list to pass the change
back:

```minilang
func with_total(numbers) {
    total = 0
    for n in numbers {
        total = total + n
    }
    add(numbers, total)
    return numbers
}

data = [1, 2, 3]
print with_total(data)
print data
--- output
[1, 2, 3, 6]
[1, 2, 3]
```

## Errors

The wrong kind of value:

```minilang
print length(42)
--- output
Error on line 1: 'length' needs a list or text, not 42
```

```minilang
add("abc", "d")
--- output
Error on line 1: 'add' needs a list first, not "abc"
```

The wrong number of inputs:

```minilang
print length([1], [2])
--- output
Error on line 1: 'length' needs 1 input(s) but was given 2
```

An item number that is not in the list:

```minilang
items = ["a", "b"]
remove(items, 5)
--- output
Error on line 2: there is no item 5, the list has 2 items
```

```minilang
items = ["a", "b"]
remove(items, 0)
--- output
Error on line 2: lists start at 1 in miniLang, so the first item is item 1
```
