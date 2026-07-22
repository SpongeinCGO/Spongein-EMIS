# Spongein EMIS+ Portal Route Map

This document establishes the reserved routing paths for each of the 27 stakeholder roles in the Spongein EMIS+ application.

## 1. National Portal Routes (`/national/*`)

- `/national/system-admin`: National System Administrator Control Panel.
- `/national/emis`: National EMIS analytical statistics.
- `/national/curriculum`: CAPS coverage audits.
- `/national/audit`: Global security ledger & immutable trail viewer.
- `/national/executive`: Aggregated executive performance metrics.

## 2. Provincial Portal Routes (`/province/*`)

- `/province/system-admin`: Regional user configuration.
- `/province/emis`: Provincial metrics tracker.
- `/province/curriculum`: Provincial syllabus completion.
- `/province/security`: Incident registers and login failure panels.
- `/province/executive`: Regional executive insight dashboard.

## 3. District & Circuit Routes (`/district/*`, `/circuit/*`)

- `/district/director`: District administrative overview.
- `/district/emis`: District schools compliance portal.
- `/district/curriculum`: Specialist workspace for class sampling.
- `/district/it-support`: School connectivity and offline sync status.
- `/district/audit`: Local audit log viewers.
- `/circuit/manager`: Circuit compliance manager panels.

## 4. School Portal Routes (`/school/*`, `/teacher/*`)

- `/school/principal`: School overview, user assignments, lock-in approvals.
- `/school/deputy-principal`: School backup administration panel.
- `/school/administration`: Local pupil enrollment, class structure setup.
- `/school/hod`: Departmental dashboard, rubric sign-offs, script sampling.
- `/school/subject-head`: Course syllabus checker, rubric drafting tools.
- `/teacher`: Educator workspace, script uploads, split-screen verification.
- `/invigilator`: Attendance scanner, session logging views.
- `/school/it-support`: Offline sync queues, local machine network metrics.

## 5. Community Routes (`/learner`, `/parent`)

- `/learner`: Learner portfolio, direct course results, and teacher commentary.
- `/parent`: Parent dashboard, linked pupil attendance trackers, published report card cards.
