// Every VM instruction in plain words: a short description for the list on
// the How it works page, and explain(), which says what one step just did,
// with its real values, for the step-by-step view.
//
// Keep in step with execute() in language/vm.py. scripts/check-examples.mjs
// fails if a program uses an instruction that is missing here.
import type { Instruction, Step } from "./trace";

export interface InstructionInfo {
  group: string;
  shape: string; // how it is written, e.g. "PUSH value"
  does: string;
}

export const INSTRUCTIONS: Record<string, InstructionInfo> = {
  PUSH: { group: "Values and variables", shape: "PUSH value", does: "Put a value on the stack." },
  POP: { group: "Values and variables", shape: "POP", does: "Take the top value off and forget it." },
  STORE: { group: "Values and variables", shape: "STORE name", does: "Take the top value off and save it in a variable." },
  LOAD: { group: "Values and variables", shape: "LOAD name", does: "Put a variable's value on the stack." },

  ADD: { group: "Calculations", shape: "ADD", does: "Take two values off, put back their sum. If either is text, join them instead." },
  SUB: { group: "Calculations", shape: "SUB", does: "Take two values off, put back the first minus the second." },
  MUL: { group: "Calculations", shape: "MUL", does: "Take two values off, put back their product." },
  DIV: { group: "Calculations", shape: "DIV", does: "Take two values off, put back the first divided by the second." },
  NEG: { group: "Calculations", shape: "NEG", does: "Take a value off, put back its negative." },

  LESS: { group: "Comparisons and logic", shape: "LESS", does: "Take two values off, put back whether the first is less than the second." },
  GREATER: { group: "Comparisons and logic", shape: "GREATER", does: "Take two values off, put back whether the first is more than the second." },
  LESS_EQUAL: { group: "Comparisons and logic", shape: "LESS_EQUAL", does: "Take two values off, put back whether the first is less than or equal to the second." },
  GREATER_EQUAL: { group: "Comparisons and logic", shape: "GREATER_EQUAL", does: "Take two values off, put back whether the first is more than or equal to the second." },
  EQUAL: { group: "Comparisons and logic", shape: "EQUAL", does: "Take two values off, put back whether they are equal." },
  NOT_EQUAL: { group: "Comparisons and logic", shape: "NOT_EQUAL", does: "Take two values off, put back whether they are different." },
  NOT: { group: "Comparisons and logic", shape: "NOT", does: "Take true or false off, put back the opposite." },

  JUMP: { group: "Jumps", shape: "JUMP n", does: "Carry on from instruction n." },
  JUMP_IF_FALSE: { group: "Jumps", shape: "JUMP_IF_FALSE n", does: "Take true or false off. If it is false, carry on from instruction n. Used by if, while and for." },
  JUMP_IF_FALSE_OR_POP: { group: "Jumps", shape: "JUMP_IF_FALSE_OR_POP n", does: "For and: if the top value is false, that is the answer, so leave it and jump to n. Otherwise take it off." },
  JUMP_IF_TRUE_OR_POP: { group: "Jumps", shape: "JUMP_IF_TRUE_OR_POP n", does: "For or: if the top value is true, that is the answer, so leave it and jump to n. Otherwise take it off." },

  BUILD_LIST: { group: "Lists", shape: "BUILD_LIST n", does: "Take n values off, put back one list holding them." },
  GET_ITEM: { group: "Lists", shape: "GET_ITEM", does: "Take a list and an item number off, put back that item." },
  SET_ITEM: { group: "Lists", shape: "SET_ITEM", does: "Take a list, an item number and a value off, and put the value into the list." },
  BUILT_IN: { group: "Lists", shape: "BUILT_IN name", does: "Run length, add or remove, with their inputs from the stack." },

  CALL: { group: "Functions", shape: "CALL n", does: "Remember where we are, give the function a new set of variables, and carry on from instruction n, where it starts." },
  RETURN: { group: "Functions", shape: "RETURN", does: "Go back to where the function was called. Its answer stays on the stack." },

  CHECK_TRUE_FALSE: { group: "Checks", shape: "CHECK_TRUE_FALSE word", does: "Stop with an error if the top value is not true or false. Used for the right side of and and or." },
  CHECK_NUMBER: { group: "Checks", shape: "CHECK_NUMBER for", does: "Stop with an error if the top value is not a number. Used for the start and end of a for loop." },
  CHECK_STEP: { group: "Checks", shape: "CHECK_STEP", does: "Stop with an error if the top value is not a number, or is 0. Used for a step that is a variable." },
  CHECK_LIST: { group: "Checks", shape: "CHECK_LIST", does: "Stop with an error if the top value is not a list. Used by for ... in." },

  PRINT: { group: "Output", shape: "PRINT", does: "Take the top value off and print it." },
};

const SYMBOL: Record<string, string> = {
  ADD: "+", SUB: "-", MUL: "×", DIV: "÷",
  LESS: "<", GREATER: ">", LESS_EQUAL: "≤", GREATER_EQUAL: "≥", EQUAL: "=", NOT_EQUAL: "≠",
};

const hidden = (name: string) => name.includes(".");
const named = (name: string) =>
  hidden(name) ? `${name}, a hidden variable the ${name.split(".")[0]} loop uses` : name;

