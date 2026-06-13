# Turing Machine & React Engineering - Viva Questions & Answers

This document contains over 30 detailed questions and answers designed to prepare students for college project evaluations, covering **Theoretical Computer Science (Turing Machines)** and **Frontend Engineering (React, TS, Zustand)**.

---

## Part 1: Turing Machine & Computation Theory

### Q1: What is a Turing Machine (TM) formally?
A Turing Machine is a mathematical model of computation consisting of:
1. A **tape** divided into cells, containing symbols from a finite alphabet.
2. A **tape head** that can read and write symbols on the tape and move one cell at a time to the Left (L), Right (R), or stay Neutral (N).
3. A **state register** that stores the current state of the machine.
4. A **transition function** $\delta$ that determines the next state, symbol to write, and head movement based on the current state and symbol read.

### Q2: Formally specify the 7-tuple definition of a Turing Machine.
A Turing Machine is defined as $M = (Q, \Sigma, \Gamma, \delta, q_0, B, F)$ where:
- $Q$ is the finite, non-empty set of states.
- $\Sigma$ is the input alphabet (excluding the blank symbol).
- $\Gamma$ is the tape alphabet ($\Sigma \subset \Gamma$).
- $\delta: Q \times \Gamma \rightarrow Q \times \Gamma \times \{L, R, N\}$ is the transition function.
- $q_0 \in Q$ is the initial state.
- $B \in \Gamma$ is the blank symbol.
- $F \subseteq Q$ is the set of final/accepting states.

### Q3: What is the Church-Turing Thesis?
The Church-Turing Thesis states that any function that can be computed by an algorithm can be computed by a Turing Machine. It establishes the Turing Machine as the ultimate benchmark for what is "computable" by any physical device.

### Q4: Explain the difference between Turing-Decidable and Turing-Recognizable languages.
- **Turing-Decidable (Recursive)**: A language $L$ is decidable if there exists a Turing Machine that halts and accepts for every string in $L$, and halts and rejects for every string not in $L$. The machine never loops infinitely.
- **Turing-Recognizable (Recursively Enumerable)**: A language $L$ is recognizable if there exists a Turing Machine that halts and accepts for every string in $L$. For strings not in $L$, the machine may either halt and reject, or loop infinitely.

### Q5: What is the Halting Problem, and why is it significant?
The Halting Problem is the problem of determining, given a description of an arbitrary Turing Machine and an input, whether the machine will eventually halt or run forever. Alan Turing proved mathematically that the Halting Problem is **undecidable** (no general algorithm can exist to solve it for all machines). It proves that there are fundamental limits to what computers can solve.

### Q6: What is a Multi-Tape Turing Machine, and is it more powerful than a Single-Tape Turing Machine?
A Multi-Tape Turing Machine has multiple physical tapes, each with its own independent read/write head. 
In terms of computational power, **they are equivalent** to single-tape machines: any language decidable by a multi-tape machine is also decidable by a single-tape machine. However, multi-tape machines can be quadratically faster in time complexity.

### Q7: What is a Non-Deterministic Turing Machine (NTM)?
A Non-Deterministic Turing Machine is one where the transition function can specify multiple possible actions (next state, write symbol, movement) for a given state and symbol. The machine "guesses" the correct path of computation. Like multi-tape TMs, NTMs are equivalent in computability power to deterministic TMs, but they differ in time complexity (leading to the $P$ vs $NP$ question).

### Q8: What is a Universal Turing Machine (UTM)?
A Universal Turing Machine is a Turing Machine that can simulate any other Turing Machine on any input. It takes the description of the target machine $M$ and the input string $w$ written on its tape, and simulates $M(w)$. This is the mathematical foundation of the modern programmable computer, where software (code) is stored as data in memory.

### Q9: How does our simulation represent the "infinite" tape?
We use a **sparse array layout** (represented as a JavaScript object `Record<number, string>`). The keys are coordinates (e.g. $\dots, -2, -1, 0, 1, 2, \dots$) and the values are the symbols. If a coordinate is not present in the object, it is dynamically interpreted as the blank symbol `B`. This represents a bidirectional infinite tape without allocating physical memory for unvisited cells.

