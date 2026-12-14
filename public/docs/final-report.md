# Guarded BankBot — Final Project Report

## Executive summary

Guarded BankBot demonstrates a guarded banking FAQ workflow using synthetic data and deterministic TypeScript rules. The application lets reviewers compare baseline and guarded modes, inspect supported identifier redaction and fixed-pattern request checks, run bounded safety evaluations, and review sanitized local event metadata. The demonstration deliberately has no live model, customer account, payment, or lending connection.

## Project objective

The project explores how layered input checks, data minimization, output screening, and repeatable evaluation can be presented in a banking-assistant prototype. The core design principle is to make the difference between a local demo and a production control explicit rather than implying unavailable services are active.

## Delivered experience

- A shared application shell with direct sections for overview, chat, security, PII protection, red-team tests, fairness review, reports, audit history, configuration, and documentation.
- Baseline and guarded modes that demonstrate the effect of local input guard patterns.
- Indian identifier recognition/redaction for supported formats, including checksum-aware synthetic Aadhaar generation.
- Fixed FAQ responses and output checks; no account retrieval or financial action.
- Deterministic PII, red-team, fairness, and false-refusal reference metrics.
- Local storage for settings, evaluation runs, and sanitized audit metadata; source prompts and responses are not written into the audit history.
- JSON and CSV exports, plus a print-friendly evaluation report.
- Threat model, regulatory risk register, and system card.

## Evaluation approach and evidence

Evaluation cases are bundled synthetic fixtures and repeatable local rules. The test suite checks checksum validation, guarded-versus-baseline handling, PII metric calculations, fairness calculations, and route matching. The Reports page calculates current fixture metrics and target checks and allows users to save a complete evaluation run.

These results show that the demo's implemented rules behave as expected on their selected test cases. They are not estimates of real-world detection rates, proof against adversarial attacks, fairness evidence for lending, or an assessment of an external language model. Review the current Reports page for the metrics produced by the checked-out fixtures.

## Privacy and security boundaries

The demo uses fictional content only. It has no remote customer-data store and no live banking integration. Browser-local settings and history are user-editable and are not an immutable audit trail. The threat model and risk register identify production questions that remain open; they do not represent a completed security review or legal assessment.

## Limitations

- Identifier detection and attack screening are heuristic and incomplete.
- No production model or external evaluation service is invoked.
- The demo has no authentication, server-side authorization, account access, payments, or lending decisions.
- Local history is not durable operational logging and must not contain source messages or real identifiers.
- Regulatory applicability depends on the actual operator and deployment; no compliance claim is made.

## Conclusion and recommended next phase

The project provides a runnable, inspectable prototype for teaching and demonstration. The next phase, if the concept is considered for a real service, should begin with a separately approved architecture and data-protection review, threat modeling of actual integrations, representative independent evaluations, human oversight design, operational safeguards, and legal/regulatory analysis. Do not connect real customer data or financial actions to this demo.