"""The miniLang compiler.

The compiler turns tokens from the scanner into bytecode for the VM:

    PRINT, 1, +, 2, EOF   ->   PUSH 1, PUSH 2, ADD, PRINT

It follows the grammar, which is the set of rules for what a program looks like:

    program     ->  any number of statements, one per line
    statement   ->  "print" expression
                or  NAME "=" expression
                or  NAME "[" expression "]" "=" expression   (and [ ] [ ] ...)
                or  "if" expression block, then maybe "else" block (or another if)
                or  "while" expression block
                or  "for" NAME "from" expression "to" expression, then maybe
                    "step" expression, then block
                or  "for" NAME "in" expression block
                or  "func" NAME "(" names ")" block
                or  "return", then maybe an expression
                or  a function call
    block       ->  "{" statements "}"

    expression  ->  and   then any number of:  "or" and
    and         ->  not   then any number of:  "and" not
    not         ->  "not" not   or   comparison
    comparison  ->  sum   then maybe one:      (< > <= >= == !=) sum
    sum         ->  term  then any number of:  ("+" or "-") term
    term        ->  unary then any number of:  ("*" or "/") unary
    unary       ->  "-" unary   or   item
    item        ->  primary  then any number of:  "[" expression "]"
    primary     ->  NUMBER   or   STRING   or   "true"   or   "false"
                or  NAME   or   call   or   list
                or  "(" expression ")"
    call        ->  NAME "(" expressions separated by commas ")"
    list        ->  "[" expressions separated by commas "]"

Each rule is a method below, and the methods call each other just as the rules
do. This technique is called recursive descent.

Run this file to see some examples:   python compiler.py
"""

from scanner import KEYWORDS
from vm import BUILT_IN, show_value

# The error Python raises when methods call each other too deeply. MicroPython,
# the small Python the website uses, has no RecursionError and raises
# RuntimeError instead.
try:
    TOO_DEEP = RecursionError
except NameError:
    TOO_DEEP = RuntimeError

COMPARISONS = {
    "<": "LESS",
    ">": "GREATER",
    "<=": "LESS_EQUAL",
    ">=": "GREATER_EQUAL",
    "==": "EQUAL",
    "!=": "NOT_EQUAL",
}


class CompileError(Exception):
    """The tokens are fine on their own but do not form a valid program."""


