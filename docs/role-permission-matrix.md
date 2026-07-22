# Spongein EMIS+ Role-Permission Matrix

This document defines the definitive list of 27 roles spanning five organizational levels and maps their granular system permission rights.

## 1. Stakeholder Levels & Roles

### National (DBE)
- **National System Administrator**: Full platform controls, configuration, security governance.
- **National EMIS Official**: National reporting, academic statistics, read audit indicators.
- **National Curriculum Official**: Moderate CAPS coverage, model evaluations.
- **National Auditor**: Broad logs inspection, system safety verification.
- **National Read-Only Executive**: High-level aggregated national dashboard review.

### Provincial (PED)
- **Provincial System Administrator**: Local system administrator, user management.
- **Provincial EMIS Official**: Regional statistics analysis, trend monitoring.
- **Provincial Curriculum Official**: Core syllabus check, regional moderation reviews.
- **Provincial Security Officer**: Review regional login failures, malware, security events.
- **Provincial Read-Only Executive**: Aggregated provincial performance views.

### District & Circuit
- **District Director**: District aggregate approval, regional operational controls.
- **District EMIS Official**: Input and cross-check schools attendance/grades.
- **District Curriculum Specialist**: District class sampling and moderation.
- **Circuit Manager**: Fast-track school coordination and approval tasks.
- **District IT Support Technician**: Read device configurations, diagnose connectivity.
- **District Auditor**: Audit logs review for schools in their jurisdiction.

### School Management & Staff
- **Principal**: Full school authorization, sign-offs, role approvals.
- **Deputy Principal**: Back up principal actions, verify course results.
- **School Administrator**: Student/teacher assignments, school details configuration.
- **Head of Department (HOD)**: Moderate subject rubrics, approve amendments, sample scripts.
- **Subject Head**: Rubric design version control, teacher support review.
- **Teacher (Educator)**: Input assessments, upload student scans, verify marks, request amendments.
- **Invigilator**: Read-only attendance check, examine session logs.
- **School IT Support**: Manage local hardware, network logs, and offline sync queues.

### Community
- **Learner**: View finalized, approved marks and direct teacher feedback.
- **Parent or Guardian**: View linked children's published performance reports and attendance logs.

---

## 2. Granular Permissions Map

| Permissions | System Admin | EMIS / Curr | Principal / HOD | Teacher | Learner / Parent |
|-------------|:---:|:---:|:---:|:---:|:---:|
| **view** | Yes | Yes | Yes | Yes | Yes |
| **create** | Yes | No | Yes | Yes | No |
| **edit** | Yes | No | Yes | Yes | No |
| **verify** | Yes | No | Yes | Yes | No |
| **moderate** | Yes | Yes | Yes | No | No |
| **submit** | Yes | No | Yes | Yes | No |
| **approve** | Yes | No | Yes | No | No |
| **export** | Yes | Yes | Yes | No | No |
| **administer users** | Yes | No | Yes | No | No |
| **unlock records** | Yes | No | Yes | No | No |
| **request amendments** | Yes | No | Yes | Yes | No |
| **approve amendments** | Yes | No | Yes | No | No |
| **view audit logs** | Yes | Yes | Yes | No | No |

*Note: Access is constrained contextually (e.g., a Teacher can only view/edit files linked to their assigned class and schoolId).*
