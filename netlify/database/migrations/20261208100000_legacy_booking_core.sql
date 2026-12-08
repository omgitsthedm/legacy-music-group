-- Native Legacy booking/contact core. Catalog, hours and appointments are imported
-- separately from the private Bookly export; no customer data belongs in Git.
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE studio_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE studio_staff (
  id TEXT PRIMARY KEY,
  source_bookly_id BIGINT UNIQUE,
  display_name TEXT NOT NULL,
  email TEXT,
  image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE studio_services (
  id TEXT PRIMARY KEY,
  source_bookly_id BIGINT UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE staff_service_options (
  id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES studio_staff(id),
  service_id TEXT NOT NULL REFERENCES studio_services(id),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0 AND duration_minutes <= 1440),
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  currency CHAR(3) NOT NULL,
  label TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  source_bookly_staff_service_id BIGINT UNIQUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (staff_id, service_id, duration_minutes)
);

CREATE TABLE staff_weekly_hours (
  id TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES studio_staff(id),
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  starts_at TIME NOT NULL,
  ends_at TIME NOT NULL,
  CHECK (ends_at > starts_at),
  UNIQUE (staff_id, weekday, starts_at, ends_at)
);

CREATE TABLE staff_time_off (
  id TEXT PRIMARY KEY,
  staff_id TEXT REFERENCES studio_staff(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  source_bookly_id BIGINT UNIQUE,
  reason TEXT,
  CHECK (ends_at > starts_at)
);

CREATE TABLE booking_reservations (
  id UUID PRIMARY KEY,
  source_bookly_customer_appointment_id BIGINT UNIQUE,
  staff_id TEXT NOT NULL REFERENCES studio_staff(id),
  service_id TEXT REFERENCES studio_services(id),
  service_option_id TEXT REFERENCES staff_service_options(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  customer_notes TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  slot TSTZRANGE GENERATED ALWAYS AS (tstzrange(starts_at, ends_at, '[)')) STORED,
  status TEXT NOT NULL CHECK (status IN ('hold', 'confirmed', 'expired', 'cancelled', 'imported')),
  source_status TEXT,
  hold_expires_at TIMESTAMPTZ,
  idempotency_key UUID UNIQUE,
  request_hash TEXT,
  amount_cents INTEGER CHECK (amount_cents >= 0),
  currency CHAR(3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at),
  CHECK ((status = 'hold') = (hold_expires_at IS NOT NULL)),
  CHECK ((idempotency_key IS NULL) OR (request_hash IS NOT NULL))
);

ALTER TABLE booking_reservations ADD CONSTRAINT booking_reservations_no_overlap
  EXCLUDE USING gist (staff_id WITH =, slot WITH &&)
  WHERE (status IN ('hold', 'confirmed', 'imported'));

CREATE INDEX booking_reservations_availability_idx
  ON booking_reservations (staff_id, starts_at, ends_at)
  WHERE status IN ('hold', 'confirmed', 'imported');

CREATE TABLE stripe_checkout_sessions (
  id TEXT PRIMARY KEY,
  booking_id UUID NOT NULL UNIQUE REFERENCES booking_reservations(id),
  checkout_url TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'open',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE stripe_webhook_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  processing_error TEXT
);

CREATE TABLE contact_submissions (
  id UUID PRIMARY KEY,
  idempotency_key UUID UNIQUE NOT NULL,
  request_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  notification_state TEXT NOT NULL CHECK (notification_state IN ('pending', 'accepted', 'failed')),
  notification_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notification_outbox (
  id UUID PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('booking_staff_notice', 'booking_customer_receipt', 'contact_staff_notice', 'contact_customer_receipt')),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('booking', 'contact')),
  entity_id UUID NOT NULL,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  html_body TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('queued', 'accepted', 'delivered', 'failed')),
  provider_message_id TEXT,
  last_error TEXT,
  accepted_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX notification_outbox_pending_idx ON notification_outbox (state, created_at)
  WHERE state IN ('queued', 'failed');

CREATE TABLE import_runs (
  id UUID PRIMARY KEY,
  source_label TEXT NOT NULL,
  source_checksum TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('started', 'completed', 'failed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE (source_label, source_checksum)
);

CREATE TABLE admin_sessions (
  id UUID PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_audit_log (
  id UUID PRIMARY KEY,
  session_id UUID REFERENCES admin_sessions(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  details JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE operator_blocks (
  id UUID PRIMARY KEY,
  staff_id TEXT REFERENCES studio_staff(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at)
);

CREATE TABLE legacy_customer_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE legacy_payment_archive (
  source_bookly_id BIGINT PRIMARY KEY,
  source_customer_appointment_id BIGINT,
  payment_type TEXT,
  status TEXT,
  total NUMERIC,
  paid NUMERIC,
  tax NUMERIC,
  created_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