class Compiler:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0     # which token we are on
        self.code = []   # the bytecode we have written so far
        self.lines = []  # the source line each instruction came from

        self.functions = {}  # name -> (where its code starts, how many inputs)
        self.calls = []      # calls to connect to their functions at the end
        self.in_function = False
        self.depth = 0       # how many { } blocks we are inside

    # --- Helpers for reading tokens ---

    def peek(self):
        """Return the kind of the current token without moving past it."""
        return self.tokens[self.pos].kind

    def advance(self):
        """Return the current token and move to the next one."""
        token = self.tokens[self.pos]
        self.pos += 1
        return token

    def expect(self, kind, message):
        """Move past a token that has to be here."""
        if self.peek() != kind:
            self.error(message)
        return self.advance()

    def end_of_line(self):
        # A "}" also ends a statement, so { print x } can go on one line.
        if self.peek() not in ("NEWLINE", "EOF", "}"):
            self.error("expected an operator or the end of the line")

    def keyword_error(self):
        """A keyword such as 'to' was used where a name or value should be."""
        kind = self.peek()
        for word, keyword in KEYWORDS.items():
            if keyword == kind:
                self.error(f"'{word}' is a special word in miniLang, "
                           "so it cannot be used as a name")

    def error(self, message, line=None):
        if line is None:
            line = self.tokens[self.pos].line
        raise CompileError(f"line {line}: {message}")

    # --- Helpers for writing bytecode ---

    def emit(self, op, arg=None):
        """Add one instruction, and return its position in the bytecode."""
        self.code.append((op, arg))
        self.lines.append(self.tokens[self.pos - 1].line)
        return len(self.code) - 1

    def jump_to_here(self, position):
        """Fill in where an earlier jump goes: the next instruction we write.

        When we write a jump forward, we do not know yet how long the code it
        skips will be. So we leave the target empty and fill it in afterwards.
        """
        op, _ = self.code[position]
        self.code[position] = (op, len(self.code))

    # --- Statements ---

    def program(self):
        while self.peek() != "EOF":
            if self.peek() == "NEWLINE":  # a blank line
                self.advance()
            else:
                self.statement()
        self.connect_calls()
        return self.code, self.lines

    def statement(self):
        kind = self.peek()
        if kind == "PRINT":
            self.advance()
            self.expression()
            self.end_of_line()
            self.emit("PRINT")
        elif kind == "NAME":
            self.name_statement()
        elif kind == "IF":
            self.if_statement()
        elif kind == "WHILE":
            self.while_statement()
        elif kind == "FOR":
            self.for_statement()
        elif kind == "FUNC":
            self.func_statement()
        elif kind == "RETURN":
            self.return_statement()
        else:
            if self.tokens[self.pos + 1].kind == "=":  # as in: to = 5
                self.keyword_error()
            self.error("expected a statement, such as 'print x' or 'x = 5'")

    def name_statement(self):
        name = self.advance().value
        if self.peek() == "(":
            self.call(name)
            self.end_of_line()
            self.emit("POP")  # nobody uses the result, so throw it away
        elif self.peek() == "[":
            self.item_assignment(name)
        else:
            self.expect("=", f"expected '=' or '(' after '{name}'")
            self.expression()
            self.end_of_line()
            # The value is on the stack by now, ready to be stored.
            self.emit("STORE", name)

    def item_assignment(self, name):
        """fruits[2] = "cherry", or grid[1][2] = 5 for a list inside a list.

        The list goes on the stack, then the position, then the new value, and
        SET_ITEM puts the value into the list. For grid[1][2], GET_ITEM first
        finds grid[1], the list that item 2 is in.
        """
        self.emit("LOAD", name)
        label = name  # the list's name, for error messages
        while True:
            self.advance()  # the "["
            self.expression()
            self.expect("]", "expected ']'")
            if self.peek() != "[":
                break
            self.emit("GET_ITEM", label)
            label = None  # a list inside a list has no name of its own
        self.expect("=", "expected '=', as in: fruits[1] = \"apple\"")
        self.expression()
        self.end_of_line()
        self.emit("SET_ITEM", label)

    def block(self):
        if self.peek() == "=":
            self.error("use '==' to compare two values")
        opening = self.expect("{", "expected '{'")
        self.depth += 1
        while self.peek() != "}":
            if self.peek() == "EOF":
                self.error(f"the '{{' on line {opening.line} is never closed")
            elif self.peek() == "NEWLINE":
                self.advance()
            else:
                self.statement()
        self.advance()
        self.depth -= 1

    def if_statement(self):
        self.advance()
        self.expression()
        skip_block = self.emit("JUMP_IF_FALSE")
        self.block()

        if self.find_else():
            skip_else = self.emit("JUMP")  # the if part ran, so skip the else
            self.jump_to_here(skip_block)
            if self.peek() == "IF":
                self.if_statement()
            else:
                self.block()
                self.end_of_line()
            self.jump_to_here(skip_else)
        else:
            self.end_of_line()
            self.jump_to_here(skip_block)

    def find_else(self):
        """Move past "else" if it comes next, even on a later line."""
        pos = self.pos
        while self.tokens[pos].kind == "NEWLINE":
            pos += 1
        if self.tokens[pos].kind != "ELSE":
            return False
        self.pos = pos + 1
        return True

    def while_statement(self):
        self.advance()
        start = len(self.code)
        self.expression()
        leave_loop = self.emit("JUMP_IF_FALSE")
        self.block()
        self.end_of_line()
        self.emit("JUMP", start)  # go back and check the condition again
        self.jump_to_here(leave_loop)

    def for_statement(self):
        """for i from 1 to 10 step 2 { ... } runs the block with i = 1, 3, 5 ...

        "step" is optional and is 1 if left out. A negative step counts down.
        There is no new instruction for this. The compiler writes the same
        bytecode as for this while loop, with hidden variables (the dot in
        their names keeps them apart from the names a program can use):

            i.start = 1
            i.end = 10
            i.count = 0
            i = i.start
            while i <= i.end {
                ...
                i.count = i.count + 1
                i = i.start + i.count * 2
            }

        Working out i from the count each time, instead of adding the step
        again and again, stops the tiny errors in decimals from piling up. It
        also means changing i inside the loop does not change the counting.

        When counting down, the condition is i >= i.end instead. If the step is
        a variable, the compiler cannot know which way the loop goes, so it
        saves the step as i.step and checks its sign every time round.
        """
        example = "as in: for i from 1 to 10 or for fruit in fruits"
        self.advance()
        name = self.expect("NAME", f"expected a name, {example}").value
        if self.peek() == "IN":
            self.for_in_statement(name)
            return
        self.expect("FROM", f"expected 'from' or 'in' after '{name}', {example}")
        first = self.number_expression()
        self.emit("STORE", f"{name}.start")
        self.expect("TO", "expected 'to', as in: for i from 1 to 10")
        last = self.number_expression()
        self.emit("STORE", f"{name}.end")  # worked out once, before the loop

        step = 1
        if self.peek() == "STEP":
            self.advance()
            mark = len(self.code)
            self.expression()
            step = self.constant(mark)
            if step is not None:
                # A plain number is written straight into the loop below, so
                # the instructions that put it on the stack are not needed.
                del self.code[mark:], self.lines[mark:]
            if step is None:  # a variable or a calculation
                self.emit("CHECK_STEP")
                self.emit("STORE", f"{name}.step")
            elif step == 0:
                self.error("'step' cannot be 0, because the loop would never end")
        self.check_loop_runs(name, first, last, step)

        self.emit("PUSH", 0)
        self.emit("STORE", f"{name}.count")
        self.emit("LOAD", f"{name}.start")
        self.emit("STORE", name)

        start = len(self.code)
        if step is None:
            # Which way are we counting? Leaves true or false on the stack.
            self.emit("LOAD", f"{name}.step")
            self.emit("PUSH", 0)
            self.emit("GREATER")
            counting_down = self.emit("JUMP_IF_FALSE")
            self.loop_condition(name, "LESS_EQUAL")
            skip = self.emit("JUMP")
            self.jump_to_here(counting_down)
            self.loop_condition(name, "GREATER_EQUAL")
            self.jump_to_here(skip)
        else:
            self.loop_condition(name, "LESS_EQUAL" if step > 0 else "GREATER_EQUAL")
        leave_loop = self.emit("JUMP_IF_FALSE")

        self.block()
        self.end_of_line()
        # i.count = i.count + 1
        self.emit("LOAD", f"{name}.count")
        self.emit("PUSH", 1)
        self.emit("ADD")
        self.emit("STORE", f"{name}.count")
        # i = i.start + i.count * step
        self.emit("LOAD", f"{name}.start")
        self.emit("LOAD", f"{name}.count")
        if step is None:
            self.emit("LOAD", f"{name}.step")
        else:
            self.emit("PUSH", step)
        self.emit("MUL")
        self.emit("ADD")
        self.emit("STORE", name)
        self.emit("JUMP", start)
        self.jump_to_here(leave_loop)

    def for_in_statement(self, name):
        """for fruit in fruits { ... } runs the block once for each item.

        Like the counting for loop, it needs no new loop instruction. It is
        compiled as if it were this while loop:

            fruit.list = fruits     (a copy, so changing fruits inside the loop
            fruit.count = 1          does not change which items it goes through)
            while fruit.count <= length(fruit.list) {
                fruit = fruit.list[fruit.count]
                ...
                fruit.count = fruit.count + 1
            }
        """
        self.advance()  # "in"
        self.expression()
        self.emit("CHECK_LIST")
        items, count = f"{name}.list", f"{name}.count"
        self.emit("STORE", items)
        self.emit("PUSH", 1)
        self.emit("STORE", count)

        start = len(self.code)
        self.emit("LOAD", count)
        self.emit("LOAD", items)
        self.emit("BUILT_IN", "length")
        self.emit("LESS_EQUAL")
        leave_loop = self.emit("JUMP_IF_FALSE")
        self.emit("LOAD", items)
        self.emit("LOAD", count)
        self.emit("GET_ITEM")
        self.emit("STORE", name)

        self.block()
        self.end_of_line()
        self.emit("LOAD", count)
        self.emit("PUSH", 1)
        self.emit("ADD")
        self.emit("STORE", count)
        self.emit("JUMP", start)
        self.jump_to_here(leave_loop)

    def number_expression(self):
        """Compile the start or end of a for loop, which must be a number."""
        mark = len(self.code)
        self.expression()
        self.emit("CHECK_NUMBER", "for")
        return self.constant(mark)

    def loop_condition(self, name, comparison):
        self.emit("LOAD", name)
        self.emit("LOAD", f"{name}.end")
        self.emit(comparison)

    def constant(self, mark):
        """If the code written since mark is just a number, such as 5 or -1,
        return it. For anything else, such as n or n + 1, return None."""
        code = self.code[mark:]
        if code[-1][0] == "CHECK_NUMBER":
            code = code[:-1]
        if not code or code[0][0] != "PUSH" or type(code[0][1]) not in (int, float):
            return None
        if len(code) == 1:
            return code[0][1]
        if len(code) == 2 and code[1][0] == "NEG":
            return -code[0][1]
        return None

    def check_loop_runs(self, name, first, last, step):
        """Catch a loop that can never run, such as for i from 10 to 1.

        This is only checked when the start, end and step are plain numbers.
        for i from 1 to n is allowed to run zero times when n is 0.
        """
        if first is None or last is None or step is None:
            return
        first_text, last_text = show_value(first), show_value(last)
        if step > 0 and first > last:
            self.error(
                f"this loop never runs, because {first_text} is bigger than "
                f"{last_text}. To count down, add a negative step: "
                f"for {name} from {first_text} to {last_text} step -1"
            )
        if step < 0 and first < last:
            self.error(
                f"this loop never runs, because it counts down but "
                f"{last_text} is bigger than {first_text}. "
                "To count up, use a positive step"
            )

    def func_statement(self):
        if self.depth > 0:
            self.error("a function cannot be defined inside a { } block")
        self.advance()
        name = self.expect("NAME", "expected a function name").value
        if name in BUILT_IN:
            self.error(f"'{name}' is a built-in function, so another name is needed")
        if name in self.functions:
            self.error(f"function '{name}' is already defined")

        self.expect("(", f"expected '(' after '{name}'")
        inputs = []
        while self.peek() != ")":
            if inputs:
                self.expect(",", "expected ',' or ')'")
            input_name = self.expect("NAME", "expected an input name").value
            if input_name in inputs:
                self.error(f"input '{input_name}' is used twice")
            inputs.append(input_name)
        self.advance()

        # The body should only run when it is called, so jump over it for now.
        skip_body = self.emit("JUMP")
        self.functions[name] = (len(self.code), len(inputs))

        # The caller leaves the inputs on the stack. The last one is on top.
        for input_name in reversed(inputs):
            self.emit("STORE", input_name)

        self.in_function = True
        self.block()
        self.in_function = False
        self.end_of_line()

        # If the body ends without a return, the function gives back 0.
        self.emit("PUSH", 0)
        self.emit("RETURN")
        self.jump_to_here(skip_body)

    def return_statement(self):
        if not self.in_function:
            self.error("'return' can only be used inside a function")
        self.advance()
        if self.peek() in ("NEWLINE", "EOF", "}"):
            self.emit("PUSH", 0)
        else:
            self.expression()
            self.end_of_line()
        self.emit("RETURN")

    # --- Expressions ---

    def expression(self):
        self.and_expression()
        while self.peek() == "OR":
            self.advance()
            # If the left side is true, the whole "or" is true: skip the right.
            skip_right = self.emit("JUMP_IF_TRUE_OR_POP")
            self.and_expression()
            self.emit("CHECK_TRUE_FALSE", "or")
            self.jump_to_here(skip_right)

    def and_expression(self):
        self.not_expression()
        while self.peek() == "AND":
            self.advance()
            # If the left side is false, the whole "and" is false: skip the right.
            skip_right = self.emit("JUMP_IF_FALSE_OR_POP")
            self.not_expression()
            self.emit("CHECK_TRUE_FALSE", "and")
            self.jump_to_here(skip_right)

    def not_expression(self):
        if self.peek() == "NOT":
            self.advance()
            self.not_expression()
            self.emit("NOT")
        else:
            self.comparison()

    def comparison(self):
        self.sum()
        if self.peek() in COMPARISONS:
            operator = self.advance().kind
            self.sum()
            self.emit(COMPARISONS[operator])

    def sum(self):
        self.term()
        while self.peek() in ("+", "-"):
            operator = self.advance().kind
            self.term()
            # Both sides are compiled by now, so the operator goes last.
            self.emit("ADD" if operator == "+" else "SUB")

    def term(self):
        self.unary()
        while self.peek() in ("*", "/"):
            operator = self.advance().kind
            self.unary()
            self.emit("MUL" if operator == "*" else "DIV")

    def unary(self):
        if self.peek() == "-":
            self.advance()
            self.unary()
            self.emit("NEG")
        else:
            self.item()

    def item(self):
        """A value, then maybe [position] to take one item of a list."""
        label = self.primary()
        while self.peek() == "[":
            self.advance()
            self.expression()
            self.expect("]", "expected ']'")
            self.emit("GET_ITEM", label)
            label = None

    def primary(self):
        """Compile one value. Returns its name if it is a variable, or None."""
        if self.peek() in ("NUMBER", "STRING"):
            self.emit("PUSH", self.advance().value)
        elif self.peek() in ("TRUE", "FALSE"):
            self.emit("PUSH", self.advance().kind == "TRUE")
        elif self.peek() == "NAME":
            name = self.advance().value
            if self.peek() == "(":
                self.call(name)
            else:
                self.emit("LOAD", name)
                return name
        elif self.peek() == "[":
            self.list_value()
        elif self.peek() == "(":
            self.advance()
            self.expression()
            self.expect(")", "expected ')'")
        else:
            self.keyword_error()
            self.error("expected a value, a name or '('")

    def list_value(self):
        """A list such as ["apple", "banana"].

        It can be spread over several lines, with an item on each line, and a
        comma after the last item is allowed:

            fruits = [
                "apple",
                "banana",
            ]
        """
        opening = self.advance()  # the "["
        count = 0
        while True:
            while self.peek() == "NEWLINE":
                self.advance()
            if self.peek() == "]":
                break
            if self.peek() == "EOF":
                self.error(f"the '[' on line {opening.line} is never closed")
            if count > 0:
                self.expect(",", "expected ',' or ']'")
                while self.peek() == "NEWLINE":
                    self.advance()
                if self.peek() == "]":  # a comma after the last item
                    break
            self.expression()
            count += 1
        self.advance()  # the "]"
        self.emit("BUILD_LIST", count)

    # --- Function calls ---

    def call(self, name):
        line = self.advance().line  # the "("
        count = 0
        while self.peek() != ")":
            if count > 0:
                self.expect(",", "expected ',' or ')'")
            self.expression()  # leaves one input on the stack
            count += 1
        self.advance()
        if name in BUILT_IN:  # length, add and remove come with miniLang
            if count != BUILT_IN[name]:
                self.error(
                    f"'{name}' needs {BUILT_IN[name]} input(s) but was given {count}", line
                )
            self.emit("BUILT_IN", name)
            return
        position = self.emit("CALL")
        self.calls.append((position, name, count, line))

    def connect_calls(self):
        """Fill in where each CALL goes.

        We do this at the end, when every function is known. That way a function
        can be called before the place in the file where it is defined.
        """
        for position, name, count, line in self.calls:
            if name not in self.functions:
                self.error(f"there is no function called '{name}'", line)
            start, expected = self.functions[name]
            if count != expected:
                self.error(
                    f"'{name}' needs {expected} input(s) but was given {count}", line
                )
            self.code[position] = ("CALL", start)


