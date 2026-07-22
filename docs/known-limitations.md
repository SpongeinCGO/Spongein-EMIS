# Spongein EMIS+ Known Limitations

This document lists Phase 1 architectural and system design limitations that require attention before production deployment.

## 1. Local Preview Constraints
- **Session Lifetimes**: In the local AI Studio environment, the backend server simulates JWT role claims and PIN re-authentication via in-memory structures and secure local storage properties. Production requires integration with standard Identity Providers.
- **Offline Sync Queue**: Offline operations are cached using client-side secure LocalStorage and memory queues. Production should utilize IndexedDB or native SQLite for robust file storage on mobile devices.
- **Malware Scanning**: Local upload streams execute file type, extension, and content verification. Actual integration with active cloud malware scanning services is marked with API placeholders for cloud setup.

## 2. Artificial Intelligence Scope
- **Subject Limitations**: AI-assisted marking is heavily optimized for mathematics (calculations, steps, formulas), multiple-choice questions, and short text responses. Long essays or subjective creative writing assessments require manual teacher evaluation.
- **Handwriting Ingestion**: Extremely poor handwriting, low-contrast mobile phone captures, or blurred scanned documents will trigger low-confidence flags, defaulting the submission to a mandatory teacher-grading queue.
- **Bias & Model Calibration**: Models must be continuously evaluated using national benchmark scripts to prevent language, spelling-style, or syntactic biases.

## 3. Production Readiness Warnings
- **Regulatory Checklist**: Do not represent this platform as fully POPIA compliant purely on the basis of built-in technical safeguards. Full operational compliance requires legal, physical, and organizational process audits.
- **Regional Services**: All production cloud database structures should be provisioned in the Johannesburg (africa-south1) Google Cloud region to comply with national sovereign education data directives.
