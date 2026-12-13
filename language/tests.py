"""The miniLang test suite.

Run it after every change to the language:   python tests.py

It checks four things:
1. Every sample program prints exactly what it should.
2. Small programs give the right output, or the right error message.
3. Hundreds of random calculations give the same answers as Python.
4. The step-by-step record the website shows matches what really happens.

At the end it says how many tests passed. If any failed, it shows what was
expected and what actually came out.
"""

import io
import os
import random
import sys
from contextlib import redirect_stdout

from compiler import CompileError, compile_program
from main import run_source
from scanner import ScanError, scan
from vm import VM, VMError, show_step, show_value


def run(source):
    """Run a program and return what it printed, as a list of lines.

    If the program has a mistake, the last line is the error message.
    """
    output = io.StringIO()
    with redirect_stdout(output):
        try:
            run_source(source)
        except (ScanError, CompileError, VMError) as error:
            print(f"Error on {error}")
    return output.getvalue().splitlines()


# --- 1. The sample programs ---
# The expected output is the printed lines separated by spaces, or a list of
# lines when the lines have spaces in them.

SAMPLES = {
    "hello.ml": "7 9 6 -10 3.5",
    "test.ml": "14 20 3 14 2 3.75 13 -9",
    "variables.ml": "6 15 28 28",
    "loops.ml": "1 2 3 4 5 6 7 8 9 10 2 4 6 8 10 10 7 4 1 5050 2",
    "functions.ml": "7 120 0 1 1 2 3 5 8 13 21 34 1 99 1",
    "booleans.ml": "true false true false true 4 5 6 1",
    "strings.ml": [
        "Hello, world!", "Hello, world!", "Hello, Ada!", "Age: 36", "Next year: 37",
        '"miniLang"', "It's sunny", "true", "false", "Hi, Bo",
        "Round 1", "Round 2", "Round 3",
    ],
    "lists.ml": [
        '["apple", "banana", "cherry"]', "apple", "cherry",
        '["apple", "blueberry", "cherry"]', "4", '["blueberry", "cherry", "mango"]',
        "blueberry", "cherry", "mango", "60", "[1, 4, 9, 16, 25]", "[1, 2]",
        "[1, 2, 3]", "3",
    ],
}

# --- 2. Small programs: (what it tests, the program, the expected output) ---
# A "|" in the program starts a new line. An expected output that starts with
# "Error" is an error message. As above, an expected output can be a list of
# lines.

