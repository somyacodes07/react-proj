// App.tsx
// =============================================================================
// Root application component - Simplified & Minimalist Redesign.
// Houses the Top Toolbar, Left Column (Code & Log), Right Column (Visualizations),
// and a clean bottom Status Bar.
// =============================================================================

import React, { useEffect, useState, useCallback } from "react";
import useMachineStore from "./store/machineStore";
import { PRESET_NAMES } from "./presets";
import {
  Play, Pause, SkipForward, RotateCcw, Trash2,
  Download, Settings
} from "lucide-react";

import MovingTapeRibbonCanvas from "./components/TapeVisualizer/MovingTapeRibbonCanvas";
import StateGraphVisualizer from "./components/StateGraph/StateGraphVisualizer";
import RuleEditor from "./components/RuleEditor/RuleEditor";
import ExecutionLog from "./components/ExecutionLog/ExecutionLog";

// Custom inline SVG logo representing a Turing machine (gear + scanning tape)
const TuringMachineLogo: React.FC = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ color: "var(--accent-cyan)" }}
  >
    {/* Tape background line */}
    <path d="M2 17h20" strokeDasharray="3 2" opacity="0.5" />
    <path d="M5 14v5M9 14v5M13 14v5M17 14v5" opacity="0.3" />
    {/* State node circle */}
    <circle cx="12" cy="7" r="4" fill="var(--bg-secondary)" />
    {/* Connection head stem */}
    <path d="M12 11v3" />
    {/* Center dot in circle */}
    <circle cx="12" cy="7" r="1" fill="currentColor" />
  </svg>
);

