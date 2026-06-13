// MovingTapeRibbonCanvas.tsx
// =============================================================================
// The infinite bidirectional tape visualizer.
// Shows a sliding window of cells around the tape head.
// Click any cell to edit its value directly.
// =============================================================================

import React, { useState, useCallback } from "react";
import useMachineStore from "../../store/machineStore";
import { BLANK_SYMBOL } from "../../engine/executionEngine";

// How many cells to show on each side of the head
const VISIBLE_CELLS_EACH_SIDE = 7;

const MovingTapeRibbonCanvas: React.FC = () => {
  const { tapeCells, tapeHeadPosition, setTapeCellValue, machineStatus } = useMachineStore();
  const [editingPosition, setEditingPosition] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");

  // Build the list of positions to display
  const visiblePositions: number[] = [];
  for (
    let i = tapeHeadPosition - VISIBLE_CELLS_EACH_SIDE;
    i <= tapeHeadPosition + VISIBLE_CELLS_EACH_SIDE;
    i++
  ) {
    visiblePositions.push(i);
  }

  const handleCellClick = useCallback((position: number) => {
    if (machineStatus === "running") return;
    const currentValue = tapeCells[position] ?? BLANK_SYMBOL;
    setEditingPosition(position);
    setEditValue(currentValue === BLANK_SYMBOL ? "" : currentValue);
  }, [tapeCells, machineStatus]);

  const handleEditCommit = useCallback(() => {
    if (editingPosition === null) return;
    const finalValue = editValue.trim() || BLANK_SYMBOL;
    setTapeCellValue(editingPosition, finalValue);
    setEditingPosition(null);
    setEditValue("");
  }, [editingPosition, editValue, setTapeCellValue]);

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === "Tab") handleEditCommit();
    if (e.key === "Escape") { setEditingPosition(null); setEditValue(""); }
  };

  return (
    <div className="tape-container">
      {/* The tape ribbon */}
      <div className="tape-ribbon-wrapper">
        <div className="tape-ribbon">
          {visiblePositions.map((position) => {
            const symbol = tapeCells[position] ?? BLANK_SYMBOL;
            const isActive = position === tapeHeadPosition;
            const isBlank = symbol === BLANK_SYMBOL;
            const isEditing = editingPosition === position;

            return (
              <div
                key={position}
                className={`tape-cell ${isActive ? "active" : ""} ${isBlank ? "blank" : ""}`}
                onClick={() => handleCellClick(position)}
                title={machineStatus !== "running" ? `Position ${position} - Click to edit` : `Position ${position}`}
                id={`tape-cell-${position}`}
              >
                {isEditing ? (
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value.slice(-1))}
                    onBlur={handleEditCommit}
                    onKeyDown={handleEditKeyDown}
                    style={{
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      width: "32px",
                      textAlign: "center",
                      fontFamily: "var(--font-mono)",
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "var(--accent-cyan)",
                    }}
                    maxLength={1}
                  />
                ) : (
                  <>{symbol}</>
                )}
                <span className="tape-cell-index">{position}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Head indicator arrow */}
      <div className="tape-head-indicator">
        <span className="tape-head-arrow">▲</span>
        <span>HEAD @ {tapeHeadPosition}</span>
      </div>
    </div>
  );
};

export default MovingTapeRibbonCanvas;
