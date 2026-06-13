// ExecutionLog.tsx
// =============================================================================
// Chronological log of every step the Turing Machine has taken.
// Shows: step number, state, symbol read, symbol written, direction, position.
// The most recent step is highlighted.
// =============================================================================

import React, { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import useMachineStore from "../../store/machineStore";

const ExecutionLog: React.FC = () => {
  const { executionHistory, resetMachine } = useMachineStore();
  const tableBodyRef = useRef<HTMLTableSectionElement>(null);

  // Auto-scroll to bottom when new steps are added
  useEffect(() => {
    if (tableBodyRef.current) {
      tableBodyRef.current.scrollTop = tableBodyRef.current.scrollHeight;
    }
  }, [executionHistory.length]);

  const directionDisplay = {
    L: <span className="log-direction-L">← L</span>,
    R: <span className="log-direction-R">R →</span>,
    N: <span className="log-direction-N">N ·</span>,
    HALT: <span className="log-direction-HALT">HALT</span>,
  };

  return (
    <>
      {/* Log header with step count and clear button */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "6px 16px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0
      }}>
        <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
          {executionHistory.length} step{executionHistory.length !== 1 ? "s" : ""} logged
        </span>
        {executionHistory.length > 0 && (
          <button
            className="btn btn-ghost"
            style={{ padding: "3px 8px", fontSize: 11 }}
            onClick={resetMachine}
          >
            <Trash2 size={10} /> Clear Log
          </button>
        )}
      </div>

      {/* Scrollable log table */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        {executionHistory.length === 0 ? (
          <div className="empty-state" style={{ height: "100%" }}>
            <div className="empty-state-icon">📄</div>
            <div>No execution history yet</div>
            <div className="text-sm">Press Run or Step to start the machine</div>
          </div>
        ) : (
          <div
            ref={tableBodyRef as unknown as React.RefObject<HTMLDivElement>}
            style={{ height: "100%", overflowY: "auto" }}
          >
            <table className="log-table">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>State</th>
                  <th>Read</th>
                  <th>Write</th>
                  <th>Direction</th>
                  <th>Head Pos</th>
                </tr>
              </thead>
              <tbody>
                {executionHistory.map((step) => (
                  <tr key={step.stepNumber} id={`log-step-${step.stepNumber}`}>
                    <td style={{ color: "var(--text-muted)" }}>#{step.stepNumber}</td>
                    <td style={{ color: "var(--accent-purple)", fontWeight: 500 }}>
                      {step.state}
                    </td>
                    <td style={{ color: "var(--accent-cyan)" }}>{step.symbolRead}</td>
                    <td style={{ color: "var(--accent-green)" }}>{step.symbolWritten}</td>
                    <td>{directionDisplay[step.direction] ?? step.direction}</td>
                    <td style={{ color: "var(--accent-amber)" }}>{step.headPosition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default ExecutionLog;
