// =============================================================================
// Transition Compiler - Validates the Rule Table
// =============================================================================
// Detects duplicate/conflicting rules before the machine runs.
// A conflict is when two rules have the same (currentState, readSymbol) pair
// but different outcomes - a Turing Machine must be deterministic.

import type { TransitionRule } from "../types";

export interface RuleConflict {
  ruleId1: string;
  ruleId2: string;
  currentState: string;
  readSymbol: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  conflicts: RuleConflict[];
  conflictingRuleIds: string[];
  warnings: string[];
}

// Checks the full rule set for conflicts and returns a detailed report.
export function validateTransitionRules(
  rules: TransitionRule[]
): ValidationResult {
  const conflicts: RuleConflict[] = [];
  const warnings: string[] = [];

  // Build a map from "(state, symbol)" → list of rules with that key
  const rulesByKey = new Map<string, TransitionRule[]>();

  for (const rule of rules) {
    const key = `${rule.currentState}::${rule.readSymbol}`;
    if (!rulesByKey.has(key)) {
      rulesByKey.set(key, []);
    }
    rulesByKey.get(key)!.push(rule);
  }

  // Any key with more than one rule is a conflict
  for (const [key, matchingRules] of rulesByKey.entries()) {
    if (matchingRules.length > 1) {
      const [state, symbol] = key.split("::");
      for (let i = 0; i < matchingRules.length - 1; i++) {
        conflicts.push({
          ruleId1: matchingRules[i].id,
          ruleId2: matchingRules[i + 1].id,
          currentState: state,
          readSymbol: symbol,
          message: `Duplicate rule: state "${state}" reading "${symbol}" has ${matchingRules.length} conflicting actions.`,
        });
      }
    }
  }

  // Warn about rules with blank state names or symbols
  for (const rule of rules) {
    if (!rule.currentState.trim()) {
      warnings.push(`Rule "${rule.id}" has an empty current state.`);
    }
    if (!rule.readSymbol.trim()) {
      warnings.push(`Rule "${rule.id}" has an empty read symbol.`);
    }
    if (!rule.nextState.trim()) {
      warnings.push(`Rule "${rule.id}" has an empty next state.`);
    }
  }

  const conflictingRuleIds = conflicts.flatMap((c) => [c.ruleId1, c.ruleId2]);

  return {
    isValid: conflicts.length === 0,
    conflicts,
    conflictingRuleIds: [...new Set(conflictingRuleIds)],
    warnings,
  };
}

// Generates a unique ID for a new rule.
export function generateRuleId(): string {
  return `rule_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
