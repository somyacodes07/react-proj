<div align="center">
  <img src="./public/logo.svg" alt="Visual Turing Machine Logo" width="120" />
  <h1>Visual Turing Machine Sandbox</h1>
  <p>
    <strong>A striking, neo-brutalist interactive sandbox to build, simulate, and visualize Turing Machines directly in your browser.</strong>
  </p>
  <p>
    <a href="#features">Features</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#screenshots">Screenshots</a> •
    <a href="#setup-instructions">Setup</a> •
    <a href="#live-demo">Live Demo</a>
  </p>
</div>

---

## 📖 Project Description

The **Visual Turing Machine** is an educational and exploratory tool designed to demystify computational theory. It provides a real-time, interactive environment where users can create states, define transition rules, and watch a virtual machine read and write to an infinite tape. 

Recently redesigned with a bold, high-contrast **Neo-Brutalism** aesthetic, the application prioritizes structural clarity and tactile feedback, making complex theoretical computer science concepts accessible and visually engaging.

## ✨ Features

- **Interactive State Graph**: A dynamic SVG canvas that visualizes states and transitions. Features drag-to-pan interactions and real-time state highlighting during execution.
- **Infinite Tape Visualization**: A continuous mechanical ribbon that clearly displays the read/write head, symbol modifications, and head movement dynamically.
- **Transition Rule Editor**: A clean, tabular interface to easily map `δ(q, σ) → (q', σ', D)`.
- **Chronological Execution Log**: Keep track of every single step, state change, and tape modification the machine makes.
- **Pre-loaded Presets**: Includes classic computability examples such as *Binary Increment*, *Unary Addition*, *Palindrome Checker*, and the famous *3-State Busy Beaver*.
- **Simulation Controls**: Play, pause, step-by-step execution, and adjustable simulation speed.
- **Resizable Layout**: A customizable, drag-to-resize sidebar allows you to prioritize the code editor or the visualizations.
- **Neo-Brutalist Design**: Stark black borders, vibrant neon accents, hard drop shadows, and a clean grid-based structure.

## 🛠 Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: Vanilla CSS (Custom Neo-Brutalist Design System)
- **Icons**: [Lucide React](https://lucide.dev/)

## 📸 Screenshots

*(Replace the placeholder below with actual screenshots of your application)*

![Visual Turing Machine UI](./public/screenshot-placeholder.png)

> **Note to Developer:** Add a high-resolution screenshot of your app to the `/public` folder and link it here to showcase the beautiful neo-brutalist UI!

## 🚀 Setup Instructions

Another developer can easily get this project up and running locally with the following steps. Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/react_project.git
   cd react_project
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **View the application:**
   Open your browser and navigate to `http://localhost:5173/` (or the port specified in your terminal).

## 🌍 Live Demo

Check out the live, deployed version of the application here:

👉 **[Live URL]()** 

*(Note: Replace the link above with your actual Vercel, Netlify, or GitHub Pages deployment link once hosted).*

---

### License
MIT License. Feel free to use, modify, and distribute this project for educational purposes!
