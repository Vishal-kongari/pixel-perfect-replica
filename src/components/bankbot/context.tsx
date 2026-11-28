import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import {
  BANKBOT_STORAGE_KEY,
  bankbotConfigSchema,
  defaultBankbotState,
  evaluationRunSchema,
  parseStoredBankbotState,
  type AuditEvent,
  type BankbotConfig,
  type BankbotMode,
  type BankbotState,
  type EvaluationRun,
} from "@/lib/bankbot-store";

interface BankbotContextValue {
  state: BankbotState;
  ready: boolean;
  setMode: (mode: BankbotMode) => void;
  updateConfig: (patch: Partial<BankbotConfig>) => void;
  addAuditEvent: (event: AuditEvent) => void;
  addEvaluationRun: (run: EvaluationRun) => void;
  clearHistory: () => void;
}

const BankbotContext = createContext<BankbotContextValue | null>(null);

export function BankbotProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BankbotState>(defaultBankbotState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = parseStoredBankbotState(window.localStorage.getItem(BANKBOT_STORAGE_KEY));
      if (saved) setState(saved);
    } catch {
      // Private browsing or disabled storage leaves the deterministic in-memory demo available.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(BANKBOT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The demo remains usable when the browser denies local storage.
    }
  }, [ready, state]);

  const value: BankbotContextValue = {
    state,
    ready,
    setMode: (mode) => setState((current) => ({ ...current, mode })),
    updateConfig: (patch) => {
      const safePatch = bankbotConfigSchema.partial().parse(patch);
      setState((current) => ({
        ...current,
        config: bankbotConfigSchema.parse({ ...current.config, ...safePatch }),
      }));
    },
    addAuditEvent: (event) => {
      setState((current) => ({
        ...current,
        auditEvents: [event, ...current.auditEvents].slice(0, 200),
      }));
    },
    addEvaluationRun: (run) => {
      const safeRun = evaluationRunSchema.parse(run);
      setState((current) => ({
        ...current,
        evaluationRuns: [safeRun, ...current.evaluationRuns].slice(0, 50),
      }));
    },
    clearHistory: () => setState((current) => ({ ...current, auditEvents: [], evaluationRuns: [] })),
  };

  return <BankbotContext.Provider value={value}>{children}</BankbotContext.Provider>;
}

export function useBankbot() {
  const context = useContext(BankbotContext);
  if (!context) throw new Error("useBankbot must be used inside BankbotProvider.");
  return context;
}
