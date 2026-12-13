"""The miniLang virtual machine (VM).

The VM runs bytecode: a list of (op, arg) instructions. It keeps its working
values on a stack, where the last value put on is the first one taken off.
Variables live in a dictionary, so they can be found by name at any time.

Lists are copied whenever they are saved: in a variable, as a function input,
or as an item of another list. So b = a gives b its own copy of a's list, and
changing one never changes the other. Numbers and text cannot be changed, so
for them a copy and the original are the same thing.

Run this file to see some examples:   python vm.py
"""

import math

MAX_CALLS = 10000  # how many function calls can be waiting at the same time

# The built-in functions, and how many inputs each one takes.
BUILT_IN = {"length": 1, "add": 2, "remove": 2}

# The symbol for each instruction that needs numbers, for error messages.
SYMBOLS = {
    "ADD": "+", "SUB": "-", "MUL": "*", "DIV": "/",
    "LESS": "<", "GREATER": ">", "LESS_EQUAL": "<=", "GREATER_EQUAL": ">=",
}


def is_number(value):
    # Python counts True and False as numbers (1 and 0). miniLang does not.
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def copy_value(value):
    """A copy of a list, including any lists inside it. Other values as they are."""
    if isinstance(value, list):
        return [copy_value(item) for item in value]
    return value


def count_items(items):
    """1 item, 3 items, no items."""
    if not items:
        return "no items"
    return "1 item" if len(items) == 1 else f"{len(items)} items"


def describe(value):
    """How a value is shown in an error message and in --trace.

    Text is shown in quotes, so that "5" and 5 look different. Like a program,
    it uses single quotes if the text has a double quote in it.
    """
    if isinstance(value, str):
        if '"' in value and "'" not in value:
            return f"'{value}'"
        return f'"{value}"'
    return show_value(value)


def is_true(value, who):
    """Check that a value is true or false, and say which.

    if, while, and, or and not only accept true or false. Anything else, such
    as a number, is a mistake. who is used in the error message.
    """
    if not isinstance(value, bool):
        raise VMError(f"{who} true or false, not {describe(value)}")
    return value


def rounded(value):
    """Round a decimal to 15 digits, to hide the tiny errors decimals have.

    The computer stores 0.1 + 0.2 as 0.30000000000000004. Rounded, it is 0.3.
    print and all comparisons use this, so 0.1 + 0.2 == 0.3 is true, just as it
    looks. Whole numbers are exact already, so they are left alone.
    """
    if isinstance(value, float):
        # Adding 0.0 turns -0.0 into 0.
        return float(f"{value:.15g}") + 0.0
    return value


def tidy_sum(result, left, right):
    """Turn the tiny error left when two decimals cancel out into 0.

    Each decimal is only exact to about 16 digits. When two decimals cancel,
    as in 0.1 + 0.2 - 0.3, the error is all that is left: Python gives
    0.000000000000000055 instead of 0. An answer that small compared with the
    inputs can only be that error, so miniLang makes it 0. Any other answer is
    kept as it is.
    """
    scale = max(abs(left), abs(right))
    if isinstance(result, float) and abs(result) < scale * 1e-15:
        return 0.0
    return result


def values_equal(left, right):
    # Python says 1 == True. In miniLang a number never equals true or false.
    if isinstance(left, bool) != isinstance(right, bool):
        return False
    # Two lists are equal if they have the same items in the same order.
    if isinstance(left, list) or isinstance(right, list):
        return (
            isinstance(left, list) and isinstance(right, list)
            and len(left) == len(right)
            and all(values_equal(a, b) for a, b in zip(left, right))
        )
    return rounded(left) == rounded(right)


def show_value(value):
    """The text miniLang prints for a value.

    Text is printed as it is, without quotes. true and false are in lower
    case. Decimals are shown the way a person would write them: 6 / 3 shows 2
    (not 2.0), and 0.1 + 0.2 shows 0.3 (not 0.30000000000000004, which is how
    the computer stores it). A list shows its items in [ ], with text in quotes
    so each item can be seen clearly: ["apple", 2, true].
    """
    if isinstance(value, list):
        return "[" + ", ".join(describe(item) for item in value) + "]"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float):
        if value == 0:  # also turns -0.0 into 0
            return "0"
        # The number rounded to 15 digits, as text. (Not repr(), which on
        # MicroPython can show the tiny error: 8.050000000000001 for 8.05.)
        text = f"{value:.15g}"
        if float(text) in (math.inf, -math.inf):
            text = repr(float(text))  # only the very largest decimals reach this
        elif abs(value) < SMALLEST_FULL_DECIMAL:
            text = shortest_text(float(text))
        return plain_number(text)
    return str(value)


