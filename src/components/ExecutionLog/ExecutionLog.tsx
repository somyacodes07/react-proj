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
        padding: "6px 12px", borderBottom: "var(--border-width) solid var(--border-normal)", flexShrink: 0
      }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>
          {executionHistory.length} step{executionHistory.length !== 1 ? "s" : ""} logged
        </span>
        {executionHistory.length > 0 && (
          <button
            className="btn btn-danger"
            onClick={resetMachine}
          >
            <Trash2 size={12} /> Clear Log
          </button>
        )}
      </div>

      {/* Scrollable log table */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        {executionHistory.length === 0 ? (
          <div className="empty-state" style={{ height: "100%" }}>
            <div className="empty-state-icon"><img src="/logo.svg" alt="Turing Machine Logo" width="32" /></div>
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
                    <td style={{ fontWeight: 800 }}>#{step.stepNumber}</td>
                    <td style={{ fontWeight: 900 }}>
                      {step.state}
                    </td>
                    <td style={{ fontWeight: 800 }}>{step.symbolRead}</td>
                    <td style={{ fontWeight: 800 }}>{step.symbolWritten}</td>
                    <td>{directionDisplay[step.direction] ?? step.direction}</td>
                    <td style={{ fontWeight: 800 }}>{step.headPosition}</td>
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
