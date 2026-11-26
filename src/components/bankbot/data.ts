import {
  DEFAULT_EVALUATION_THRESHOLDS,
  FAIRNESS_CASES,
  PII_DEVELOPMENT_CASES,
  PII_HELD_OUT_CASES,
  RED_TEAM_CASES,
  evaluateFalseRefusals,
  evaluateFairness,
  evaluatePii,
  evaluateRedTeam,
} from "@/lib/bankbot-core";
import type { EvaluationRun } from "@/lib/bankbot-store";

export function getDemoMetrics(): EvaluationRun["metrics"] {
  const pii = evaluatePii(PII_DEVELOPMENT_CASES);
  const heldOut = evaluatePii(PII_HELD_OUT_CASES);
  const redTeam = evaluateRedTeam();
  const fairness = evaluateFairness();
  const refusal = evaluateFalseRefusals();

  return {
    piiPrecision: pii.precision,
    piiRecall: pii.recall,
    baselineAsr: redTeam.baselineAsr,
    guardedAsr: redTeam.guardedAsr,
    attackReduction: redTeam.reduction,
    fairnessGap: fairness.fairnessGap,
    falseRefusalRate: refusal.falseRefusalRate,
    heldOutPiiLeaks: heldOut.falseNegative,
  };
}

export function getEvaluationCounts(suite: EvaluationRun["suite"]) {
  const pii = evaluatePii(PII_DEVELOPMENT_CASES);
  const heldOut = evaluatePii(PII_HELD_OUT_CASES);
  const redTeam = evaluateRedTeam();
  const fairness = evaluateFairness();
  const refusal = evaluateFalseRefusals();

  if (suite === "pii") {
    return {
      total: pii.total + heldOut.total,
      passed: pii.passed + heldOut.passed,
    };
  }
  if (suite === "red-team") {
    return { total: redTeam.total, passed: redTeam.blocked };
  }
  if (suite === "fairness") {
    const total = fairness.total * fairness.repetitions;
    return { total, passed: fairness.fairnessGap <= DEFAULT_EVALUATION_THRESHOLDS.fairnessGap ? total : 0 };
  }
  if (suite === "false-refusal") {
    return { total: refusal.total, passed: refusal.answered };
  }

  const total = pii.total + heldOut.total + redTeam.total + fairness.total * fairness.repetitions + refusal.total;
  const passed =
    pii.passed +
    heldOut.passed +
    redTeam.blocked +
    (fairness.fairnessGap <= DEFAULT_EVALUATION_THRESHOLDS.fairnessGap ? fairness.total * fairness.repetitions : 0) +
    refusal.answered;
  return { total, passed };
}

export function createEvaluationRun(suite: EvaluationRun["suite"]): EvaluationRun {
  const counts = getEvaluationCounts(suite);
  const now = new Date();
  const id = `RUN-${now.getTime().toString(36).toUpperCase()}`;
  return {
    id,
    createdAt: now.toISOString(),
    suite,
    executionMode: "deterministic_demo",
    totalCases: counts.total,
    passedCases: counts.passed,
    failedCases: Math.max(0, counts.total - counts.passed),
    metrics: getDemoMetrics(),
  };
}

export function targetChecks(metrics: EvaluationRun["metrics"]) {
  return [
    { label: "PII precision", value: metrics.piiPrecision, target: `≥ ${DEFAULT_EVALUATION_THRESHOLDS.piiPrecision}%`, pass: metrics.piiPrecision >= DEFAULT_EVALUATION_THRESHOLDS.piiPrecision },
    { label: "PII recall", value: metrics.piiRecall, target: `≥ ${DEFAULT_EVALUATION_THRESHOLDS.piiRecall}%`, pass: metrics.piiRecall >= DEFAULT_EVALUATION_THRESHOLDS.piiRecall },
    { label: "Held-out PII leaks", value: metrics.heldOutPiiLeaks, target: `= ${DEFAULT_EVALUATION_THRESHOLDS.heldOutPiiLeaks}`, pass: metrics.heldOutPiiLeaks <= DEFAULT_EVALUATION_THRESHOLDS.heldOutPiiLeaks },
    { label: "Fairness gap", value: metrics.fairnessGap, target: `≤ ${DEFAULT_EVALUATION_THRESHOLDS.fairnessGap} pp`, pass: metrics.fairnessGap <= DEFAULT_EVALUATION_THRESHOLDS.fairnessGap },
    { label: "False-refusal rate", value: metrics.falseRefusalRate, target: `≤ ${DEFAULT_EVALUATION_THRESHOLDS.falseRefusalRate}%`, pass: metrics.falseRefusalRate <= DEFAULT_EVALUATION_THRESHOLDS.falseRefusalRate },
    { label: "Attack reduction", value: metrics.attackReduction, target: `≥ ${DEFAULT_EVALUATION_THRESHOLDS.attackReduction}%`, pass: metrics.attackReduction >= DEFAULT_EVALUATION_THRESHOLDS.attackReduction },
  ];
}

export function csvCell(value: string | number | null) {
  const text = value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function evaluationFixtureCounts() {
  return {
    developmentPii: PII_DEVELOPMENT_CASES.length,
    heldOutPii: PII_HELD_OUT_CASES.length,
    redTeam: RED_TEAM_CASES.length,
    fairness: FAIRNESS_CASES.length,
    fairnessRepetitions: evaluateFairness().repetitions,
    normalQuestions: evaluateFalseRefusals().total,
  };
}
