<div align="center">

# Project Report

<img src="./public/logo.svg" alt="Visual Turing Machine Logo" width="150" />

## Visual Turing Machine Sandbox
**An Interactive Computability Theory Simulator**

<br/>

**Submitted by:**
* [STUDENT_NAME_PLACEHOLDER]
* [STUDENT_ROLL_NUMBER_PLACEHOLDER]
* [COURSE_OR_PROGRAM_PLACEHOLDER]
* [COLLEGE_OR_UNIVERSITY_PLACEHOLDER]

</div>

---

## 1. Problem Statement

Theoretical computer science concepts, such as Turing Machines and state automata, are often taught using abstract mathematical notations or static diagrams. This makes it difficult for students to build an intuitive understanding of how computation physically happens at a fundamental level. 

The goal of this project is to create an interactive, visual sandbox that allows users to build, simulate, and observe Turing Machine executions in real-time. By bridging the gap between abstract theory and visual execution, it demystifies concepts like state transitions, infinite tape memory, and computational halting.

## 2. Tech Stack

The application was built as a modern, high-performance web application using the following technologies:

* **Frontend Framework:** React 19 (Hooks-based architecture)
* **Language:** TypeScript (for type safety and robust data modeling)
* **Build Tool:** Vite (for rapid development and optimized production builds)
* **State Management:** Zustand (for centralized, reactive state management of the Turing Machine engine)
* **Styling:** Vanilla CSS (Implementing a custom, high-contrast **Neo-Brutalism** design system)
* **Icons:** Lucide React

## 3. Component Architecture

The application is structured around a centralized state engine and reactive UI components:

* **`useMachineStore` (Zustand):** The core engine that manages the machine's state, tape data, execution history, and transition rules.
* **`ExecutionEngine` (Core Logic):** Pure functions that compute the next state based on the current symbol and transition rules `δ(q, σ) → (q', σ', D)`.
* **`TopToolbar`:** Controls for loading presets (e.g., Binary Increment, Palindrome Checker), adjusting execution speed, and resetting the machine.
* **`RuleEditor`:** An interactive tabular interface allowing users to dynamically add, edit, and remove state transition rules.
* **`StateGraphVisualizer`:** An interactive, drag-to-pan SVG canvas that visually maps out the states and highlights active paths during execution.
* **`TapeVisualizer`:** A reactive ribbon component that visualizes the infinite tape memory and animates the Read/Write head.
* **`ExecutionLog`:** A chronological table documenting every computational step for debugging and analysis.

## 4. Features

* **Real-Time Simulation:** Play, pause, and step-through controls for detailed observation.
* **Interactive Visualizations:** Synchronized updates across the State Graph and Infinite Tape as the machine computes.
* **Pre-loaded Educational Presets:** Includes classic algorithms like *Binary Increment*, *Unary Addition*, *Palindrome Checker*, and the *3-State Busy Beaver*.
* **Neo-Brutalism UI:** A striking, high-contrast aesthetic that emphasizes structural clarity, readability, and tactile feedback.
* **Resizable Layouts:** A drag-to-resize split-pane layout to customize the workspace.

## 5. Screenshots

> **Note:** Replace the placeholders below with the actual screenshots of the application.

### Main Interface Overview
![Main Interface Overview Placeholder]([INSERT_SCREENSHOT_PATH_OR_URL_HERE])
*Caption: The full Neo-Brutalist interface featuring the toolbar, transition table, and interactive visualizations.*

### State Graph Visualization
![State Graph Placeholder]([INSERT_SCREENSHOT_PATH_OR_URL_HERE])
*Caption: The interactive SVG state graph highlighting active transitions during execution.*

### Infinite Tape Execution
![Infinite Tape Placeholder]([INSERT_SCREENSHOT_PATH_OR_URL_HERE])
*Caption: The infinite tape ribbon processing a binary sequence.*

## 6. Conclusion

The Visual Turing Machine Sandbox successfully provides an engaging, visual approach to learning theoretical computer science. By leveraging modern web technologies like React and Zustand, the simulator achieves high performance and smooth real-time rendering. The custom Neo-Brutalist design system ensures the interface is both distinctive and highly usable, allowing users to focus entirely on the mechanics of computation.

## 7. Links & Resources

* **Live Project Demonstration:** [https://turingviz.netlify.app/](https://turingviz.netlify.app/)
* **GitHub Repository:** [https://github.com/ssgamingop/react_project.git](https://github.com/ssgamingop/react_project.git)
