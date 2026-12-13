---
title: for … in
description: Run a block once for each item of a list.
order: 16
group: Control flow
---

```syntax
for NAME in LIST {
    ...
}
```

`for … in` runs its block once for each item of the list, from first to last,
saving the item in `NAME` each time.

```minilang
for colour in ["red", "green", "blue"] {
    print colour
}
--- output
red
green
blue
```

## Rules

- The list can be anything that gives a list: a variable, a list written out,
  or a function's result.
- An empty list runs the block zero times.
- The loop goes through a copy of the list, made when it starts. Changing the
  list inside the loop does not change which items it goes through.
- Changing the item variable does not change the list.
- After the loop, the variable holds the last item.

```minilang
numbers = [1, 2, 3]
for n in numbers {
    add(numbers, n * 10)
    n = 0
}
print numbers
print n
--- output
[1, 2, 3, 10, 20, 30]
0
```

## Common patterns

Adding up, and finding the biggest:

```minilang
scores = [12, 45, 7, 30]
total = 0
best = scores[1]
for score in scores {
    total = total + score
    if score > best {
        best = score
    }
}
print "total " + total + ", best " + best
--- output
total 94, best 45
```

Searching: is an item in the list?

```minilang
func contains(items, wanted) {
    for item in items {
        if item == wanted {
            return true
        }
    }
    return false
}

print contains(["Ada", "Alan"], "Alan")
print contains(["Ada", "Alan"], "Grace")
--- output
true
false
```

To change the items of a list, or to know each item's number, count with
[for](/reference/for) instead: `for i from 1 to length(list)`.

## Errors

`for … in` only goes through lists. Text is not a list:

```minilang
for letter in "abc" {
    print letter
}
--- output
Error on line 1: 'for ... in' needs a list, not "abc"
```
