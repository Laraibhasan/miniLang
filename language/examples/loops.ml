# Decisions and loops in miniLang

# Count from 1 to 10
x = 1
while x <= 10 {
    print x
    x = x + 1
}

# A for loop does the counting for you. Prints 2, 4, 6, 8, 10
for i from 1 to 5 {
    print i * 2
}

# step changes how much is added each time. A negative step counts down.
# Prints 10, 7, 4, 1
for i from 10 to 1 step -3 {
    print i
}

# Add up the numbers from 1 to 100. Prints 5050
total = 0
for n from 1 to 100 {
    total = total + n
}
print total

# Choose between three options. Prints 2
score = 75
if score >= 90 {
    print 1
} else if score >= 60 {
    print 2
} else {
    print 3
}
