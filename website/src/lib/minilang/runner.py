# Runs miniLang programs inside Pyodide, in the website's background worker.
# The language files (scanner.py, compiler.py, vm.py, main.py) are copied into
# /minilang first, exactly as they are in the language folder.
import io
import json
import re
import sys
from contextlib import redirect_stdout

sys.path.insert(0, "/minilang")

from compiler import CompileError, compile_program
from main import run_source
from scanner import ScanError, scan
from vm import VM, VMError, describe, show_instruction, show_value

# The step-by-step view records at most this many steps. A longer program, or
# one that never ends, is cut short there.
MAX_STEPS = 5000

# Instructions whose argument is the position of another instruction.
GOES_TO = {"JUMP", "JUMP_IF_FALSE", "JUMP_IF_FALSE_OR_POP", "JUMP_IF_TRUE_OR_POP", "CALL"}


def run(source):
    """Run a program. Its prints go to stdout as usual.

    Returns None if it finished, or the error message the command line would
    show, such as "Error on line 3: there is no variable called 'x'".
    """
    try:
        run_source(source)
        return None
    except (ScanError, CompileError, VMError) as error:
        return f"Error on {error}"
    except Exception as error:  # a bug in miniLang itself, not in the program
        return f"miniLang crashed: {type(error).__name__}: {error}"


def token_text(token):
    """A token's value as the step-by-step view shows it, or None."""
    if token.value is None:
        return None
    if token.kind == "STRING":
        return describe(token.value)  # in quotes, so "5" and 5 look different
    return show_value(token.value)


def trace(source):
    """Take a program through all three stages, keeping what each one makes.

    Returns JSON for the step-by-step view on the How it works page: the
    scanner's tokens, the compiler's bytecode, and a snapshot of the VM after
    every instruction it ran. If a stage stops with an error, the stages
    before it are still there, and "error" says which stage stopped and why.
    """
    result = {
        "tokens": [], "code": [], "functions": {}, "steps": [],
        "cutShort": False, "maxSteps": MAX_STEPS, "error": None,
    }
    stage = "scanner"
    vm = None
    try:
        tokens = scan(source)
        result["tokens"] = [
            {"kind": token.kind, "text": token_text(token), "line": token.line} for token in tokens
        ]

        stage = "compiler"
        code, lines, starts = compile_program(tokens)
        result["functions"] = starts
        result["code"] = [
            {
                "op": op,
                "arg": None if arg is None else show_instruction(op, arg)[len(op) + 1:],
                "line": line,
                "target": arg if op in GOES_TO else None,
            }
            for (op, arg), line in zip(code, lines)
        ]

        stage = "vm"
        vm = VM(record=True, max_steps=MAX_STEPS)
        with redirect_stdout(io.StringIO()):  # the steps say what was printed
            vm.run(code, lines)
    except (ScanError, CompileError, VMError) as error:
        message = f"Error on {error}"
        match = re.match(r"Error on line (\d+)", message)
        result["error"] = {
            "stage": stage,
            "message": message,
            "line": int(match.group(1)) if match else None,
            # The instruction that failed: the VM moves on before it runs one.
            "position": vm.position - 1 if stage == "vm" else None,
        }
    except Exception as error:  # a bug in miniLang itself, not in the program
        result["error"] = {
            "stage": stage, "line": None, "position": None,
            "message": f"miniLang crashed: {type(error).__name__}: {error}",
        }

    if vm is not None:
        # Name the function each step is in: CALL goes to a function's start.
        names = {start: name for name, start in result["functions"].items()}
        inside = []
        for step in vm.steps:
            if step["op"] == "CALL":
                inside.append(names.get(result["code"][step["position"]]["target"], "?"))
            elif step["op"] == "RETURN" and inside:
                inside.pop()
            step["function"] = inside[-1] if inside else None
        result["steps"] = vm.steps
        result["cutShort"] = vm.cut_short
    return json.dumps(result)