### Q10: How does a Turing Machine decide Unary Addition (e.g., "111+11")?
1. The head starts on the left.
2. It walks right, searching for the `+` sign.
3. When it finds `+`, it writes `1` over it.
4. It keeps moving right until it reaches the blank symbol `B` at the end of the string.
5. It steps back left one cell (which is a `1`) and writes `B` over it.
6. The machine halts. This converts $m$ ones and $n$ ones separated by `+` into $m+n$ ones.

### Q11: Explain the "Busy Beaver" game.
The Busy Beaver game is a competition to find the Turing Machine with a given number of states $k$ that writes the maximum number of `1`s on an initially blank tape and then halts. The Busy Beaver function $\Sigma(k)$ is non-computable, and grows faster than any computable function.

### Q12: What is the difference between an input symbol and a tape symbol?
Input symbols ($\Sigma$) are the characters that can appear in the initial input string. Tape symbols ($\Gamma$) include all input symbols, the blank symbol (`B`), and any additional auxiliary symbols (e.g., flags like `X` or `Y` used during computation to mark processed cells) that the machine uses as scratch space.

### Q13: What does the neutral move "N" mean in our implementation?
In classical Turing Machine models, the head must move Left or Right. The Neutral (N) movement allows the tape head to stay on the same cell after performing a write and state transition. This is a common and convenient model extension that does not change the computational power of the machine, but simplifies state diagram designs.

### Q14: How does a Turing Machine check if a string is a palindrome?
1. Read the leftmost symbol, erase it (replace with blank `B`), and remember it in the state (e.g., state `read_0` or `read_1`).
2. Move right to the end of the string.
3. Compare the rightmost symbol with the remembered symbol.
4. If they match, erase it, and move back to the left.
5. Repeat the process. If at any point they don't match, halt and reject. If the tape is empty, halt and accept.

### Q15: What is a configuration of a Turing Machine?
A configuration is a snapshot of the Turing Machine's computational state. It is represented as $uqv$, where:
- $q$ is the current state.
- $u$ is the string on the tape to the left of the head.
- $v$ is the string on the tape from the head position to the rightmost non-blank symbol.

---

## Part 2: React, TypeScript, and State Engineering

### Q16: Why did you choose Zustand instead of Redux or React Context for this application?
- **Redux** requires a lot of boilerplate code (actions, reducers, selectors, dispatchers) which makes code harder to read for educational projects.
- **React Context** causes unnecessary re-renders of all consuming components when any part of the context changes, unless split into multiple contexts or memoized extensively.
- **Zustand** is a lightweight, hook-based state management library. It has zero boilerplate, operates on a single store, and allows components to subscribe to specific slices of state, preventing unnecessary re-renders.

### Q17: How does Zustand's subscription selectors help in performance optimization?
Zustand components subscribe to slices of state using selector functions (e.g., `const currentState = useMachineStore(state => state.currentState)`). The component will only re-render if the selected slice changes, even if other parts of the store (like the execution log history) are updating multiple times per second.

### Q18: Explain how you achieved LocalStorage persistence in the Zustand store.
We used Zustand's built-in `persist` middleware. To avoid persisting volatile execution state (like the current active state, execution step counter, or history logs), we customized the `partialize` configuration to only save the initial tape input, start state, accept/reject states, and the user's custom transition rules.

### Q19: Why did you remove Framer Motion from the tape cell list?
Framer Motion's layout animations (`layout` prop and `AnimatePresence`) can sometimes run into rendering issues in React 19 + StrictMode, causing elements to remain stuck at `opacity: 0`. Replacing it with native React elements and styling with standard CSS transitions (`transition: all 0.2s ease;`) ensures 100% visibility reliability and higher rendering performance when stepping quickly.

