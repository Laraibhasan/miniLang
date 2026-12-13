# Text (strings) in miniLang
# Each comment says what the print below it should show.

# Text goes in double quotes or single quotes. Hello, world!
print "Hello, world!"
print 'Hello, world!'

# Text can be saved in a variable, and joined with +. Hello, Ada!
name = "Ada"
print "Hello, " + name + "!"

# A number joined to text becomes text. Age: 36
age = 36
print "Age: " + age

# + works from left to right, so put a calculation in brackets.
# Next year: 37
print "Next year: " + (age + 1)

# To put quotes inside text, use the other kind on the outside.
# "miniLang"
print '"miniLang"'
# It's sunny
print "It's sunny"

# Text can be compared with == and !=. true, false
print name == "Ada"
print "5" == 5

# Functions can take and give back text. Hi, Bo
func greet(who) {
    return "Hi, " + who
}
print greet("Bo")

# Text in a loop. Round 1, Round 2, Round 3
for i from 1 to 3 {
    print "Round " + i
}

# To see an error message, remove the # from ONE of these lines and run again.
# print "a" - 1
# print "never closed
# if "yes" { print 1 }
