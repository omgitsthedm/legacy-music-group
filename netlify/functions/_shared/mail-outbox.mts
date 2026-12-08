import { withTransaction, type DatabaseClient } from './database.mts'
import { mailConfiguration, sendResendEmail } from './runtime.mts'
import { newRecordId } from './validation.mts'

type QueryClient = Pick<DatabaseClient, 'query'>

export type ConfirmedBookingMail = {
  id: string
  customerName: string
  customerEmail: string
  customerPhone?: string | null
  customerNotes?: string | null
  serviceName: string
  startsAt: Date | string
  endsAt: Date | string
}

export type ContactNoticeMail = {
  id: string
  name: string
  email: string
  phone?: string | null
  message: string
}

type EnqueuedMail = {
  idempotencyKey: string
  kind: 'booking_staff_notice' | 'booking_customer_receipt' | 'contact_staff_notice'
  entityType: 'booking' | 'contact'
  entityId: string
  recipientKind: 'operator' | 'customer'
  recipientEmail?: string
  subject: string
  html: string
}

type OutboxRow = {
  id: string
  idempotency_key: string
  entity_type: 'booking' | 'contact'
  entity_id: string
  recipient_kind: 'operator' | 'customer' | 'explicit'
  recipient_email: string | null
  subject: string
  html_body: string
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] ?? character))
}

function studioTime(value: Date | string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', dateStyle: 'full', timeStyle: 'short',
  }).format(new Date(value))
}

/** Build deterministic mail records. The database unique key is the delivery boundary. */
export function bookingMailRecords(booking: ConfirmedBookingMail): EnqueuedMail[] {
  const session = escapeHtml(booking.serviceName)
  const startsAt = escapeHtml(studioTime(booking.startsAt))
  const customer = escapeHtml(booking.customerName)
  const contact = escapeHtml(booking.customerEmail)
  const phone = booking.customerPhone ? `<p><strong>Phone:</strong> ${escapeHtml(booking.customerPhone)}</p>` : ''
  const notes = booking.customerNotes ? `<p><strong>Notes:</strong><br>${escapeHtml(booking.customerNotes).replace(/\n/g, '<br>')}</p>` : ''
  return [
    {
      idempotencyKey: `booking:${booking.id}:operator`, kind: 'booking_staff_notice', entityType: 'booking', entityId: booking.id,
      recipientKind: 'operator', subject: `Paid booking: ${booking.serviceName}`,
      html: `<p>A paid Legacy Music Group booking is confirmed.</p><p><strong>Client:</strong> ${customer}<br><strong>Email:</strong> ${contact}</p><p><strong>Session:</strong> ${session}<br><strong>When:</strong> ${startsAt}</p>${phone}${notes}`,
    },
    {
      idempotencyKey: `booking:${booking.id}:customer`, kind: 'booking_customer_receipt', entityType: 'booking', entityId: booking.id,
      recipientKind: 'customer', recipientEmail: booking.customerEmail, subject: 'Your Legacy Music Group booking is confirmed',
      html: `<p>Hi ${customer},</p><p>Your Legacy Music Group booking is confirmed.</p><p><strong>Session:</strong> ${session}<br><strong>When:</strong> ${startsAt}</p><p>Reply to this email if you need the studio.</p>`,
    },
  ]
}

export function contactMailRecords(contact: ContactNoticeMail): EnqueuedMail[] {
  const phone = contact.phone ? `<p><strong>Phone:</strong> ${escapeHtml(contact.phone)}</p>` : ''
  return [{
    idempotencyKey: `contact:${contact.id}:operator`, kind: 'contact_staff_notice', entityType: 'contact', entityId: contact.id,
    recipientKind: 'operator', subject: 'New Legacy Music Group inquiry',
    html: `<p><strong>${escapeHtml(contact.name)}</strong> (${escapeHtml(contact.email)}) sent an inquiry.</p>${phone}<p>${escapeHtml(contact.message).replace(/\n/g, '<br>')}</p>`,
  }]
}

async function insertMail(client: QueryClient, message: EnqueuedMail) {
  await client.query(
    `INSERT INTO notification_outbox
       (id, idempotency_key, kind, entity_type, entity_id, recipient_kind, recipient_email, subject, html_body, state)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'queued')
     ON CONFLICT (idempotency_key) DO NOTHING`,
    [newRecordId(), message.idempotencyKey, message.kind, message.entityType, message.entityId, message.recipientKind, message.recipientEmail ?? null, message.subject, message.html],
  )
}

export async function enqueueBookingMail(client: QueryClient, booking: ConfirmedBookingMail) {
  for (const message of bookingMailRecords(booking)) await insertMail(client, message)
}

