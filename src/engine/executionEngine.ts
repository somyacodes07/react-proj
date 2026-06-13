// =============================================================================
// Execution Engine - The Heart of the Turing Machine
// =============================================================================
// This is a pure function module - it takes in the machine state and returns
// what happens after one step. No side effects, easy to test.

import type { TransitionRule, StepResult, Direction } from "../types";

// The blank symbol used when a tape cell has never been written to.
export const BLANK_SYMBOL = "B";

// Reads the current symbol from the tape (defaults to blank if cell is empty).
// This is the sparse tape trick: Record<number, string> means most cells
// don't exist in memory at all - they are "virtually blank".
export function readTapeSymbol(
  tapeCells: Record<number, string>,
  headPosition: number
): string {
  return tapeCells[headPosition] ?? BLANK_SYMBOL;
}

// Finds the matching transition rule for the current (state, symbol) pair.
// This implements the transition function: δ(q, σ) → (q', σ', D)
export function findMatchingRule(
  rules: TransitionRule[],
  currentState: string,
  currentSymbol: string
): TransitionRule | undefined {
  return rules.find(
    (rule) =>
      rule.currentState === currentState && rule.readSymbol === currentSymbol
  );
}

// Converts a direction character to a tape head offset.
// 'L' moves left (-1), 'R' moves right (+1), 'N' stays (0).
export function directionToOffset(direction: Direction): number {
  if (direction === "L") return -1;
  if (direction === "R") return 1;
  return 0; // 'N' = No movement
}

// The main execution step - applies one Turing Machine transition.
// Returns a StepResult describing what happened.
export function executeOneStep(
  tapeCells: Record<number, string>,
  headPosition: number,
  currentState: string,
  rules: TransitionRule[]
): StepResult {
  const currentSymbol = readTapeSymbol(tapeCells, headPosition);
  const matchingRule = findMatchingRule(rules, currentState, currentSymbol);

  // No matching rule found → machine halts.
  if (!matchingRule) {
    return {
      success: false,
      nextState: currentState,
      symbolWritten: currentSymbol,
      direction: "HALT",
      newHeadPosition: headPosition,
      halted: true,
    };
  }

  const offset = directionToOffset(matchingRule.direction);
  const newHeadPosition = headPosition + offset;

  return {
    success: true,
    nextState: matchingRule.nextState,
    symbolWritten: matchingRule.writeSymbol,
    direction: matchingRule.direction,
    newHeadPosition,
    halted: false,
  };
}

// Builds a new tapeCells record with a single cell modified.
// We never mutate the original - always return a new object.
export function writeTapeSymbol(
  tapeCells: Record<number, string>,
  position: number,
  symbol: string
): Record<number, string> {
  if (symbol === BLANK_SYMBOL) {
    // Don't store blanks - sparse memory means blanks are implied by absence
    const newTape = { ...tapeCells };
    delete newTape[position];
    return newTape;
  }
  return { ...tapeCells, [position]: symbol };
}

// Converts an initial string input (e.g. "1011") into a sparse tape map.
// Cells start at position 0 and go rightward.
export function stringToTape(input: string): Record<number, string> {
  const tape: Record<number, string> = {};
  for (let i = 0; i < input.length; i++) {
    if (input[i] !== BLANK_SYMBOL && input[i] !== "_") {
      tape[i] = input[i];
    }
  }
  return tape;
}

// Checks if a given state name looks like an accept/halt state.
export function isAcceptState(state: string, acceptStates: string[]): boolean {
  return acceptStates.includes(state);
}

export function isRejectState(state: string, rejectStates: string[]): boolean {
  return rejectStates.includes(state);
}

export function isHaltState(
  state: string,
  acceptStates: string[],
  rejectStates: string[]
): boolean {
  const lower = state.toLowerCase();
  return (
    isAcceptState(state, acceptStates) ||
    isRejectState(state, rejectStates) ||
    lower === "halt" ||
    lower === "h" ||
    lower.startsWith("halt")
  );
}
