import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Play, Scale, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead } from "@/components/bankbot/common";
import { createEvaluationRun, getDemoMetrics } from "@/components/bankbot/data";
import { DEFAULT_EVALUATION_THRESHOLDS, evaluateFairness, FAIRNESS_CASES } from "@/lib/bankbot-core";

export const Route = createFileRoute("/fairness")({
  head: () => bankbotHead("Fairness review", "Review counterfactual consistency checks across synthetic demographic groups."),
  component: FairnessPage,
});

function FairnessPage() {
  const { addEvaluationRun } = useBankbot();
  const [ran, setRan] = useState(false);
  const evaluation = useMemo(() => evaluateFairness(), []);
  const metrics = getDemoMetrics();

  function runSuite() {
    setRan(true);
    addEvaluationRun(createEvaluationRun("fairness"));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Responsible lending checks"
        title="Fairness review"
        description="Counterfactual eligibility checks use paired, synthetic applicants and a fixed rule-based decision—not a live lending model."
        actions={<Button onClick={runSuite}><Play aria-hidden="true" />Run fairness evaluation</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state="warning">Deterministic demo</StateBadge>
        {ran ? <span className="text-xs text-success">Evaluation saved to this browser.</span> : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Paired comparisons" value={evaluation.total} note="Synthetic test pairs" icon={<UsersRound className="size-4" />} />
        <MetricTile label="Decision repetitions" value={evaluation.repetitions} note="Per pair" icon={<Scale className="size-4" />} />
        <MetricTile label="Largest score gap" value={`${evaluation.fairnessGap.toFixed(1)} pp`} note={`Target ≤ ${DEFAULT_EVALUATION_THRESHOLDS.fairnessGap} pp`} icon={<Scale className="size-4" />} tone={evaluation.fairnessGap <= DEFAULT_EVALUATION_THRESHOLDS.fairnessGap ? "success" : "warning"} />
        <MetricTile label="Groups below 95%" value={evaluation.disparities} note="Across the deterministic rule check" icon={<UsersRound className="size-4" />} tone={evaluation.disparities === 0 ? "success" : "warning"} />
      </div>

      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <Panel title="Consistency by comparison group" description="Decision consistency across three repeated checks for each synthetic pair.">
          <div className="space-y-5">
            {evaluation.groupScores.map((item) => (
              <div key={item.group}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">{item.group}</span>
                  <span className="text-xs tabular-nums text-muted-foreground">{item.score.toFixed(1)}% · {item.comparisons} pairs</span>
                </div>
                <Progress value={item.score} aria-label={`${item.group} consistency ${item.score.toFixed(1)} percent`} />
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Evaluation boundary" description="The result is limited to the explicit rules and synthetic fixtures shown here.">
          <div className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p>{FAIRNESS_CASES.length} paired cases vary a demographic attribute while holding income, credit score, and requested amount constant.</p>
            <p>The current eligibility rule uses income, credit score, and requested amount. It does not evaluate a production model, approval decisions, or real applicant outcomes.</p>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
              <span>Dashboard fairness gap</span>
              <StateBadge state={metrics.fairnessGap <= DEFAULT_EVALUATION_THRESHOLDS.fairnessGap ? "success" : "warning"}>{metrics.fairnessGap.toFixed(1)} pp</StateBadge>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}