"""The miniLang scanner.

The scanner turns source text into tokens, the "words" of the language:

    print 1 + 2   ->   PRINT, NUMBER 1, +, NUMBER 2, EOF
    print "hi"    ->   PRINT, STRING hi, EOF

It does not check that the tokens make sense together. "1 + + )" scans without
an error. Noticing that it is nonsense is the compiler's job.

Run this file to see some examples:   python scanner.py
"""

from collections import namedtuple

# kind:   what sort of token it is, such as "PRINT", "NUMBER", "NAME" or "+"
# value:  the number for a NUMBER, the text for a NAME or a STRING, otherwise None
# line:   the line it came from, for error messages
Token = namedtuple("Token", ["kind", "value", "line"])

KEYWORDS = {
    "print": "PRINT",
    "if": "IF",
    "else": "ELSE",
    "while": "WHILE",
    "for": "FOR",
    "from": "FROM",
    "to": "TO",
    "step": "STEP",
    "in": "IN",
    "func": "FUNC",
    "return": "RETURN",
    "true": "TRUE",
    "false": "FALSE",
    "and": "AND",
    "or": "OR",
    "not": "NOT",
}
DOUBLE_SYMBOLS = ("==", "!=", "<=", ">=")
SYMBOLS = "+-*/()=<>{}[],"
DIGITS = "0123456789"
MAX_DIGITS = 300  # longer numbers do not fit in a Python decimal
LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_"


class ScanError(Exception):
    """The source text contains something that is not part of miniLang."""


def skip_while(source, pos, allowed):
    """Move forward from pos while the characters are in allowed."""
    while pos < len(source) and source[pos] in allowed:
        pos += 1
    return pos


def scan_string(source, pos, line):
    """Read text in quotes, starting at the opening quote.

    Text can be in double quotes or single quotes. It ends at the same kind of
    quote it started with, so the other kind can be used inside it:

        "It's sunny"        'She said "hi"'

    Every character between the quotes is part of the text, exactly as typed.
    There are no special characters, so a backslash is just a backslash.

    Returns the text without its quotes, and where the scanner continues.
    """
    quote = source[pos]
    end = pos + 1
    while end < len(source) and source[end] not in (quote, "\n"):
        end += 1
    if end >= len(source) or source[end] != quote:
        raise ScanError(
            f"line {line}: the text starting here is never closed. "
            f"Add a {quote} at the end of it"
        )
    return source[pos + 1:end], end + 1


def scan(source):
    tokens = []
    pos = 0   # where we are in the text
    line = 1  # which line we are on

    while pos < len(source):
        char = source[pos]

        if char == "\n":  # the end of a line ends a statement
            tokens.append(Token("NEWLINE", None, line))
            line += 1
            pos += 1

        elif char in " \t\r":  # spaces only separate tokens
            pos += 1

        elif char == "#":  # a comment: ignore the rest of the line
            while pos < len(source) and source[pos] != "\n":
                pos += 1

        # Check for two-character symbols first, so <= is not read as < and =.
        elif source[pos:pos + 2] in DOUBLE_SYMBOLS:
            tokens.append(Token(source[pos:pos + 2], None, line))
            pos += 2

        elif char in SYMBOLS:
            tokens.append(Token(char, None, line))
            pos += 1

        elif char in "\"'":  # text, such as "Hello" or 'Hello'
            text, pos = scan_string(source, pos, line)
            tokens.append(Token("STRING", text, line))

        elif char in DIGITS:
            # Keep going while we see digits, so 25 is one number, not 2 and 5.
            start = pos
            pos = skip_while(source, pos, DIGITS)
            is_decimal = (
                pos + 1 < len(source)
                and source[pos] == "."
                and source[pos + 1] in DIGITS
            )
            if pos - start > MAX_DIGITS:
                raise ScanError(f"line {line}: number too large")
            if is_decimal:
                pos = skip_while(source, pos + 1, DIGITS)
                value = float(source[start:pos])
            else:
                value = int(source[start:pos])
            tokens.append(Token("NUMBER", value, line))

        elif char in LETTERS:
            start = pos
            pos = skip_while(source, pos, LETTERS + DIGITS)
            word = source[start:pos]
            if word in KEYWORDS:
                tokens.append(Token(KEYWORDS[word], None, line))
            else:  # any other word is the name of a variable or function
                tokens.append(Token("NAME", word, line))

        else:
            raise ScanError(f"line {line}: unexpected character '{char}'")

    # EOF means "end of file". It tells the compiler there is nothing left.
    tokens.append(Token("EOF", None, line))
    return tokens


if __name__ == "__main__":
    examples = [
        "print 1 + 2",
        "print (10 - 4) * 25",
        "print -2.5  # a comment",
        "x = 5",
        "while x <= 10 { x = x + 1 }",
        "print not done and x > 0",
        "for i from 10 to 1 step -2 { print i }",
        'print "Hello, " + name',
        "print 'She said \"hi\"'",
        'fruits = ["apple", "banana"]',
    ]
    for source in examples:
        print(source)
        for token in scan(source):
            value = "" if token.value is None else token.value
            print(f"    {token.kind:<8}{value}".rstrip())
        print()
