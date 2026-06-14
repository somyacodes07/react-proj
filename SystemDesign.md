# Visual Turing Machine Computational Sandbox - System Design

This document details the formal mathematical model, system architecture, state flow, and engineering design of the Visual Turing Machine Computational Sandbox.

---

## 1. Formal Mathematical Specification

A Turing Machine (TM) is a mathematical model of computation that defines an abstract machine. The machine operates on an infinite strip of tape divided into discrete cells.

Formally, our simulated Turing Machine is defined as a 7-tuple:

$$M = (Q, \Sigma, \Gamma, \delta, q_0, B, F)$$

Where:
* **$Q$** is a finite, non-empty set of states (e.g., `{"q0", "q1", "q2", "q_accept", "q_reject"}`).
* **$\Sigma$** is the finite set of input symbols (e.g., `{"0", "1"}`).
* **$\Gamma$** is the finite set of tape symbols, where $\Sigma \subset \Gamma$ (e.g., `{"0", "1", "B"}`).
* **$\delta$** is the transition relation (or partial function): 
  $$\delta: Q \times \Gamma \rightarrow Q \times \Gamma \times \{L, R, N\}$$
  Where $L$ denotes moving left, $R$ denotes moving right, and $N$ denotes no head movement (neutral).
* **$q_0 \in Q$** is the initial (start) state.
* **$B \in \Gamma$** is the blank symbol (rendered as `B` in our UI), which is the only symbol allowed to occur on the tape infinitely often.
* **$F \subseteq Q$** is the set of accepting or terminating states (e.g., `{"q_accept"}`).

---

## 2. System Architecture

The sandbox uses a unidirectional data flow architecture powered by **React (TypeScript)** for UI components, **Zustand** for centralized state management, and **React Router** for multi-page navigation between the Landing Page and Simulator.

```mermaid
graph TD
    classDef storeClass fill:#0d1929,stroke:#00d4ff,stroke-width:2px,color:#fff;
    classDef viewClass fill:#111827,stroke:#a78bfa,stroke-width:2px,color:#fff;
    classDef engineClass fill:#0a1525,stroke:#3ddc84,stroke-width:2px,color:#fff;

    subgraph UserInterface ["React Presentation Layer"]
        Router["React Router (/, /visualize)"]:::viewClass
        Landing["Landing Page (Repulsion Grid)"]:::viewClass
        Sandbox["Sandbox Environment"]:::viewClass
        Console["MachineConsole Panel"]:::viewClass
        Tape["MovingTapeRibbonCanvas"]:::viewClass
        Graph["StateGraphVisualizer (SVG)"]:::viewClass
        Log["ExecutionLog Table"]:::viewClass
        Telemetry["MachineTelemetryHUD"]:::viewClass
        
        Router --> Landing
        Router --> Sandbox
        Sandbox --> Console
        Sandbox --> Tape
        Sandbox --> Graph
        Sandbox --> Log
        Sandbox --> Telemetry
    end

    subgraph StateManagement ["Zustand State Store"]
        Store["useMachineStore (Global State)"]:::storeClass
        Persist["LocalStorage Persistence"]:::storeClass
    end

    subgraph SimulationEngine ["Computational Core"]
        Engine["executionEngine.ts (Pure Steps)"]:::engineClass
        Compiler["transitionCompiler.ts (Conflict Checker)"]:::engineClass
        Presets["presets/index.ts (Predefined Machines)"]:::engineClass
    end

    Console -->|Trigger Actions| Store
    Tape -->|Edit Tape Cells| Store
    Store -->|Sync Data| UserInterface
    Store <-->|Load / Compile| Presets
    Store <-->|Step Simulation| Engine
    Store <-->|Validate Rules| Compiler
    Store -->|Persist Config| Persist
```

---

## 3. Tape Memory Model (Sparse Layout)

An infinite Turing Machine tape cannot be represented as a standard array in memory, as it would cause out-of-memory errors or require constant resizing. 

To solve this, our engine implements a **Sparse Memory Map** using a JavaScript key-value object:

$$\text{TapeState} = \text{Record<number, string>}$$

- **Keys** represent integer coordinates on the tape (supporting negative indices for bidirectional infinity, e.g., $\dots, -2, -1, 0, 1, 2, \dots$).
- **Values** store the single-character symbol present in that cell.
- **Uninitialized Cells** are dynamically treated as containing the blank symbol `B` when read:
  ```typescript
  const symbol = tapeCells[position] ?? "B";
  ```
- **Memory Optimization**: Writes of the blank symbol `B` delete the key from the dictionary, keeping memory allocation minimal:
  ```typescript
  export function writeTapeSymbol(tape: TapeState, position: number, symbol: string): TapeState {
    const nextTape = { ...tape };
    if (symbol === "B") {
      delete nextTape[position];
    } else {
      nextTape[position] = symbol;
    }
    return nextTape;
  }
  ```

---

## 4. Execution Lifecycle

When running continuously or stepping, the machine executes steps according to the following state loop:

```mermaid
sequenceDiagram
    participant UI as React UI
    participant Store as Zustand Store
    participant Engine as Execution Engine

    UI->>Store: stepForward()
    Note over Store: Check if state is in Accept/Reject/Halt
    alt Terminated
        Store-->>UI: Halt execution & update machineStatus
    else Active
        Store->>Engine: executeOneStep(tapeCells, headPos, state, rules)
        Note over Engine: Match rule by (state, symbol)
        alt Rule Found
            Engine-->>Store: Return { nextState, symbolWritten, direction, newHeadPos }
        else No Rule Matched (Halt)
            Engine-->>Store: Return { halted: true }
        end
        Store->>Store: Update tapeCells, headPos, stepCounter, history
        Store-->>UI: Re-render updated state, graph highlights, and telemetry
    end
```

---

## 5. UI Layout Design

The desktop view utilizes a CSS Grid structured to partition functionality logically:

- **Left Control Panel (420px fixed width)**:
  - **Console**: Preset selection, tape inputs, run controls, and speed parameters.
  - **Transition Table (Rule Editor)**: Full matrix of configurable transition rules.
  - **Execution Log (Bottom)**: Chronological step details showing tape modifications.
- **Right Visual Canvas (1fr dynamic width)**:
  - **State Graph Visualizer**: Custom SVG-based link diagram showing active states and transition edges.
  - **Machine Telemetry HUD**: Sleek real-time statistics panel displaying the computation's telemetry.
  - **Infinite Tape (Bottom)**: Horizontal sliding tape showing head position `▲` and cell symbols.
