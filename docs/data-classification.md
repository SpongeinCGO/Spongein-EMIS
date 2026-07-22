# Spongein EMIS+ Data Classification Model

To meet POPIA requirements, system objects are classified into distinct tiers with explicit authorization levels, encryption rules, and masking patterns.

## 1. Classification Levels

### A. Public
- **Description**: Public information. Requires no authentication.
- **Examples**: DBE Announcements, generic CAPS syllabus document layouts, support contacts, privacy notices.
- **Controls**: Read-only access allowed for unauthenticated visitors.

### B. Internal
- **Description**: General system configurations and operational metadata.
- **Examples**: List of districts, names of schools, active academic calendar terms.
- **Controls**: Requires basic authenticated user session (`UserSession`).

### C. Confidential
- **Description**: Standard personal information and general academic outcomes.
- **Examples**: Student enrollment records, attendance tallies, non-high-stakes term assessment scores, teacher lists.
- **Controls**: Strict tenant isolation on `schoolId` and `districtId`. Masking of sensitive demographic details in general lists.

### D. Highly Confidential
- **Description**: Highly sensitive identity and security details.
- **Examples**: South African national Identity Numbers (IDs), parent mobile numbers, physical residential addresses, system audit logs, security incidents.
- **Controls**: Encrypted at rest. Explicit 'export' permission required. No storage in client log files. Re-authentication (PIN) required to view or extract.

### E. Examination Restricted
- **Description**: Critical exam papers, active rubrics, and unverified student scripts.
- **Examples**: Grade 12 trial exam question papers, draft marking memoranda, scanned student script sheets, unverified proposed raw marks.
- **Controls**: Signed short-lived URLs. Strict separation of duties (Teacher cannot approve their own Rubric). Strict version locks.
