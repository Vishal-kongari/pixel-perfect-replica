DROP POLICY IF EXISTS "Public can add constrained BankBot event metadata" ON public.bankbot_audit_events;
DROP POLICY IF EXISTS "Public can read sanitized BankBot event metadata" ON public.bankbot_audit_events;
REVOKE ALL PRIVILEGES ON TABLE public.bankbot_audit_events FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.bankbot_audit_events TO service_role;

DROP POLICY IF EXISTS "Public can add constrained BankBot demo evaluations" ON public.bankbot_eval_runs;
DROP POLICY IF EXISTS "Public can read constrained BankBot demo evaluations" ON public.bankbot_eval_runs;
REVOKE ALL PRIVILEGES ON TABLE public.bankbot_eval_runs FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.bankbot_eval_runs TO service_role;