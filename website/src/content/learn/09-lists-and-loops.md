---
title: Going through a list
description: Do something with every item in a list, using for … in.
order: 9
---

Lists and loops belong together. `for … in` runs a block once for each item in
a list, from first to last:

```minilang
fruits = ["apple", "banana", "cherry"]
for fruit in fruits {
    print "I like " + fruit
}
--- output
I like apple
I like banana
I like cherry
```

Each time round, the next item is saved in `fruit`. As with `for i from`, you
choose the name. A good habit is a list with a plural name and a single item
with the singular: `for name in names`, `for score in scores`.

## Adding up a list

```minilang
prices = [3, 12, 5, 8]
total = 0
for price in prices {
    total = total + price
}
print "Total: " + total
--- output
Total: 28
```

## Finding the biggest

Keep the biggest value seen so far, and replace it whenever a bigger one comes
along:

```minilang
scores = [12, 45, 7, 30]
best = scores[1]
for score in scores {
    if score > best {
        best = score
    }
}
print "Best score: " + best
--- output
Best score: 45
```

## Choosing some of the items

An `if` inside the loop can pick out the items you want, and `add` can collect
them in a new list:

```minilang
numbers = [4, 11, 8, 15, 16, 23, 42]
big = []
for n in numbers {
    if n > 10 {
        add(big, n)
    }
}
print big
--- output
[11, 15, 16, 23, 42]
```

## When you need the item numbers too

`for … in` gives you each item, but not its number. When you need both, count
with `for i from 1 to length(list)`:

```minilang
podium = ["Ada", "Alan", "Grace"]
for i from 1 to length(podium) {
    print i + ". " + podium[i]
}
--- output
1. Ada
2. Alan
3. Grace
```

Because lists count from 1, and `for` includes both ends, this loop visits
exactly every item.

## Copies, not the same list

Saving a list in another variable makes a **copy**. Changing the copy does not
change the original:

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

This is the same as for numbers: after `y = x`, changing `y` never changes `x`.
In miniLang, the rule is the same for every kind of value.

## Try it yourself

Change the program so it prints only the names that are longer than 4 letters.

```minilang
names = ["Ada", "Grace", "Alan", "Margaret"]
for name in names {
    print name
}
--- output
Ada
Grace
Alan
Margaret
```

<details>
<summary>Show an answer</summary>

`length` counts the letters in a piece of text:

```minilang
names = ["Ada", "Grace", "Alan", "Margaret"]
for name in names {
    if length(name) > 4 {
        print name
    }
}
--- output
Grace
Margaret
```

</details>
