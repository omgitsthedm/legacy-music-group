-- Durable native mail delivery. Do not store provider credentials here.
-- Operator recipients are resolved only at dispatch from LEGACY_NOTIFICATION_TO,
-- so a missing environment setting leaves mail queued rather than misaddressed.
ALTER TABLE notification_outbox
  ALTER COLUMN recipient_email DROP NOT NULL,
  ADD COLUMN recipient_kind TEXT NOT NULL DEFAULT 'explicit',
  ADD COLUMN attempt_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN last_attempt_at TIMESTAMPTZ,
  ADD COLUMN locked_at TIMESTAMPTZ;

ALTER TABLE notification_outbox
  ADD CONSTRAINT notification_outbox_recipient_kind_check
    CHECK (recipient_kind IN ('operator', 'customer', 'explicit')),
  ADD CONSTRAINT notification_outbox_recipient_target_check
    CHECK ((recipient_kind = 'operator' AND recipient_email IS NULL) OR (recipient_kind <> 'operator' AND recipient_email IS NOT NULL));

ALTER TABLE notification_outbox DROP CONSTRAINT notification_outbox_state_check;
ALTER TABLE notification_outbox
  ADD CONSTRAINT notification_outbox_state_check
    CHECK (state IN ('queued', 'dispatching', 'accepted', 'delivered', 'failed'));

CREATE INDEX notification_outbox_dispatch_idx
  ON notification_outbox (next_attempt_at, created_at)
  WHERE state IN ('queued', 'failed');
