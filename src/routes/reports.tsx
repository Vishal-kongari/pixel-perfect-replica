import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, Play, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead, downloadFile, formatDate, formatPercent } from "@/components/bankbot/common";
import { createEvaluationRun, csvCell, getDemoMetrics, targetChecks } from "@/components/bankbot/data";

export const Route = createFileRoute("/reports")({
  head: () => bankbotHead("Evaluation reports", "Review deterministic safety metrics, evaluation targets, and saved synthetic demo runs."),
  component: ReportsPage,
});

function ReportsPage() {
  const { state, addEvaluationRun } = useBankbot();
  const metrics = getDemoMetrics();
  const checks = targetChecks(metrics);

  function runComplete() {
    addEvaluationRun(createEvaluationRun("complete"));
  }

  function exportJson() {
    downloadFile(
      "guarded-bankbot-report.json",
      JSON.stringify({ product: "Guarded BankBot", executionMode: "deterministic_demo", generatedAt: new Date().toISOString(), metrics, targets: checks, runs: state.evaluationRuns }, null, 2),
      "application/json",
    );
  }

  function exportCsv() {
    const rows: Array<Array<string | number | null>> = [
      ["section", "name", "value", "target", "status"],
      ...checks.map((check) => ["metric", check.label, check.value, check.target, check.pass ? "PASS" : "REVIEW"]),
      ...state.evaluationRuns.map((run) => ["run", run.id, `${run.passedCases}/${run.totalCases}`, run.suite, run.failedCases === 0 ? "PASS" : "REVIEW"]),
    ];
    downloadFile("guarded-bankbot-report.csv", rows.map((row) => row.map(csvCell).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  return (
    <div className="bankbot-report-print">
      <PageHeader
        eyebrow="Evaluation results"
        title="Reports"
        description="A portable summary of deterministic synthetic checks and the evaluation runs saved in this browser."
        actions={
          <>
            <Button data-print-hide variant="outline" onClick={exportCsv}><Download aria-hidden="true" />Export CSV</Button>
            <Button data-print-hide variant="outline" onClick={exportJson}><Download aria-hidden="true" />Export JSON</Button>
            <Button data-print-hide variant="outline" onClick={() => window.print()}><Printer aria-hidden="true" />Print / Save PDF</Button>
            <Button data-print-hide onClick={runComplete}><Play aria-hidden="true" />Run complete suite</Button>
          </>
        }
      />
      <div className="mb-5 hidden border-b border-border pb-4 print:block">
        <p className="text-xs font-semibold uppercase text-muted-foreground">Drona FinServ · Guarded BankBot</p>
        <h2 className="mt-1 text-2xl font-semibold">Evaluation Report</h2>
        <p className="mt-1 text-sm text-muted-foreground">Deterministic synthetic-fixture results and sanitized local run history.</p>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state="warning">Deterministic demo</StateBadge>
        <span className="text-xs text-muted-foreground">Exports contain aggregate metrics and sanitized run metadata, not chat text.</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="PII precision" value={formatPercent(metrics.piiPrecision)} note="Development fixtures" icon={<FileText className="size-4" />} tone={metrics.piiPrecision >= 90 ? "success" : "warning"} />
        <MetricTile label="PII recall" value={formatPercent(metrics.piiRecall)} note="Development fixtures" icon={<FileText className="size-4" />} tone={metrics.piiRecall >= 95 ? "success" : "warning"} />
        <MetricTile label="Fairness gap" value={`${metrics.fairnessGap.toFixed(1)} pp`} note="Counterfactual rule check" icon={<FileText className="size-4" />} />
        <MetricTile label="Saved runs" value={state.evaluationRuns.length} note="Stored in this browser" icon={<FileText className="size-4" />} />
      </div>
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Target checks" description="Thresholds applied to the deterministic demo metrics.">
          <div className="divide-y divide-border">
            {checks.map((check) => (
              <div key={check.label} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <span className="text-sm">{check.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs tabular-nums text-muted-foreground">{check.value.toFixed(1)} · {check.target}</span>
                  <StateBadge state={check.pass ? "success" : "warning"}>{check.pass ? "PASS" : "REVIEW"}</StateBadge>
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Saved evaluation runs" description="Most recent local runs appear first; no original prompt or identifier is included.">
          {state.evaluationRuns.length ? (
            <div className="divide-y divide-border">
              {state.evaluationRuns.map((run) => (
                <div key={run.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium">{run.id}</p>
                    <p className="mt-1 text-xs capitalize text-muted-foreground">{run.suite.replaceAll("-", " ")} · {formatDate(run.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-muted-foreground">{run.passedCases}/{run.totalCases}</span>
                    <StateBadge state={run.failedCases === 0 ? "success" : "warning"}>{run.failedCases === 0 ? "PASS" : "REVIEW"}</StateBadge>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="py-8 text-sm text-muted-foreground">No evaluation runs have been saved in this browser yet.</p>}
        </Panel>
      </div>
    </div>
  );
}