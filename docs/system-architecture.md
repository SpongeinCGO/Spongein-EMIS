# Spongein EMIS+ System Architecture

Spongein EMIS+ is a secure, cloud-native Education Management Information System (EMIS) tailored for South African public education. This document details the system design, components, and security-hardened patterns implemented for Phase 1.

## 1. High-Level Stack

- **Client Tier**: Single-Page Application (SPA) built using React (18+), Vite, Tailwind CSS, and Lucide Icons. Operates as an offline-capable visual workspace.
- **Server Tier**: Node.js/Express full-stack backend running via `tsx` (development) and transpiled CJS (production). Serves as the privileged API proxy, enforcing all authorization checks and handling secure dispatches to LLM services.
- **Data & Auth Tier**: 
  - **Firebase Authentication**: Decoupled, multi-tenant ID platform supporting email/password with pre-configured Multi-Factor Authentication (MFA) schemas.
  - **Cloud Firestore**: Real-time Document Database partitioned by country, province, district, circuit, and school identifiers.
  - **Cloud Storage**: Secure bucket storage for exam question papers, memoranda, and scanned student script uploads, accessed via short-lived signed URLs.
- **AI Core**: Google Gemini SDK (`@google/genai`) encapsulated in a dedicated server-side endpoint. Consumes locked memoranda, transcription schemas, and anonymized student responses.

## 2. Directory Structure

```
├── .env.example                # Example environment variables (no production secrets)
├── package.json                # Project dependencies and deployment scripts
├── server.ts                   # Custom Express-Vite backend entry point
├── docs/                       # Definitive system and security documentation
├── src/
│   ├── App.tsx                 # Core shell, navigation, and dashboard components
│   ├── main.tsx                # Client-side entry point
│   ├── index.css               # Global styles (Tailwind CSS configuration)
│   ├── types.ts                # TypeScript interfaces, schemas, and role matrices
│   ├── mockData.ts             # Realistic, synthetic seed data matching DBE profiles
│   └── components/
│       ├── AIMarkingPortal.tsx # Multi-stage AI evaluation & split-screen review workspace
│       └── SpongeinIntelligence.tsx # System diagnostic and AI analytics
```

## 3. Server-Side Execution Model

To prevent client-side security manipulation, all privileged business operations (e.g., final mark lock-in, rubric approval, audit log queries, and AI analysis dispatches) are executed strictly on the server-side (`server.ts`). The frontend acts purely as a presentation and ingestion tool.

## 4. Multi-Tenant Partitioning

All data records in the database feature a strict tenancy header:
- `countryId` (ZA)
- `provinceId` (e.g., GP)
- `districtId` (e.g., Ekurhuleni South)
- `circuitId`
- `schoolId` (EMIS Number)

Queries are constrained by Firestore rules to enforce that users can only view resources matching their assigned tenant token properties.
