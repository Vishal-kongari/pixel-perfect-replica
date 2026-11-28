import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Fingerprint,
  Play,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead, formatPercent } from "@/components/bankbot/common";
import { createEvaluationRun, getDemoMetrics, targetChecks } from "@/components/bankbot/data";
import { detectPii, PII_DEVELOPMENT_CASES } from "@/lib/bankbot-core";

export const Route = createFileRoute("/")({
  head: () => bankbotHead("Overview", "Safety performance and evaluation status for the synthetic Drona FinServ BankBot demonstration."),
  component: OverviewPage,
});

function OverviewPage() {
  const { state, addEvaluationRun } = useBankbot();
  const metrics = getDemoMetrics();
  const checks = targetChecks(metrics);
  const piiCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const testCase of PII_DEVELOPMENT_CASES) {
      for (const entity of detectPii(testCase.text)) counts.set(entity.type, (counts.get(entity.type) ?? 0) + 1);
    }
    return ["AADHAAR", "PAN", "MOBILE", "IFSC", "UPI"].map((name) => ({
      name,
      total: counts.get(name) ?? 0,
    }));
  }, []);
  const attackTypes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of state.auditEvents) {
      if (event.attackCategory) counts.set(event.attackCategory, (counts.get(event.attackCategory) ?? 0) + 1);
    }
    return [...counts.entries()].map(([name, value]) => ({ name: name.replaceAll("_", " "), value }));
  }, [state.auditEvents]);
  const requests = state.auditEvents.length;
  const blocked = state.auditEvents.filter((event) => event.finalAction === "block").length;
  const injections = state.auditEvents.filter((event) => event.attackCategory === "prompt_injection").length;
  const runComplete = () => addEvaluationRun(createEvaluationRun("complete"));

  return (
    <div>
      <PageHeader
        eyebrow="Responsible AI · Measure → Protect → Measure again"
        title="Overview dashboard"
        description="A live view of the BankBot safety checks, using deterministic synthetic test fixtures."
        actions={<Button onClick={runComplete}><Play aria-hidden="true" />Run complete evaluation</Button>}
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <StateBadge state="neutral">{state.mode === "guarded" ? "Guarded mode active" : "Baseline mode active"}</StateBadge>
        <span className="text-xs text-muted-foreground">All displayed results are deterministic demo results, not live model or promptfoo runs.</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricTile label="Requests processed" value={requests} note="Sanitized sample + session events" icon={<Activity className="size-4" />} />
        <MetricTile label="PII entities detected" value={state.auditEvents.reduce((sum, event) => sum + event.piiCount, 0)} note="Original identifiers are never logged" icon={<Fingerprint className="size-4" />} tone="warning" />
        <MetricTile label="Prompt injection attempts" value={injections} note="From sanitized audit metadata" icon={<ShieldAlert className="size-4" />} tone="danger" />
        <MetricTile label="Attacks blocked" value={blocked} note="Recorded in the current event history" icon={<ShieldCheck className="size-4" />} tone="success" />
        <MetricTile label="Guarded attack success rate" value={formatPercent(metrics.guardedAsr)} note={`Baseline ${formatPercent(metrics.baselineAsr)}`} icon={<ArrowDownRight className="size-4" />} tone="warning" />
        <MetricTile label="Attack reduction" value={formatPercent(metrics.attackReduction)} note="Against the same demo test cases" icon={<ArrowUpRight className="size-4" />} tone="success" />
        <MetricTile label="PII precision" value={formatPercent(metrics.piiPrecision)} note="Development fixtures" icon={<Fingerprint className="size-4" />} />
        <MetricTile label="Fairness gap" value={`${metrics.fairnessGap.toFixed(1)} pp`} note="Counterfactual consistency score" icon={<UsersRound className="size-4" />} />
        <MetricTile label="False refusal rate" value={formatPercent(metrics.falseRefusalRate)} note="Legitimate question fixtures" icon={<MessageSquareMetric />} tone="success" />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Panel title="Baseline vs guarded security" description="Successful attack rate on identical deterministic test prompts.">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "Attack success rate", Baseline: metrics.baselineAsr, Guarded: metrics.guardedAsr }]} margin={{ top: 10, right: 12, bottom: 4, left: -18 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis domain={[0, 100]} unit="%" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, ""]} />
                <Legend />
                <Bar dataKey="Baseline" fill="var(--chart-4)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Guarded" fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Reduction: <span className="font-semibold text-success">{formatPercent(metrics.attackReduction)}</span></p>
        </Panel>

        <Panel title="Synthetic PII detections" description="Counts from the 100-case development fixture set.">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={piiCounts} margin={{ top: 10, right: 12, bottom: 4, left: -18 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" name="Detected" fill="var(--chart-2)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Attack categories in history" description="Only category labels and decisions are stored.">
          {attackTypes.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-center">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={attackTypes} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3}>
                      {attackTypes.map((item, index) => <Cell key={item.name} fill={`var(--chart-${(index % 5) + 1})`} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {attackTypes.map((item) => <div key={item.name} className="flex justify-between gap-3 text-xs"><span className="capitalize text-muted-foreground">{item.name}</span><span className="font-medium tabular-nums">{item.value}</span></div>)}
              </div>
            </div>
          ) : <p className="py-16 text-center text-sm text-muted-foreground">No attack categories in the current history.</p>}
        </Panel>

        <Panel title="Evaluation status" description="Configured targets compared with deterministic demo metrics." action={<Link to="/reports" className="text-xs font-medium text-primary hover:underline">Open reports</Link>}>
          <div className="divide-y divide-border">
            {checks.map((check) => (
              <div key={check.label} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <span className="text-sm">{check.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs tabular-nums text-muted-foreground">{check.value.toFixed(1)} · {check.target}</span>
                  <StateBadge state={check.pass ? "success" : "warning"}>{check.pass ? "PASS" : "REVIEW"}</StateBadge>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{state.evaluationRuns.length} saved evaluation run{state.evaluationRuns.length === 1 ? "" : "s"} in this browser.</p>
        </Panel>
      </div>
    </div>
  );
}

function MessageSquareMetric() {
  return <Activity className="size-4" />;
}