export async function enqueueContactMail(client: QueryClient, contact: ContactNoticeMail) {
  for (const message of contactMailRecords(contact)) await insertMail(client, message)
}

async function claimOutbox(limit: number, entity?: { type: 'booking' | 'contact'; id: string }) {
  return withTransaction(async (client) => {
    // Resend idempotency expires after 24 hours. Retry an unknown result only
    // with its original key and only inside a conservative 20-hour window;
    // beyond that, preserve the record for manual resolution rather than risk
    // delivering a duplicate message.
    await client.query(
      `UPDATE notification_outbox
       SET state=CASE WHEN first_attempt_at <= NOW() - INTERVAL '20 hours' THEN 'manual_review' ELSE 'queued' END,
           locked_at=NULL,
           next_attempt_at=CASE WHEN first_attempt_at <= NOW() - INTERVAL '20 hours' THEN next_attempt_at ELSE NOW() END,
           updated_at=NOW(),
           last_error=CASE WHEN first_attempt_at <= NOW() - INTERVAL '20 hours'
             THEN 'Provider result remained unknown beyond the safe idempotency window; manual review required.'
             ELSE 'Provider result was unknown; retrying with the same idempotency key.' END
       WHERE state='dispatching' AND locked_at < NOW() - INTERVAL '6 hours'`,
    )
    const values: unknown[] = []
    const filter = entity
      ? (values.push(entity.type, entity.id), 'AND entity_type=$1 AND entity_id=$2')
      : ''
    values.push(limit)
    const pending = await client.query<OutboxRow>(
      `SELECT id, idempotency_key, entity_type, entity_id, recipient_kind, recipient_email, subject, html_body
       FROM notification_outbox
       WHERE state='queued' AND next_attempt_at <= NOW()
         AND (first_attempt_at IS NULL OR first_attempt_at > NOW() - INTERVAL '20 hours') ${filter}
       ORDER BY next_attempt_at, created_at
       FOR UPDATE SKIP LOCKED LIMIT $${values.length}`,
      values,
    )
    for (const message of pending.rows) {
      await client.query(
        `UPDATE notification_outbox
         SET state='dispatching', attempt_count=attempt_count+1, first_attempt_at=COALESCE(first_attempt_at,NOW()),
             last_attempt_at=NOW(), locked_at=NOW(), updated_at=NOW(), last_error=NULL
         WHERE id=$1`,
        [message.id],
      )
    }
    return pending.rows
  })
}

async function acceptOutbox(row: OutboxRow, providerMessageId: string) {
  await withTransaction(async (client) => {
    await client.query(
      `UPDATE notification_outbox
       SET state='accepted', provider_message_id=$2, accepted_at=NOW(), locked_at=NULL, updated_at=NOW(), last_error=NULL
       WHERE id=$1 AND state='dispatching'`,
      [row.id, providerMessageId],
    )
    if (row.entity_type === 'contact') {
      await client.query(
        `UPDATE contact_submissions SET notification_state='accepted', notification_reference=$2, updated_at=NOW()
         WHERE id=$1 AND notification_state='pending'`,
        [row.entity_id, providerMessageId],
      )
    }
  })
}

async function manualReviewOutbox(row: OutboxRow) {
  await withTransaction(async (client) => {
    await client.query(
      `UPDATE notification_outbox
       SET state='manual_review', locked_at=NULL, updated_at=NOW(),
           last_error='Provider rejected the request; manual review is required before any new delivery attempt.'
       WHERE id=$1 AND state='dispatching'`,
      [row.id],
    )
  })
}

export async function dispatchOutbox(options: { limit?: number; entity?: { type: 'booking' | 'contact'; id: string } } = {}) {
  const configuration = mailConfiguration()
  if (!configuration) return { attempted: 0, accepted: 0, pending: true }
  const rows = await claimOutbox(options.limit ?? 25, options.entity)
  let accepted = 0
  for (const row of rows) {
    const recipients = row.recipient_kind === 'operator'
      ? configuration.operatorRecipients
      : row.recipient_email ? [row.recipient_email] : []
    if (!recipients.length) continue
    const result = await sendResendEmail(configuration, { to: recipients, subject: row.subject, html: row.html_body, idempotencyKey: row.idempotency_key })
    if (result.state === 'accepted') {
      accepted += 1
      await acceptOutbox(row, result.providerMessageId)
    } else if (result.state === 'rejected') {
      // A known provider rejection has not been accepted for delivery. Do not
      // auto-retry it: any corrective resend needs an operator and a new key.
      await manualReviewOutbox(row)
    }
    // Unknown attempts remain dispatching until the six-hour recovery job
    // reuses the same provider key, but only before the 20-hour cutoff.
  }
  return { attempted: rows.length, accepted, pending: rows.length !== accepted }
}
