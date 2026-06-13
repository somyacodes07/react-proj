// StateGraphVisualizer.tsx
// =============================================================================
// Interactive SVG-based state graph visualizer.
// Supports panning, cursor-centered zooming, and dragging state nodes.
// Draws directed edges with curvature and masked background text labels.
// =============================================================================

import React, { useMemo, useState, useEffect } from "react";
import useMachineStore from "../../store/machineStore";
import type { TransitionRule } from "../../types";

// ─── Layout Config ────────────────────────────────────────────────────────────
const NODE_RADIUS = 22;
const DOUBLE_RING_OFFSET = 5;
const SELF_LOOP_HEIGHT = 36;
const ARROW_SIZE = 5;

// ─── Default Position calculator - arranges nodes in a circle ─────────────────
function calculateNodePositions(
  states: string[],
  centerX: number,
  centerY: number,
  radius: number
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};
  const angleStep = (2 * Math.PI) / Math.max(states.length, 1);

  states.forEach((state, index) => {
    // Start from the top (-PI/2) and go clockwise
    const angle = -Math.PI / 2 + index * angleStep;
    positions[state] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  return positions;
}

// ─── Extracts all unique state names from the rule table ──────────────────────
function extractAllStates(rules: TransitionRule[]): string[] {
  const stateSet = new Set<string>();
  rules.forEach((rule) => {
    stateSet.add(rule.currentState);
    stateSet.add(rule.nextState);
  });
  return Array.from(stateSet).sort();
}

// ─── Builds a curve path between two nodes ────────────────────────────────────
function buildEdgePath(
  fromX: number, fromY: number,
  toX: number, toY: number,
  isSelfLoop: boolean,
  curveOffset: number = 0
): string {
  if (isSelfLoop) {
    // Self-loop: draws a small arc above the node
    return `M ${fromX} ${fromY - NODE_RADIUS}
            C ${fromX - 25} ${fromY - NODE_RADIUS - SELF_LOOP_HEIGHT},
              ${fromX + 25} ${fromY - NODE_RADIUS - SELF_LOOP_HEIGHT},
              ${fromX} ${fromY - NODE_RADIUS}`;
  }

  // Midpoint with perpendicular offset for curved edges
  const midX = (fromX + toX) / 2 + curveOffset;
  const midY = (fromY + toY) / 2 + curveOffset;

  return `M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`;
}

// ─── Calculates the point on a circle's edge closest to a target ──────────────
function edgeAnchor(
  nodeX: number, nodeY: number,
  targetX: number, targetY: number
): { x: number; y: number } {
  const angle = Math.atan2(targetY - nodeY, targetX - nodeX);
  return {
    x: nodeX + NODE_RADIUS * Math.cos(angle),
    y: nodeY + NODE_RADIUS * Math.sin(angle),
  };
}

// ─── Component ─────────────────────────────────────────────────────────────────
const StateGraphVisualizer: React.FC = () => {
  const { transitionRules, currentState, acceptStates, rejectStates } = useMachineStore();

  const svgWidth = 500;
  const svgHeight = 400;
  const centerX = svgWidth / 2;
  const centerY = svgHeight / 4 * 1.8; // Position circle slightly centered

  // Extract all states and compute layout defaults
  const allStates = useMemo(() => extractAllStates(transitionRules), [transitionRules]);

  const layoutRadius = Math.min(
    (svgWidth / 2) - NODE_RADIUS - 40,
    (svgHeight / 2) - NODE_RADIUS - 40
  );

  const defaultPositions = useMemo(
    () => calculateNodePositions(allStates, centerX, centerY, layoutRadius),
    [allStates, centerX, centerY, layoutRadius]
  );

  // ─── Interactive Canvas States ──────────────────────────────────────────────
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Custom dragged positions map: stateName -> {x, y}
  const [customPositions, setCustomPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Synchronize custom positions with allStates list
  useEffect(() => {
    setCustomPositions((prev) => {
      const updated = { ...prev };
      let changed = false;

      // Add default positions for new states
      allStates.forEach((state) => {
        if (!updated[state]) {
          updated[state] = defaultPositions[state] || { x: centerX, y: centerY };
          changed = true;
        }
      });

      // Clear deleted states
      Object.keys(updated).forEach((state) => {
        if (!allStates.includes(state)) {
          delete updated[state];
          changed = true;
        }
      });

      return changed ? updated : prev;
    });
  }, [allStates, defaultPositions, centerX, centerY]);

  // Hook layout reset DOM event triggered by header button
  useEffect(() => {
    const handleReset = () => {
      setCustomPositions({});
      setZoom(1);
      setPan({ x: 0, y: 0 });
    };
    window.addEventListener("reset-graph-layout", handleReset);
    return () => window.removeEventListener("reset-graph-layout", handleReset);
  }, []);

  // Use custom node coordinates if available, fallback to defaults
  const nodePositions = Object.keys(customPositions).length > 0 ? customPositions : defaultPositions;

  // Group rules by edge key "fromState→toState"
  const edgeGroups = useMemo(() => {
    const groups = new Map<string, { labels: string[]; isSelfLoop: boolean }>();
    transitionRules.forEach((rule) => {
      const edgeKey = `${rule.currentState}→${rule.nextState}`;
      const label = `${rule.readSymbol}/${rule.writeSymbol},${rule.direction}`;
      const isSelfLoop = rule.currentState === rule.nextState;
      if (!groups.has(edgeKey)) {
        groups.set(edgeKey, { labels: [], isSelfLoop });
      }
      groups.get(edgeKey)!.labels.push(label);
    });
    return groups;
  }, [transitionRules]);

  // Determine active edge highlights
  const activeEdgeKeys = new Set<string>();
  transitionRules.forEach((rule) => {
    if (rule.currentState === currentState) {
      activeEdgeKeys.add(`${rule.currentState}→${rule.nextState}`);
    }
  });

  // ─── Drag Actions ───────────────────────────────────────────────────────────
  const handleNodePointerDown = (state: string, e: React.PointerEvent<SVGElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggedNode(state);

    const pos = nodePositions[state] || { x: 0, y: 0 };
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * svgWidth;
    const mouseY = ((e.clientY - rect.top) / rect.height) * svgHeight;

    // Save click offset relative to node coordinate
    setDragStart({
      x: mouseX - pos.x,
      y: mouseY - pos.y
    });
  };

  const handleNodePointerMove = (e: React.PointerEvent<SVGElement>) => {
    if (draggedNode === null) return;
    e.stopPropagation();

    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Convert pixel inputs to SVG viewbox units
    const viewX = mouseX * (svgWidth / rect.width);
    const viewY = mouseY * (svgHeight / rect.height);

    // Invert the SVG transform group scale and pan to translate cleanly
    const svgX = (viewX - pan.x) / zoom;
    const svgY = (viewY - pan.y) / zoom;

    setCustomPositions((prev) => ({
      ...prev,
      [draggedNode]: {
        x: svgX - dragStart.x,
        y: svgY - dragStart.y
      }
    }));
  };

  const handleNodePointerUp = (e: React.PointerEvent<SVGElement>) => {
    if (draggedNode === null) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDraggedNode(null);
  };

  // ─── Panning Actions ────────────────────────────────────────────────────────
  const handleBgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggedNode !== null) return;
    setIsPanning(true);
    setPanStart({
      x: e.clientX - pan.x,
      y: e.clientY - pan.y
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isPanning) return;
    setPan({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y
    });
  };

  const handleBgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    setIsPanning(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // ─── Zoom Action ────────────────────────────────────────────────────────────
  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const zoomFactor = 1.05;
    const nextZoom = e.deltaY < 0 ? zoom * zoomFactor : zoom / zoomFactor;
    const constrainedZoom = Math.max(0.4, Math.min(4, nextZoom));

    // Centered on mouse position inside the viewbox
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const viewX = mouseX * (svgWidth / rect.width);
    const viewY = mouseY * (svgHeight / rect.height);

    const ratio = constrainedZoom / zoom;
    setPan((prev) => ({
      x: viewX - (viewX - prev.x) * ratio,
      y: viewY - (viewY - prev.y) * ratio
    }));
    setZoom(constrainedZoom);
  };

  if (allStates.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">⬡</div>
        <div>No states defined</div>
        <div className="text-sm">Add transition rules above to generate the graph</div>
      </div>
    );
  }

  return (
    <div className="state-graph-svg-container" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      {/* Help Overlay */}
      <div style={{
        position: "absolute", top: 8, left: 8, fontSize: 9,
        color: "var(--text-muted)", fontFamily: "var(--font-mono)",
        pointerEvents: "none", zIndex: 5
      }}>
        Drag nodes to arrange · Drag bg to pan · Scroll to zoom
      </div>

      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "100%", height: "100%", display: "block" }}
        onPointerDown={handleBgPointerDown}
        onPointerMove={handleBgPointerMove}
        onPointerUp={handleBgPointerUp}
        onWheel={handleWheel}
      >
        {/* Markers definitions */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth={ARROW_SIZE}
            markerHeight={ARROW_SIZE}
            refX={ARROW_SIZE - 0.5}
            refY={ARROW_SIZE / 2}
            orient="auto"
          >
            <polygon
              points={`0 0, ${ARROW_SIZE} ${ARROW_SIZE / 2}, 0 ${ARROW_SIZE}`}
              fill="var(--border-normal)"
            />
          </marker>
          <marker
            id="arrowhead-active"
            markerWidth={ARROW_SIZE}
            markerHeight={ARROW_SIZE}
            refX={ARROW_SIZE - 0.5}
            refY={ARROW_SIZE / 2}
            orient="auto"
          >
            <polygon
              points={`0 0, ${ARROW_SIZE} ${ARROW_SIZE / 2}, 0 ${ARROW_SIZE}`}
              fill="var(--accent-cyan)"
            />
          </marker>
        </defs>

        {/* ─── transformable viewport group ─────────────────────────── */}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>

          {/* ─── Draw Edges ─────────────────────────────────────────── */}
          {Array.from(edgeGroups.entries()).map(([edgeKey, { labels, isSelfLoop }], edgeIndex) => {
            const [fromState, toState] = edgeKey.split("→");
            const fromPos = nodePositions[fromState];
            const toPos = nodePositions[toState];
            if (!fromPos || !toPos) return null;

            const isActiveEdge = activeEdgeKeys.has(edgeKey);

            // Double paths offset if there is a back-transition
            const reverseKey = `${toState}→${fromState}`;
            const hasReverseEdge = edgeGroups.has(reverseKey) && !isSelfLoop;
            const curveOffset = hasReverseEdge ? 18 : 0;

            const fromAnchor = isSelfLoop
              ? fromPos
              : edgeAnchor(fromPos.x, fromPos.y, toPos.x, toPos.y);
            const toAnchor = isSelfLoop
              ? fromPos
              : edgeAnchor(toPos.x, toPos.y, fromPos.x, fromPos.y);

            const pathD = buildEdgePath(
              fromAnchor.x, fromAnchor.y,
              toAnchor.x, toAnchor.y,
              isSelfLoop,
              curveOffset
            );

            // Calculate label position
            const labelX = isSelfLoop
              ? fromPos.x
              : (fromAnchor.x + toAnchor.x) / 2 + curveOffset * 0.4;
            const labelY = isSelfLoop
              ? fromPos.y - NODE_RADIUS - SELF_LOOP_HEIGHT - 6
              : (fromAnchor.y + toAnchor.y) / 2 + curveOffset * 0.4 - 7;

            // Format label text - joining multiple triggers with ' | ' and capping
            const maxVisible = 3;
            const labelText = labels.slice(0, maxVisible).join(" | ") +
              (labels.length > maxVisible ? ` +${labels.length - maxVisible}` : "");

            // Mask background dimensions
            const charWidth = 5.2;
            const labelWidth = Math.max(34, labelText.length * charWidth + 8);
            const labelHeight = 13;

            return (
              <g key={`${edgeKey}-${edgeIndex}`}>
                {/* Curve line */}
                <path
                  d={pathD}
                  className={`state-edge-path ${isActiveEdge ? "active" : ""}`}
                  markerEnd={isActiveEdge ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                  strokeDasharray={isSelfLoop ? "3 2" : "none"}
                />

                {/* Masking Rectangle background */}
                <rect
                  x={labelX - labelWidth / 2}
                  y={labelY - labelHeight / 2}
                  width={labelWidth}
                  height={labelHeight}
                  rx="3"
                  ry="3"
                  fill="var(--bg-primary)"
                  stroke={isActiveEdge ? "var(--accent-cyan)" : "var(--border-subtle)"}
                  strokeWidth="1"
                  style={{ opacity: isActiveEdge ? 1 : 0.8 }}
                />

                {/* Transition label text */}
                <text
                  x={labelX}
                  y={labelY}
                  className={`state-edge-label ${isActiveEdge ? "active" : ""}`}
                  style={{
                    dominantBaseline: "central",
                    textAnchor: "middle",
                    pointerEvents: "none"
                  }}
                >
                  {labelText}
                </text>
              </g>
            );
          })}

          {/* ─── Draw Nodes ─────────────────────────────────────────── */}
          {allStates.map((state) => {
            const pos = nodePositions[state];
            if (!pos) return null;

            const isCurrentState = state === currentState;
            const isAccept = acceptStates.includes(state);
            const isReject = rejectStates.includes(state);

            return (
              <g
                key={state}
                id={`state-node-${state}`}
                style={{ cursor: draggedNode ? "grabbing" : "grab" }}
                onPointerDown={(e) => handleNodePointerDown(state, e)}
                onPointerMove={handleNodePointerMove}
                onPointerUp={handleNodePointerUp}
              >
                {/* Double ring for accept state */}
                {isAccept && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={NODE_RADIUS + DOUBLE_RING_OFFSET}
                    className="state-node-double-ring"
                  />
                )}

                {/* Main Node */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_RADIUS}
                  className={`state-node-circle ${isCurrentState ? "active" : ""} ${isAccept ? "accept" : ""}`}
                  style={isReject ? { stroke: "var(--accent-red)" } : {}}
                />

                {/* Label */}
                <text
                  x={pos.x}
                  y={pos.y}
                  className={`state-node-text ${isCurrentState ? "active" : ""}`}
                >
                  {state.length > 5 ? state.slice(0, 4) + "…" : state}
                </text>

                {/* Accept/Reject indicator dot */}
                {(isAccept || isReject) && (
                  <circle
                    cx={pos.x + NODE_RADIUS - 3}
                    cy={pos.y - NODE_RADIUS + 3}
                    r={3.5}
                    fill={isAccept ? "var(--accent-green)" : "var(--accent-red)"}
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default StateGraphVisualizer;
