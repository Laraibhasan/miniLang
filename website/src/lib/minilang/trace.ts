// What the worker's trace() gives back: a program taken through the three
// stages, made by trace() in runner.py.

export interface Token {
  kind: string; // NUMBER, STRING, NAME, PRINT, +, NEWLINE, EOF ...
  text: string | null; // the value, for numbers, text and names
  line: number;
}

export interface Instruction {
  op: string; // PUSH, ADD, JUMP_IF_FALSE ...
  arg: string | null; // the argument as text, as --trace shows it
  line: number; // the source line it came from
  target: number | null; // for jumps and CALL: the instruction it goes to
}

/** The VM just after one instruction. */
export interface Step {
  position: number; // which instruction ran
  instruction: string;
  op: string;
  line: number;
  stack: string[]; // bottom first, each value as miniLang describes it
  variables: Record<string, string>; // of the function call it is in, or the main program
  calls: number; // how many function calls are in progress
  printed: string | null;
  function: string | null; // the function it is in, or null for the main program
}

export interface TraceError {
  stage: "scanner" | "compiler" | "vm";
  message: string; // as the command line shows it: "Error on line 2: ..."
  line: number | null;
  position: number | null; // for the VM: the instruction that failed
}

export interface Trace {
  tokens: Token[];
  code: Instruction[];
  functions: Record<string, number>; // name -> the instruction it starts at
  steps: Step[];
  cutShort: boolean; // true if the program ran longer than maxSteps
  maxSteps: number;
  error: TraceError | null;
}
