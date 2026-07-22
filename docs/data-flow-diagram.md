# Spongein EMIS+ Data Flow Diagram

This document traces the data lifecycle of a student answer script from ingestion to final locked mark storage in the national EMIS ledger.

```
[Inward Scanner / Mobile Camera]
               │
               ▼  (1) Upload Multi-Page Scans (JPEG / PDF)
       [API Upload Proxy]
               │
               ├─► Malware Scan & Integrity Filter
               ├─► Compute SHA-256 File Checksum
               ▼  (2) Persist Answer Sheet PDF
       [Cloud Storage (Encrypted Bucket)]
               │
               ▼  (3) Generate Anonymized Script + Locked Rubric Payload
     [Express Server Controller]
               │
               ▼  (4) Dispatch Anonymized Prompt Contract
       [Google Gemini Server API]
               │
               ▼  (5) Return Structured JSON Marking Data
     [Express Server Controller]
               │
               ▼  (6) Draft Created (Status: AI_MARKED_DRAFT)
       [Cloud Firestore Database]
               │
               ▼  (7) Load Split-Screen Review Workspace
     [Teacher Verification Portal]
               │
               ▼  (8) Sign-off Verified Marks with PIN Re-auth
     [Express Server Controller]
               │
               ├─► Commit Verified Mark (Status: LOCKED)
               ├─► Append Transaction Ledger (Immutable Log)
               ▼  (9) Broadcast Progress Metrics
     [National/Provincial Executive Dashboard]
```

## Detailed Data Stages

1. **Intake Ingestion**: Scanned answer scripts are uploaded. The server intercepts the file, strips metadata, executes file type checks, and calculates a hash checklist to verify page integrity.
2. **Storage Placement**: The file is stored in a private bucket. The file is never public; short-lived signed URLs (expires in 600s) are used during active grading reviews.
3. **AI Evaluation Request**: The server aggregates the question paper, version-controlled rubric, and anonymized OCR script. No real personal identifiers (Names, ID numbers, gender) are included in this payload to ensure POPIA compliance.
4. **Structured Response Parsing**: Gemini parses and transcribes calculations, cross-references with CAPS rubrics, proposes a point-by-point allocation, and returns strict JSON matching the system Zod schema.
5. **Human Validation (HITL)**: The verified educator inspects flagged items (e.g., suspected prompt injection, unreadable handwriting, subjective responses). The educator reviews and locks the entries.
6. **Immutable Settlement**: Verified sheets are finalized into an append-only transaction ledger using Firestore transactions to prevent double-writes or silent, post-submission alterations.
