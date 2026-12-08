# RIET Jaipur Website — Deep Technical & Backend Analysis

## 1. Executive Summary
This document records the technical inspection of the existing official website of **Rajasthan Institute of Engineering and Technology (RIET), Jaipur** (`https://www.rietjaipur.ac.in/`) and defines the architecture for the new-edge full-stack campus platform (`riet-jaipur-platform`).

## 2. Observed Architecture of `https://www.rietjaipur.ac.in/`

### 2.1 Platform & Frontend Stack
- **CMS / Builder**: WordPress `6.7.12` + Elementor `3.28.4` with custom theme `wp-content/themes/riet/`.
- **Legacy Frontend Libraries**: Mixed jQuery versions (`1.11.2`, `2.2.4`, `3.7.1`), Bootstrap `3.3.7`, OwlCarousel, NivoSlider, `flashNi.js`, `wow.min.js`.
- **Exposed REST Namespaces (`/wp-json/`)**: 291 WordPress REST routes across `wp/v2`, `contact-form-7/v1`, `metform/v1`, `elementor/v1`, `getgenie/v1`, `emailkit/v1`, `popup-maker/v2`, `wordfence/v1`, `nps-survey/v1`.

### 2.2 Institutional Identity & Real Data Observed
- **Institution**: Rajasthan Institute of Engineering and Technology (RIET), Bhankrota, Ajmer Road, Jaipur (established 2000, under Chandrawati Education Society).
- **Approvals & Affiliations**: AICTE (New Delhi) approved; affiliated to Rajasthan Technical University (RTU), Kota; NBA accredited (2012–2015).
- **Counselling Codes**: REAP Code `1025`, CAM `1025`, RMCAAP `225`, RMAT `278`.
- **Contacts**: Admissions `9257111214`, `9257111215`, `inquiry@rietjaipur.ac.in`; Placement `9001099902`, `tpo@rietjaipur.ac.in`; Media `9001099903`; Suggestions `chairman@rietjaipur.ac.in`.
- **Fee Account**: ICICI Bank (`RAJASTHAN INSTITUTE OF ENGINEERING & TECHNOLOGY U/O CHANDRAWATI EDUCATION SOCIETY`, A/C `361305000963`, IFSC `ICIC0003613`, Heerapura Bhankrota, UPI `9001263246.eazypay1@icici`) plus external `https://receipt.rietjaipur.ac.in/`.
- **Programs & Departments**:
  - UG: `B.Tech` (CSE, AI & Data Science, Cyber Security, CS & Design, IoT, IT, ECE, EE, Mechanical, Civil), `B.Tech II Year (Lateral Entry)`, `B.Arch`, `BBA`, `BCA`.
  - PG & Doctoral: `M.Tech` (Computer Science, Software Engineering, VLSI Design, Digital Communication, Power Systems, Production Engineering), `MBA` (Finance, Marketing, HRM, IT), `MCA`, `Ph.D` (CSE, ECE, EEE).
- **Placement Highlights Published**: `72 Lacs` Highest Salary Package, `14.97 Lacs` Top Percentile Package, `1000+` Offers from Fortune 500 companies, `800+` Total Recruiters, `250+` Industry Collaborations.

### 2.3 Identified Backend & Operational Gaps
1. **Forms Without Relational Persistence or Tracking**:
   - Admission "Enquire Now" uses Contact Form 7 (`_wpcf7=34`) + external ExtraEdge widget (`ee-form-widget`) + `/cleanform.html` iframe. No application tracking ID, merit/scholarship calculation, or counselling stage workflow.
   - Feedback (`/faculty-student-feedback-form/`) uses CF7 (`_wpcf7=6573`) email relay with no structured ratings or analytics.
   - Degree Registration (`/degree-registration/`) is a standalone HTML form collecting RTU roll/enrollment numbers and marksheets without status tracking or admin verification.
2. **Static / Unmanaged Statutory & Academic Sections**:
   - **Grievance Redressal Cell (`/grievance-cell/`)** and **ICC** only display static text instructing students to appear in person or write in, lacking AICTE-compliant ticket tracking, SLA tracking, and confidential filing.
   - **Notice Board (`/important-announcements/`)** and **Latest News & Events** mix 2018–2021 event posts with static 2023–2026 PDF links.
   - **Department Routing Bug**: On the homepage, *Department Of Artificial Intelligence & Data Science* links to `/department/department-of-electrical-electronics-engineering-electrical-engineering`.
   - **Fee Payment (`/payment-details/`)**: Displays static bank details without an integrated fee calculator, UTR submission verification, or receipt lookup.
   - **Training & Placement Cell**: Static overview without live drive eligibility filtering (CGPA/branch/backlogs), student drive applications, or recruiter drive booking.
   - **No Unified RBAC Portal**: No authenticated Student, Faculty, TPO, or Admin dashboard to manage campus operations.

---

## 3. New-Edge Backend & Platform Architecture

### 3.1 Tech Stack
- **Runtime & API Server**: Node.js `v24` + Express `4.x` (ESM), `helmet`, `cors`, custom HMAC-SHA256 bearer auth & `scrypt` password hashing.
- **Database**: Built-in `node:sqlite` (`DatabaseSync`) with WAL mode, foreign key enforcement, automated schema migration (`server/core/schema.js`), and realistic institutional seed data (`server/core/seed.js`).
- **Frontend**: React `19` + Vite `6` + `lucide-react` single-page application served cleanly from Express in production (`npm run build && npm start`).
- **Automated Testing**: `node --test` integration suite testing auth, RBAC, admissions, placements eligibility, grievance lifecycle, fee UTR verification, degree registration, and admin analytics against an isolated SQLite database.

### 3.2 Backend Domain Modules (`/api/*`)
| Module | Endpoint Prefix | Key Capabilities |
| :--- | :--- | :--- |
| **Auth & RBAC** | `/api/auth` | Registration, login, scrypt hashing, HMAC-SHA256 signed tokens, roles (`student`, `faculty`, `tpo`, `admin`). |
| **Academics & Catalog** | `/api/academics` | Departments (labs, HOD, RTU codes), Programs (fees, intake, entrance exam, eligibility), Lab Manuals, Statutory Approvals (AICTE/RTU). |
| **Admissions & Counselling** | `/api/admissions` | Inquiry capture (`RIET-ENQ-2026-*`), full application submission (`RIET-APP-2026-*`), auto merit/TFW scholarship tiering, public tracker, admin review workflow. |
| **Training & Placement** | `/api/placements` | Live placement analytics, recruitment drives, server-side student eligibility engine (CGPA/branch/backlogs), student drive applications, corporate recruiter inquiry. |
| **Notices & Events** | `/api/campus` | Searchable/filterable notices with pinning, event calendar, capacity-enforced event RSVPs with pass codes (`RIET-EVT-*`). |
| **Fees & Receipts** | `/api/fees` | Program fee calculator (tuition, hostel, transport, scholarship discount), UTR payment submission, admin verification, printable receipt generation (`RCPT-2026-*`). |
| **Degree & Convocation** | `/api/degrees` | RTU degree/convocation registration (`RIET-DEG-*`), status tracking, admin verification & dispatch pipeline. |
| **Grievance, ICC & Feedback** | `/api/support` | AICTE Grievance & ICC ticketing (`GRV-2026-*`), confidential flag, SLA tracking, committee resolution, structured 5-star feedback & analytics, contact inquiries. |
| **Admin & Audit Logs** | `/api/admin` | Live KPI dashboard across all campus units + immutable `audit_logs` trail for every administrative state transition. |
