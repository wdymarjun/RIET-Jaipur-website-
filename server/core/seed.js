import { fileURLToPath } from 'node:url';
import { getDb } from './db.js';
import { hashPassword } from './auth.js';

/**
 * Seeds authentic RIET Jaipur institutional data if the database is empty.
 * Safe and idempotent across server restarts.
 */
export function seedIfEmpty(db) {
  const existingDept = db.prepare('SELECT COUNT(*) AS cnt FROM departments').get();
  if (existingDept.cnt > 0) return false;

  db.exec('BEGIN');
  try {
    // 1. Seed Institutional Users (Demo Accounts for RBAC Testing)
    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, phone, password_hash, role, department_slug, roll_number, cgpa, active_backlogs, passing_year)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run('Dr. Saroj Hiranwal', 'admin@rietjaipur.ac.in', '9257111214', hashPassword('RietAdmin@2026'), 'admin', null, 'EMP-RIET-001', 0, 0, null);
    insertUser.run('Prof. Placement Officer', 'tpo@rietjaipur.ac.in', '9001099902', hashPassword('RietTpo@2026'), 'tpo', null, 'EMP-TPO-011', 0, 0, null);
    insertUser.run('Dr. Rajesh Sharma', 'faculty.cse@rietjaipur.ac.in', '9829011223', hashPassword('RietFaculty@2026'), 'faculty', 'computer-science-engineering', 'EMP-CSE-014', 0, 0, null);
    insertUser.run('Aarav Shekhawat', 'aarav.cse23@rietjaipur.ac.in', '9828123456', hashPassword('RietStudent@2026'), 'student', 'computer-science-engineering', '23ERICS014', 8.45, 0, 2027);
    insertUser.run('Priya Rathore', 'priya.aids23@rietjaipur.ac.in', '9828654321', hashPassword('RietStudent@2026'), 'student', 'artificial-intelligence-data-science', '23ERIAI022', 7.92, 1, 2027);

    // 2. Seed RIET Jaipur Departments (fixing original site's AI&DS broken link bug)
    const insertDept = db.prepare(`
      INSERT INTO departments (slug, name, short_code, level, hod_name, hod_email, established_year, intake_capacity, lab_count, faculty_count, summary, key_labs_json, highlights_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const departments = [
      [
        'computer-science-engineering',
        'Department of Computer Science & Engineering',
        'CSE',
        'Engineering',
        'Dr. Rajesh Sharma',
        'hod.cse@rietjaipur.ac.in',
        2000,
        180,
        9,
        24,
        'Flagship NBA-accredited curriculum heritage focusing on Distributed Systems, Cloud Computing, Full-Stack Engineering, and Competitive Programming.',
        ['Cloud & DevOps Center', 'Algorithms & Systems Lab', 'DBMS & Enterprise Computing Lab', 'Open Source Innovation Lab'],
        ['RTU Merit Rankers in 2023–25', '72 LPA Highest Global Placement Alumni Benchmark', 'Annual Hackathon & ICCCT Research Track']
      ],
      [
        'artificial-intelligence-data-science',
        'Department of Artificial Intelligence & Data Science',
        'AI & DS',
        'Computing & Design',
        'Dr. MeenakshiPareek',
        'hod.aids@rietjaipur.ac.in',
        2021,
        120,
        6,
        14,
        'Dedicated department for Deep Learning, Generative AI, Computer Vision, MLOps, and Big Data Analytics with GPU compute clusters.',
        ['NVIDIA GPU Deep Learning Lab', 'Big Data & Hadoop Analytics Lab', 'Robotics & Vision Studio'],
        ['Dedicated GPU Workstation Cluster', 'Industry MoUs for Applied ML Capstone Projects']
      ],
      [
        'cyber-security',
        'Department of Cyber Security',
        'CYBER',
        'Computing & Design',
        'Prof. Vikramaditya Joshi',
        'hod.cyber@rietjaipur.ac.in',
        2022,
        60,
        5,
        10,
        'Hands-on training in Ethical Hacking, Network Defense, Digital Forensics, Cryptography, and Cloud Security Operations (SOC).',
        ['SOC & Penetration Testing Lab', 'Network Forensics Lab', 'Cryptography & Blockchain Lab'],
        ['Live CTF Arena & Cyber Defense Cell', 'EC-Council & NASSCOM Aligned Electives']
      ],
      [
        'computer-science-design',
        'Department of Computer Science & Design',
        'CSD',
        'Computing & Design',
        'Prof. Ananya Kulkarni',
        'hod.csd@rietjaipur.ac.in',
        2022,
        60,
        5,
        9,
        'Blends software engineering rigor with Human-Computer Interaction (HCI), UI/UX Prototyping, AR/VR, and Digital Product Design.',
        ['UX Research & Figma Studio', 'AR/VR & Interactive Media Lab', 'Game Engine Lab'],
        ['Design Thinking & Product Portfolio Track', 'Cross-Disciplinary Startup Incubation']
      ],
      [
        'internet-of-things',
        'Department of Internet of Things',
        'IoT',
        'Computing & Design',
        'Dr. Arvind Mathur',
        'hod.iot@rietjaipur.ac.in',
        2022,
        60,
        5,
        9,
        'Focuses on Embedded Linux, Edge AI, Smart Grid Telemetry, Industrial IoT (IIoT), and LPWAN sensor networks.',
        ['Edge IoT & Embedded Sensors Lab', 'Smart Campus Telemetry Lab', 'ARM & RISC-V Prototyping Lab'],
        ['AICTE-ISTE Microgrid Integration Projects', 'Live Smart Campus Sensor Testbed']
      ],
      [
        'information-technology',
        'Department of Information Technology',
        'IT',
        'Engineering',
        'Prof. Neha Choudhary',
        'hod.it@rietjaipur.ac.in',
        2000,
        60,
        6,
        12,
        'Specializes in Enterprise Web Platforms, Software Quality Engineering, Cloud Microservices, and IT Governance.',
        ['Enterprise Software Engineering Lab', 'Mobile App & Cloud Lab', 'Database Administration Lab'],
        ['90%+ Placement Readiness Bootcamp', 'Active CSI & ACM Student Chapter']
      ],
      [
        'electronics-communication-engineering',
        'Department of Electronics & Communication Engineering',
        'ECE',
        'Engineering',
        'Dr. Pankaj Goyal',
        'hod.ece@rietjaipur.ac.in',
        2000,
        60,
        7,
        14,
        'Core strength in VLSI Design (Verilog/SystemVerilog), Embedded Systems, 5G RF Communication, and Signal Processing.',
        ['VLSI & Truechip Design Lab', 'Optical & Microwave Communication Lab', 'Microprocessor & DSP Lab'],
        ['Truechip Semiconductor Training Tie-up', 'M.Tech VLSI & Digital Communication Research']
      ],
      [
        'electrical-engineering',
        'Department of Electrical Engineering',
        'EE',
        'Engineering',
        'Dr. Surendra Singh',
        'hod.ee@rietjaipur.ac.in',
        2000,
        60,
        7,
        13,
        'Ranked #1 in RTU Ranking for Electrical Engineering (as featured by RIET); centers on Power Systems, Microgrids, Solar PV, and EV Drives.',
        ['Smart Microgrid & Solar PV Lab', 'High Voltage & Power Systems Lab', 'Control & Automation Lab'],
        ['Ranked #1 in RTU Electrical Engineering', 'AICTE-ISTE Sponsored Microgrid FDP Host']
      ],
      [
        'mechanical-engineering',
        'Department of Mechanical Engineering',
        'ME',
        'Engineering',
        'Dr. Rohitashva Garg',
        'hod.me@rietjaipur.ac.in',
        2000,
        60,
        8,
        15,
        'Industry-aligned CAD/CAM, 3D Additive Manufacturing, Thermal Engineering, Mechatronics, and Industrial Automation.',
        ['3D Printing & Rapid Prototyping Lab', 'CAD/CAM & SolidWorks Lab', 'IC Engines & Thermal Lab'],
        ['Live IC Engine & Automotive Workshops', 'Daikin & Asahi India Core Placements']
      ],
      [
        'civil-engineering',
        'Department of Civil Engineering',
        'CE',
        'Engineering',
        'Dr. A. K. Dwivedi',
        'hod.ce@rietjaipur.ac.in',
        2006,
        60,
        7,
        12,
        'Smart city infrastructure, sustainable concrete technology, GIS/Remote Sensing, and highway & structural engineering.',
        ['Structural Testing & Concrete Lab', 'Geotechnical & Survey Lab', 'GIS & AutoCAD Civil Lab'],
        ['Road Safety & Highway Design Seminars', 'Pinnacle Infotech BIM Collaboration']
      ],
      [
        'management-studies',
        'School of Business Management (MBA & BBA)',
        'MBA',
        'Management & Arch',
        'Dr. Garima Saxena',
        'hod.mba@rietjaipur.ac.in',
        2006,
        120,
        3,
        12,
        'Offers MBA (Finance, Marketing, HRM, IT) and BBA with live corporate case studies, FinTech analytics, and industry tours.',
        ['Business Analytics & Tally Lab', 'Management Communication Studio', 'Entrepreneurship Development (ED) Cell'],
        ['RMAT Counselling Code 278', 'Annual Management Capacity Workshops']
      ],
      [
        'computer-applications',
        'Department of Computer Applications (MCA & BCA)',
        'MCA',
        'Management & Arch',
        'Prof. Sandeep Bhardwaj',
        'hod.mca@rietjaipur.ac.in',
        2001,
        120,
        4,
        11,
        'RTU-affiliated 2-year MCA (RMCAAP Code 225) and BCA programs focused on enterprise Java, Python, Cloud, and Web stacks.',
        ['MCA Full-Stack Lab', 'Python & Data Visualization Lab'],
        ['RMCAAP Code 225', 'Dedicated Software Placement Bootcamps']
      ],
      [
        'architecture-planning',
        'School of Architecture (B.Arch)',
        'ARCH',
        'Management & Arch',
        'Ar. Kavita Jain',
        'hod.arch@rietjaipur.ac.in',
        2013,
        40,
        4,
        8,
        'Council of Architecture & RTU-aligned 5-year B.Arch studio curriculum celebrating Rajasthani heritage and sustainable urbanism.',
        ['Architectural Design Studio', 'Climatology & Material Museum', 'BIM & Revit Lab'],
        ['COA Compliant Studio Ratios', 'Jaipur Urban Heritage Documentation Projects']
      ]
    ];

    for (const d of departments) {
      insertDept.run(d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], d[8], d[9], d[10], JSON.stringify(d[11]), JSON.stringify(d[12]));
    }

    // 3. Seed Faculty Members
    const insertFac = db.prepare(`
      INSERT INTO faculty_members (department_slug, name, designation, qualification, specialization, experience_years, email)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const facultySeed = [
      ['computer-science-engineering', 'Dr. Rajesh Sharma', 'Professor & HOD', 'Ph.D (CSE), M.Tech', 'Distributed Systems & Cloud Security', 19, 'hod.cse@rietjaipur.ac.in'],
      ['computer-science-engineering', 'Dr. Pooja Verma', 'Associate Professor', 'Ph.D, M.Tech (CSE)', 'Compiler Design & Machine Learning', 14, 'pooja.verma@rietjaipur.ac.in'],
      ['computer-science-engineering', 'Prof. Manish Tiwari', 'Assistant Professor', 'M.Tech (Software Engg)', 'Full-Stack Web & Microservices', 9, 'manish.tiwari@rietjaipur.ac.in'],
      ['artificial-intelligence-data-science', 'Dr. Meenakshi Pareek', 'Professor & HOD', 'Ph.D (AI)', 'Computer Vision & Generative AI', 16, 'hod.aids@rietjaipur.ac.in'],
      ['cyber-security', 'Prof. Vikramaditya Joshi', 'Associate Professor & HOD', 'M.Tech, CEH, CISSP', 'Network Security & Digital Forensics', 13, 'hod.cyber@rietjaipur.ac.in'],
      ['electronics-communication-engineering', 'Dr. Pankaj Goyal', 'Academic Director & Professor', 'Ph.D (ECE)', 'VLSI & Low Power Systems', 22, 'hod.ece@rietjaipur.ac.in'],
      ['electrical-engineering', 'Dr. Surendra Singh', 'Professor & HOD', 'Ph.D (Power Systems)', 'Microgrids & Solar PV Integration', 18, 'hod.ee@rietjaipur.ac.in'],
      ['mechanical-engineering', 'Dr. Rohitashva Garg', 'Professor & HOD', 'Ph.D (Mechanical)', 'Additive Manufacturing & Thermal Engg', 17, 'hod.me@rietjaipur.ac.in'],
      ['civil-engineering', 'Dr. A. K. Dwivedi', 'Professor & HOD', 'Ph.D (Civil)', 'Construction Management & Structural Engg', 21, 'hod.ce@rietjaipur.ac.in'],
      ['management-studies', 'Dr. Garima Saxena', 'Professor & HOD', 'Ph.D, MBA', 'Financial Analytics & Strategic HR', 15, 'hod.mba@rietjaipur.ac.in']
    ];
    for (const f of facultySeed) insertFac.run(...f);

    // 4. Seed Programs
    const insertProg = db.prepare(`
      INSERT INTO programs (code, name, degree_level, department_slug, duration_years, annual_tuition_inr, development_fee_inr, exam_fee_inr, intake, counselling_code, entrance_exams, eligibility)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const programs = [
      ['BTECH-CSE', 'B.Tech in Computer Science & Engineering', 'UG', 'computer-science-engineering', 4, 89500, 12500, 4500, 180, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate, 40% reserved)'],
      ['BTECH-AIDS', 'B.Tech in Artificial Intelligence & Data Science', 'UG', 'artificial-intelligence-data-science', 4, 92500, 12500, 4500, 120, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-CYBER', 'B.Tech in Cyber Security', 'UG', 'cyber-security', 4, 92500, 12500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-CSD', 'B.Tech in Computer Science & Design', 'UG', 'computer-science-design', 4, 89500, 12500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-IOT', 'B.Tech in Internet of Things', 'UG', 'internet-of-things', 4, 89500, 12500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-ECE', 'B.Tech in Electronics & Communication Engineering', 'UG', 'electronics-communication-engineering', 4, 85000, 11500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-EE', 'B.Tech in Electrical Engineering', 'UG', 'electrical-engineering', 4, 85000, 11500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-ME', 'B.Tech in Mechanical Engineering', 'UG', 'mechanical-engineering', 4, 85000, 11500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-CE', 'B.Tech in Civil Engineering', 'UG', 'civil-engineering', 4, 85000, 11500, 4500, 60, 'REAP 1025', 'JEE Main / REAP Merit', '10+2 with Physics & Mathematics (min 45% aggregate)'],
      ['BTECH-LE', 'B.Tech II Year (Lateral Entry)', 'UG', 'computer-science-engineering', 3, 85000, 11500, 4500, 60, 'LATERAL-1025', 'LEEP / Diploma Merit', '3-Year Engineering Diploma or B.Sc (Maths) with min 45%'],
      ['BARCH', 'Bachelor of Architecture (B.Arch)', 'UG', 'architecture-planning', 5, 98000, 14000, 5000, 40, 'REAP 1025', 'NATA / JEE Paper-2', '10+2 with PCM (min 50%) + valid NATA score'],
      ['BCA', 'Bachelor of Computer Applications (BCA)', 'UG', 'computer-applications', 3, 54000, 7500, 3500, 60, 'DIRECT-RIET', 'Class 12 Merit', '10+2 in any stream with min 45% aggregate'],
      ['BBA', 'Bachelor of Business Administration (BBA)', 'UG', 'management-studies', 3, 54000, 7500, 3500, 60, 'DIRECT-RIET', 'Class 12 Merit', '10+2 in any stream with min 45% aggregate'],
      ['MTECH-CS', 'M.Tech (CS / SE / VLSI / Power Systems / Production)', 'PG', 'computer-science-engineering', 2, 78000, 10000, 4500, 54, 'CAM 1025', 'GATE / CAM Counselling', 'B.E./B.Tech in relevant discipline with min 55%'],
      ['MBA', 'Master of Business Administration (MBA)', 'PG', 'management-studies', 2, 76000, 10000, 4500, 60, 'RMAT 278', 'CMAT / RMAT', 'Graduation in any discipline with min 50% (45% reserved)'],
      ['MCA', 'Master of Computer Applications (MCA)', 'PG', 'computer-applications', 2, 74000, 9500, 4500, 60, 'RMCAAP 225', 'NIMCET / RMCAAP', 'BCA / B.Sc IT / Graduation with Mathematics at 10+2 or UG'],
      ['PHD-ENG', 'Ph.D (CSE / ECE / EEE Research Track)', 'Doctoral', 'computer-science-engineering', 3, 65000, 8000, 5000, 18, 'RTU-DAT', 'RTU Doctoral Admission Test / GATE / NET', 'Master degree in relevant engineering branch with min 55%']
    ];
    for (const p of programs) insertProg.run(...p);

    // 5. Seed Academic Resources (Lab Manuals, Calendars, Statutory Approvals)
    const insertRes = db.prepare(`
      INSERT INTO academic_resources (title, category, department_slug, semester, session_year, file_url, description, published_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const resources = [
      ['AICTE Extension of Approval (EOA) Report 2025–26', 'Statutory Approval', null, 'All', '2025-26', 'https://www.rietjaipur.ac.in/wp-content/uploads/2025/05/AICTE-EOA-Report-2025-26.pdf', 'Official AICTE statutory approval for Engineering, Management, MCA, BBA, and BCA intakes.', 'Registrar Office'],
      ['RTU Kota EOAA Approval (B.Tech, M.Tech, MBA, MCA, BBA, BCA)', 'Statutory Approval', null, 'All', '2025-26', 'https://www.rietjaipur.ac.in/wp-content/uploads/2026/01/RTU-EOA-BTECH-MTECH-MBA-MCA-BBA-BCA-2025-26.pdf', 'Rajasthan Technical University Kota affiliation extension order for 2025–26.', 'Registrar Office'],
      ['RIET Institutional Policy & Anti-Ragging Code', 'Statutory Approval', null, 'All', '2025-26', 'https://www.rietjaipur.ac.in/wp-content/uploads/2024/05/COLLEGE-POLICY_compressed.pdf', 'Comprehensive campus conduct, academic integrity, and AICTE anti-ragging compliance policy.', 'Principal Office'],
      ['RTU Academic Calendar 2026–27 (Odd & Even Semesters)', 'Academic Calendar', null, 'All', '2026-27', '#academic-calendar-2026-27', 'Semester commencement, mid-term tests, practical examinations, and RTU end-sem dates.', 'Dean Academics'],
      ['Data Structures & Algorithms Lab Manual (3CS4-21)', 'Lab Manual', 'computer-science-engineering', 'Sem III', '2026-27', '#lab-dsa-3cs4', '12 structured C/C++ experiments covering trees, graphs, dynamic programming, and complexity analysis.', 'Dr. Rajesh Sharma'],
      ['Deep Learning & Neural Networks Lab Manual', 'Lab Manual', 'artificial-intelligence-data-science', 'Sem V', '2026-27', '#lab-dl-5ai4', 'PyTorch & TensorFlow labs covering CNNs, Transformers, and fine-tuning workflows.', 'Dr. Meenakshi Pareek'],
      ['Ethical Hacking & Network Defense Lab Manual', 'Lab Manual', 'cyber-security', 'Sem VI', '2026-27', '#lab-sec-6cy4', 'Packet inspection, OWASP Top-10 security labs, and defensive SIEM log analysis.', 'Prof. Vikramaditya Joshi'],
      ['VLSI System Design using Verilog HDL Manual', 'Lab Manual', 'electronics-communication-engineering', 'Sem VI', '2026-27', '#lab-vlsi-6ec4', 'RTL modeling, testbench simulation, and FPGA synthesis exercises.', 'Dr. Pankaj Goyal']
    ];
    for (const r of resources) insertRes.run(...r);

    // 6. Seed Placement Drives
    const insertDrive = db.prepare(`
      INSERT INTO placement_drives (company_name, role_title, sector, package_lpa, location, drive_date, application_deadline, eligible_branches_json, min_cgpa, max_backlogs, selection_process, description, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const drives = [
      ['Infosys Ltd.', 'Specialist Programmer & Systems Engineer', 'IT Services & Consulting', 9.5, 'Bengaluru / Pune / Jaipur', '2026-12-22', '2026-12-18', ['computer-science-engineering', 'artificial-intelligence-data-science', 'information-technology', 'cyber-security', 'electronics-communication-engineering'], 7.0, 0, 'Online Coding Assessment -> Technical Interview -> HR Round', 'Campus hiring drive for 2027 graduating batch across core software and AI engineering tracks.', 'open', 2],
      ['Truechip Solutions', 'VLSI Design & Verification Engineer', 'Semiconductor / EDA', 11.2, 'Noida / Jaipur', '2026-12-28', '2026-12-23', ['electronics-communication-engineering', 'electrical-engineering', 'internet-of-things'], 7.2, 0, 'Digital Logic & Verilog Test -> 2 Technical Rounds -> HR', 'Exclusive semiconductor verification drive for ECE, EE, and IoT final-year scholars.', 'open', 2],
      ['Synoriq R&D', 'Full-Stack Product Engineer', 'FinTech SaaS', 8.4, 'Jaipur', '2027-01-08', '2027-01-03', ['computer-science-engineering', 'information-technology', 'computer-science-design', 'computer-applications'], 6.5, 1, 'System Design & DSA Coding -> Live Pair Programming -> Founders Round', 'Jaipur-headquartered FinTech product team hiring full-stack TypeScript/Node engineers.', 'open', 2],
      ['Daikin Airconditioning India', 'Graduate Engineer Trainee (GET)', 'Core Manufacturing', 6.8, 'Neemrana / Gurugram', '2027-01-15', '2027-01-10', ['mechanical-engineering', 'electrical-engineering'], 6.5, 0, 'Aptitude + Core Thermal/Electrical Test -> Panel Interview', 'Core manufacturing leadership track for Mechanical and Electrical graduates.', 'upcoming', 2],
      ['Pinnacle Infotech', 'BIM & Structural Automation Engineer', 'AEC Technology', 6.2, 'Jaipur / Kolkata', '2027-01-20', '2027-01-14', ['civil-engineering', 'architecture-planning', 'mechanical-engineering'], 6.0, 1, 'AutoCAD/Revit Skill Screening -> Technical Interview', 'Global BIM engineering workflows for Civil, Architecture, and Mechanical students.', 'open', 2]
    ];
    for (const dr of drives) {
      insertDrive.run(dr[0], dr[1], dr[2], dr[3], dr[4], dr[5], dr[6], JSON.stringify(dr[7]), dr[8], dr[9], dr[10], dr[11], dr[12], dr[13]);
    }

    // 7. Seed Notices & Circulars
    const insertNotice = db.prepare(`
      INSERT INTO notices (title, category, summary, body, reference_no, attachment_label, attachment_url, is_pinned, published_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const notices = [
      ['REAP 2026–27 Admissions & AICTE Tuition Fee Waiver (TFW) Counselling Open (Code: 1025)', 'Admission', 'Online applications and scholarship verification are open for B.Tech, M.Tech (CAM:1025), MCA (RMCAAP:225), and MBA (RMAT:278).', 'Candidates seeking admission under REAP Code 1025, CAM 1025, RMCAAP 225, or RMAT 278 can submit their digital application directly via the Admissions portal. Merit scholarships and AICTE TFW seats are allocated strictly on rank and verified family income certificates.', 'RIET/ADM/2026/041', 'AICTE EOA 2025-26 PDF', 'https://www.rietjaipur.ac.in/wp-content/uploads/2025/05/AICTE-EOA-Report-2025-26.pdf', 1, 'Admissions Cell'],
      ['RTU End-Semester Theory & Practical Examination Schedule — Odd Sem 2026', 'Examination', 'RTU Kota examination form submission and practical viva dates notified for all B.Tech, MBA, and MCA students.', 'All regular and back-paper students must verify their RTU roll numbers and clear semester fee dues before the exam form lock date. Degree registration applicants for graduated batches can submit online verification requests in the Degree Portal.', 'RIET/EXAM/2026/118', 'RTU EOAA Order PDF', 'https://www.rietjaipur.ac.in/wp-content/uploads/2026/01/RTU-EOA-BTECH-MTECH-MBA-MCA-BBA-BCA-2025-26.pdf', 1, 'Controller of Examinations'],
      ['Infosys & Truechip Campus Placement Drive Registration Live', 'Placement', 'Eligible final-year scholars with CGPA >= 7.0 can apply directly through the Training & Placement Portal.', 'Pre-placement talks will be held in the Main Auditorium (Block A). Automated eligibility checks verify branch, CGPA, and active backlog constraints upon application.', 'RIET/TPO/2026/089', null, null, 1, 'Training & Placement Cell'],
      ['XVI Convocation & RTU Degree Registration Window Open', 'Academic', 'Pass-out students from B.Tech, M.Tech, MBA, and MCA batches must complete Hindi name and marksheet verification online.', 'To avoid spelling discrepancies on printed RTU degrees, alumni must submit their Hindi transliteration and provisional marksheet reference through the Degree Registration tab.', 'RIET/REG/2026/032', null, null, 0, 'Academic Registrar'],
      ['AICTE Compliance: Online Grievance Redressal & ICC Portal Activated', 'Approval/RTU', 'Students, parents, and staff can lodge confidential or tracked grievances with 7-day committee SLA.', 'In compliance with AICTE Redressal of Grievance of Students Regulations, all complaints receive an instant ticket ID for transparent committee review.', 'RIET/GRV/2026/007', 'College Policy PDF', 'https://www.rietjaipur.ac.in/wp-content/uploads/2024/05/COLLEGE-POLICY_compressed.pdf', 0, 'Grievance Redressal Committee']
    ];
    for (const n of notices) insertNotice.run(...n);

    // 8. Seed Campus Events
    const insertEvent = db.prepare(`
      INSERT INTO campus_events (title, category, event_date, venue, organizer, capacity, description, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const events = [
      ['ICCCT International Conference on Communication & Computational Technologies', 'Conference', '2027-01-24', 'RIET Convention Auditorium, Bhankrota', 'Dept. of CSE & ECE', 280, 'Annual flagship international conference featuring keynote speakers from industry and IEEE/Springer research paper tracks.', 'upcoming'],
      ['RIET National Smart Campus Hackathon 2026', 'Hackathon', '2026-12-20', 'Innovation & AI Center, Block B', 'Dept. of AI & DS & Cyber Security', 160, '24-hour coding & hardware prototyping sprint solving campus sustainability, FinTech, and Edge-AI challenges.', 'upcoming'],
      ['VLSI Design & Semiconductor Verification Bootcamp (with Truechip)', 'Workshop', '2026-12-27', 'VLSI & Embedded Lab, Block C', 'Dept. of ECE', 90, 'Hands-on Verilog/SystemVerilog simulation workshop led by industry verification architects.', 'upcoming'],
      ['Prarambh & Carnival Cultural-Tech Fest 2027', 'Cultural & Sports', '2027-02-12', 'RIET Central Lawn & Sports Complex', 'Student Council & Sports Cell', 500, 'Annual inter-college robotics, esports, cricket league, cultural nights, and startup expo.', 'upcoming']
    ];
    for (const ev of events) insertEvent.run(...ev);

    // 9. Seed Sample Operational Records (Admissions, Fee, Degree, Grievance, Feedback)
    db.prepare(`
      INSERT INTO admission_applications (application_code, user_id, applicant_name, father_name, dob, gender, category, nationality, state, city, phone, email, program_code, branch_pref_1, branch_pref_2, tenth_percent, twelfth_or_grad_percent, entrance_exam, entrance_rank_or_score, tfw_requested, scholarship_tier, estimated_annual_fee_inr, status, admin_remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('RIET-APP-2026-1001', null, 'Rohan Choudhary', 'Mahendra Choudhary', '2008-05-14', 'Male', 'OBC-NCL', 'India', 'Rajasthan', 'Jaipur', '9829554411', 'rohan.c@example.com', 'BTECH-CSE', 'CSE', 'AI & DS', 91.4, 89.2, 'JEE Main', '88.5 Percentile', 0, 'Merit Scholarship (20% Tuition Waiver)', 88600, 'shortlisted', 'Eligible for Merit Tier-2 tuition waiver under REAP 1025.');

    db.prepare(`
      INSERT INTO fee_submissions (ref_code, receipt_number, student_name, roll_or_app_no, program_code, semester, fee_category, amount_inr, payment_mode, utr_number, payment_date, email, phone, status, verifier_remarks, verified_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('RIET-PAY-2026-4401', 'RCPT-2026-8812', 'Aarav Shekhawat', '23ERICS014', 'BTECH-CSE', 'Sem VII', 'Tuition Fee', 53250, 'UPI', 'UTR634289104512', '2026-12-01', 'aarav.cse23@rietjaipur.ac.in', '9828123456', 'verified', 'Verified against ICICI Bank Bhankrota statement.', '2026-12-02T10:30:00Z');

    db.prepare(`
      INSERT INTO degree_registrations (registration_code, student_name, name_in_hindi, father_name, roll_number, enrollment_no, passing_year, course, branch, division, marks_obtained, mobile, email, occupation, address, marksheet_ref, status, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('RIET-DEG-2026-210', 'Ankit Sharma', 'अंकित शर्मा', 'Ramesh Sharma', '20ERICS009', '20E1RICS009', 2024, 'B.Tech', 'Computer Science & Engineering', 'First Division with Honours', '8.62 CGPA', '9829001122', 'ankit.20@example.com', 'Software Engineer at Infosys', 'Vaishali Nagar, Jaipur', 'RTU-SEM8-20ERICS009.pdf', 'ready_for_convocation', 'Degree verified by RTU Kota & ready for XV Convocation collection.');

    db.prepare(`
      INSERT INTO grievances (ticket_code, complainant_name, complainant_role, email, phone, roll_or_emp_id, category, subject, description, is_confidential, priority, status, sla_due_date, committee_notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('GRV-2026-7721', 'Priya Rathore', 'Student', 'priya.aids23@rietjaipur.ac.in', '9828654321', '23ERIAI022', 'Infrastructure', 'GPU Lab Workstation Cooling Maintenance', 'Two workstations in AI & DS Lab 2 require thermal fan servicing before project evaluations.', 0, 'normal', 'investigating', '2026-12-15', 'System maintenance team assigned; replacement fans scheduled.');

    db.prepare(`
      INSERT INTO feedback_entries (respondent_name, respondent_email, occupation, department_slug, teaching_rating, labs_rating, placements_rating, campus_rating, subject, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('Aarav Shekhawat', 'aarav.cse23@rietjaipur.ac.in', 'Student', 'computer-science-engineering', 5, 5, 4, 5, 'Placement Bootcamp & Cloud Lab Feedback', 'Mock coding interviews and cloud container labs significantly improved placement readiness.');

    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Allow standalone CLI execution: `node server/core/seed.js`
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = getDb();
  const seeded = seedIfEmpty(db);
  console.log(seeded ? 'RIET Jaipur database seeded successfully.' : 'Database already contains data.');
}
