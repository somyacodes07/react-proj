// =============================================================================
// Preset Machines - Built-in Turing Machine Examples
// =============================================================================
// Each preset includes a description, initial tape, starting state,
// accept/reject states, and a complete set of transition rules.

import type { PresetMachine } from "../types";

// ─── 1. Binary Increment ────────────────────────────────────────────────────
// Adds 1 to a binary number. Example: 1011 → 1100
const binaryIncrement: PresetMachine = {
  name: "Binary Increment",
  description: "Adds 1 to a binary number written on the tape. Example: 1011 → 1100",
  initialTapeInput: "1011",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: [],
  rules: [
    // Scan right to find the end of the number
    { currentState: "q0", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q0" },
    { currentState: "q0", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q0" },
    // Hit blank at the end - start carrying from right
    { currentState: "q0", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q1" },
    // Carry propagation: 1 → 0, keep going left
    { currentState: "q1", readSymbol: "1", writeSymbol: "0", direction: "L", nextState: "q1" },
    // Carry stops: 0 → 1, done
    { currentState: "q1", readSymbol: "0", writeSymbol: "1", direction: "R", nextState: "q_accept" },
    // All 1s: write leading 1 and accept (e.g. 111 → 1000 scenario: write 1 at left boundary)
    { currentState: "q1", readSymbol: "B", writeSymbol: "1", direction: "R", nextState: "q_accept" },
  ],
};

// ─── 2. Palindrome Checker ──────────────────────────────────────────────────
// Checks if a binary string is a palindrome.
// Uses X/Y as markers for matched symbols.
const palindromeChecker: PresetMachine = {
  name: "Palindrome Checker",
  description: "Checks if a binary string is a palindrome. Accepts if yes, rejects if no. Try: 10101",
  initialTapeInput: "10101",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: ["q_reject"],
  rules: [
    // Read leftmost symbol (0)
    { currentState: "q0", readSymbol: "0", writeSymbol: "X", direction: "R", nextState: "q_seek0_right" },
    // Read leftmost symbol (1)
    { currentState: "q0", readSymbol: "1", writeSymbol: "X", direction: "R", nextState: "q_seek1_right" },
    // Empty tape or only markers → accept
    { currentState: "q0", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q_accept" },
    { currentState: "q0", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_accept" },

    // Seeking rightmost 0
    { currentState: "q_seek0_right", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q_seek0_right" },
    { currentState: "q_seek0_right", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_seek0_right" },
    { currentState: "q_seek0_right", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_seek0_right" },
    { currentState: "q_seek0_right", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q_found0" },
    { currentState: "q_found0", readSymbol: "0", writeSymbol: "X", direction: "L", nextState: "q_return" },
    { currentState: "q_found0", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_checkaccept" },
    { currentState: "q_found0", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_reject" },

    // Seeking rightmost 1
    { currentState: "q_seek1_right", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q_seek1_right" },
    { currentState: "q_seek1_right", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_seek1_right" },
    { currentState: "q_seek1_right", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_seek1_right" },
    { currentState: "q_seek1_right", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q_found1" },
    { currentState: "q_found1", readSymbol: "1", writeSymbol: "X", direction: "L", nextState: "q_return" },
    { currentState: "q_found1", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_checkaccept" },
    { currentState: "q_found1", readSymbol: "0", writeSymbol: "0", direction: "L", nextState: "q_reject" },

    // Return to leftmost unmatched symbol
    { currentState: "q_return", readSymbol: "0", writeSymbol: "0", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q0" },

    // Check if only Xs remain (means it's a palindrome)
    { currentState: "q_checkaccept", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_checkaccept" },
    { currentState: "q_checkaccept", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q_accept" },
  ],
};

// ─── 3. Busy Beaver (3-state) ────────────────────────────────────────────────
// The Busy Beaver problem: write as many 1s as possible before halting.
// The 3-state busy beaver writes 6 ones and takes 21 steps.
const busyBeaver3State: PresetMachine = {
  name: "Busy Beaver (3-State)",
  description: "The 3-state Busy Beaver writes 6 ones in 14 steps. A famous computability theory problem.",
  initialTapeInput: "",
  initialState: "A",
  acceptStates: ["HALT"],
  rejectStates: [],
  rules: [
    { currentState: "A", readSymbol: "B", writeSymbol: "1", direction: "R", nextState: "B" },
    { currentState: "A", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "C" },
    { currentState: "B", readSymbol: "B", writeSymbol: "1", direction: "L", nextState: "A" },
    { currentState: "B", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "B" },
    { currentState: "C", readSymbol: "B", writeSymbol: "1", direction: "L", nextState: "B" },
    { currentState: "C", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "HALT" },
  ],
};

// ─── 4. Unary Addition ──────────────────────────────────────────────────────
// Adds two unary numbers separated by '+'. E.g. "111+11" → "11111"
const unaryAddition: PresetMachine = {
  name: "Unary Addition",
  description: "Adds two unary numbers separated by '+'. E.g. 111+11 → 11111B",
  initialTapeInput: "111+11",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: [],
  rules: [
    // Scan right over first number
    { currentState: "q0", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q0" },
    // Found the '+' - replace it with '1'
    { currentState: "q0", readSymbol: "+", writeSymbol: "1", direction: "R", nextState: "q1" },
    // Move right over second number
    { currentState: "q1", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q1" },
    // Hit the blank at the end - go back left to erase one '1'
    { currentState: "q1", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q2" },
    // Erase last 1
    { currentState: "q2", readSymbol: "1", writeSymbol: "B", direction: "N", nextState: "q_accept" },
  ],
};

// ─── 5. String Reverser ─────────────────────────────────────────────────────
// Reverses a binary string on the tape.
const stringReverser: PresetMachine = {
  name: "String Reverser",
  description: "Reverses a binary string using marking technique. Try: 1101",
  initialTapeInput: "1101",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: [],
  rules: [
    // Pick up leftmost symbol
    { currentState: "q0", readSymbol: "0", writeSymbol: "B", direction: "R", nextState: "q_carry0" },
    { currentState: "q0", readSymbol: "1", writeSymbol: "B", direction: "R", nextState: "q_carry1" },
    { currentState: "q0", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q_cleanup" },
    { currentState: "q0", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_cleanup" },

    // Skip over existing content carrying 0
    { currentState: "q_carry0", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q_carry0" },
    { currentState: "q_carry0", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_carry0" },
    { currentState: "q_carry0", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_carry0" },
    { currentState: "q_carry0", readSymbol: "B", writeSymbol: "0", direction: "L", nextState: "q_return" },

    // Skip over existing content carrying 1
    { currentState: "q_carry1", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q_carry1" },
    { currentState: "q_carry1", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_carry1" },
    { currentState: "q_carry1", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_carry1" },
    { currentState: "q_carry1", readSymbol: "B", writeSymbol: "1", direction: "L", nextState: "q_return" },

    // Return left to pick up the next symbol
    { currentState: "q_return", readSymbol: "0", writeSymbol: "0", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_return" },
    { currentState: "q_return", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q0" },

    // Cleanup: move X markers left and accept
    { currentState: "q_cleanup", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q_cleanup" },
    { currentState: "q_cleanup", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_cleanup" },
    { currentState: "q_cleanup", readSymbol: "B", writeSymbol: "B", direction: "N", nextState: "q_accept" },
  ],
};

// ─── 6. Binary Subtraction (A - B, A ≥ B) ──────────────────────────────────
// Subtracts unary number B from unary number A, where A ≥ B.
// Represented as: 111-11 = 1 (3 - 2 = 1)
const unarySubtraction: PresetMachine = {
  name: "Unary Subtraction",
  description: "Subtracts B from A in unary. Format: A-B. E.g. 11111-11 → 111",
  initialTapeInput: "11111-11",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: ["q_reject"],
  rules: [
    // Find a '1' in first group and mark it
    { currentState: "q0", readSymbol: "1", writeSymbol: "X", direction: "R", nextState: "q_find_minus" },
    { currentState: "q0", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q0" },
    // Hit minus sign with no more 1s in A - done, clean up
    { currentState: "q0", readSymbol: "-", writeSymbol: "-", direction: "R", nextState: "q_check_b_empty" },

    // Move to '-' to the right
    { currentState: "q_find_minus", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_find_minus" },
    { currentState: "q_find_minus", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_find_minus" },
    { currentState: "q_find_minus", readSymbol: "-", writeSymbol: "-", direction: "R", nextState: "q_find_1_in_b" },

    // Find a '1' in B and mark it
    { currentState: "q_find_1_in_b", readSymbol: "Y", writeSymbol: "Y", direction: "R", nextState: "q_find_1_in_b" },
    { currentState: "q_find_1_in_b", readSymbol: "1", writeSymbol: "Y", direction: "L", nextState: "q_return_left" },
    // No more 1s in B - done, A has remaining 1s as result
    { currentState: "q_find_1_in_b", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q_accept" },

    // Return left
    { currentState: "q_return_left", readSymbol: "Y", writeSymbol: "Y", direction: "L", nextState: "q_return_left" },
    { currentState: "q_return_left", readSymbol: "-", writeSymbol: "-", direction: "L", nextState: "q_return_left" },
    { currentState: "q_return_left", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_return_left" },
    { currentState: "q_return_left", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_return_left" },
    { currentState: "q_return_left", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q0" },

    // Check if B is empty (all matched)
    { currentState: "q_check_b_empty", readSymbol: "Y", writeSymbol: "Y", direction: "R", nextState: "q_check_b_empty" },
    { currentState: "q_check_b_empty", readSymbol: "B", writeSymbol: "B", direction: "N", nextState: "q_accept" },
    { currentState: "q_check_b_empty", readSymbol: "1", writeSymbol: "1", direction: "N", nextState: "q_reject" },
  ],
};

// ─── 7. Copy Machine ─────────────────────────────────────────────────────────
// Copies a unary string: "111" → "111B111"
const copyMachine: PresetMachine = {
  name: "Copy Machine",
  description: "Copies a unary string (1s). Input: 111 → Output: 111B111",
  initialTapeInput: "111",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: [],
  rules: [
    // Mark a 1 and go find the end to write a copy
    { currentState: "q0", readSymbol: "1", writeSymbol: "X", direction: "R", nextState: "q_scan_right" },
    { currentState: "q0", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q0" },
    { currentState: "q0", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q_accept" },

    // Scan right over X and remaining 1s to find the end
    { currentState: "q_scan_right", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q_scan_right" },
    { currentState: "q_scan_right", readSymbol: "X", writeSymbol: "X", direction: "R", nextState: "q_scan_right" },
    { currentState: "q_scan_right", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q_write_copy" },
    { currentState: "q_scan_right", readSymbol: "Y", writeSymbol: "Y", direction: "R", nextState: "q_scan_right" },

    // Write the copy symbol at the very end
    { currentState: "q_write_copy", readSymbol: "Y", writeSymbol: "Y", direction: "R", nextState: "q_write_copy" },
    { currentState: "q_write_copy", readSymbol: "B", writeSymbol: "Y", direction: "L", nextState: "q_return_to_start" },

    // Go all the way back to the beginning
    { currentState: "q_return_to_start", readSymbol: "Y", writeSymbol: "Y", direction: "L", nextState: "q_return_to_start" },
    { currentState: "q_return_to_start", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q_return_to_start" },
    { currentState: "q_return_to_start", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_return_to_start" },
    { currentState: "q_return_to_start", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_return_to_start2" },
    { currentState: "q_return_to_start2", readSymbol: "X", writeSymbol: "X", direction: "L", nextState: "q_return_to_start2" },
    { currentState: "q_return_to_start2", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q0" },
    { currentState: "q_return_to_start2", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_return_to_start2" },
  ],
};

// ─── 8. Binary Counter ──────────────────────────────────────────────────────
// Counts up in binary: 000 → 001 → 010 → 011 ...
// This is the same as Binary Increment but loops.
const binaryCounter: PresetMachine = {
  name: "Binary Counter",
  description: "Counts upward in binary repeatedly. Watch the tape grow! Halts after overflow.",
  initialTapeInput: "000",
  initialState: "q0",
  acceptStates: ["q_accept"],
  rejectStates: [],
  rules: [
    { currentState: "q0", readSymbol: "0", writeSymbol: "0", direction: "R", nextState: "q0" },
    { currentState: "q0", readSymbol: "1", writeSymbol: "1", direction: "R", nextState: "q0" },
    { currentState: "q0", readSymbol: "B", writeSymbol: "B", direction: "L", nextState: "q_increment" },
    { currentState: "q_increment", readSymbol: "1", writeSymbol: "0", direction: "L", nextState: "q_increment" },
    { currentState: "q_increment", readSymbol: "0", writeSymbol: "1", direction: "L", nextState: "q_rewind" },
    { currentState: "q_increment", readSymbol: "B", writeSymbol: "1", direction: "R", nextState: "q_accept" },
    { currentState: "q_rewind", readSymbol: "0", writeSymbol: "0", direction: "L", nextState: "q_rewind" },
    { currentState: "q_rewind", readSymbol: "1", writeSymbol: "1", direction: "L", nextState: "q_rewind" },
    { currentState: "q_rewind", readSymbol: "B", writeSymbol: "B", direction: "R", nextState: "q0" },
  ],
};

// ─── Export All Presets ──────────────────────────────────────────────────────
export const PRESET_MACHINES: Record<string, PresetMachine> = {
  "Binary Increment": binaryIncrement,
  "Palindrome Checker": palindromeChecker,
  "Busy Beaver (3-State)": busyBeaver3State,
  "Unary Addition": unaryAddition,
  "String Reverser": stringReverser,
  "Unary Subtraction": unarySubtraction,
  "Copy Machine": copyMachine,
  "Binary Counter": binaryCounter,
};

export const PRESET_NAMES = Object.keys(PRESET_MACHINES);
