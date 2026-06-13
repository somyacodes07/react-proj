// =============================================================================
// Visual Turing Machine - Core TypeScript Types
// =============================================================================
// All the data shapes used across the application.
// Keep this file as the single source of truth for types.

export type Direction = "L" | "R" | "N";

export type MachineStatus =
  | "idle"
  | "running"
  | "paused"
  | "halted"
  | "accepted"
  | "rejected";

// A single rule in the Turing Machine transition table.
// Represents the function: δ(currentState, readSymbol) → (nextState, writeSymbol, direction)
export interface TransitionRule {
  id: string;
  currentState: string;
  readSymbol: string;
  writeSymbol: string;
  direction: Direction;
  nextState: string;
}

// A snapshot of one execution step for the history log.
export interface ExecutionStep {
  stepNumber: number;
  state: string;
  symbolRead: string;
  symbolWritten: string;
  direction: Direction | "HALT";
  headPosition: number;
}

// The result returned by the execution engine after applying one transition.
export interface StepResult {
  success: boolean;
  nextState: string;
  symbolWritten: string;
  direction: Direction | "HALT";
  newHeadPosition: number;
  halted: boolean;
}

// A preset machine definition (bundled examples).
export interface PresetMachine {
  name: string;
  description: string;
  initialTapeInput: string;
  initialState: string;
  acceptStates: string[];
  rejectStates: string[];
  rules: Omit<TransitionRule, "id">[];
}

// The complete state of the Turing Machine simulation.
// This is what Zustand manages globally.
export interface MachineState {
  // --- Tape ---
  tapeCells: Record<number, string>; // Sparse map: position → symbol
  tapeHeadPosition: number;
  initialTapeInput: string;

  // --- State Machine ---
  currentState: string;
  initialState: string;
  acceptStates: string[];
  rejectStates: string[];
  transitionRules: TransitionRule[];

  // --- Execution ---
  machineStatus: MachineStatus;
  executionStep: number;
  executionSpeed: number; // steps per second
  executionHistory: ExecutionStep[];

  // --- UI ---
  selectedPresetName: string;
  ruleConflicts: string[]; // IDs of conflicting rules

  // --- Actions ---
  loadPreset: (presetName: string) => void;
  setInitialTapeInput: (input: string) => void;
  setInitialState: (state: string) => void;
  setExecutionSpeed: (speed: number) => void;
  addRule: (rule: Omit<TransitionRule, "id">) => void;
  updateRule: (id: string, updated: Omit<TransitionRule, "id">) => void;
  deleteRule: (id: string) => void;
  duplicateRule: (id: string) => void;
  clearAllRules: () => void;
  setTapeCellValue: (position: number, value: string) => void;
  stepForward: () => void;
  startRunning: () => void;
  pauseMachine: () => void;
  resetMachine: () => void;
  clearMachine: () => void;
  exportConfiguration: () => void;
}