### Q20: How does the custom SVG State Graph calculate node positions?
We calculate positions on a circle. Given $N$ unique states:
1. The angle step is $2\pi / N$.
2. For the $i$-th state, we compute $X$ and $Y$ coordinates from the center of the SVG container using trigonometry:
   $$X = \text{centerX} + \text{radius} \times \cos\left(-\frac{\pi}{2} + i \times \text{angleStep}\right)$$
   $$Y = \text{centerY} + \text{radius} \times \sin\left(-\frac{\pi}{2} + i \times \text{angleStep}\right)$$

### Q21: How are self-loops and curved edges drawn in the SVG graph?
- **Self-loops**: We draw a Bezier curve (`C` command in SVG path) starting at the node's top edge, looping upwards, and returning to the same node.
- **Curved edges**: For bidirectional transitions between two states (e.g., $q_0 \rightarrow q_1$ and $q_1 \rightarrow q_0$), straight lines would overlap. We calculate a perpendicular control point offset and draw a Quadratic Bezier curve (`Q` command in SVG path) to curve the lines outward so they are both readable.

### Q22: What is the purpose of the `.panel-body` CSS wrapper?
The `.panel-body` wrapper uses `flex: 1` and `overflow: auto`. When placed inside a flex column panel, it grows to occupy all available vertical space and handles any scrollbars internally. This ensures that the panel header (e.g., "Machine Telemetry" or "Execution Log") stays pinned at the top while the content scrolls smoothly.

### Q23: Why did we swap the bottom panel column order?
Originally, the Tape Visualizer was placed in the narrow left column (420px), causing the horizontal tape ribbon to be clipped. Swapping the panels places the Execution Log table in the narrow left column (where it fits perfectly) and gives the Tape Visualizer the wide right column (`1fr`), giving it ample width to render the full row of cells.

### Q24: How does the app handle rule conflict validation?
Inside the `transitionCompiler.ts` helper, we iterate through all rules and build a map keyed by the triggers: `(currentState, readSymbol)`. If we find more than one rule with the same key, those rules are flagged as conflicting. We store their IDs in `ruleConflicts` in the state, which highlights their rows in red in the table and displays a warning banner.

### Q25: How does continuous execution work in the store?
When the user clicks "Run", the action `startRunning()` is called. It clears any existing timer, sets `machineStatus` to `"running"`, calculates the interval delay in milliseconds based on the speed (e.g., $1000 / \text{speed}$), and sets a JS `setInterval` loop that triggers `stepForward()` repeatedly.

### Q26: Why is the execution interval timer stored outside the Zustand store object?
If the timer ID was stored inside the Zustand state, updating it would cause React components to re-render. By storing `let executionInterval` as a module-level variable outside the store, we can clear or update the timer silently without triggering unnecessary React re-renders.

### Q27: How does TypeScript type-safety help in the project?
We define explicit interfaces for `TransitionRule`, `ExecutionStep`, and `MachineState`. This prevents runtime errors by ensuring that direction inputs can only be `'L' | 'R' | 'N'`, that state names are strings, and that all actions are invoked with correct parameters.

### Q28: How is Vite configured for this project?
Vite uses the `@vitejs/plugin-react` plugin for hot-module replacement (HMR) and compiles the project using Rollup. The configuration is kept simple and lightweight to ensure extremely fast local start times (~100ms) and optimized production bundles.

### Q29: What does `Partial<TransitionRule>` mean in TypeScript?
`Partial<T>` is a utility type that makes all properties of type `T` optional. We use it when editing a rule draft where some fields (like the write symbol or next state) might be temporarily blank before the rule is fully added.

### Q30: How did we optimize the Telemetry panel to fit without scrolling?
We changed the telemetry grid from 2 columns to a **3-column layout**, which packs the 6 metrics into 2 rows, with the machine status card spanning all 3 columns at the bottom. We also reduced padding and gaps, which fit the entire HUD inside `152px` of vertical height, letting it display completely without triggering scrollbars.

### Q31: How do you prevent layout shift when elements render in empty states?
We design custom, fixed-height empty states using CSS flexbox (e.g., `.empty-state`). When there are no rules, states, or logs, we render an icon and a descriptive text placeholder that occupies the exact height of the populated tables, keeping the screen layout rigid and preventing visual jumps.
