# Lists in miniLang
# Each comment says what the print below it should show.

# A list holds several values in [ ], separated by commas.
# ["apple", "banana", "cherry"]
fruits = ["apple", "banana", "cherry"]
print fruits

# Items are numbered from 1. apple, cherry
print fruits[1]
print fruits[3]

# An item can be changed. ["apple", "blueberry", "cherry"]
fruits[2] = "blueberry"
print fruits

# add puts a new item at the end, and length counts the items. 4
add(fruits, "mango")
print length(fruits)

# remove takes out the item at that number. ["blueberry", "cherry", "mango"]
remove(fruits, 1)
print fruits

# for ... in goes through the items one by one. blueberry, cherry, mango
for fruit in fruits {
    print fruit
}

# Add up a list of numbers. 60
total = 0
for n in [10, 20, 30] {
    total = total + n
}
print total

# Build a list in a loop. [1, 4, 9, 16, 25]
squares = []
for i from 1 to 5 {
    add(squares, i * i)
}
print squares

# b = a makes a copy, so changing b does not change a. [1, 2], then [1, 2, 3]
a = [1, 2]
b = a
add(b, 3)
print a
print b

# A long list can be spread over several lines.
# 3
colours = [
    "red",
    "green",
    "blue",
]
print length(colours)

# To see an error message, remove the # from ONE of these lines and run again.
# print fruits[0]
# print fruits[10]