CASES = [
    # Arithmetic
    ("order of operations", "print 1 + 2 * 3", "7"),
    ("brackets", "print (1 + 2) * 3", "9"),
    ("subtraction goes left to right", "print 10 - 4 - 3", "3"),
    ("minus a negative", "print 10 - -4", "14"),
    ("division gives a decimal", "print 7 / 2", "3.5"),
    ("a whole answer has no .0", "print 6 / 3", "2"),
    ("decimals are rounded a little", "print 0.1 + 0.2", "0.3"),
    ("a third", "print 1 / 3", "0.333333333333333"),
    ("tiny decimals are written out", "print 1 / 10000000", "0.0000001"),
    ("huge decimals are written out", "print 100000000000 * 1000000000.0",
     "100000000000000000000"),
    ("minus zero is zero", "print -0.0", "0"),
    ("decimals compare as they print", "print 0.1 + 0.2 == 0.3", "true"),
    ("decimals compare as they print with !=", "print 0.1 + 0.2 != 0.3", "false"),
    ("decimals compare as they print with <=", "print 0.1 + 0.2 <= 0.3", "true"),
    ("decimals compare as they print with >", "print 0.1 + 0.2 > 0.3", "false"),
    ("a third times three", "print 1 / 3 * 3 == 1", "true"),
    ("decimals that really differ", "print 0.1 + 0.2 == 0.31", "false"),
    ("whole numbers stay exact",
     "print 100000000000000000001 == 100000000000000000000", "false"),
    ("decimal equals whole number", "print 6 / 3 == 2", "true"),
    ("cancelling decimals give exactly 0", "print 0.3 - 0.1 - 0.1 - 0.1", "0"),
    ("cancelling decimals compare as 0", "print 0.1 + 0.2 - 0.3 == 0", "true"),
    ("a tiny number on its own is kept", "print 0.0000001 + 0.0000002", "0.0000003"),
    ("adding 0.1 ten times",
     "x = 0|for i from 1 to 10 {|x = x + 0.1|}|print x == 1", "true"),
    ("divide by zero", "print 5 / 0", "Error on line 1: cannot divide by zero"),

    # Variables
    ("store and load", "x = 5|print x + 1", "6"),
    ("change a variable", "x = 5|x = x + 10|print x", "15"),
    ("unknown variable", "print total",
     "Error on line 1: variable 'total' does not have a value yet"),

    # true and false
    ("true", "print true", "true"),
    ("false", "print false", "false"),
    ("comparison gives true", "print 1 < 2", "true"),
    ("comparison gives false", "print 2 <= 1", "false"),
    ("a number is never equal to true", "print 1 == true", "false"),
    ("true equals true", "print true == true", "true"),
    ("true is not false", "print true != false", "true"),
    ("store true", "done = true|print done", "true"),
    ("no maths with true", "print true + 1",
     "Error on line 1: '+' needs two numbers, not true and 1"),
    ("no negative false", "print -false",
     "Error on line 1: '-' needs a number, not false"),
    ("no ordering with true", "print true < 1",
     "Error on line 1: '<' needs two numbers, not true and 1"),

    # and, or, not
    ("and both true", "print true and true", "true"),
    ("and one false", "print true and false", "false"),
    ("or one true", "print false or true", "true"),
    ("or both false", "print false or false", "false"),
    ("not", "print not true", "false"),
    ("not not", "print not not true", "true"),
    ("and with a number on the left", "print 3 and true",
     "Error on line 1: 'and' needs true or false, not 3"),
    ("and with a number on the right", "print true and 3",
     "Error on line 1: 'and' needs true or false, not 3"),
    ("or with a number", "print false or 0",
     "Error on line 1: 'or' needs true or false, not 0"),
    ("not with a number", "print not 0",
     "Error on line 1: 'not' needs true or false, not 0"),
    ("the right side is not checked when skipped", "print false and 3", "false"),
    ("and comes before or", "print true or false and false", "true"),
    ("comparisons come before and", "x = 5|print x > 0 and x < 10", "true"),
    ("not comes after comparisons", "x = 5|print not x == 5", "false"),
    ("and skips the right side",
     "func f() {|print 99|return true|}|print false and f()", "false"),
    ("or skips the right side",
     "func f() {|print 99|return true|}|print true or f()", "true"),
    ("and runs the right side when needed",
     "func f() {|print 99|return true|}|print true and f()", "99 true"),

    # if and while
    ("if true", "if true {|print 1|}", "1"),
    ("if false", "if false {|print 1|}|print 2", "2"),
    ("else if", "x = 75|if x >= 90 {|print 1|} else if x >= 60 {|print 2|} else {|print 3|}", "2"),
    ("else on the next line", "if false {|print 1|}|else {|print 2|}", "2"),
    ("if on one line", "if 1 < 2 { print 5 } else { print 6 }", "5"),
    ("if with a number", "if 0 {|print 1|}",
     "Error on line 1: a condition must be true or false, not 0"),
    ("while with a number", "while 1 {|print 1|}",
     "Error on line 1: a condition must be true or false, not 1"),
    ("while", "x = 1|while x <= 3 {|print x|x = x + 1|}", "1 2 3"),
    ("while with not", "x = 0|while not (x >= 3) {|x = x + 1|}|print x", "3"),
    ("= instead of ==", "x = 1|if x = 1 {|print x|}",
     "Error on line 2: use '==' to compare two values"),
    ("block never closed", "if true {|print 1",
     "Error on line 2: the '{' on line 1 is never closed"),

    # for loops
    ("for", "for i from 1 to 3 {|print i|}", "1 2 3"),
    ("for on one line", "for i from 1 to 3 { print i * 10 }", "10 20 30"),
    ("for that never runs", "n = 0|for i from 1 to n {|print i|}|print 0", "0"),
    ("for with the same start and end", "for i from 2 to 2 {|print i|}", "2"),
    ("for with calculations", "n = 2|for i from n - 1 to n * 2 {|print i|}", "1 2 3 4"),
    ("changing the counter does not change the counting",
     "for i from 1 to 3 {|print i|i = 100|}", "1 2 3"),
    ("count down from 1 to 0 in tenths",
     "for x from 1 to 0 step -0.1 {|print x|}", "1 0.9 0.8 0.7 0.6 0.5 0.4 0.3 0.2 0.1 0"),
    ("a thousand small steps",
     "n = 0|for x from 0 to 1 step 0.001 {|n = n + 1|}|print n", "1001"),
    ("the end is worked out once",
     "n = 3|for i from 1 to n {|n = 100|print i|}", "1 2 3"),
    ("for inside for",
     "for i from 1 to 2 {|for j from 1 to 2 {|print i * 10 + j|}|}", "11 12 21 22"),
    ("for inside a function",
     "func sum(n) {|total = 0|for i from 1 to n {|total = total + i|}|return total|}|print sum(100)",
     "5050"),
    ("return from inside a for",
     "func f() {|for i from 1 to 10 {|if i == 3 { return i }|}|}|print f()", "3"),
    ("for without from", "for i 1 to 3 {|}",
     "Error on line 1: expected 'from' or 'in' after 'i', as in: for i from 1 to 10 "
     "or for fruit in fruits"),
    ("for without to", "for i from 1 3 {|}",
     "Error on line 1: expected 'to', as in: for i from 1 to 10"),
    ("for with true", "for i from true to 3 {|}",
     "Error on line 1: 'for' needs numbers, not true"),

    # for loops with a step, and counting down
    ("step", "for i from 0 to 10 step 2 {|print i|}", "0 2 4 6 8 10"),
    ("step that misses the end", "for i from 1 to 10 step 4 {|print i|}", "1 5 9"),
    ("count down", "for i from 3 to 1 step -1 {|print i|}", "3 2 1"),
    ("count down in threes", "for i from 10 to 1 step -3 {|print i|}", "10 7 4 1"),
    ("negative numbers", "for i from -1 to -3 step -1 {|print i|}", "-1 -2 -3"),
    ("decimal step", "for x from 0 to 1 step 0.25 {|print x|}", "0 0.25 0.5 0.75 1"),
    ("step 0.1 reaches the end", "for x from 0 to 0.3 step 0.1 {|print x|}",
     "0 0.1 0.2 0.3"),
    ("count down to exactly 0", "for x from 0.3 to 0 step -0.1 {|print x|}",
     "0.3 0.2 0.1 0"),
    ("step from a variable", "s = 2|for i from 0 to 6 step s {|print i|}", "0 2 4 6"),
    ("negative step from a variable", "s = -2|for i from 6 to 0 step s {|print i|}",
     "6 4 2 0"),
    ("step from a calculation", "for i from 1 to 9 step 2 * 2 {|print i|}", "1 5 9"),
    ("count down in a function",
     "func down(n) {|for i from n to 1 step -1 {|print i|}|}|down(3)", "3 2 1"),
    ("a variable loop can run zero times when counting down",
     "n = 5|for i from 1 to n step -1 {|print i|}|print 0", "0"),
    ("step 0", "for i from 1 to 5 step 0 {|}",
     "Error on line 1: 'step' cannot be 0, because the loop would never end"),
    ("step 0 from a variable", "s = 0|for i from 1 to 5 step s {|}",
     "Error on line 2: 'step' cannot be 0, because the loop would never end"),
    ("step true", "s = true|for i from 1 to 5 step s {|}",
     "Error on line 2: 'step' needs a number, not true"),
    ("counting down without a step", "for i from 10 to 1 {|}",
     "Error on line 1: this loop never runs, because 10 is bigger than 1. "
     "To count down, add a negative step: for i from 10 to 1 step -1"),
    ("negative step counting up", "for i from 1 to 10 step -1 {|}",
     "Error on line 1: this loop never runs, because it counts down but 10 is "
     "bigger than 1. To count up, use a positive step"),
    ("step as a name", "step = 5",
     "Error on line 1: 'step' is a special word in miniLang, so it cannot be used as a name"),

    # Functions
    ("function call", "func plus(a, b) {|return a + b|}|print plus(3, 4)", "7"),
    ("recursion",
     "func f(n) {|if n <= 1 {|return 1|}|return n * f(n - 1)|}|print f(5)", "120"),
    ("no return gives 0", "func f() {|x = 1|}|print f()", "0"),
    ("return from inside a loop",
     "func f(n) {|i = 0|while i < 10 {|if i == n { return i * 100 }|i = i + 1|}|}|print f(3)",
     "300"),
    ("call before the definition", "print f(1)|func f(a) {|return a + 1|}", "2"),
    ("function gives back true", "func pos(n) {|return n > 0|}|print pos(3)", "true"),
    ("locals stay inside", "x = 1|func f() {|x = 99|}|f()|print x", "1"),
    ("wrong number of inputs", "func f(a) {|}|print f(1, 2)",
     "Error on line 3: 'f' needs 1 input(s) but was given 2"),
    ("unknown function", "print nothing(1)",
     "Error on line 1: there is no function called 'nothing'"),
    ("return outside a function", "return 5",
     "Error on line 1: 'return' can only be used inside a function"),
    ("endless recursion", "func r(n) {|return r(n + 1)|}|print r(0)",
     "Error on line 2: too many function calls inside each other"),

    # Text (strings)
    ("text", 'print "Hello, world!"', ["Hello, world!"]),
    ("empty text", 'print ""', [""]),
    ("text in a variable", 'name = "Ada"|print name', ["Ada"]),
    ("join text", 'print "Hello, " + "Ada" + "!"', ["Hello, Ada!"]),
    ("text then a number", 'print "Age: " + 25', ["Age: 25"]),
    ("a number then text", 'print 25 + " years"', ["25 years"]),
    ("a decimal joined to text", 'print "x = " + 0.1 * 3', ["x = 0.3"]),
    ("a whole decimal joined to text", 'print "x = " + 6 / 3', ["x = 2"]),
    ("true joined to text", 'print "Done: " + true', ["Done: true"]),
    ("+ works left to right", 'print "Sum: " + 1 + 2', ["Sum: 12"]),
    ("brackets first", 'print "Sum: " + (1 + 2)', ["Sum: 3"]),
    ("single quotes", "print 'Hello'", ["Hello"]),
    ("empty single quotes", "print ''", [""]),
    ("double quotes inside single quotes", """print '"miniLang"'""", ['"miniLang"']),
    ("single quotes inside double quotes", "print \"'miniLang'\"", ["'miniLang'"]),
    ("an apostrophe inside double quotes", "print \"It's sunny\"", ["It's sunny"]),
    ("both kinds joined", """print 'She said "' + "it's" + ' fine"'""",
     ['She said "it\'s fine"']),
    ("single and double quotes are the same text", "print 'a' == \"a\"", "true"),
    ("a backslash is just a backslash", r'print "C:\Users\Ada"', [r"C:\Users\Ada"]),
    ("backslash n is not a new line", r'print "a\nb"', [r"a\nb"]),
    ("# inside text is not a comment", 'print "#1"  # a comment', ["#1"]),
    ("keywords inside text", 'print "if while print"', ["if while print"]),
    ("text equals text", 'print "ab" == "ab"', "true"),
    ("text does not equal other text", 'print "ab" == "abc"', "false"),
    ("capitals matter", 'print "Ab" == "ab"', "false"),
    ("text with !=", 'print "ab" != "cd"', "true"),
    ("text is never a number", 'print "5" == 5', "false"),
    ("text is never true", 'print "true" == true', "false"),
    ("text from a function",
     'func greet(who) {|return "Hi, " + who|}|print greet("Bo")', ["Hi, Bo"]),
    ("text in a for loop", 'for i from 1 to 2 {|print "Round " + i|}',
     ["Round 1", "Round 2"]),
    ("text never closed", 'print "hello',
     "Error on line 1: the text starting here is never closed. Add a \" at the end of it"),
    ("text never closed on its line", 'x = 1|print "hello|print 2',
     "Error on line 2: the text starting here is never closed. Add a \" at the end of it"),
    ("single quote never closed", "print 'hello",
     "Error on line 1: the text starting here is never closed. Add a ' at the end of it"),
    ("text must end with the same kind of quote", """print "hello'""",
     "Error on line 1: the text starting here is never closed. Add a \" at the end of it"),
    ("errors show text with a double quote in single quotes", """print 'say "x"' - 1""",
     """Error on line 1: '-' needs two numbers, not 'say "x"' and 1"""),
    ("text minus a number", 'print "a" - 1',
     "Error on line 1: '-' needs two numbers, not \"a\" and 1"),
    ("text times a number", 'print "a" * 2',
     "Error on line 1: '*' needs two numbers, not \"a\" and 2"),
    ("minus text", 'print -"a"', "Error on line 1: '-' needs a number, not \"a\""),
    ("no alphabetical order yet", 'print "apple" < "banana"',
     "Error on line 1: '<' needs two numbers, not \"apple\" and \"banana\""),
    ("text as a condition", 'if "yes" {|print 1|}',
     "Error on line 1: a condition must be true or false, not \"yes\""),
    ("not with text", 'print not "x"',
     "Error on line 1: 'not' needs true or false, not \"x\""),
    ("for with text", 'for i from "a" to 3 {|}',
     "Error on line 1: 'for' needs numbers, not \"a\""),

    # Lists
    ('make and print a list', 'print [1, 2, 3]', ['[1, 2, 3]']),
    ('an empty list', 'print []', ['[]']),
    ('text in a list is shown in quotes', 'print ["a", "b"]', ['["a", "b"]']),
    ('a mixed list', 'print [1, "two", true, [3, 4]]', ['[1, "two", true, [3, 4]]']),
    ('the first item is 1', 'f = ["a", "b", "c"]|print f[1]', ['a']),
    ('the last item', 'f = ["a", "b", "c"]|print f[length(f)]', ['c']),
    ('an item from a calculation', 'f = ["a", "b"]|print f[1 + 1]', ['b']),
    ('a whole decimal is a fine item number', 'f = ["a", "b"]|print f[4 / 2]', ['b']),
    ('change an item', 'f = ["a", "b"]|f[2] = "z"|print f', ['["a", "z"]']),
    ('a list inside a list', 'g = [[1, 2], [3, 4]]|print g[2][1]', '3'),
    ('change an item inside an inner list', 'g = [[1, 2], [3, 4]]|g[2][1] = 30|print g', ['[[1, 2], [30, 4]]']),
    ('minus an item', 'f = [1, 2, 3]|print -f[2] * 2', '-4'),
    ('length of a list', 'print length([1, 2, 3])', '3'),
    ('length of an empty list', 'print length([])', '0'),
    ('length of text', 'print length("hello")', '5'),
    ('add', 'f = [1]|add(f, 2)|print f', ['[1, 2]']),
    ('add to an empty list', 'f = []|add(f, "a")|print f', ['["a"]']),
    ('add gives back the list', 'f = add([1], 2)|print f', ['[1, 2]']),
    ('remove', 'f = ["a", "b", "c"]|remove(f, 2)|print f', ['["a", "c"]']),
    ('remove gives back the list', 'f = remove([1, 2], 1)|print f', ['[2]']),
    ('join a list to text', 'print "Items: " + [1, 2]', ['Items: [1, 2]']),
    ('equal lists', 'print [1, 2] == [1, 2]', 'true'),
    ('order matters', 'print [1, 2] == [2, 1]', 'false'),
    ('decimals in lists compare as they print', 'print [0.1 + 0.2] == [0.3]', 'true'),
    ('a list is never a number', 'print [1] == 1', 'false'),
    ('inner lists compared too', 'print [[1]] != [[1]]', 'false'),
    ('a list over several lines', 'f = [|1,|2,|]|print f', ['[1, 2]']),
    ('for in', 'for x in ["a", "b"] {|print x|}', ['a', 'b']),
    ('for in an empty list', 'for x in [] {|print x|}|print 0', '0'),
    ('for in adds up', 't = 0|for n in [10, 20, 30] {|t = t + n|}|print t', '60'),
    ('for in goes through the list as it was', 'f = [1, 2]|for x in f {|add(f, 9)|print x|}|print f', ['1', '2', '[1, 2, 9, 9]']),
    ('for in inside a function', 'func total(list) {|t = 0|for n in list {|t = t + n|}|return t|}|print total([1, 2, 3])', '6'),
    ('build a list in a loop', 's = []|for i from 1 to 3 {|add(s, i * i)|}|print s', ['[1, 4, 9]']),
    ('b = a makes a copy', 'a = [1]|b = a|add(b, 2)|print a|print b', ['[1]', '[1, 2]']),
    ('an inner list is copied too', 'g = [[1]]|r = g[1]|r[1] = 5|print g', ['[[1]]']),
    ('add copies the item', 'a = [1]|b = []|add(b, a)|add(a, 2)|print b', ['[[1]]']),
    ('add a list to itself', 'a = [1]|add(a, a)|print a', ['[1, [1]]']),
    ('add to an inner list', 'g = [[1], [2]]|add(g[1], 5)|print g', ['[[1, 5], [2]]']),
    ('a function gets a copy of its input', 'func f(list) {|add(list, 9)|}|a = [1]|f(a)|print a', ['[1]']),
    ('a function gives back a changed list', 'func f(list) {|add(list, 9)|return list|}|a = [1]|a = f(a)|print a', ['[1, 9]']),
    ('a function cannot change an outside list', 'g = [1]|func f() {|add(g, 9)|print g|}|f()|print g', ['[1, 9]', '[1]']),
    ('item 0', 'f = ["a"]|print f[0]', 'Error on line 2: lists start at 1 in miniLang, so the first item is f[1]'),
    ('past the end', 'f = ["a"]|print f[2]', 'Error on line 2: there is no item 2, f has 1 item'),
    ('an empty list has no items', 'f = []|print f[1]', 'Error on line 2: there is no item 1, f has no items'),
    ('negative item', 'f = ["a", "b"]|print f[-1]', 'Error on line 2: there is no item -1, f has 2 items'),
    ('setting one past the end', 'f = ["a", "b"]|f[3] = "c"', 'Error on line 2: there is no item 3, f has 2 items. Use add to put a new item at the end'),
    ('setting far past the end', 'f = ["a", "b"]|f[5] = "c"', 'Error on line 2: there is no item 5, f has 2 items'),
    ('an inner list past the end', 'g = [[1]]|print g[1][3]', 'Error on line 2: there is no item 3, the list has 1 item'),
    ('item 1.5', 'f = ["a"]|print f[1.5]', 'Error on line 2: item numbers must be whole numbers, not 1.5'),
    ('item text', 'f = ["a"]|print f["x"]', 'Error on line 2: item numbers must be whole numbers, not "x"'),
    ('[ ] on text', 'print "abc"[1]', 'Error on line 1: \'[ ]\' needs a list, not "abc"'),
    ('[ ] on a number', 'x = 5|print x[1]', "Error on line 2: '[ ]' needs a list, not 5"),
    ('length of a number', 'print length(5)', "Error on line 1: 'length' needs a list or text, not 5"),
    ('add to a number', 'add(5, 1)', "Error on line 1: 'add' needs a list first, not 5"),
    ('remove past the end', 'remove([1], 3)', 'Error on line 1: there is no item 3, the list has 1 item'),
    ('wrong number of inputs to a built-in', 'print length(1, 2)', "Error on line 1: 'length' needs 1 input(s) but was given 2"),
    ('a function named like a built-in', 'func length(x) {|}', "Error on line 1: 'length' is a built-in function, so another name is needed"),
    ('for in a number', 'for x in 5 {|}', "Error on line 1: 'for ... in' needs a list, not 5"),
    ('for in text', 'for x in "abc" {|}', 'Error on line 1: \'for ... in\' needs a list, not "abc"'),
    ('list never closed', 'print [1, 2', "Error on line 1: the '[' on line 1 is never closed"),
    ('missing comma', 'print [1 2]', "Error on line 1: expected ',' or ']'"),
    ('no + for lists yet', 'print [1] + [2]', "Error on line 1: '+' needs two numbers, not [1] and [2]"),
    ('a list as a condition', 'if [] {|}', 'Error on line 1: a condition must be true or false, not []'),
    ('missing = after an item', 'f = [1]|f[1] 5', 'Error on line 2: expected \'=\', as in: fruits[1] = "apple"'),
    ('in as a name', 'in = 3', "Error on line 1: 'in' is a special word in miniLang, so it cannot be used as a name"),

    # Scanner and compiler mistakes
    ("unknown character", "print 1 $ 2", "Error on line 1: unexpected character '$'"),
    ("missing bracket", "print (1 + 2", "Error on line 1: expected ')'"),
    ("two comparisons in a row", "print 1 < 2 < 3",
     "Error on line 1: expected an operator or the end of the line"),
    ("comments are ignored", "# nothing here|print 1  # or here", "1"),
    ("a keyword as a variable", "to = 5",
     "Error on line 1: 'to' is a special word in miniLang, so it cannot be used as a name"),
    ("a keyword as a value", "x = from",
     "Error on line 1: 'from' is a special word in miniLang, so it cannot be used as a name"),
]


