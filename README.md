# Visual Turing Machine — Computational Sandbox

A professional, browser-based Turing Machine simulator built with **ReactJS**, **TypeScript**, **Vite**, and **Zustand**. Simulate any Turing Machine visually, step-by-step or continuously, with an infinite bidirectional tape, real-time state graph, and execution history.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Infinite Bidirectional Tape** | Sparse `Record<number, string>` tape, expands left & right infinitely |
| **Transition Table Builder** | Add, edit, delete, duplicate rules with conflict detection |
| **State Graph Visualizer** | Custom SVG node-link diagram, auto-layout, live highlighting |
| **Step / Run / Pause / Reset** | Full execution lifecycle control |
| **Adjustable Speed** | 1–50 steps/sec using `setInterval` |
| **8 Preset Machines** | Binary Increment, Palindrome Checker, Busy Beaver, and more |
| **Execution Log** | Chronological step history with direction color coding |
| **Machine Telemetry HUD** | Real-time stats dashboard |
| **Click-to-Edit Tape** | Directly modify any tape cell during pause |
| **LocalStorage Persistence** | Rules and tape saved automatically across refreshes |
| **JSON Export** | Export the machine configuration to a `.json` file |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- npm v9+

### Installation

```bash
# Clone or open the project folder
cd "react_project"

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app opens at **http://localhost:5173**

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🎮 How to Use

### 1. Load a Preset
Click the **Preset** dropdown and select one of 8 built-in Turing Machines. The tape input and transition rules are loaded automatically.

### 2. Run the Machine
- **Run** — starts continuous execution at the configured speed.
- **Step** — executes one transition at a time.
- **Pause** — stops the continuous loop.
- **Reset** — reloads the initial tape and state without changing rules.
- **Clear** — wipes everything.

### 3. Build Your Own Machine
1. Set the **Tape Input** (initial tape contents, e.g. `1011`).
2. Set the **Start State** in Advanced Settings (default: `q0`).
3. Add rules in the **Transition Table** using the bottom row.
4. Press **Run** or **Step**.

### 4. Edit the Tape
Click any cell on the **Infinite Tape** while paused to edit its value.

### 5. Export
Click **Export** to download the current machine as a `turing-machine-<timestamp>.json` file.

---

## 🧠 Preset Machines

| Name | Description |
|---|---|
| **Binary Increment** | Adds 1 to a binary number. `1011 → 1100` |
| **Palindrome Checker** | Accepts if binary string is a palindrome |
| **Busy Beaver (3-State)** | Writes 6 ones in 14 steps — computability theory champion |
| **Unary Addition** | Adds two unary numbers: `111+11 → 11111` |
| **String Reverser** | Reverses a binary string |
| **Unary Subtraction** | Subtracts B from A in unary notation |
| **Copy Machine** | Copies a unary string: `111 → 111B111` |
| **Binary Counter** | Repeatedly increments a binary counter |

---

## 🛠️ Tech Stack

- **ReactJS 18** + **TypeScript**
- **Vite** (build tool)
- **Zustand** (global state management)
- **Framer Motion** (tape animation)
- **Lucide React** (icons)
- **Vanilla CSS** (design system, dark lab theme)
- **SVG** (state graph rendering)

---

## 📁 Project Structure

```
src/
├── components/
│   ├── MachineConsole/     # Controls: run, step, pause, reset, presets
│   ├── TapeVisualizer/     # MovingTapeRibbonCanvas
│   ├── StateGraph/         # StateGraphVisualizer (SVG)
│   ├── RuleEditor/         # Transition table builder
│   ├── Telemetry/          # MachineTelemetryHUD
│   └── ExecutionLog/       # Step history table
├── engine/
│   ├── executionEngine.ts  # Pure Turing Machine step logic
│   └── transitionCompiler.ts # Rule validation
├── presets/
│   └── index.ts            # 8 built-in preset machines
├── store/
│   └── machineStore.ts     # Zustand global store + LocalStorage
├── types/
│   └── index.ts            # All TypeScript interfaces
├── App.tsx                 # Root layout
├── main.tsx                # Entry point
└── index.css               # Full design system
```

---

## 📚 Documentation

- [`SystemDesign.md`](SystemDesign.md) — Architecture, state flow, execution lifecycle
- [`VivaQuestions.md`](VivaQuestions.md) — 30+ Theory of Computation + React viva Q&A