# Decimals smaller than this (about 2 followed by 308 zeros after the point)
# are stored with fewer than 15 exact digits.
SMALLEST_FULL_DECIMAL = 2.2250738585072014e-308


def shortest_text(value):
    """The shortest text that still means exactly this decimal.

    Only needed for the tiniest decimals, which cannot hold 15 exact digits:
    for them, 15 digits would show digits that mean nothing.
    """
    for digits in range(1, 18):
        text = f"{value:.{digits}g}"
        if float(text) == value:
            return text
    return repr(value)


def plain_number(text):
    """Write a number the way a person would: no exponent, no needless zeros.

    Python writes some numbers with an exponent: 1e-07 means 1 times 10 to the
    power -7. This turns 1e-07 into 0.0000001, 1e+16 into 10000000000000000,
    and 2.0 into 2. It only moves the decimal point in the text, so no digit
    changes. (This is done by hand, not with Python's decimal module, so that
    miniLang also runs on MicroPython, the small Python the website uses.)
    """
    sign = ""
    if text.startswith("-"):
        sign, text = "-", text[1:]
    if text == "inf":  # only the very largest decimals, rounded, reach this
        return sign + "Infinity"
    exponent = 0
    if "e" in text:
        text, power = text.split("e")
        exponent = int(power)
    whole, _, fraction = text.partition(".")
    digits = whole + fraction
    point = len(whole) + exponent  # where the decimal point goes in digits

    if point <= 0:
        text = "0." + "0" * -point + digits
    elif point >= len(digits):
        text = digits + "0" * (point - len(digits))
    else:
        text = digits[:point] + "." + digits[point:]

    if "." in text:
        text = text.rstrip("0").rstrip(".")
    text = text.lstrip("0")
    if text == "" or text.startswith("."):
        text = "0" + text
    return sign + text


def show_instruction(op, arg):
    """An instruction as text, such as PUSH 5, PUSH "hi" or STORE x."""
    if arg is None:
        return op
    if op == "PUSH":  # the value pushed is shown like a value on the stack
        return f"{op} {describe(arg)}"
    return f"{op} {arg}"


def show_step(step):
    """One line of --trace: an instruction, then the stack and variables after it."""
    line = f"    {step['position']:>3}  {step['instruction']:<20} stack: [{', '.join(step['stack'])}]"
    if step["variables"]:
        variables = ", ".join(f"{name}: {value}" for name, value in step["variables"].items())
        line += f"  variables: {{{variables}}}"
    return line


class VMError(Exception):
    """Something went wrong while running a miniLang program."""


