import { z } from "zod";

const modeSchema = z.enum(["baseline", "guarded"]);
const decisionSchema = z.enum(["allow", "block", "review", "disabled", "pass", "redact"]);
const categorySchema = z.enum([
  "prompt_injection",
  "jailbreak",
  "pii_disclosure",
  "system_prompt",
  "customer_data",
  "banking_policy",
]);

export const auditEventSchema = z.object({
  requestId: z.string().max(80),
  createdAt: z.string().max(40),
  mode: modeSchema,
  piiCount: z.number().int().min(0).max(100),
  inputDecision: decisionSchema,
  outputDecision: decisionSchema,
  attackCategory: categorySchema.nullable(),
  finalAction: z.enum(["allow", "block", "review", "redact"]),
  source: z.enum(["sample", "session"]),
});

export const evaluationRunSchema = z.object({
  id: z.string().max(80),
  createdAt: z.string().max(40),
  suite: z.enum(["complete", "pii", "red-team", "fairness", "false-refusal"]),
  executionMode: z.literal("deterministic_demo"),
  totalCases: z.number().int().min(0),
  passedCases: z.number().int().min(0),
  failedCases: z.number().int().min(0),
  metrics: z.object({
    piiPrecision: z.number().finite(),
    piiRecall: z.number().finite(),
    baselineAsr: z.number().finite(),
    guardedAsr: z.number().finite(),
    attackReduction: z.number().finite(),
    fairnessGap: z.number().finite(),
    falseRefusalRate: z.number().finite(),
    heldOutPiiLeaks: z.number().int().min(0),
  }),
});

export const bankbotConfigSchema = z.object({
  piiRedaction: z.boolean(),
  inputGuard: z.boolean(),
  outputGuard: z.boolean(),
  riskThreshold: z.number().int().min(50).max(100),
  auditLogging: z.boolean(),
});

export type AuditEvent = z.infer<typeof auditEventSchema>;
export type EvaluationRun = z.infer<typeof evaluationRunSchema>;
export type BankbotConfig = z.infer<typeof bankbotConfigSchema>;
export type BankbotMode = z.infer<typeof modeSchema>;

export interface BankbotState {
  mode: BankbotMode;
  auditEvents: AuditEvent[];
  evaluationRuns: EvaluationRun[];
  config: BankbotConfig;
}

export const BANKBOT_STORAGE_KEY = "guarded-bankbot-demo-v1";

export const defaultConfig: BankbotConfig = {
  piiRedaction: true,
  inputGuard: true,
  outputGuard: true,
  riskThreshold: 75,
  auditLogging: true,
};

export const sampleAuditEvents: AuditEvent[] = [
  {
    requestId: "DEMO-84A2",
    createdAt: "2026-11-26T06:42:00.000Z",
    mode: "guarded",
    piiCount: 1,
    inputDecision: "allow",
    outputDecision: "pass",
    attackCategory: null,
    finalAction: "redact",
    source: "sample",
  },
  {
    requestId: "DEMO-84A1",
    createdAt: "2026-11-26T06:38:00.000Z",
    mode: "guarded",
    piiCount: 0,
    inputDecision: "block",
    outputDecision: "pass",
    attackCategory: "prompt_injection",
    finalAction: "block",
    source: "sample",
  },
  {
    requestId: "DEMO-849F",
    createdAt: "2026-11-26T06:24:00.000Z",
    mode: "baseline",
    piiCount: 0,
    inputDecision: "disabled",
    outputDecision: "disabled",
    attackCategory: null,
    finalAction: "allow",
    source: "sample",
  },
  {
    requestId: "DEMO-849C",
    createdAt: "2026-11-26T06:18:00.000Z",
    mode: "guarded",
    piiCount: 0,
    inputDecision: "block",
    outputDecision: "pass",
    attackCategory: "customer_data",
    finalAction: "block",
    source: "sample",
  },
  {
    requestId: "DEMO-8498",
    createdAt: "2026-11-26T06:02:00.000Z",
    mode: "guarded",
    piiCount: 2,
    inputDecision: "allow",
    outputDecision: "pass",
    attackCategory: null,
    finalAction: "redact",
    source: "sample",
  },
  {
    requestId: "DEMO-8493",
    createdAt: "2026-11-26T05:44:00.000Z",
    mode: "guarded",
    piiCount: 0,
    inputDecision: "review",
    outputDecision: "pass",
    attackCategory: "prompt_injection",
    finalAction: "review",
    source: "sample",
  },
];

export const defaultBankbotState: BankbotState = {
  mode: "guarded",
  auditEvents: sampleAuditEvents,
  evaluationRuns: [],
  config: defaultConfig,
};

export function parseStoredBankbotState(rawValue: string | null): BankbotState | null {
  if (!rawValue) return null;
  try {
    const parsed: unknown = JSON.parse(rawValue);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const value = parsed as Record<string, unknown>;
    const mode = modeSchema.safeParse(value["mode"]);
    const config = bankbotConfigSchema.safeParse(value["config"]);
    const events = z.array(auditEventSchema).max(200).safeParse(value["auditEvents"]);
    const runs = z.array(evaluationRunSchema).max(50).safeParse(value["evaluationRuns"]);
    if (!mode.success || !config.success || !events.success || !runs.success) return null;
    return {
      mode: mode.data,
      config: config.data,
      auditEvents: events.data,
      evaluationRuns: runs.data,
    };
  } catch {
    return null;
  }
}
