# true, false, and, or, not in miniLang
# Each comment says what the print below it should show.

# Comparisons give true or false. true
print 3 < 5

# A value can be saved like any other. false
raining = false
print raining

# and: true only if both sides are true. true
age = 25
print age >= 18 and age < 65

# or: true if either side is true. false
print age < 13 or age > 70

# not: turns true into false and false into true. true
print not raining

# A function can give back true or false. Prints 4, 5, 6
func between(n, low, high) {
    return n >= low and n <= high
}
for i from 1 to 10 {
    if between(i, 4, 6) {
        print i
    }
}

# The right side is only worked out when it is needed. Prints only "1"
func noisy() {
    print 99
    return true
}
if false and noisy() {
    print 0
}
print 1

# To see an error message, remove the # from ONE of these lines and run again.
# print true + 1
# print -false
# if 0 { print 1 }
# print 1 and true