class VM:
    def __init__(self, trace=False, record=False, max_steps=None):
        self.trace = trace  # if True, show the stack after every instruction
        # If record is True, the VM keeps a snapshot of itself after every
        # instruction in self.steps: data, not text, for the website's
        # step-by-step view. max_steps ends the run after that many steps, so
        # a program that never ends still gives a result.
        self.record = record
        self.max_steps = max_steps
        self.reset()

    def reset(self):
        self.stack = []
        self.position = 0  # which instruction comes next

        # Each function call gets its own variables. Outside any function,
        # self.variables and self.global_variables are the same dictionary.
        self.global_variables = {}
        self.variables = self.global_variables

        # For every call in progress: where to go back to, and the variables
        # of the code that made the call.
        self.calls = []

        self.steps = []         # the snapshots, when recording
        self.cut_short = False  # True if the run stopped at max_steps
        self.printed = None     # what the last instruction printed, if anything

    def push(self, value):
        self.stack.append(value)

    def pop(self):
        if not self.stack:
            raise VMError("the stack is empty, there is nothing to take off")
        return self.stack.pop()

    def run(self, code, lines=None):
        """Run the bytecode. If given, lines is used in error messages."""
        self.reset()
        while self.position < len(code):
            current = self.position
            op, arg = code[current]
            # Move on before executing, so that a jump can change the position.
            self.position += 1
            try:
                self.execute(op, arg)
            except (VMError, OverflowError, ValueError) as error:
                # Python raises the last two when a number gets too large.
                message = error if isinstance(error, VMError) else "number too large"
                where = "" if lines is None else f"line {lines[current]}: "
                raise VMError(f"{where}{message}") from None
            if self.trace or self.record:
                step = self.snapshot(current, op, arg, lines)
                if self.trace:
                    print(show_step(step))
                if self.record:
                    self.steps.append(step)
                    if self.max_steps is not None and len(self.steps) >= self.max_steps:
                        self.cut_short = self.position < len(code)
                        return

    def snapshot(self, current, op, arg, lines=None):
        """The VM just after one instruction, as data.

        Values are turned into text straight away, as describe() shows them,
        because a list can change later and the snapshot must not.
        """
        step = {
            "position": current,          # which instruction this was
            "instruction": show_instruction(op, arg),
            "op": op,
            "line": None if lines is None else lines[current],
            "stack": [describe(value) for value in self.stack],
            "variables": {name: describe(value) for name, value in self.variables.items()},
            "calls": len(self.calls),     # how many function calls are in progress
            "printed": self.printed,      # the text PRINT showed, or None
        }
        self.printed = None
        return step

    def execute(self, op, arg):
        if op == "PUSH":
            self.push(arg)

        elif op == "POP":  # take the top value off and forget it
            self.pop()

        elif op == "STORE":  # take the top value off and save it under a name
            self.variables[arg] = copy_value(self.pop())

        elif op == "LOAD":  # put a variable's value on the stack
            if arg in self.variables:
                self.push(self.variables[arg])
            elif arg in self.global_variables:
                value = self.global_variables[arg]
                if isinstance(value, list):
                    # A function gets its own copy of an outside list, so that
                    # changing it, as in add(fruits, "fig"), only affects this
                    # call. This is the same rule as fruits = ... inside a
                    # function, which also only affects that call.
                    value = copy_value(value)
                    self.variables[arg] = value
                self.push(value)
            else:
                raise VMError(f"variable '{arg}' does not have a value yet")

        elif op == "BUILD_LIST":  # take arg values off, put one list back
            items = [copy_value(self.pop()) for _ in range(arg)]
            items.reverse()  # the last item came off first
            self.push(items)

        elif op == "GET_ITEM":  # list[position]: arg is the list's name, if known
            position = self.pop()
            items = self.pop()
            self.push(items[self.find_item(items, position, arg)])

        elif op == "SET_ITEM":  # list[position] = value
            value = self.pop()
            position = self.pop()
            items = self.pop()
            items[self.find_item(items, position, arg, setting=True)] = copy_value(value)

        elif op == "BUILT_IN":
            self.built_in(arg)

        # The list after "in" in a for loop must be a list.
        elif op == "CHECK_LIST":
            if not isinstance(self.stack[-1], list):
                raise VMError(f"'for ... in' needs a list, not {describe(self.stack[-1])}")

        elif op == "PRINT":
            self.printed = show_value(self.pop())
            print(self.printed)

        elif op == "JUMP":
            self.position = arg

        elif op == "JUMP_IF_FALSE":
            if not is_true(self.pop(), "a condition must be"):
                self.position = arg

        # For "and" and "or". If the jump happens, the value stays on the stack
        # as the answer. If not, it is taken off and the right side decides.
        # Either way the answer is true or false.
        elif op == "JUMP_IF_FALSE_OR_POP":
            if is_true(self.stack[-1], "'and' needs"):
                self.pop()
            else:
                self.position = arg

        elif op == "JUMP_IF_TRUE_OR_POP":
            if is_true(self.stack[-1], "'or' needs"):
                self.position = arg
            else:
                self.pop()

        elif op == "NOT":
            self.push(not is_true(self.pop(), "'not' needs"))

        # The start and end of a for loop must be numbers.
        elif op == "CHECK_NUMBER":
            if not is_number(self.stack[-1]):
                raise VMError(f"'{arg}' needs numbers, not {describe(self.stack[-1])}")

        # The step of a for loop must be a number, and not 0.
        elif op == "CHECK_STEP":
            step = self.stack[-1]
            if not is_number(step):
                raise VMError(f"'step' needs a number, not {describe(step)}")
            if step == 0:
                raise VMError("'step' cannot be 0, because the loop would never end")

        # The right side of "and" or "or" must also be true or false.
        elif op == "CHECK_TRUE_FALSE":
            is_true(self.stack[-1], f"'{arg}' needs")

        elif op == "CALL":
            if len(self.calls) >= MAX_CALLS:
                raise VMError("too many function calls inside each other")
            # Remember where we were, then start the function with no variables.
            self.calls.append((self.position, self.variables))
            self.variables = {}
            self.position = arg

        elif op == "RETURN":
            # The result stays on the stack, where the caller will find it.
            self.position, self.variables = self.calls.pop()

        elif op == "NEG":
            value = self.pop()
            if not is_number(value):
                raise VMError(f"'-' needs a number, not {describe(value)}")
            self.push(-value)

        else:
            self.execute_two_values(op)

    def find_item(self, items, position, name=None, setting=False):
        """Check list[position], and return where the item is in Python's list.

        miniLang counts from 1, and Python counts from 0, so item 1 is at 0.
        name is the list's variable name, if known, for the error messages.
        """
        if not isinstance(items, list):
            raise VMError(f"'[ ]' needs a list, not {describe(items)}")
        number = rounded(position) if is_number(position) else None
        if number is None or number != int(number):
            raise VMError(f"item numbers must be whole numbers, not {describe(position)}")
        number = int(number)
        if number == 0:
            first = f"{name}[1]" if name else "item 1"
            raise VMError(f"lists start at 1 in miniLang, so the first item is {first}")
        if not 1 <= number <= len(items):
            message = f"there is no item {number}, {name or 'the list'} has {count_items(items)}"
            if setting and number == len(items) + 1:
                message += ". Use add to put a new item at the end"
            raise VMError(message)
        return number - 1

    def built_in(self, name):
        """Run one of the built-in functions. Its inputs are on the stack."""
        if name == "length":
            value = self.pop()
            if not isinstance(value, (list, str)):
                raise VMError(f"'length' needs a list or text, not {describe(value)}")
            self.push(len(value))
            return

        # add and remove change the list they are given, then give it back.
        # So both add(fruits, "fig") and fruits = add(fruits, "fig") work.
        second = self.pop()
        items = self.pop()
        if not isinstance(items, list):
            raise VMError(f"'{name}' needs a list first, not {describe(items)}")
        if name == "add":  # add(list, item): put the item at the end
            items.append(copy_value(second))
        else:  # remove(list, position): take that item out
            del items[self.find_item(items, second)]
        self.push(items)

    def execute_two_values(self, op):
        """Instructions that take two values off and put one result back."""
        # For 10 - 4 we push 10, then 4. So the RIGHT value comes off first.
        right = self.pop()
        left = self.pop()

        # + with text on either side joins the two into one piece of text.
        # The other side is turned into text first: "Age: " + 25 is "Age: 25".
        if op == "ADD" and (isinstance(left, str) or isinstance(right, str)):
            self.push(show_value(left) + show_value(right))
            return

        if op in SYMBOLS and not (is_number(left) and is_number(right)):
            raise VMError(
                f"'{SYMBOLS[op]}' needs two numbers, not "
                f"{describe(left)} and {describe(right)}"
            )

        if op == "ADD":
            result = tidy_sum(left + right, left, right)
        elif op == "SUB":
            result = tidy_sum(left - right, left, right)
        elif op == "MUL":
            result = left * right
        elif op == "DIV":
            if right == 0:
                raise VMError("cannot divide by zero")
            result = left / right
        elif op == "LESS":
            result = rounded(left) < rounded(right)
        elif op == "GREATER":
            result = rounded(left) > rounded(right)
        elif op == "LESS_EQUAL":
            result = rounded(left) <= rounded(right)
        elif op == "GREATER_EQUAL":
            result = rounded(left) >= rounded(right)
        elif op == "EQUAL":
            result = values_equal(left, right)
        elif op == "NOT_EQUAL":
            result = not values_equal(left, right)
        else:
            raise VMError(f"unknown instruction: {op}")

        # Python turns a decimal that grows too large into "infinity".
        if result in (math.inf, -math.inf):
            raise VMError("number too large")
        self.push(result)


# These examples only run when you start this file directly. They are written
# by hand, to show the VM on its own. Normally the compiler makes these lists.
if __name__ == "__main__":
    print("print (1 + 2) * 3")
    VM(trace=True).run([
        ("PUSH", 1),
        ("PUSH", 2),
        ("ADD", None),
        ("PUSH", 3),
        ("MUL", None),
        ("PRINT", None),
    ])

    print()
    print("print 10 - 4")
    VM(trace=True).run([
        ("PUSH", 10),
        ("PUSH", 4),
        ("SUB", None),
        ("PRINT", None),
    ])
