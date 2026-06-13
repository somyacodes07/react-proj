// RuleEditor.tsx
// =============================================================================
// Visual transition table builder.
// Renders the rule table as an editable matrix.
// Shows conflict warnings inline. Supports add, edit, delete, duplicate.
// =============================================================================

import React, { useState } from "react";
import { Plus, Trash2, Copy, AlertTriangle } from "lucide-react";
import useMachineStore from "../../store/machineStore";
import type { TransitionRule, Direction } from "../../types";

const EMPTY_RULE: Omit<TransitionRule, "id"> = {
  currentState: "",
  readSymbol: "",
  writeSymbol: "",
  direction: "R",
  nextState: "",
};

const RuleEditor: React.FC = () => {
  const {
    transitionRules,
    ruleConflicts,
    addRule,
    updateRule,
    deleteRule,
    duplicateRule,
    clearAllRules,
  } = useMachineStore();

  const [newRuleDraft, setNewRuleDraft] = useState<Omit<TransitionRule, "id">>(EMPTY_RULE);

  const handleNewRuleChange = (field: keyof Omit<TransitionRule, "id">, value: string) => {
    setNewRuleDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddRule = () => {
    // Require at least currentState and readSymbol
    if (!newRuleDraft.currentState.trim() || !newRuleDraft.readSymbol.trim()) return;
    addRule(newRuleDraft);
    setNewRuleDraft(EMPTY_RULE);
  };

  const handleRuleFieldChange = (
    ruleId: string,
    field: keyof Omit<TransitionRule, "id">,
    value: string
  ) => {
    const rule = transitionRules.find((r) => r.id === ruleId);
    if (!rule) return;
    const { id: _id, ...ruleData } = rule;
    updateRule(ruleId, { ...ruleData, [field]: value });
  };

  return (
    <>
      {/* Conflict warning banner */}
      {ruleConflicts.length > 0 && (
        <div className="conflict-banner">
          <AlertTriangle size={14} />
          {ruleConflicts.length} conflicting rule(s) detected — highlighted in red
        </div>
      )}

      {/* Table header actions */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "6px 12px", borderBottom: "1px solid var(--border-subtle)", flexShrink: 0
      }}>
        <span className="text-sm text-muted text-mono">
          {transitionRules.length} transition rule{transitionRules.length !== 1 ? "s" : ""}
        </span>
        {transitionRules.length > 0 && (
          <button className="btn btn-danger" style={{ padding: "3px 8px", fontSize: 11 }} onClick={clearAllRules}>
            <Trash2 size={10} /> Clear All
          </button>
        )}
      </div>

      {/* The scrollable rule table */}
      <div className="rule-table-wrapper">
        <table className="rule-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Current State</th>
              <th>Read</th>
              <th>Write</th>
              <th>Move</th>
              <th>Next State</th>
              <th style={{ width: 60 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* Existing rules */}
            {transitionRules.map((rule, index) => {
              const isConflict = ruleConflicts.includes(rule.id);
              return (
                <tr key={rule.id} className={isConflict ? "conflict" : ""} id={`rule-row-${rule.id}`}>
                  <td>
                    <span className="text-muted text-mono" style={{ fontSize: 10 }}>
                      {index + 1}
                    </span>
                  </td>
                  <td>
                    <input
                      className="rule-input"
                      value={rule.currentState}
                      onChange={(e) => handleRuleFieldChange(rule.id, "currentState", e.target.value)}
                      placeholder="q0"
                    />
                  </td>
                  <td>
                    <input
                      className="rule-input"
                      value={rule.readSymbol}
                      onChange={(e) => handleRuleFieldChange(rule.id, "readSymbol", e.target.value.slice(-1))}
                      placeholder="0"
                      style={{ maxWidth: 50, color: "var(--accent-cyan)" }}
                      maxLength={1}
                    />
                  </td>
                  <td>
                    <input
                      className="rule-input"
                      value={rule.writeSymbol}
                      onChange={(e) => handleRuleFieldChange(rule.id, "writeSymbol", e.target.value.slice(-1))}
                      placeholder="1"
                      style={{ maxWidth: 50, color: "var(--accent-green)" }}
                      maxLength={1}
                    />
                  </td>
                  <td>
                    <select
                      className="rule-direction-select"
                      value={rule.direction}
                      onChange={(e) => handleRuleFieldChange(rule.id, "direction", e.target.value as Direction)}
                    >
                      <option value="L">← L</option>
                      <option value="R">R →</option>
                      <option value="N">N ·</option>
                    </select>
                  </td>
                  <td>
                    <input
                      className="rule-input"
                      value={rule.nextState}
                      onChange={(e) => handleRuleFieldChange(rule.id, "nextState", e.target.value)}
                      placeholder="q1"
                    />
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 2 }}>
                      <button
                        className="btn btn-ghost btn-icon-only"
                        title="Duplicate rule"
                        onClick={() => duplicateRule(rule.id)}
                        style={{ width: 24, height: 24, padding: 0, fontSize: 10 }}
                      >
                        <Copy size={10} />
                      </button>
                      <button
                        className="btn btn-danger btn-icon-only"
                        title="Delete rule"
                        onClick={() => deleteRule(rule.id)}
                        style={{ width: 24, height: 24, padding: 0, fontSize: 10 }}
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* New rule input row */}
            <tr style={{ background: "var(--bg-highlight)" }}>
              <td>
                <Plus size={12} style={{ color: "var(--accent-green)" }} />
              </td>
              <td>
                <input
                  className="rule-input"
                  id="new-rule-current-state"
                  value={newRuleDraft.currentState}
                  onChange={(e) => handleNewRuleChange("currentState", e.target.value)}
                  placeholder="q0"
                  style={{ background: "var(--bg-input)" }}
                />
              </td>
              <td>
                <input
                  className="rule-input"
                  id="new-rule-read-symbol"
                  value={newRuleDraft.readSymbol}
                  onChange={(e) => handleNewRuleChange("readSymbol", e.target.value.slice(-1))}
                  placeholder="0"
                  style={{ maxWidth: 50, color: "var(--accent-cyan)", background: "var(--bg-input)" }}
                  maxLength={1}
                />
              </td>
              <td>
                <input
                  className="rule-input"
                  id="new-rule-write-symbol"
                  value={newRuleDraft.writeSymbol}
                  onChange={(e) => handleNewRuleChange("writeSymbol", e.target.value.slice(-1))}
                  placeholder="1"
                  style={{ maxWidth: 50, color: "var(--accent-green)", background: "var(--bg-input)" }}
                  maxLength={1}
                />
              </td>
              <td>
                <select
                  className="rule-direction-select"
                  id="new-rule-direction"
                  value={newRuleDraft.direction}
                  onChange={(e) => handleNewRuleChange("direction", e.target.value)}
                >
                  <option value="L">← L</option>
                  <option value="R">R →</option>
                  <option value="N">N ·</option>
                </select>
              </td>
              <td>
                <input
                  className="rule-input"
                  id="new-rule-next-state"
                  value={newRuleDraft.nextState}
                  onChange={(e) => handleNewRuleChange("nextState", e.target.value)}
                  placeholder="q1"
                  style={{ background: "var(--bg-input)" }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleAddRule(); }}
                />
              </td>
              <td>
                <button
                  id="btn-add-rule"
                  className="btn btn-success"
                  style={{ padding: "3px 8px", fontSize: 11 }}
                  onClick={handleAddRule}
                  disabled={!newRuleDraft.currentState.trim() || !newRuleDraft.readSymbol.trim()}
                >
                  <Plus size={10} /> Add
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {transitionRules.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div>No rules defined</div>
          <div className="text-sm">Add rules above or load a preset machine</div>
        </div>
      )}
    </>
  );
};

export default RuleEditor;
