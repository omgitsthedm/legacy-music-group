-- Resend idempotency keys are only safe to replay inside the provider's
-- 24-hour window. Unknown outcomes older than 20 hours require an operator,
-- never another automated provider request.
ALTER TABLE notification_outbox
  ADD COLUMN first_attempt_at TIMESTAMPTZ;

UPDATE notification_outbox
  SET first_attempt_at = COALESCE(last_attempt_at, created_at)
  WHERE first_attempt_at IS NULL AND attempt_count > 0;

ALTER TABLE notification_outbox DROP CONSTRAINT notification_outbox_state_check;
ALTER TABLE notification_outbox
  ADD CONSTRAINT notification_outbox_state_check
    CHECK (state IN ('queued', 'dispatching', 'accepted', 'delivered', 'failed', 'manual_review'));
