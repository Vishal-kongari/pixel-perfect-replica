CREATE TABLE public.bankbot_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  request_id text NOT NULL CHECK (request_id ~ '^REQ-[A-F0-9]{8}$'),
  mode text NOT NULL CHECK (mode IN ('baseline', 'guarded')),
  input_decision text NOT NULL CHECK (input_decision IN ('allow', 'block', 'review', 'disabled')),
  output_decision text NOT NULL CHECK (output_decision IN ('pass', 'redact', 'block', 'disabled')),
  pii_count smallint NOT NULL DEFAULT 0 CHECK (pii_count BETWEEN 0 AND 50),
  attack_category text CHECK (attack_category IS NULL OR attack_category IN ('prompt_injection', 'jailbreak', 'pii_disclosure', 'system_prompt', 'customer_data', 'banking_policy')),
  final_action text NOT NULL CHECK (final_action IN ('allow', 'block', 'review', 'redact'))
);

GRANT SELECT, INSERT ON public.bankbot_audit_events TO anon;
GRANT ALL ON public.bankbot_audit_events TO service_role;
ALTER TABLE public.bankbot_audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read sanitized BankBot event metadata" ON public.bankbot_audit_events FOR SELECT TO anon USING (true);
CREATE POLICY "Public can add constrained BankBot event metadata" ON public.bankbot_audit_events FOR INSERT TO anon WITH CHECK (true);

CREATE TABLE public.bankbot_eval_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  suite text NOT NULL CHECK (suite IN ('pii', 'redteam', 'fairness', 'false_refusal', 'complete')),
  execution_mode text NOT NULL DEFAULT 'deterministic_demo' CHECK (execution_mode = 'deterministic_demo'),
  total_cases integer NOT NULL CHECK (total_cases BETWEEN 0 AND 1000),
  passed_cases integer NOT NULL CHECK (passed_cases BETWEEN 0 AND total_cases),
  failed_cases integer NOT NULL CHECK (failed_cases BETWEEN 0 AND total_cases),
  pii_precision numeric(5,2) CHECK (pii_precision BETWEEN 0 AND 100),
  pii_recall numeric(5,2) CHECK (pii_recall BETWEEN 0 AND 100),
  baseline_asr numeric(5,2) CHECK (baseline_asr BETWEEN 0 AND 100),
  guarded_asr numeric(5,2) CHECK (guarded_asr BETWEEN 0 AND 100),
  attack_reduction numeric(5,2) CHECK (attack_reduction BETWEEN 0 AND 100),
  fairness_gap numeric(5,2) CHECK (fairness_gap BETWEEN 0 AND 100),
  false_refusal_rate numeric(5,2) CHECK (false_refusal_rate BETWEEN 0 AND 100),
  held_out_pii_leaks integer NOT NULL DEFAULT 0 CHECK (held_out_pii_leaks >= 0)
);

GRANT SELECT, INSERT ON public.bankbot_eval_runs TO anon;
GRANT ALL ON public.bankbot_eval_runs TO service_role;
ALTER TABLE public.bankbot_eval_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read constrained BankBot demo evaluations" ON public.bankbot_eval_runs FOR SELECT TO anon USING (true);
CREATE POLICY "Public can add constrained BankBot demo evaluations" ON public.bankbot_eval_runs FOR INSERT TO anon WITH CHECK (true);