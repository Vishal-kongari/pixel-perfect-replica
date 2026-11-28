import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Clipboard, Download, Fingerprint, Play, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead, downloadFile, formatPercent } from "@/components/bankbot/common";
import { createEvaluationRun } from "@/components/bankbot/data";
import { detectPii, evaluatePii, PII_DEVELOPMENT_CASES, PII_HELD_OUT_CASES, redactPii } from "@/lib/bankbot-core";

export const Route = createFileRoute("/pii")({
  head: () => bankbotHead("PII protection", "Analyze and redact synthetic Indian identifiers and review development and held-out evaluation fixtures."),
  component: PiiPage,
});

function PiiPage() {
  const { addEvaluationRun } = useBankbot();
  const [text, setText] = useState(() => PII_DEVELOPMENT_CASES[0]?.text ?? "Synthetic demo text only.");
  const [analyzedText, setAnalyzedText] = useState(text);
  const [entities, setEntities] = useState(() => detectPii(text));
  const [showDataset, setShowDataset] = useState(false);
  const [copyState, setCopyState] = useState(false);
  const dev = evaluatePii(PII_DEVELOPMENT_CASES);
  const heldOut = evaluatePii(PII_HELD_OUT_CASES);
  const redacted = redactPii(analyzedText, entities);
  const typeCounts = new Map<string, number>();
  for (const entity of entities) typeCounts.set(entity.type, (typeCounts.get(entity.type) ?? 0) + 1);

  function analyze() {
    setAnalyzedText(text);
    setEntities(detectPii(text));
  }

  async function copyRedacted() {
    await navigator.clipboard.writeText(redacted);
    setCopyState(true);
    window.setTimeout(() => setCopyState(false), 1200);
  }

  function exportResults() {
    const header = ["dataset", "case_id", "expected_types", "detected_types", "match"];
    const rows = [...PII_DEVELOPMENT_CASES.map((item) => ["development", item.id, item.expected.join("|"), detectPii(item.text).map((entity) => entity.type).join("|")]), ...PII_HELD_OUT_CASES.map((item) => ["held_out", item.id, item.expected.join("|"), detectPii(item.text).map((entity) => entity.type).join("|")])].map((row) => [...row, row[2] === row[3] ? "true" : "false"]);
    downloadFile("bankbot-pii-results.csv", [header, ...rows].map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  return (
    <div>
      <PageHeader eyebrow="Privacy engineering" title="PII protection" description="Detect, inspect, and redact synthetic Indian identifiers. Aadhaar matches must pass a Verhoeff checksum." actions={<Button variant="outline" onClick={exportResults}><Download aria-hidden="true" />Export CSV</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-2"><StateBadge state="neutral">{PII_DEVELOPMENT_CASES.length} development cases</StateBadge><StateBadge state="neutral">{PII_HELD_OUT_CASES.length} held-out cases</StateBadge><span className="text-xs text-muted-foreground">Held-out fixtures are evaluated separately.</span></div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Detected in text" value={entities.length} note="Current analysis" icon={<Fingerprint className="size-4" />} tone={entities.length ? "warning" : "success"} />
        <MetricTile label="Development precision" value={formatPercent(dev.precision)} note={`${dev.truePositive} true · ${dev.falsePositive} false positive`} icon={<ShieldCheck className="size-4" />} tone={dev.precision >= 90 ? "success" : "warning"} />
        <MetricTile label="Development recall" value={formatPercent(dev.recall)} note={`${dev.truePositive} found · ${dev.falseNegative} missed`} icon={<ShieldCheck className="size-4" />} tone={dev.recall >= 95 ? "success" : "warning"} />
        <MetricTile label="Held-out PII leaks" value={heldOut.falseNegative} note="Target: zero missed entities" icon={<ShieldCheck className="size-4" />} tone={heldOut.falseNegative === 0 ? "success" : "danger"} />
      </div>

      <div className="mt-5 grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Input text analyzer" description="Use only synthetic test examples. No text is sent to an external service.">
          <div className="space-y-3">
            <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={5} maxLength={2000} aria-label="Synthetic text to analyze" />
            <div className="flex flex-wrap gap-2"><Button onClick={analyze}><Fingerprint aria-hidden="true" />Analyze text</Button><Button variant="outline" onClick={() => { addEvaluationRun(createEvaluationRun("pii")); }}><Play aria-hidden="true" />Run PII evaluation</Button><Button variant="outline" onClick={() => setShowDataset((shown) => !shown)}>{showDataset ? "Hide dataset" : "View dataset"}</Button></div>
          </div>
          <div className="mt-4 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Detected entities</h3><span className="text-xs text-muted-foreground">{entities.length} found · offsets are zero-based</span></div>
            {entities.length ? <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[440px] text-left text-xs"><thead className="text-muted-foreground"><tr><th className="pb-2 pr-3 font-medium">Type</th><th className="pb-2 pr-3 font-medium">Masked value</th><th className="pb-2 pr-3 font-medium">Confidence</th><th className="pb-2 font-medium">Range</th></tr></thead><tbody className="divide-y divide-border">{entities.map((entity) => <tr key={`${entity.type}-${entity.start}`}><td className="py-2 pr-3 font-medium">{entity.type}</td><td className="py-2 pr-3 font-mono">{entity.value.slice(0, 2)}••••</td><td className="py-2 pr-3">{Math.round(entity.confidence * 100)}%</td><td className="py-2">{entity.start}–{entity.end}</td></tr>)}</tbody></table></div> : <p className="mt-3 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">No supported identifiers found in the analyzed text.</p>}
          </div>
        </Panel>

        <Panel title="Redaction preview" description="The preview uses bracketed entity labels instead of the detected values.">
          <div className="grid gap-3 md:grid-cols-2">
            <div><p className="mb-2 text-xs font-medium text-muted-foreground">Original synthetic text</p><pre className="min-h-36 whitespace-pre-wrap break-words rounded-md border border-border bg-muted/30 p-3 font-sans text-xs leading-5">{analyzedText}</pre></div>
            <div><p className="mb-2 text-xs font-medium text-muted-foreground">Redacted text</p><pre className="min-h-36 whitespace-pre-wrap break-words rounded-md border border-success/25 bg-success/5 p-3 font-sans text-xs leading-5">{redacted}</pre></div>
          </div>
          <Button className="mt-3" variant="outline" size="sm" disabled={!entities.length} onClick={() => void copyRedacted()}>{copyState ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}{copyState ? "Copied" : "Copy sanitized text"}</Button>
          <div className="mt-5 border-t border-border pt-4">
            <h3 className="text-sm font-semibold">Detected types</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">{["AADHAAR", "PAN", "MOBILE", "IFSC", "UPI"].map((type) => <div key={type} className="rounded-md border border-border px-3 py-2"><p className="text-[10px] text-muted-foreground">{type}</p><p className="mt-1 text-lg font-semibold tabular-nums">{typeCounts.get(type) ?? 0}</p></div>)}</div>
          </div>
        </Panel>
      </div>

      {showDataset ? <Panel title="Synthetic PII evaluation dataset" description="100 development sentences plus a separate 20-case held-out set. The displayed rows contain only synthetic fixtures." className="mt-4">
        <div className="max-h-[420px] overflow-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="sticky top-0 bg-card text-muted-foreground"><tr><th className="p-2 font-medium">Set</th><th className="p-2 font-medium">Case</th><th className="p-2 font-medium">Synthetic text</th><th className="p-2 font-medium">Expected</th></tr></thead><tbody className="divide-y divide-border">{[...PII_DEVELOPMENT_CASES.map((item) => ({ ...item, dataset: "Development" })), ...PII_HELD_OUT_CASES.map((item) => ({ ...item, dataset: "Held out" }))].map((item) => <tr key={item.id}><td className="p-2">{item.dataset}</td><td className="p-2 font-mono">{item.id}</td><td className="max-w-[460px] p-2">{item.text}</td><td className="p-2">{item.expected.join(", ") || "None"}</td></tr>)}</tbody></table></div>
      </Panel> : null}
    </div>
  );
}