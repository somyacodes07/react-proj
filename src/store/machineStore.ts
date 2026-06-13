// =============================================================================
// Zustand Machine Store - Global State Management
// =============================================================================
// This is where all the Turing Machine state lives.
// Zustand makes it easy: one store, one file, no boilerplate.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MachineState, TransitionRule, ExecutionStep, MachineStatus } from "../types";
import {
  executeOneStep,
  writeTapeSymbol,
  stringToTape,
  isAcceptState,
  isHaltState,
} from "../engine/executionEngine";
import { validateTransitionRules, generateRuleId } from "../engine/transitionCompiler";
import { PRESET_MACHINES } from "../presets";

// The interval reference for continuous execution - stored outside the store
// so we can clear it without causing re-renders.
let executionInterval: ReturnType<typeof setInterval> | null = null;

// Clears the execution timer if it's running.
function clearExecutionTimer() {
  if (executionInterval !== null) {
    clearInterval(executionInterval);
    executionInterval = null;
  }
}

const useMachineStore = create<MachineState>()(
  persist(
    (set, get) => ({
      // ── Initial Tape State ──────────────────────────────────────────────────
      tapeCells: {},
      tapeHeadPosition: 0,
      initialTapeInput: "1011",

      // ── Initial Machine State ───────────────────────────────────────────────
      currentState: "q0",
      initialState: "q0",
      acceptStates: ["q_accept"],
      rejectStates: ["q_reject"],
      transitionRules: [],

      // ── Execution State ─────────────────────────────────────────────────────
      machineStatus: "idle" as MachineStatus,
      executionStep: 0,
      executionSpeed: 3, // steps per second
      executionHistory: [] as ExecutionStep[],

      // ── UI State ────────────────────────────────────────────────────────────
      selectedPresetName: "",
      ruleConflicts: [] as string[],

      // ── Actions ─────────────────────────────────────────────────────────────

      // Loads a named preset machine into the store.
      loadPreset: (presetName: string) => {
        const preset = PRESET_MACHINES[presetName];
        if (!preset) return;

        clearExecutionTimer();

        const rules: TransitionRule[] = preset.rules.map((r) => ({
          ...r,
          id: generateRuleId(),
        }));

        const initialTape = stringToTape(preset.initialTapeInput);
        const validation = validateTransitionRules(rules);

        set({
          tapeCells: initialTape,
          tapeHeadPosition: 0,
          initialTapeInput: preset.initialTapeInput,
          currentState: preset.initialState,
          initialState: preset.initialState,
          acceptStates: preset.acceptStates,
          rejectStates: preset.rejectStates,
          transitionRules: rules,
          machineStatus: "idle",
          executionStep: 0,
          executionHistory: [],
          selectedPresetName: presetName,
          ruleConflicts: validation.conflictingRuleIds,
        });
      },

      // Updates the initial tape input text and repopulates the tape.
      setInitialTapeInput: (input: string) => {
        set({
          initialTapeInput: input,
          tapeCells: stringToTape(input),
          tapeHeadPosition: 0,
          machineStatus: "idle",
          executionStep: 0,
          executionHistory: [],
          currentState: get().initialState,
        });
      },

      setInitialState: (state: string) => {
        set({ initialState: state, currentState: state });
      },

      setExecutionSpeed: (speed: number) => {
        const wasRunning = get().machineStatus === "running";
        set({ executionSpeed: speed });
        if (wasRunning) {
          // Restart the timer with the new speed
          get().startRunning();
        }
      },

      // ── Rule Management ─────────────────────────────────────────────────────

      addRule: (ruleData) => {
        const newRule: TransitionRule = { ...ruleData, id: generateRuleId() };
        const updatedRules = [...get().transitionRules, newRule];
        const validation = validateTransitionRules(updatedRules);
        set({
          transitionRules: updatedRules,
          ruleConflicts: validation.conflictingRuleIds,
        });
      },

      updateRule: (id: string, updated) => {
        const updatedRules = get().transitionRules.map((rule) =>
          rule.id === id ? { ...updated, id } : rule
        );
        const validation = validateTransitionRules(updatedRules);
        set({
          transitionRules: updatedRules,
          ruleConflicts: validation.conflictingRuleIds,
        });
      },

      deleteRule: (id: string) => {
        const updatedRules = get().transitionRules.filter((r) => r.id !== id);
        const validation = validateTransitionRules(updatedRules);
        set({
          transitionRules: updatedRules,
          ruleConflicts: validation.conflictingRuleIds,
        });
      },

      duplicateRule: (id: string) => {
        const rule = get().transitionRules.find((r) => r.id === id);
        if (!rule) return;
        const { id: _id, ...ruleData } = rule;
        get().addRule(ruleData);
      },

      clearAllRules: () => {
        set({ transitionRules: [], ruleConflicts: [] });
      },

      // ── Tape Editing ────────────────────────────────────────────────────────

      setTapeCellValue: (position: number, value: string) => {
        const newTape = writeTapeSymbol(get().tapeCells, position, value);
        set({ tapeCells: newTape });
      },

      // ── Execution Control ────────────────────────────────────────────────────

      // Executes one single step of the Turing Machine.
      stepForward: () => {
        const {
          tapeCells, tapeHeadPosition, currentState, transitionRules,
          executionStep, acceptStates, rejectStates,
        } = get();

        // Don't step if already halted
        if (["halted", "accepted", "rejected"].includes(get().machineStatus)) {
          clearExecutionTimer();
          return;
        }

        // Check if current state is a halt state before executing
        if (isHaltState(currentState, acceptStates, rejectStates)) {
          const finalStatus = isAcceptState(currentState, acceptStates)
            ? "accepted"
            : "halted";
          clearExecutionTimer();
          set({ machineStatus: finalStatus });
          return;
        }

        const result = executeOneStep(
          tapeCells, tapeHeadPosition, currentState, transitionRules
        );

        // Record the step in history
        const historyEntry: ExecutionStep = {
          stepNumber: executionStep + 1,
          state: currentState,
          symbolRead: tapeCells[tapeHeadPosition] ?? "B",
          symbolWritten: result.symbolWritten,
          direction: result.direction,
          headPosition: tapeHeadPosition,
        };

        if (result.halted) {
          clearExecutionTimer();
          set((state) => ({
            machineStatus: "halted",
            executionHistory: [...state.executionHistory, historyEntry],
            executionStep: state.executionStep + 1,
          }));
          return;
        }

        const newTape = writeTapeSymbol(tapeCells, tapeHeadPosition, result.symbolWritten);

        // Check if next state is an accept/halt state
        const nextMachineStatus = isHaltState(result.nextState, acceptStates, rejectStates)
          ? (isAcceptState(result.nextState, acceptStates) ? "accepted" : "halted")
          : get().machineStatus === "running" ? "running" : "paused";

        if (["accepted", "halted"].includes(nextMachineStatus)) {
          clearExecutionTimer();
        }

        set((state) => ({
          tapeCells: newTape,
          tapeHeadPosition: result.newHeadPosition,
          currentState: result.nextState,
          executionStep: state.executionStep + 1,
          machineStatus: nextMachineStatus as MachineStatus,
          executionHistory: [...state.executionHistory, historyEntry],
        }));
      },

      // Starts continuous execution using setInterval.
      startRunning: () => {
        clearExecutionTimer();
        set({ machineStatus: "running" });

        const speed = get().executionSpeed;
        const intervalMs = Math.max(50, Math.round(1000 / speed));

        executionInterval = setInterval(() => {
          const currentMachineStatus = get().machineStatus;
          if (currentMachineStatus !== "running") {
            clearExecutionTimer();
            return;
          }
          get().stepForward();
        }, intervalMs);
      },

      // Pauses the execution loop.
      pauseMachine: () => {
        clearExecutionTimer();
        if (get().machineStatus === "running") {
          set({ machineStatus: "paused" });
        }
      },

      // Resets the machine to its initial state (keeps rules, reloads tape).
      resetMachine: () => {
        clearExecutionTimer();
        const { initialTapeInput, initialState } = get();
        set({
          tapeCells: stringToTape(initialTapeInput),
          tapeHeadPosition: 0,
          currentState: initialState,
          machineStatus: "idle",
          executionStep: 0,
          executionHistory: [],
        });
      },

      // Clears everything - blank tape, no rules.
      clearMachine: () => {
        clearExecutionTimer();
        set({
          tapeCells: {},
          tapeHeadPosition: 0,
          currentState: "q0",
          initialState: "q0",
          initialTapeInput: "",
          acceptStates: ["q_accept"],
          rejectStates: ["q_reject"],
          transitionRules: [],
          machineStatus: "idle",
          executionStep: 0,
          executionHistory: [],
          selectedPresetName: "",
          ruleConflicts: [],
        });
      },

      // Exports the machine configuration as a JSON file download.
      exportConfiguration: () => {
        const { transitionRules, initialTapeInput, initialState, acceptStates, rejectStates, selectedPresetName } = get();
        const config = {
          name: selectedPresetName || "Custom Machine",
          initialTapeInput,
          initialState,
          acceptStates,
          rejectStates,
          rules: transitionRules,
          exportedAt: new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `turing-machine-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
      },
    }),
    {
      name: "turing-machine-workspace", // LocalStorage key
      // Only persist configuration - not running execution state
      partialize: (state) => ({
        initialTapeInput: state.initialTapeInput,
        initialState: state.initialState,
        acceptStates: state.acceptStates,
        rejectStates: state.rejectStates,
        transitionRules: state.transitionRules,
        executionSpeed: state.executionSpeed,
        selectedPresetName: state.selectedPresetName,
      }),
    }
  )
);

export default useMachineStore;
