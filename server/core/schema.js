/**
 * Applies the full relational schema for the RIET Jaipur Campus Platform.
 */
export function applySchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'tpo', 'admin')),
      department_slug TEXT,
      roll_number TEXT,
      cgpa REAL DEFAULT 0,
      active_backlogs INTEGER DEFAULT 0,
      passing_year INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_code TEXT NOT NULL,
      level TEXT NOT NULL CHECK (level IN ('Engineering', 'Computing & Design', 'Management & Arch', 'Sciences')),
      hod_name TEXT NOT NULL,
      hod_email TEXT NOT NULL,
      established_year INTEGER NOT NULL,
      intake_capacity INTEGER NOT NULL,
      lab_count INTEGER NOT NULL,
      faculty_count INTEGER NOT NULL,
      summary TEXT NOT NULL,
      key_labs_json TEXT NOT NULL,
      highlights_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faculty_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      department_slug TEXT NOT NULL,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      qualification TEXT NOT NULL,
      specialization TEXT NOT NULL,
      experience_years INTEGER NOT NULL,
      email TEXT NOT NULL,
      FOREIGN KEY (department_slug) REFERENCES departments(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      degree_level TEXT NOT NULL CHECK (degree_level IN ('UG', 'PG', 'Doctoral')),
      department_slug TEXT NOT NULL,
      duration_years REAL NOT NULL,
      annual_tuition_inr INTEGER NOT NULL,
      development_fee_inr INTEGER NOT NULL,
      exam_fee_inr INTEGER NOT NULL,
      intake INTEGER NOT NULL,
      counselling_code TEXT NOT NULL,
      entrance_exams TEXT NOT NULL,
      eligibility TEXT NOT NULL,
      FOREIGN KEY (department_slug) REFERENCES departments(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS academic_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Lab Manual', 'Academic Calendar', 'Holiday Calendar', 'Statutory Approval', 'Syllabus', 'Newsletter')),
      department_slug TEXT,
      semester TEXT,
      session_year TEXT NOT NULL,
      file_url TEXT NOT NULL,
      description TEXT NOT NULL,
      published_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admission_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      nationality TEXT NOT NULL,
      state TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      qualification TEXT NOT NULL,
      course TEXT NOT NULL,
      branch_preference TEXT NOT NULL,
      entrance_exam TEXT,
      entrance_score TEXT,
      heard_from TEXT NOT NULL,
      preferred_callback_date TEXT,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'counselled', 'converted', 'closed')),
      counsellor_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admission_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      application_code TEXT NOT NULL UNIQUE,
      user_id INTEGER,
      applicant_name TEXT NOT NULL,
      father_name TEXT NOT NULL,
      dob TEXT NOT NULL,
      gender TEXT NOT NULL,
      category TEXT NOT NULL,
      nationality TEXT NOT NULL DEFAULT 'India',
      state TEXT NOT NULL,
      city TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      program_code TEXT NOT NULL,
      branch_pref_1 TEXT NOT NULL,
      branch_pref_2 TEXT,
      tenth_percent REAL NOT NULL,
      twelfth_or_grad_percent REAL NOT NULL,
      entrance_exam TEXT NOT NULL,
      entrance_rank_or_score TEXT NOT NULL,
      tfw_requested INTEGER NOT NULL DEFAULT 0,
      scholarship_tier TEXT NOT NULL,
      estimated_annual_fee_inr INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'shortlisted', 'seat_allotted', 'enrolled', 'waitlisted', 'rejected')),
      admin_remarks TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS placement_drives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      role_title TEXT NOT NULL,
      sector TEXT NOT NULL,
      package_lpa REAL NOT NULL,
      location TEXT NOT NULL,
      drive_date TEXT NOT NULL,
      application_deadline TEXT NOT NULL,
      eligible_branches_json TEXT NOT NULL,
      min_cgpa REAL NOT NULL DEFAULT 6.0,
      max_backlogs INTEGER NOT NULL DEFAULT 0,
      selection_process TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('upcoming', 'open', 'closed', 'completed')),
      created_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS placement_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      drive_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      student_name TEXT NOT NULL,
      roll_number TEXT NOT NULL,
      department_slug TEXT NOT NULL,
      cgpa REAL NOT NULL,
      active_backlogs INTEGER NOT NULL,
      resume_link TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'interviewing', 'offered', 'rejected')),
      applied_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (drive_id, user_id),
      FOREIGN KEY (drive_id) REFERENCES placement_drives(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recruiter_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      inquiry_code TEXT NOT NULL UNIQUE,
      company_name TEXT NOT NULL,
      hr_name TEXT NOT NULL,
      hr_email TEXT NOT NULL,
      hr_phone TEXT NOT NULL,
      target_roles TEXT NOT NULL,
      target_branches TEXT NOT NULL,
      estimated_hires INTEGER NOT NULL,
      ctc_range TEXT NOT NULL,
      preferred_month TEXT NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'completed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Academic', 'Examination', 'Placement', 'Admission', 'Approval/RTU', 'Scholarship')),
      summary TEXT NOT NULL,
      body TEXT NOT NULL,
      reference_no TEXT NOT NULL,
      attachment_label TEXT,
      attachment_url TEXT,
      is_pinned INTEGER NOT NULL DEFAULT 0,
      published_by TEXT NOT NULL,
      published_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS campus_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Conference', 'Hackathon', 'Workshop', 'Cultural & Sports', 'Placement Fair', 'FDP')),
      event_date TEXT NOT NULL,
      venue TEXT NOT NULL,
      organizer TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS event_rsvps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      pass_code TEXT NOT NULL UNIQUE,
      attendee_name TEXT NOT NULL,
      attendee_email TEXT NOT NULL,
      attendee_phone TEXT NOT NULL,
      affiliation TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (event_id, attendee_email),
      FOREIGN KEY (event_id) REFERENCES campus_events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fee_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref_code TEXT NOT NULL UNIQUE,
      receipt_number TEXT,
      student_name TEXT NOT NULL,
      roll_or_app_no TEXT NOT NULL,
      program_code TEXT NOT NULL,
      semester TEXT NOT NULL,
      fee_category TEXT NOT NULL CHECK (fee_category IN ('Tuition Fee', 'Hostel Fee', 'Transport Fee', 'Exam Fee', 'Degree Fee')),
      amount_inr INTEGER NOT NULL,
      payment_mode TEXT NOT NULL CHECK (payment_mode IN ('UPI', 'NEFT', 'RTGS', 'IMPS', 'NetBanking')),
      utr_number TEXT NOT NULL UNIQUE,
      payment_date TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'verified', 'rejected')),
      verifier_remarks TEXT DEFAULT '',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS degree_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_code TEXT NOT NULL UNIQUE,
      student_name TEXT NOT NULL,
      name_in_hindi TEXT NOT NULL,
      father_name TEXT NOT NULL,
      roll_number TEXT NOT NULL UNIQUE,
      enrollment_no TEXT NOT NULL,
      passing_year INTEGER NOT NULL,
      course TEXT NOT NULL,
      branch TEXT NOT NULL,
      division TEXT NOT NULL,
      marks_obtained TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      occupation TEXT NOT NULL,
      address TEXT NOT NULL,
      marksheet_ref TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'verified_by_exam_cell', 'dispatched_to_rtu', 'ready_for_convocation', 'delivered')),
      remarks TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grievances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_code TEXT NOT NULL UNIQUE,
      complainant_name TEXT NOT NULL,
      complainant_role TEXT NOT NULL CHECK (complainant_role IN ('Student', 'Parent', 'Faculty', 'Staff')),
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      roll_or_emp_id TEXT,
      category TEXT NOT NULL CHECK (category IN ('Academic', 'Examination', 'Hostel & Mess', 'Anti-Ragging', 'ICC / Harassment', 'Fee & Scholarship', 'Infrastructure')),
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      is_confidential INTEGER NOT NULL DEFAULT 0,
      priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
      sla_due_date TEXT NOT NULL,
      committee_notes TEXT DEFAULT '',
      resolved_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS feedback_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      respondent_name TEXT NOT NULL,
      respondent_email TEXT NOT NULL,
      occupation TEXT NOT NULL CHECK (occupation IN ('Student', 'Faculty', 'Parent', 'Alumni')),
      department_slug TEXT,
      teaching_rating INTEGER NOT NULL CHECK (teaching_rating BETWEEN 1 AND 5),
      labs_rating INTEGER NOT NULL CHECK (labs_rating BETWEEN 1 AND 5),
      placements_rating INTEGER NOT NULL CHECK (placements_rating BETWEEN 1 AND 5),
      campus_rating INTEGER NOT NULL CHECK (campus_rating BETWEEN 1 AND 5),
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      channel TEXT NOT NULL CHECK (channel IN ('Admission', 'Placement', 'Media', 'Chairman Office', 'General')),
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'replied')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_email TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