def compile_tokens(tokens):
    """Return the bytecode, and the source line of each instruction."""
    code, lines, _ = compile_program(tokens)
    return code, lines


def compile_program(tokens):
    """Like compile_tokens, but also return where each function starts, as
    {name: position}. The website's step-by-step view uses it to name the
    function each CALL goes to."""
    compiler = Compiler(tokens)
    try:
        code, lines = compiler.program()
    except TOO_DEEP:
        # Our methods call each other once per level of brackets or blocks, and
        # Python limits how deep that can go.
        line = tokens[min(compiler.pos, len(tokens) - 1)].line
        raise CompileError(f"line {line}: too many levels of nesting") from None
    starts = {name: start for name, (start, _) in compiler.functions.items()}
    return code, lines, starts


if __name__ == "__main__":
    from scanner import scan
    from vm import VM, show_instruction

    examples = [
        "print (1 + 2) * 3",
        "x = 5\nprint x + 1",
        "x = 1\nwhile x <= 3 {\n    print x\n    x = x + 1\n}",
        "func double(n) {\n    return n * 2\n}\nprint double(21)",
        "x = 5\nprint x > 0 and not x == 3",
        "for i from 1 to 3 {\n    print i * 10\n}",
        "for i from 3 to 1 step -1 {\n    print i\n}",
        'name = "Ada"\nprint "Hello, " + name',
        'fruits = ["apple", "banana"]\nfruits[2] = "fig"\nfor fruit in fruits {\n    print fruit\n}',
    ]
    for source in examples:
        print(source)
        code, lines = compile_tokens(scan(source))
        for position, (op, arg) in enumerate(code):
            print(f"    {position:>2}  {show_instruction(op, arg)}")
        print("  result:")
        VM().run(code, lines)
        print()
