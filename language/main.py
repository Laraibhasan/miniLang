"""Run a miniLang program from a file.

    python main.py hello.ml            run the program
    python main.py hello.ml --trace    also show every VM instruction
"""

import sys

from compiler import CompileError, compile_tokens
from scanner import ScanError, scan
from vm import VM, VMError


def run_source(source, trace=False):
    """Take source text through all three stages."""
    tokens = scan(source)
    code, lines = compile_tokens(tokens)
    VM(trace).run(code, lines)


def main():
    args = sys.argv[1:]
    trace = "--trace" in args
    paths = [arg for arg in args if arg != "--trace"]

    if len(paths) != 1 or not paths[0].lower().endswith(".ml"):
        sys.exit("How to use: mini FILE.ml [--trace]")

    try:
        with open(paths[0], encoding="utf-8-sig") as file:
            source = file.read()
    except OSError as error:
        sys.exit(f"Cannot open {paths[0]}: {error.strerror}")
    except UnicodeDecodeError:
        sys.exit(f"Cannot read {paths[0]}: it is not saved as UTF-8 text")

    # Mistakes in the miniLang program get a short message, not a Python crash.
    try:
        run_source(source, trace)
    except (ScanError, CompileError, VMError) as error:
        sys.exit(f"Error on {error}")
    except KeyboardInterrupt:  # Ctrl+C, for example to leave an endless loop
        sys.exit("Stopped")


if __name__ == "__main__":
    main()