# --- 3. Random calculations, compared with Python ---

def random_expression(depth=0):
    """Make up a calculation, such as (3 - 7) * 2.5 + -1."""
    if depth > 3 or random.random() < 0.3:
        return random.choice(["0", "1", "2", "3", "7", "10", "2.5", "0.5"])
    operator = random.choice(["+", "-", "*", "/", "+", "-", "*"])
    left = random_expression(depth + 1)
    right = random_expression(depth + 1)
    if random.random() < 0.2:
        return f"-({left} {operator} {right})"
    return f"({left} {operator} {right})"


def random_condition():
    left = random_expression(2)
    right = random_expression(2)
    operator = random.choice(["<", ">", "<=", ">=", "==", "!="])
    return f"{left} {operator} {right}"


def round_15(value):
    """miniLang compares decimals rounded to 15 digits. Python does not."""
    return float(f"{value:.15g}") if isinstance(value, float) else value


def python_answer(source):
    """What Python gives for the same calculation, in miniLang's style."""
    try:
        for operator in ["<=", ">=", "==", "!=", "<", ">"]:
            if f" {operator} " in source:
                left, right = source.split(f" {operator} ")
                left, right = round_15(eval(left)), round_15(eval(right))
                # The values are passed in, because MicroPython's eval
                # cannot see this function's variables.
                values = {"left": left, "right": right}
                return show_value(eval(f"left {operator} right", values))
        return show_value(eval(source))
    except ZeroDivisionError:
        return "Error on line 1: cannot divide by zero"


