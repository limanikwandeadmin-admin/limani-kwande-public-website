-- Create a Cloudflare D1 database and execute this schema.
CREATE TABLE IF NOT EXISTS membership_applications (
 id INTEGER PRIMARY KEY AUTOINCREMENT, reference TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL, date_of_birth TEXT, phone TEXT NOT NULL, email TEXT,
 community TEXT NOT NULL, other_community TEXT, category TEXT NOT NULL,
 fee_preference TEXT, interests_json TEXT NOT NULL DEFAULT '[]', skills TEXT,
 consent INTEGER NOT NULL CHECK(consent = 1), status TEXT NOT NULL DEFAULT 'Pending',
 admin_notes TEXT, membership_number TEXT, created_at TEXT NOT NULL, reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_membership_status ON membership_applications(status);
CREATE INDEX IF NOT EXISTS idx_membership_created ON membership_applications(created_at);
