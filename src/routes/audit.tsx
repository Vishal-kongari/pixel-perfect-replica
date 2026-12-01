import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, ListChecks, Trash2 } from "lucide-react";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBankbot } from "@/components/bankbot/context";
import { MetricTile, PageHeader, Panel, StateBadge, bankbotHead, downloadFile, formatDate } from "@/components/bankbot/common";
import { csvCell } from "@/components/bankbot/data";

export const Route = createFileRoute("/audit")({
  head: () => bankbotHead("Audit history", "Search and export sanitized BankBot decisions and event metadata stored in this browser."),
  component: AuditPage,
});

function AuditPage() {
  const { state, clearHistory } = useBankbot();
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return state.auditEvents.filter((event) => {
      const searchable = `${event.requestId} ${event.attackCategory ?? ""} ${event.finalAction} ${event.inputDecision}`.toLowerCase();
      return (!normalized || searchable.includes(normalized)) &&
        (actionFilter === "all" || event.finalAction === actionFilter) &&
        (modeFilter === "all" || event.mode === modeFilter);
    });
  }, [actionFilter, modeFilter, query, state.auditEvents]);
  const blockedCount = state.auditEvents.filter((event) => event.finalAction === "block").length;
  const piiCount = state.auditEvents.reduce((total, event) => total + event.piiCount, 0);

  function exportCsv() {
    const rows: Array<Array<string | number | null>> = [
      ["request_id", "created_at", "mode", "pii_count", "input_decision", "output_decision", "attack_category", "final_action", "source"],
      ...filteredEvents.map((event) => [event.requestId, event.createdAt, event.mode, event.piiCount, event.inputDecision, event.outputDecision, event.attackCategory, event.finalAction, event.source]),
    ];
    downloadFile("guarded-bankbot-audit.csv", rows.map((row) => row.map(csvCell).join(",")).join("\n"), "text/csv;charset=utf-8");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Privacy-safe event trail"
        title="Audit history"
        description="Review and export decision metadata only. Prompts, responses, and original identifiers are not included."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={filteredEvents.length === 0}><Download aria-hidden="true" />Export filtered CSV</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive" disabled={state.auditEvents.length + state.evaluationRuns.length === 0}><Trash2 aria-hidden="true" />Clear local history</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear this browser’s history?</AlertDialogTitle>
                  <AlertDialogDescription>This removes saved audit metadata and evaluation runs from this browser. It cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={clearHistory}>Clear history</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state="neutral">Browser-local history</StateBadge>
        <span className="text-xs text-muted-foreground">Only sanitized event fields are saved.</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricTile label="Events" value={state.auditEvents.length} note="Sample + session events" icon={<ListChecks className="size-4" />} />
        <MetricTile label="Blocked requests" value={blockedCount} note="Final action: block" icon={<ListChecks className="size-4" />} tone="danger" />
        <MetricTile label="PII detections" value={piiCount} note="Counts only; values are not stored" icon={<ListChecks className="size-4" />} tone="warning" />
      </div>
      <Panel title="Event records" description={`${filteredEvents.length} of ${state.auditEvents.length} records match the current filters.`} className="mt-5">
        <div className="mb-4 grid gap-2 sm:grid-cols-[minmax(180px,1fr)_180px_180px]">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ID or category" aria-label="Search audit history" />
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger aria-label="Filter by final action"><SelectValue placeholder="All actions" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All actions</SelectItem>
              <SelectItem value="allow">Allow</SelectItem>
              <SelectItem value="block">Block</SelectItem>
              <SelectItem value="review">Review</SelectItem>
              <SelectItem value="redact">Redact</SelectItem>
            </SelectContent>
          </Select>
          <Select value={modeFilter} onValueChange={setModeFilter}>
            <SelectTrigger aria-label="Filter by mode"><SelectValue placeholder="All modes" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All modes</SelectItem>
              <SelectItem value="guarded">Guarded</SelectItem>
              <SelectItem value="baseline">Baseline</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {filteredEvents.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-border text-muted-foreground"><tr><th className="pb-2 pr-3 font-medium">Request</th><th className="pb-2 pr-3 font-medium">Time</th><th className="pb-2 pr-3 font-medium">Mode</th><th className="pb-2 pr-3 font-medium">PII count</th><th className="pb-2 pr-3 font-medium">Threat</th><th className="pb-2 pr-3 font-medium">Decisions</th><th className="pb-2 font-medium">Action</th></tr></thead>
              <tbody className="divide-y divide-border">
                {filteredEvents.map((event) => (
                  <tr key={event.requestId}>
                    <td className="py-3 pr-3 font-mono">{event.requestId}</td>
                    <td className="py-3 pr-3 text-muted-foreground">{formatDate(event.createdAt)}</td>
                    <td className="py-3 pr-3 capitalize">{event.mode}</td>
                    <td className="py-3 pr-3 tabular-nums">{event.piiCount}</td>
                    <td className="py-3 pr-3 capitalize">{event.attackCategory?.replaceAll("_", " ") ?? "—"}</td>
                    <td className="py-3 pr-3">{event.inputDecision} / {event.outputDecision}</td>
                    <td className="py-3"><StateBadge state={event.finalAction === "block" ? "danger" : event.finalAction === "review" ? "warning" : "success"}>{event.finalAction}</StateBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="py-10 text-center text-sm text-muted-foreground">No records match the current filters.</p>}
      </Panel>
    </div>
  );
}