# --- 4. The step-by-step record (VM(record=True)), used by the website ---

def record(source, max_steps=None):
    """Run a program while recording, and return the VM afterwards."""
    code, lines = compile_program(scan(source))[:2]
    vm = VM(record=True, max_steps=max_steps)
    with redirect_stdout(io.StringIO()):
        vm.run(code, lines)
    return vm


def record_checks(check, samples):
    # What the record says was printed is exactly what the program prints.
    for name, source in samples:
        printed = [step["printed"] for step in record(source).steps if step["printed"] is not None]
        check(f"record: {name} prints the same", run(source), printed)

    # The --trace text is made from the record, and looks exactly as before.
    vm = record("x = 2\nprint x * 3")
    check("record: --trace text", [
        "      0  PUSH 2               stack: [2]",
        "      1  STORE x              stack: []  variables: {x: 2}",
        "      2  LOAD x               stack: [2]  variables: {x: 2}",
        "      3  PUSH 3               stack: [2, 3]  variables: {x: 2}",
        "      4  MUL                  stack: [6]  variables: {x: 2}",
        "      5  PRINT                stack: []  variables: {x: 2}",
    ], [show_step(step) for step in vm.steps])

    # Each step knows its source line, and the calls in progress.
    vm = record("func f(n) {\n    return n + 1\n}\nprint f(1)")
    check("record: source lines", ["4", "4", "1", "2", "2", "2", "2", "4"],
          [str(step["line"]) for step in vm.steps if step["op"] != "JUMP"])
    check("record: calls in progress", ["0", "0", "1", "1", "1", "1", "1", "0", "0"],
          [str(step["calls"]) for step in vm.steps])

    # A list changed later does not change an earlier snapshot.
    vm = record("a = [1]\nadd(a, 2)")
    check("record: snapshots do not change", ["[1]", "[1, 2]"],
          [vm.steps[2]["variables"]["a"], vm.steps[-1]["variables"]["a"]])

    # max_steps ends a program that never ends, and says it was cut short.
    vm = record("while true {\n}", max_steps=50)
    check("record: max_steps stops an endless loop", ["50", "True"], [str(len(vm.steps)), str(vm.cut_short)])
    vm = record("print 1", max_steps=2)
    check("record: a program that ends in time is not cut short", ["2", "False"], [str(len(vm.steps)), str(vm.cut_short)])

    # compile_program says where each function starts: where its CALLs go.
    code, _, starts = compile_program(scan("func a() {\n}\nfunc b(x) {\n}\na()\nb(1)"))
    calls = [arg for op, arg in code if op == "CALL"]
    check("record: where functions start", [str(starts["a"]), str(starts["b"])], [str(c) for c in calls])


