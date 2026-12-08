ALTER TABLE booking_reservations ADD COLUMN source_bookly_appointment_id BIGINT UNIQUE;
ALTER TABLE staff_time_off ADD COLUMN metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE staff_weekly_hours ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE staff_weekly_hours ADD COLUMN metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE staff_weekly_hours ADD COLUMN ends_next_day BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE staff_weekly_hours DROP CONSTRAINT IF EXISTS staff_weekly_hours_check;
ALTER TABLE staff_weekly_hours ADD CONSTRAINT staff_weekly_hours_valid_window CHECK (ends_at > starts_at OR ends_next_day);

CREATE TABLE staff_schedule_breaks (
  id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES studio_staff(id),
  staff_weekly_hours_id TEXT NOT NULL REFERENCES staff_weekly_hours(id),
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  starts_at TIME NOT NULL,
  ends_at TIME NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  CHECK (ends_at > starts_at),
  UNIQUE (staff_weekly_hours_id, starts_at, ends_at)
);

CREATE TABLE legacy_appointment_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  raw JSONB NOT NULL,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE legacy_customer_appointment_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  source_appointment_id BIGINT,
  source_customer_id BIGINT,
  source_payment_id BIGINT,
  source_order_id BIGINT,
  raw JSONB NOT NULL,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE legacy_order_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  raw JSONB NOT NULL,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE legacy_series_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  raw JSONB NOT NULL,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE legacy_customer_archive ADD COLUMN raw JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE legacy_payment_archive ADD COLUMN raw JSONB NOT NULL DEFAULT '{}'::jsonb;
