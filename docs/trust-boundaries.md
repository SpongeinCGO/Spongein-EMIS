# Spongein EMIS+ Trust Boundaries

Secure system execution requires defined boundaries between actors, client software, backend proxies, database ledgers, and external services. This document maps these perimeters.

## 1. Boundary Grid Map

```
  [Untrusted Browser Space]
   ┌─────────────────────────────────────────────────────────┐
   │  - Client-side UI State (App.tsx)                       │
   │  - User Active Input Sheets                             │
   │  - Local Offline Sync Queue                             │
   └─────────────────────────────────────────────────────────┘
                                ▲
                                │ TLS 1.3 / JSON Web Tokens (JWT)
                                ▼
  [EMIS Platform Perimeter (Express Server Boundary)]
   ┌─────────────────────────────────────────────────────────┐
   │  - JWT & Custom Claim Validation                       │
   │  - Zod Input Sanitization                               │
   │  - Core Scoring Logic & Math Validations                │
   │  - Audit Trail Log Compilation                          │
   │  - Anonymization Engines (POPIA Gateway)                │
   └─────────────────────────────────────────────────────────┘
            ▲                                       ▲
            │ GCP IAM Service Account               │ Secure API Handshake
            ▼                                       ▼
  [Data & Ledger Vault]                   [External Services]
   ┌─────────────────────────────┐         ┌─────────────────────────────┐
   │ - Cloud Firestore Database  │         │ - Google Gemini API         │
   │ - Cloud Storage Buckets     │         │ - (No browser-direct key    │
   │ - (Immutable Audit Log)     │         │    access permitted)        │
   └─────────────────────────────┘         └─────────────────────────────┘
```

## 2. Key Security Trust Rules

- **Zero-Trust Client Assumption**: The frontend client browser state is completely untrusted. All assertions about user role permissions, school scopes, or final mark values must be validated server-side or via database rules before database writes.
- **Service-Account Isolation**: No service account key or Firebase admin private keys are included in the frontend assets. They reside exclusively within Cloud Run secret configurations.
- **Anonymized LLM Interaction**: The Gemini API resides entirely outside of our direct database boundary. To prevent privacy leakage, no personal identifiable information (PII) is allowed to cross into the external LLM boundary.
- **Immutable Log Storage**: System audit records are saved using append-only, server-controlled write procedures. Deletion or override operations are blocked by default.
