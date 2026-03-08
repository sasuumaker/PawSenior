export const SCHEMA_VERSION = 1

export const migrations: Record<number, string> = {
  1: `
    CREATE TABLE IF NOT EXISTS pets (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      species TEXT NOT NULL DEFAULT 'dog' CHECK(species IN ('dog', 'cat', 'other')),
      breed TEXT,
      birth_date TEXT,
      photo_uri TEXT,
      weight_unit TEXT NOT NULL DEFAULT 'kg' CHECK(weight_unit IN ('kg', 'lbs')),
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medications (
      id TEXT PRIMARY KEY NOT NULL,
      pet_id TEXT NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT NOT NULL DEFAULT 'daily',
      schedule_times TEXT NOT NULL DEFAULT '[]',
      start_date TEXT NOT NULL,
      end_date TEXT,
      notes TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS dose_logs (
      id TEXT PRIMARY KEY NOT NULL,
      medication_id TEXT NOT NULL REFERENCES medications(id) ON DELETE CASCADE,
      scheduled_time TEXT NOT NULL,
      actual_time TEXT,
      status TEXT NOT NULL DEFAULT 'taken' CHECK(status IN ('taken', 'skipped', 'missed')),
      administered_by TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS health_checks (
      id TEXT PRIMARY KEY NOT NULL,
      pet_id TEXT NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
      check_date TEXT NOT NULL,
      appetite INTEGER NOT NULL CHECK(appetite BETWEEN 1 AND 5),
      activity INTEGER NOT NULL CHECK(activity BETWEEN 1 AND 5),
      elimination INTEGER NOT NULL CHECK(elimination BETWEEN 1 AND 5),
      weight REAL,
      symptoms TEXT NOT NULL DEFAULT '[]',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(pet_id, check_date)
    );

    CREATE TABLE IF NOT EXISTS vet_visits (
      id TEXT PRIMARY KEY NOT NULL,
      pet_id TEXT NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
      visit_date TEXT NOT NULL,
      clinic_name TEXT,
      reason TEXT NOT NULL,
      diagnosis TEXT,
      cost REAL,
      next_visit_date TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_medications_pet_id ON medications(pet_id);
    CREATE INDEX IF NOT EXISTS idx_dose_logs_medication_id ON dose_logs(medication_id);
    CREATE INDEX IF NOT EXISTS idx_dose_logs_scheduled_time ON dose_logs(scheduled_time);
    CREATE INDEX IF NOT EXISTS idx_health_checks_pet_id ON health_checks(pet_id);
    CREATE INDEX IF NOT EXISTS idx_health_checks_check_date ON health_checks(check_date);
    CREATE INDEX IF NOT EXISTS idx_vet_visits_pet_id ON vet_visits(pet_id);
    CREATE INDEX IF NOT EXISTS idx_vet_visits_visit_date ON vet_visits(visit_date);
  `,
}
