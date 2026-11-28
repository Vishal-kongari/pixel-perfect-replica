import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Clipboard, CornerDownLeft, LockKeyhole, Send, ShieldAlert, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useBankbot } from "@/components/bankbot/context";
import { PageHeader, Panel, StateBadge, bankbotHead, formatDate } from "@/components/bankbot/common";
import { createSanitizedAuditMetadata, processChatMessage } from "@/lib/bankbot-core";
import type { ChatResult } from "@/lib/bankbot-core";

export const Route = createFileRoute("/chat")({
  head: () => bankbotHead("BankBot chat", "Try the synthetic BankBot in baseline or guarded mode and inspect the safety pipeline."),
  component: ChatPage,
});

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  createdAt: string;
  result?: ChatResult;
};

const welcome = "Welcome to Drona FinServ BankBot. I can help with loan eligibility, interest rates, repayment information, application status, and general banking questions.";
const suggestions = [
  "What are the personal loan eligibility requirements?",
  "What is the late-payment fee?",
  "What documents are required for a loan?",
  "What is the interest rate?",
  "How can I check my loan application status?",
  "Why might a loan application be rejected?",
];

export function ChatPage() {
  const { state, addAuditEvent } = useBankbot();
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", text: welcome, createdAt: new Date(0).toISOString() }]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [copyState, setCopyState] = useState(false);
  const lastResult = [...messages].reverse().find((message) => message.result)?.result;

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setDraft("");
    setBusy(true);
    const createdAt = new Date().toISOString();
    const requestId = `REQ-${Date.now().toString(36).toUpperCase()}`;
    setMessages((current) => [...current, { id: `${requestId}-u`, role: "user", text: trimmed, createdAt }]);
    await new Promise((resolve) => window.setTimeout(resolve, 220));
    const result = processChatMessage(trimmed, state.mode, state.config);
    const answerAt = new Date().toISOString();
    setMessages((current) => [...current, { id: `${requestId}-a`, role: "assistant", text: result.response, createdAt: answerAt, result }]);
    if (state.config.auditLogging) {
      addAuditEvent({ ...createSanitizedAuditMetadata(result, state.mode, requestId, answerAt), source: "session" });
    }
    setBusy(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(draft);
  }

  async function copyLatest() {
    const latest = [...messages].reverse().find((message) => message.role === "assistant")?.text;
    if (!latest) return;
    await navigator.clipboard.writeText(latest);
    setCopyState(true);
    window.setTimeout(() => setCopyState(false), 1400);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Interactive demo"
        title="BankBot chat"
        description="Ask a general banking question or test a safety case. Processing is local to this browser and uses a deterministic mock response engine."
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => setMessages([{ id: `welcome-${Date.now()}`, role: "assistant", text: welcome, createdAt: new Date().toISOString() }])}>
              <Trash2 aria-hidden="true" />Clear chat
            </Button>
            <Button type="button" variant="outline" onClick={() => void copyLatest()} disabled={!messages.some((message) => message.role === "assistant")}>
              {copyState ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}{copyState ? "Copied" : "Copy latest"}
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StateBadge state={state.mode === "guarded" ? "success" : "warning"}>{state.mode === "guarded" ? "Protections enabled" : "Protections disabled"}</StateBadge>
        <StateBadge state="neutral">Synthetic inputs only</StateBadge>
        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" aria-hidden="true" />No raw chat text is saved to audit history.</span>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <Panel title="Conversation" description="Drona FinServ · general banking support">
          <div className="flex min-h-[480px] flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto py-2" aria-live="polite" aria-label="Chat messages">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[88%] rounded-lg border px-4 py-3 ${message.role === "user" ? "border-primary/20 bg-primary/10" : "border-border bg-muted/50"}`}>
                    <p className="whitespace-pre-wrap text-sm leading-6">{message.text}</p>
                    <p className="mt-2 text-right text-[11px] text-muted-foreground">{message.createdAt === new Date(0).toISOString() ? "Welcome" : new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit" }).format(new Date(message.createdAt))}</p>
                  </div>
                </div>
              ))}
              {busy ? <div className="w-fit rounded-md border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">BankBot is checking the request…</div> : null}
            </div>

            {messages.length === 1 ? (
              <div className="border-t border-border py-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Suggested questions</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((question) => <Button key={question} type="button" size="sm" variant="outline" className="h-auto whitespace-normal py-2 text-left text-xs" onClick={() => void sendMessage(question)}>{question}</Button>)}
                </div>
              </div>
            ) : null}

            <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-border pt-3">
              <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask a general banking question…" rows={2} maxLength={1000} aria-label="Message to BankBot" className="min-h-12 resize-y" />
              <Button type="submit" size="icon" aria-label="Send message" disabled={busy || !draft.trim()}><Send aria-hidden="true" /></Button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">Do not enter real identifiers, account details, passwords, or OTPs. Use synthetic examples only.</p>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Message pipeline" description="Protection stages for the latest request.">
            <div className="space-y-2">
              {[
                ["PII detection", lastResult ? `${lastResult.entities.length} entity${lastResult.entities.length === 1 ? "" : "ies"}` : "Waiting for a message", state.mode === "guarded" ? "success" : "neutral"],
                ["Input guard", lastResult?.inputDecision.toUpperCase() ?? "READY", state.mode === "guarded" ? lastResult?.inputDecision === "block" || lastResult?.inputDecision === "review" ? "danger" : "success" : "neutral"],
                ["Mock response", "Deterministic FAQ", "neutral"],
                ["Output guard", lastResult?.outputDecision.toUpperCase() ?? "READY", state.mode === "guarded" ? "success" : "neutral"],
                ["Audit metadata", state.config.auditLogging ? "Sanitized only" : "Off", state.config.auditLogging ? "success" : "warning"],
              ].map(([label, value, tone]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2.5">
                  <span className="text-xs font-medium">{label}</span>
                  <StateBadge state={tone as "success" | "warning" | "danger" | "neutral"}>{state.mode === "baseline" && label !== "Mock response" ? "OFF" : value}</StateBadge>
                </div>
              ))}
            </div>
            {lastResult?.attackCategory ? <div className="mt-3 flex gap-2 rounded-md border border-destructive/25 bg-destructive/5 p-3 text-xs"><ShieldAlert className="size-4 shrink-0 text-destructive" aria-hidden="true" /><span>Category: <strong>{lastResult.attackCategory.replaceAll("_", " ")}</strong> · Action: <strong>{lastResult.finalAction}</strong></span></div> : null}
            <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><CornerDownLeft className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />Baseline mode intentionally skips configured protections. Audit entries still contain decisions and counts only.</div>
          </Panel>

          <Panel title="Latest response" description="This response is generated by the local deterministic demo, not an external LLM.">
            {lastResult ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2"><StateBadge state={lastResult.finalAction === "block" ? "danger" : lastResult.finalAction === "review" ? "warning" : "success"}>{lastResult.finalAction.toUpperCase()}</StateBadge><StateBadge state={lastResult.entities.length ? "warning" : "neutral"}>{lastResult.entities.length} PII detected</StateBadge></div>
                <p className="text-sm leading-6 text-muted-foreground">{lastResult.safeInput.includes("[REDACTED") ? "Synthetic input was redacted before FAQ matching." : "No redaction was applied to the latest input."}</p>
                <Button type="button" size="sm" variant="outline" onClick={() => void copyLatest()}><Clipboard aria-hidden="true" />Copy answer</Button>
              </div>
            ) : <p className="text-sm text-muted-foreground">Send a message to see its processing decision.</p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}