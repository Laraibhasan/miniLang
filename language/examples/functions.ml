# Functions in miniLang

func plus(a, b) {
    return a + b
}

# 7
print plus(3, 4)

# A function that calls itself. This is called recursion.
func factorial(n) {
    if n <= 1 {
        return 1
    }
    return n * factorial(n - 1)
}

# 120
print factorial(5)

# Each number is the sum of the two before it: 0 1 1 2 3 5 8 13 21 34
func fibonacci(n) {
    if n < 2 {
        return n
    }
    return fibonacci(n - 1) + fibonacci(n - 2)
}

i = 0
while i < 10 {
    print fibonacci(i)
    i = i + 1
}

# Variables set inside a function do not change the ones outside. Prints 1, 99, 1
x = 1
func change() {
    print x
    x = 99
    print x
}
change()
print x
