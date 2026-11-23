# Guarded BankBot

## What will be built

- Replace the blank home page with an operational dashboard and a responsive navigation shell for the requested BankBot modules.
- Implement a synthetic-data-only BankBot demo with baseline and guarded modes, Indian PII detection/redaction, request checks, and sanitized audit entries.
- Add runnable PII, red-team, fairness, and false-refusal evaluations, calculated dashboard metrics, searchable event history, and downloadable reports. Clearly mark deterministic demo results; do not claim real model, Presidio, or promptfoo execution.
- Add the remaining requested areas for chat, security, configuration, and documentation, with working controls and unique page metadata.
- Add tests for checksum validation, guarded-mode behavior, and report/evaluation calculations.

## Technical approach

- Use the existing TanStack Start and React stack, not a second React/Vite app. Use Lovable Cloud for persistent evaluation history and redacted audit events.
- Implement the available protection and evaluation behavior with small, testable TypeScript services and deterministic synthetic fixtures. The current workspace cannot run the requested Python/FastAPI/SQLite stack or invoke local Ollama/promptfoo processes; those integrations will be labeled unavailable rather than simulated as real.
- Keep every data fixture fictional and ensure persistent logs never contain original PII or unredacted chat text.