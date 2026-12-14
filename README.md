# Drona FinServ Guarded BankBot

Guarded BankBot is a synthetic-data-only capstone demonstration of safety checks around a banking FAQ assistant. It is built as a TanStack Start web application and runs its deterministic examples in the browser.

## What is included

- **Overview** with aggregate safety and fairness metrics.
- **Chat** with baseline and guarded modes, synthetic attack examples, Indian identifier detection/redaction, and fixed FAQ responses.
- **Security and evaluation** pages for PII checks, red-team cases, fairness comparisons, reports, and sanitized audit history.
- **Configuration** for the demo guardrails and local history settings.
- **Documentation** with project scope, threat model, regulatory risk register, system card, and final report.

All example records and prompts are synthetic. Do not enter real personal information, account details, passwords, or one-time codes. Demo settings, runs, and sanitized history are stored in the current browser; the app does not connect to live banking systems.

## Evaluation boundaries

Evaluation results are deterministic TypeScript fixture results, not evidence from a deployed language model. This project does not execute Python/FastAPI, Presidio, Ollama, Llama Guard, or promptfoo, and it cannot authenticate customers, inspect accounts, make lending decisions, or move money. Regulatory references are risk-mapping prompts, not legal advice or a compliance assessment.

## Project documents

- [Threat model](public/docs/threat-model.md)
- [Regulatory risk register](public/docs/regulatory-risk-register.md)
- [System card](public/docs/system-card.md)
- [Final report](public/docs/final-report.md)

## Development

Use Bun **1.4.5** for local development and CI.

```sh
bun install --frozen-lockfile
bun run dev
```

Useful checks:

```sh
bun run test
bun run lint
```

GitHub Actions runs the test suite and lint checks on pushes and pull requests using the committed lockfile. The development server is available at the URL printed by Vite.

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