# --- Running the tests ---

def main():
    passed = 0
    failures = []

    def check(name, expected, actual):
        nonlocal passed
        if actual == expected:
            passed += 1
        else:
            failures.append((name, expected, actual))

    for filename, expected in SAMPLES.items():
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "examples", filename)
        with open(path, encoding="utf-8-sig") as file:
            lines = expected if isinstance(expected, list) else expected.split()
            check(filename, lines, run(file.read()))

    for name, source, expected in CASES:
        lines = run(source.replace("|", "\n"))
        if isinstance(expected, list):
            check(name, expected, lines)
        elif expected.startswith("Error"):
            check(name, [expected], lines[-1:])
        else:
            check(name, expected.split(), lines)

    samples = []
    for filename in SAMPLES:
        path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "examples", filename)
        with open(path, encoding="utf-8-sig") as file:
            samples.append((filename, file.read()))
    record_checks(check, samples)

    random.seed(1)  # the same "random" calculations every time
    for _ in range(500):
        source = random.choice([random_expression, random_condition])()
        check(f"print {source}", [python_answer(source)], run(f"print {source}"))

    total = passed + len(failures)
    for name, expected, actual in failures:
        print(f"FAILED: {name}")
        print(f"    expected: {' | '.join(expected)}")
        print(f"    actual:   {' | '.join(actual)}")
    print(f"{passed} of {total} tests passed")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