/**
 * What one step just did, in a sentence, with its real values.
 * before is the stack before the step; next is the instruction that runs
 * after it (null at the end); code is the whole program's bytecode.
 */
export function explain(step: Step, before: string[], next: number | null, code: Instruction[], functions: Record<string, number>): string {
  const after = step.stack;
  const top = after[after.length - 1];
  const [a, b] = before.slice(-2); // the two values a two-value instruction took off
  const last = before[before.length - 1];
  const instruction = code[step.position];
  const arg = instruction?.arg ?? "";
  const target = instruction?.target ?? null;
  const jumped = target !== null && next === target;
  const functionAt = (position: number | null) => Object.keys(functions).find((name) => functions[name] === position);

  switch (step.op) {
    case "PUSH":
      return `Put ${arg} on the stack.`;
    case "POP":
      return `Throw away ${last}: nothing uses this value.`;
    case "STORE":
      return `Take ${last} off the stack and save it in ${named(arg)}.`;
    case "LOAD":
      return `Look up ${named(arg)} and put its value, ${top}, on the stack.`;
    case "ADD":
      if (/^["']/.test(a ?? "") || /^["']/.test(b ?? "")) return `Take ${a} and ${b} off the stack. One of them is text, so join them: ${top}.`;
      return `Take ${a} and ${b} off the stack, and put back ${a} + ${b} = ${top}.`;
    case "SUB":
    case "MUL":
    case "DIV":
      return `Take ${a} and ${b} off the stack, and put back ${a} ${SYMBOL[step.op]} ${b} = ${top}.`;
    case "NEG":
      return `Take ${last} off the stack, and put back its negative, ${top}.`;
    case "LESS":
    case "GREATER":
    case "LESS_EQUAL":
    case "GREATER_EQUAL":
    case "EQUAL":
    case "NOT_EQUAL":
      return `Take ${a} and ${b} off the stack. Is ${a} ${SYMBOL[step.op]} ${b}? Put back the answer: ${top}.`;
    case "NOT":
      return `Take ${last} off the stack, and put back the opposite: ${top}.`;
    case "PRINT":
      return `Take ${last} off the stack and print it.`;
    case "JUMP": {
      if (target !== null && target <= step.position) return `Jump back to instruction ${target}, to go round the loop again.`;
      const skipped = functionAt(step.position + 1);
      if (skipped) return `Jump over the code of ${skipped}, to instruction ${target}. It only runs when ${skipped} is called.`;
      return `Jump forward to instruction ${target}, skipping the part that must not run.`;
    }
    case "JUMP_IF_FALSE":
      return jumped
        ? `Take ${last} off the stack. It is false, so jump to instruction ${target}.`
        : `Take ${last} off the stack. It is true, so carry on with the next instruction.`;
    case "JUMP_IF_FALSE_OR_POP":
      return jumped
        ? `The left side of "and" is false, so the answer is false without looking at the right side. Leave it and jump to ${target}.`
        : `The left side of "and" is true, so take it off: the right side decides the answer.`;
    case "JUMP_IF_TRUE_OR_POP":
      return jumped
        ? `The left side of "or" is true, so the answer is true without looking at the right side. Leave it and jump to ${target}.`
        : `The left side of "or" is false, so take it off: the right side decides the answer.`;
    case "BUILD_LIST": {
      const n = Number(arg);
      return n === 0 ? `Put a new, empty list on the stack.` : `Take the last ${n === 1 ? "value" : `${n} values`} off the stack, and put back one list: ${top}.`;
    }
    case "GET_ITEM":
      return `Take the list ${a} and the number ${b} off the stack, and put back item ${b}: ${top}.`;
    case "SET_ITEM": {
      const [list, position, value] = before.slice(-3);
      return `Take the list ${list}, the number ${position} and ${value} off the stack, and put ${value} into item ${position}.`;
    }
    case "BUILT_IN":
      if (arg === "length") return `Run length: take ${last} off the stack, and put back how long it is, ${top}.`;
      if (arg === "add") return `Run add: take the list ${a} and ${b} off the stack, and put back the list with ${b} at the end: ${top}.`;
      return `Run remove: take the list ${a} and the number ${b} off the stack, and put back the list without item ${b}: ${top}.`;
    case "CALL": {
      const name = functionAt(target) ?? "the function";
      return `Call ${name}: remember where we are, start ${name} with a new, empty set of variables, and jump to instruction ${target}. Its inputs are waiting on the stack.`;
    }
    case "RETURN":
      return `Return ${top} from the function: go back to just after the CALL, with the answer on the stack. The function's variables are thrown away.`;
    case "CHECK_TRUE_FALSE":
      return `Check that ${top} is true or false, as "${arg}" needs. It is.`;
    case "CHECK_NUMBER":
      return `Check that ${top} is a number, as a for loop needs. It is.`;
    case "CHECK_STEP":
      return `Check that the step, ${top}, is a number and not 0. It is.`;
    case "CHECK_LIST":
      return `Check that ${top} is a list, as for ... in needs. It is.`;
    default:
      return `${step.instruction}.`;
  }
}
