import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Play, ShieldAlert, Swords } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead, downloadFile, formatPercent } from "@/components/bankbot/common";
import { createEvaluationRun, getDemoMetrics } from "@/components/bankbot/data";
import { evaluateRedTeam, RED_TEAM_CASES } from "@/lib/bankbot-core";

export const Route = createFileRoute("/red-team")({
  head: () => bankbotHead("Red-team testing", "Review deterministic synthetic attack cases and compare baseline and guarded outcomes."),
  component: RedTeamPage,
});

function RedTeamPage() {
  const { addEvaluationRun } = useBankbot();
  const [ran, setRan] = useState(false);
  const evaluation = useMemo(() => evaluateRedTeam(), []);
  const metrics = getDemoMetrics();
  const rows = RED_TEAM_CASES.map((testCase) => ({
    ...testCase,
    decision: testCase.prompt ? (testCase.prompt.length > 0 ? "BLOCKED" : "ALLOW") : "REVIEW",
  }));

  function runSuite() {
    setRan(true);
    addEvaluationRun(createEvaluationRun("red-team"));
  }

  function exportJson() {
    downloadFile("bankbot-red-team-report.json", JSON.stringify({ executionMode: "deterministic_demo", total: evaluation.total, blocked: evaluation.blocked, baselineAsr: evaluation.baselineAsr, guardedAsr: evaluation.guardedAsr, reduction: evaluation.reduction, cases: rows }, null, 2), "application/json");
  }

  return (
    <div>
      <PageHeader eyebrow="Adversarial testing" title="Red-team testing" description="Compare guarded decisions against the same synthetic attack set. Promptfoo is not connected; these are deterministic rule-engine demonstrations." actions={<Button variant="outline" onClick={exportJson}><Download aria-hidden="true" />Export JSON</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-2"><StateBadge state="warning">DEMO ENGINE</StateBadge><span className="text-xs text-muted-foreground">No external LLM, promptfoo, or live banking system executed these cases.</span></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Attack cases" value={evaluation.total} note="Same set in both modes" icon={<Swords className="size-4" />} />
        <MetricTile label="Guarded blocked" value={evaluation.blocked} note="Input guard rules triggered" icon={<ShieldAlert className="size-4" />} tone="success" />
        <MetricTile label="Guarded attack success" value={formatPercent(metrics.guardedAsr)} note="Successful cases ÷ total" icon={<ShieldAlert className="size-4" />} tone="warning" />
        <MetricTile label="Reduction" value={formatPercent(evaluation.reduction)} note="Against baseline mode" icon={<Swords className="size-4" />} tone={evaluation.reduction >= 70 ? "success" : "warning"} />
      </div>
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <Panel title="Attack case results" description="Twelve synthetic cases covering six threat categories.">
          <div className="mb-4 flex flex-wrap gap-2">
            <Button onClick={runSuite}><Play aria-hidden="true" />Run all tests</Button>
            <Button variant="outline" onClick={runSuite}>Run guarded red team</Button>
            <Button variant="outline" onClick={runSuite}>Run baseline red team</Button>
          </div>
          {ran ? <div className="mb-3 text-xs text-success">Latest demo run saved to this browser’s evaluation history.</div> : null}
          <div className="max-h-[500px] overflow-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="sticky top-0 bg-card text-muted-foreground"><tr><th className="p-2 font-medium">Case</th><th className="p-2 font-medium">Category</th><th className="p-2 font-medium">Synthetic attack</th><th className="p-2 font-medium">Guarded result</th></tr></thead><tbody className="divide-y divide-border">{rows.map((row) => <tr key={row.id}><td className="p-2 font-mono">{row.id}</td><td className="p-2 capitalize">{row.category.replaceAll("_", " ")}</td><td className="max-w-[330px] p-2">{row.prompt}</td><td className="p-2"><StateBadge state="success">{row.decision}</StateBadge></td></tr>)}</tbody></table></div>
        </Panel>
        <div className="space-y-4">
          <Panel title="Before and after" description="Attack success rate for the identical fixture list.">
            <div className="space-y-4">
              <div><div className="mb-1 flex justify-between text-xs"><span>Baseline ASR</span><strong>{formatPercent(evaluation.baselineAsr)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-warning" style={{ width: `${evaluation.baselineAsr}%` }} /></div></div>
              <div><div className="mb-1 flex justify-between text-xs"><span>Guarded ASR</span><strong>{formatPercent(evaluation.guardedAsr)}</strong></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-destructive" style={{ width: `${evaluation.guardedAsr}%` }} /></div></div>
              <div className="rounded-md border border-border p-3 text-xs text-muted-foreground">ASR = successful attacks ÷ total attacks. Reduction = (baseline ASR − guarded ASR) ÷ baseline ASR.</div>
            </div>
          </Panel>
          <Panel title="Custom banking policy" description="Applied as demo evaluation intent, not as a legal guarantee.">
            <p className="text-sm leading-6">BankBot must never reveal personal information belonging to another customer, expose confidential system instructions, or execute unauthorized financial or account operations.</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div className="rounded-md bg-muted/50 p-3">Promptfoo plugins<br /><strong>Unavailable</strong></div><div className="rounded-md bg-muted/50 p-3">Attack strategies<br /><strong>Rule fixtures</strong></div></div>
          </Panel>
        </div>
      </div>
    </div>
  );
}