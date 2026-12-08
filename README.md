# RIET Jaipur — Next-Gen Campus Platform

Full-stack campus web application and thorough relational backend built for **Rajasthan Institute of Engineering and Technology (RIET), Jaipur** (`https://www.rietjaipur.ac.in/`).

See [ARCHITECTURE_ANALYSIS.md](./ARCHITECTURE_ANALYSIS.md) for the deep technical audit of the existing WordPress/Elementor/CF7 website and how every backend gap is resolved.

## Quick Start

```bash
npm install
npm run build      # Builds the React + Vite frontend into dist/
npm start          # Starts Express API + serves the built SPA on http://localhost:4000
```

For development (hot-reload API + Vite dev server):
```bash
npm run dev:api    # API on http://localhost:4000
npm run dev:web    # Vite UI on http://localhost:5173 (proxies /api -> :4000)
```

Run automated integration tests:
```bash
npm test
```

## Working Sections & Backend Modules
1. **Campus Home & Quick Counselling Callback (`/api/admissions/inquiries`)**: Institutional overview, placement highlights (`72 LPA` highest, `14.97 LPA` top percentile, `800+` recruiters), pinned notice ticker, and persistent callback booking (`RIET-ENQ-*`).
2. **Departments, Programs & Resources (`/api/academics/*`)**: 13 RIET departments (including fixed routing for AI & DS, Cyber Security, CS & Design, IoT), faculty directory, labs, 17 UG/PG/Doctoral programs with fee & counselling codes (`REAP 1025`, `CAM 1025`, `RMCAAP 225`, `RMAT 278`), and lab manuals/statutory approvals.
3. **Admissions & Status Tracker (`/api/admissions/*`)**: Digital admission application with live Merit & AICTE TFW scholarship tiering (`RIET-APP-*`), public application tracker, and admin review workflow.
4. **Training & Placement Cell (`/api/placements/*`)**: Placement rate analytics, active recruitment drives, server-side student eligibility engine (branch, CGPA, active backlogs), 1-click drive apply, and HR recruiter drive booking.
5. **Notices & Campus Events (`/api/campus/*`)**: Searchable/filterable circular board with pinning and capacity-enforced Event RSVP entry pass generator (`RIET-EVT-*`).
6. **Fees & RTU Degree Portal (`/api/fees/*`, `/api/degrees/*`)**: Interactive annual fee & scholarship calculator, official ICICI/UPI payment instructions, UTR submission & accounts receipt verification (`RCPT-*`), and RTU Degree/Convocation registration (`RIET-DEG-*`).
7. **AICTE Grievance Redressal, ICC & Feedback (`/api/support/*`)**: Confidential or tracked grievance ticketing (`GRV-*`) with 48-hour urgent SLA for Anti-Ragging/ICC, 5-star structured feedback analytics, and routed office contact channels.
8. **Admin & TPO Command Center (`/api/admin/*`)**: Role-based dashboard for Admissions review, Fee UTR verification, Grievance resolution, Notice publishing, Drive creation, and Audit Logs.

## Demo Portal Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@rietjaipur.ac.in` | `RietAdmin@2026` |
| **TPO Officer** | `tpo@rietjaipur.ac.in` | `RietTpo@2026` |
| **Faculty (CSE)** | `faculty.cse@rietjaipur.ac.in` | `RietFaculty@2026` |
| **Student (Eligible)** | `aarav.cse23@rietjaipur.ac.in` | `RietStudent@2026` |
| **Student (1 Backlog)** | `priya.aids23@rietjaipur.ac.in` | `RietStudent@2026` |
