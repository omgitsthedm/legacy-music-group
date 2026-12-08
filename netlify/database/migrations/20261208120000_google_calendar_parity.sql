-- Calendar identifiers are durable operational metadata. OAuth credentials remain only in private env configuration.
CREATE TABLE booking_calendar_events (
  booking_id UUID PRIMARY KEY REFERENCES booking_reservations(id),
  staff_id TEXT NOT NULL REFERENCES studio_staff(id),
  calendar_id TEXT NOT NULL,
  event_id TEXT NOT NULL UNIQUE,
  event_etag TEXT,
  sync_state TEXT NOT NULL CHECK (sync_state IN ('synced', 'failed')),
  last_error TEXT,
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
