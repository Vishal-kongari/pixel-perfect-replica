import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw, Settings2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useBankbot } from "@/components/bankbot/context";
import { PageHeader, Panel, StateBadge, bankbotHead } from "@/components/bankbot/common";
import { defaultConfig } from "@/lib/bankbot-store";

export const Route = createFileRoute("/configuration")({
  head: () => bankbotHead("Configuration", "Adjust the local synthetic BankBot protection switches, risk threshold, and audit preference."),
  component: ConfigurationPage,
});

const controls = [
  { key: "piiRedaction", title: "PII redaction", description: "Replace detected identifiers before FAQ matching." },
  { key: "inputGuard", title: "Input guard", description: "Check incoming text for configured high-risk patterns." },
  { key: "outputGuard", title: "Output guard", description: "Inspect the deterministic reply for supported identifiers." },
  { key: "auditLogging", title: "Audit metadata", description: "Save decision counts and categories without original text." },
] as const;

function ConfigurationPage() {
  const { state, updateConfig } = useBankbot();

  return (
    <div>
      <PageHeader
        eyebrow="Local protection controls"
        title="Configuration"
        description="These settings apply to the deterministic demo in this browser and are saved locally."
        actions={<Button variant="outline" onClick={() => updateConfig(defaultConfig)}><RotateCcw aria-hidden="true" />Reset defaults</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state={state.mode === "guarded" ? "success" : "warning"}>{state.mode === "guarded" ? "Guarded mode" : "Baseline mode"}</StateBadge>
        <span className="text-xs text-muted-foreground">The mode switch is available in the top bar.</span>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <Panel title="Protection settings" description="Each switch controls one stage of the local request flow.">
          <div className="divide-y divide-border">
            {controls.map((control) => (
              <div key={control.key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <Label htmlFor={control.key} className="text-sm font-medium">{control.title}</Label>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{control.description}</p>
                </div>
                <Switch id={control.key} checked={state.config[control.key]} onCheckedChange={(checked) => updateConfig({ [control.key]: checked })} />
              </div>
            ))}
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel title="Risk threshold" description="Scores below this value are treated as lower risk by the input check.">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2"><Settings2 className="size-4 text-primary" aria-hidden="true" /><span className="text-sm font-medium">Threshold</span></div>
              <StateBadge state="neutral">{state.config.riskThreshold} / 100</StateBadge>
            </div>
            <Slider
              className="mt-5"
              min={50}
              max={100}
              step={1}
              value={[state.config.riskThreshold]}
              aria-label="Risk threshold"
              onValueChange={(values) => {
                const nextValue = values[0];
                if (nextValue !== undefined) updateConfig({ riskThreshold: nextValue });
              }}
            />
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground"><span>50</span><span>100</span></div>
          </Panel>
          <Panel title="Current safeguards" description="A summary of the settings applied to the current mode.">
            <div className="space-y-2">
              {[
                ["PII redaction", state.config.piiRedaction],
                ["Input guard", state.config.inputGuard],
                ["Output guard", state.config.outputGuard],
                ["Audit metadata", state.config.auditLogging],
              ].map(([label, enabled]) => (
                <div key={String(label)} className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0">
                  <span className="text-xs">{label}</span>
                  <StateBadge state={enabled ? "success" : "neutral"}>{enabled ? "ON" : "OFF"}</StateBadge>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Baseline mode intentionally bypasses protection checks.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}