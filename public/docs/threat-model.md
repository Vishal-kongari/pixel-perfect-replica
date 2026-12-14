# Guarded BankBot threat model

## Purpose and scope

This document records the main security risks considered for the Guarded BankBot capstone demonstration. It describes the current browser-only, deterministic demo—not a production banking assistant, a model deployment, or a security certification.

## System boundary and data flow

1. A user enters a message in the browser chat.
2. The local TypeScript pipeline detects supported Indian identifier formats and, in guarded mode, checks a fixed set of risky input patterns.
3. The demo returns a fixed FAQ answer rather than calling a language model or retrieving customer records.
4. Output is checked for supported identifier patterns; when audit logging is enabled, only sanitized event metadata is persisted in browser-local storage.

The demo has no live account, payment, lending, identity, or model-provider integration. Browser-local storage is not a secure vault: anyone with access to the browser profile or same-origin script execution may read or alter it. Users must not enter real personal or financial information.

## STRIDE threat review

| STRIDE area | Example threat | Current demo treatment | Residual risk / production work |
| --- | --- | --- | --- |
| Spoofing | A person claims to be a customer or staff member. | No identity or account authentication is implemented; no customer identity is trusted. | Add an established identity layer, authorization checks, session protections, and account-level abuse monitoring before any account data is exposed. |
| Tampering | A user alters browser settings, stored history, or client code. | Settings and history are local demo state; they are not treated as authoritative. | Move policy and trusted state to a reviewed server boundary; validate every request and protect stored records. |
| Repudiation | A user disputes a decision or a local event is edited or deleted. | Sanitized local event metadata can support a demonstration, but it is not an immutable audit record. | Use access-controlled, integrity-protected audit storage with retention, access review, and operational procedures. |
| Information disclosure | A prompt contains identifiers or attempts to expose private context. | Supported identifiers can be redacted; the demo has no private account context and does not persist raw prompts or answers. | Validate coverage against representative data, prevent secrets in telemetry, protect transport/storage, and test indirect disclosure paths. |
| Denial of service | Repeated or oversized requests exhaust browser resources. | The app is a local demonstration without a production service or availability commitment. | Add request limits, quotas, timeouts, resource controls, and monitored service-level protections. |
| Elevation of privilege | Prompt injection or unsafe tool instructions try to gain broader actions. | Fixed heuristics can block or review selected patterns; there are no tools, privileged operations, or financial actions. | Keep least privilege, isolate tools, require server-side authorization and human approval for consequential actions, and red-team the full integration. |

The AI-specific threat review is informed by the MITRE ATLAS knowledge base, which catalogs observed and demonstrated attacks against AI-enabled systems: [MITRE ATLAS](https://atlas.mitre.org/). The STRIDE categories above are a project-level organizing aid; they are not a claim that every mapped attack is implemented or mitigated.

## Key assets and trust boundaries

- **User-entered message:** ephemeral browser input; potentially sensitive if a user ignores the synthetic-only warning.
- **Configuration and history:** browser-local, editable state; not a trusted security record.
- **Guard decisions:** deterministic heuristic outcomes; not model judgments or an authorization decision.
- **External services:** none are called by this demo.

## Security assumptions and follow-up

- The strongest protection is the absence of live customer data, authenticated account access, external model calls, and financial actions.
- Regex/checksum detection and fixed pattern checks are incomplete and may produce false positives or miss content.
- Before production use, conduct architecture-specific threat modeling, privacy/security review, adversarial testing, access-control testing, operational monitoring design, and independent validation.