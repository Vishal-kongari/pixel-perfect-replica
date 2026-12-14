# Guarded BankBot regulatory risk register

**Purpose:** identify regulatory topics a real financial service owner may need to assess. This is not a legal opinion, applicability determination, or compliance certification. Applicability depends on the operator, product, data, location, and actual decisions made.

## Register

| Topic / source | Potential relevance to a real service | Current demo position | Risk and recommended evidence |
| --- | --- | --- | --- |
| India Digital Personal Data Protection Act, 2023 — especially the Act's general obligations for Data Fiduciaries and security safeguards ([India Code](https://www.indiacode.nic.in/handle/123456789/22037?locale=en)) | A service processing digital personal data in scope may need to assess lawful processing, notices, security safeguards, breach handling, rights, and applicable commencement/rules. | This demo is intended for synthetic inputs only and has no customer database. Browser-local state is not represented as a compliant storage control. | Do not enter personal data. A real operator should obtain counsel's applicability analysis and document data flows, purpose, notices, access, retention, safeguards, incident response, and applicable rules/commencement. |
| RBI Master Direction on Information Technology Governance, Risk, Controls and Assurance Practices, 2023 ([Reserve Bank of India](https://www.rbi.org.in/Scripts/BS_ViewMasterDirections.aspx?id=12562)) | The direction is addressed to specified regulated entities and covers IT governance, risk, controls, and assurance. The operator must determine whether and how it applies. | The capstone is not a regulated financial institution or connected banking service; it has not been assessed against RBI requirements. | For an in-scope entity, map the deployed service, providers, controls, assurance, incident handling, and oversight to the current direction and applicable updates; retain review evidence. |
| EU Artificial Intelligence Act, Regulation (EU) 2024/1689 — Article 6 and Annex III, including certain creditworthiness/credit-score use cases ([current consolidated text](https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng)) | A system used for natural-person creditworthiness evaluation or credit scoring may fall within a high-risk use case, subject to the Act's text, exclusions, and applicability conditions. | BankBot answers fixed general FAQs. It does not evaluate creditworthiness, establish credit scores, rank applicants, or make lending decisions. | Do not repurpose this demo for credit decisions. If a real system is proposed, obtain a documented legal classification and assess the obligations and dates applicable to its role and deployment. |

## Review controls for any future deployment

1. Confirm the legal entity, jurisdictions, use case, data categories, and whether outputs affect customer rights or financial access.
2. Document the complete data flow, model/provider dependencies, retention, access, human review, and incident process.
3. Have qualified privacy, security, risk, and legal owners approve applicability and control evidence before any live data or consequential action is enabled.
4. Re-check the primary sources and amendments at the time of deployment; this register is a dated project reference, not a live legal update service.