// Top toolbar combining presets, input, and run controls
const TopToolbar: React.FC = () => {
  const {
    machineStatus,
    executionSpeed,
    initialTapeInput,
    initialState,
    selectedPresetName,
    acceptStates,
    rejectStates,
    setInitialTapeInput,
    setInitialState,
    setExecutionSpeed,
    stepForward,
    startRunning,
    pauseMachine,
    resetMachine,
    clearMachine,
    loadPreset,
    exportConfiguration,
  } = useMachineStore();

  const [showSettings, setShowSettings] = useState(false);

  const isRunning = machineStatus === "running";
  const isHalted = ["halted", "accepted", "rejected"].includes(machineStatus);
  const canStep = !isRunning && !isHalted;
  const canRun = !isRunning && !isHalted;

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    if (name) loadPreset(name);
  };

  const handleTapeInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInitialTapeInput(e.target.value);
  };

  const handleInitialStateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInitialState(e.target.value);
  };

  return (
    <header className="app-header">
      {/* Title & Logo */}
      <div className="header-logo">
        <TuringMachineLogo />
        <span className="header-logo-title">Visual Turing Machine</span>
      </div>

      <div className="header-controls">
        {/* Presets dropdown */}
        <div className="toolbar-group">
          <span className="toolbar-label">Preset</span>
          <select
            className="select"
            value={selectedPresetName}
            onChange={handlePresetChange}
            id="preset-selector"
            style={{ width: 160 }}
          >
            <option value="">Select Preset...</option>
            {PRESET_NAMES.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        {/* Tape Input field */}
        <div className="toolbar-group">
          <span className="toolbar-label">Tape Input</span>
          <input
            id="tape-input"
            className="input"
            placeholder="e.g. 1011"
            value={initialTapeInput}
            onChange={handleTapeInputChange}
            style={{ width: 140, fontFamily: "var(--font-mono)" }}
          />
        </div>

        <div className="status-divider" style={{ height: 20 }} />

        {/* Action Controls */}
        <div className="toolbar-group" style={{ gap: 4 }}>
          {isRunning ? (
            <button id="btn-pause" className="btn btn-primary" onClick={pauseMachine}>
              <Pause size={12} /> Pause
            </button>
          ) : (
            <button id="btn-run" className="btn btn-primary" onClick={startRunning} disabled={!canRun}>
              <Play size={12} /> Run
            </button>
          )}
          <button id="btn-step" className="btn" onClick={stepForward} disabled={!canStep && !isRunning}>
            <SkipForward size={12} /> Step
          </button>
          <button id="btn-reset" className="btn" onClick={resetMachine}>
            <RotateCcw size={12} /> Reset
          </button>
          <button id="btn-clear" className="btn" onClick={clearMachine}>
            <Trash2 size={12} /> Clear
          </button>
          <button id="btn-export" className="btn" onClick={exportConfiguration}>
            <Download size={12} /> Export
          </button>
        </div>

        <div className="status-divider" style={{ height: 20 }} />

        {/* Speed Slider */}
        <div className="toolbar-group">
          <span className="toolbar-label">Speed</span>
          <input
            id="speed-slider"
            type="range"
            className="speed-slider"
            min={1}
            max={50}
            step={1}
            value={executionSpeed}
            onChange={(e) => setExecutionSpeed(Number(e.target.value))}
          />
          <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-secondary)", minWidth: 46 }}>
            {executionSpeed}/s
          </span>
        </div>

        {/* Advanced Settings absolute dropdown toggle */}
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <button className="btn" onClick={() => setShowSettings(s => !s)}>
            <Settings size={12} /> Config
          </button>

          {showSettings && (
            <div style={{
              position: "absolute",
              top: 36,
              right: 0,
              background: "var(--bg-secondary)",
              border: "3px solid #000",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8,
              zIndex: 100,
              width: 240,
              boxShadow: "4px 4px 0px #000"
            }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", color: "var(--text-secondary)", borderBottom: "1px solid var(--border-subtle)", paddingBottom: 4 }}>
                Advanced Config
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="toolbar-label" style={{ fontSize: 9 }}>Start State</span>
                <input
                  id="initial-state-input"
                  className="input"
                  value={initialState}
                  onChange={handleInitialStateChange}
                  placeholder="q0"
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="toolbar-label" style={{ fontSize: 9 }}>Accept States</span>
                <input
                  id="accept-states-input"
                  className="input"
                  value={acceptStates.join(",")}
                  onChange={(e) => useMachineStore.setState({ acceptStates: e.target.value.split(",").map(s => s.trim()) })}
                  placeholder="q_accept"
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="toolbar-label" style={{ fontSize: 9 }}>Reject States</span>
                <input
                  id="reject-states-input"
                  className="input"
                  value={rejectStates.join(",")}
                  onChange={(e) => useMachineStore.setState({ rejectStates: e.target.value.split(",").map(s => s.trim()) })}
                  placeholder="q_reject"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// Bottom Status Bar component displaying real-time telemetry metrics
const StatusBar: React.FC = () => {
  const {
    machineStatus,
    currentState,
    tapeCells,
    tapeHeadPosition,
    executionStep,
    acceptStates,
    rejectStates
  } = useMachineStore();

  const isAccept = acceptStates.includes(currentState);
  const isReject = rejectStates.includes(currentState);

  const statusColors: Record<string, string> = {
    idle: "active-idle",
    running: "active-running",
    paused: "active-paused",
    halted: "active-halted",
    accepted: "active-accepted",
    rejected: "active-rejected",
  };

  const statusDotClass = statusColors[machineStatus] || "active-idle";
  const currentSymbol = tapeCells[tapeHeadPosition] ?? "B";
  const allocatedCells = Object.keys(tapeCells).length;

  return (
    <div className="app-status-bar">
      <div className="status-bar-left">
        <div className="status-item">
          <span className={`status-indicator-dot ${statusDotClass}`} />
          <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{machineStatus.toUpperCase()}</span>
        </div>
        <div className="status-divider" />
        <div className="status-item">
          <span className="text-muted">STATE:</span>
          <span style={{ fontWeight: 900 }}>
            {currentState}
          </span>
        </div>
        <div className="status-divider" />
        <div className="status-item">
          <span className="text-muted">READING:</span>
          <span style={{ fontWeight: 900 }}>{currentSymbol}</span>
        </div>
        <div className="status-divider" />
        <div className="status-item">
          <span className="text-muted">STEPS:</span>
          <span style={{ fontWeight: 900 }}>{executionStep}</span>
        </div>
      </div>
      <div className="status-bar-right">
        <div className="status-item">
          <span className="text-muted">HEAD:</span>
          <span style={{ fontWeight: 900 }}>
            {tapeHeadPosition >= 0 ? "+" : ""}{tapeHeadPosition}
          </span>
        </div>
        <div className="status-divider" />
        <div className="status-item">
          <span className="text-muted">ALLOCATED:</span>
          <span style={{ fontWeight: 900 }}>{allocatedCells} cells</span>
        </div>
      </div>
    </div>
  );
};

// The App component - renders the workspace grid
const App: React.FC = () => {
  const { loadPreset, selectedPresetName } = useMachineStore();

  const [leftWidth, setLeftWidth] = useState(360);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback(() => setIsResizing(true), []);
  const stopResizing = useCallback(() => setIsResizing(false), []);
  const resize = useCallback((e: MouseEvent) => {
    if (isResizing) {
      // Keep within bounds
      const newWidth = Math.min(Math.max(e.clientX, 250), window.innerWidth - 250);
      setLeftWidth(newWidth);
    }
  }, [isResizing]);

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  // Load Binary Increment on first launch if nothing was persisted
  useEffect(() => {
    if (!selectedPresetName) {
      loadPreset("Binary Increment");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app-container">
      {/* ─── Top Toolbar ────────────────────────────────────────────── */}
      <TopToolbar />

      {/* ─── Main Workspace ─────────────────────────────────────────── */}
      <main className="app-main-grid">

        {/* ─── Left Column: Rule Editor + Execution Log ──────────────── */}
        <section className="app-left-panel" style={{ width: leftWidth }}>
          {/* Rule Editor (Transition Table) */}
          <div className="panel" style={{ borderBottom: "var(--border-width) solid var(--border-normal)" }}>
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-dot" style={{ background: "var(--accent-purple)" }} />
                Transition Table
              </div>
              <span className="info-badge info-badge-purple">δ(q, σ)</span>
            </div>
            <RuleEditor />
          </div>

          {/* Execution Log */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-dot" style={{ background: "var(--accent-blue)" }} />
                Execution Log
              </div>
            </div>
            <ExecutionLog />
          </div>
        </section>

        <div className="resizer" onMouseDown={startResizing} />

        {/* ─── Right Column: State Graph + Infinite Tape ────────────── */}
        <section className="app-right-panel">
          {/* State Graph Visualizer */}
          <div className="panel" style={{ borderBottom: "var(--border-width) solid var(--border-normal)" }}>
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-dot" style={{ background: "var(--accent-cyan)" }} />
                State Graph
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <button
                  className="btn"
                  style={{ padding: "2px 6px", fontSize: 10, height: 20 }}
                  onClick={() => window.dispatchEvent(new CustomEvent("reset-graph-layout"))}
                >
                  Reset Layout
                </button>
                <span className="info-badge info-badge-cyan">Interactive</span>
              </div>
            </div>
            <div className="panel-body" style={{ padding: 0 }}>
              <StateGraphVisualizer />
            </div>
          </div>

          {/* Infinite Tape */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-dot" style={{ background: "var(--accent-amber)" }} />
                Infinite Tape
              </div>
              <span className="info-badge info-badge-cyan">↔ Bidirectional</span>
            </div>
            <div className="panel-body" style={{ padding: 0 }}>
              <MovingTapeRibbonCanvas />
            </div>
          </div>
        </section>
      </main>

      {/* ─── Bottom Status Bar ──────────────────────────────────────── */}
      <StatusBar />
    </div>
  );
};

export default App;
