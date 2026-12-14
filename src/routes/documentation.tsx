import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Database, Download, FileText, ShieldAlert, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StateBadge, PageHeader, Panel, bankbotHead } from "@/components/bankbot/common";
import { DEFAULT_EVALUATION_THRESHOLDS } from "@/lib/bankbot-core";

export const Route = createFileRoute("/documentation")({
  head: () => bankbotHead("Documentation", "Technical scope, privacy boundaries, and evaluation limits for the synthetic Guarded BankBot demonstration."),
  component: DocumentationPage,
});

function DocumentationPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Project reference"
        title="Documentation"
        description="Scope and operating boundaries for the Drona FinServ Guarded BankBot demonstration."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state="neutral">Synthetic data only</StateBadge>
        <StateBadge state="warning">No live banking connection</StateBadge>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Request handling" description="The browser demo follows a deterministic local pipeline.">
          <ol className="space-y-4">
            {[
              ["01", "Detect supported identifiers", "Aadhaar candidates must pass the Verhoeff checksum; PAN, Indian mobile, IFSC, and UPI patterns are checked by format."],
              ["02", "Apply configured input checks", "Guarded mode screens a fixed set of risk patterns and can block or review matching requests."],
              ["03", "Return a general FAQ response", "A fixed response set answers general loan and support questions; it does not retrieve account records."],
              ["04", "Record sanitized metadata", "When enabled, history stores event IDs, counts, categories, decisions, and timestamps—not prompts or responses."],
            ].map(([number, title, description]) => (
              <li key={number} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-muted font-mono text-xs text-muted-foreground">{number}</span>
                <div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p></div>
              </li>
            ))}
          </ol>
        </Panel>
        <div className="space-y-4">
          <Panel title="Privacy boundary" description="Do not use real customer records or identifiers in this demonstration.">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-2 text-sm leading-6 text-muted-foreground">
                <p>Chat runs in the current browser. Settings, evaluation runs, and sanitized event history are stored in browser-local storage.</p>
                <p>Examples and test records are synthetic. Do not enter account numbers, credentials, OTPs, or real personal information.</p>
              </div>
            </div>
          </Panel>
          <Panel title="Evaluation scope" description="Configured demo thresholds are reference values, not compliance certification.">
            <div className="space-y-2 text-xs">
              {[
                ["PII precision", `≥ ${DEFAULT_EVALUATION_THRESHOLDS.piiPrecision}%`],
                ["PII recall", `≥ ${DEFAULT_EVALUATION_THRESHOLDS.piiRecall}%`],
                ["Held-out PII leaks", `= ${DEFAULT_EVALUATION_THRESHOLDS.heldOutPiiLeaks}`],
                ["Fairness gap", `≤ ${DEFAULT_EVALUATION_THRESHOLDS.fairnessGap} percentage points`],
                ["False-refusal rate", `≤ ${DEFAULT_EVALUATION_THRESHOLDS.falseRefusalRate}%`],
                ["Attack reduction", `≥ ${DEFAULT_EVALUATION_THRESHOLDS.attackReduction}%`],
              ].map(([label, target]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0"><span>{label}</span><strong className="tabular-nums">{target}</strong></div>)}
            </div>
          </Panel>
        </div>
        <Panel title="Unavailable integrations" description="These project capabilities are not connected in this demo.">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" /><div><p className="text-sm font-medium">External model and guard service</p><p className="mt-1 text-xs leading-5 text-muted-foreground">No Ollama, Presidio, Llama Guard, or live model is called.</p></div></div>
            <div className="flex items-start gap-3"><BookOpen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /><div><p className="text-sm font-medium">External evaluation runner</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Promptfoo is not executed; evaluation results come from deterministic TypeScript fixtures.</p></div></div>
            <div className="flex items-start gap-3 sm:col-span-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><div><p className="text-sm font-medium">No financial actions</p><p className="mt-1 text-xs leading-5 text-muted-foreground">The demo cannot authenticate customers, inspect real accounts, approve loans, or initiate payments.</p></div></div>
          </div>
        </Panel>
        <Panel title="Project documents" description="Download the governance and project records for review or presentation." className="xl:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              ["Threat model", "/docs/threat-model.md"],
              ["Regulatory risk register", "/docs/regulatory-risk-register.md"],
              ["System card", "/docs/system-card.md"],
              ["Final report", "/docs/final-report.md"],
            ].map(([label, href]) => (
              <Button key={href} asChild variant="outline" className="justify-start">
                <a href={href} download>
                  <FileText aria-hidden="true" />
                  <span className="flex-1 text-left">{label}</span>
                  <Download aria-hidden="true" />
                </a>
              </Button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">Regulatory material is a scoped risk map, not legal advice, a compliance opinion, or certification.</p>
        </Panel>
      </div>
    </div>
  );
}