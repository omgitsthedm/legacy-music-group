import { useState, type FormEvent } from 'react'
import { Ban, CalendarDays, LogOut, LoaderCircle, LockKeyhole, Mail, Plus } from 'lucide-react'
import {
  BookingApiError,
  type BookingStaff,
  type StudioBooking,
  type StudioInquiry,
  cancelStudioBooking,
  createStudioBlock,
  createStudioSession,
  endStudioSession,
  getBookingCatalog,
  getStudioBookings,
  getStudioInquiries,
} from '../lib/booking-api'

const studioTimeZone = 'America/Chicago'
const fieldClass = 'mt-2 min-h-12 w-full rounded-xl border border-[rgba(245,240,232,0.16)] bg-[#0C0A12] px-4 font-body text-[0.95rem] text-[#F5F0E8] outline-none transition-colors duration-200 focus:border-[#F2B11F]'

function showDallasTime(iso: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone: studioTimeZone, month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso))
}

function dallasInputToIso(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/)
  if (!match) return ''
  const localMillis = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]))
  let candidate = new Date(localMillis)
  for (let index = 0; index < 3; index += 1) {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: studioTimeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(candidate)
    const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((item) => item.type === type)?.value)
    candidate = new Date(localMillis - (Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute')) - candidate.valueOf()))
  }
  return candidate.toISOString()
}

function errorMessage(error: unknown) {
  return error instanceof BookingApiError ? error.message : 'The studio information could not be loaded. Please try again.'
}

function BookingCard({ booking, onCancel, cancelling }: { booking: StudioBooking, onCancel: (booking: StudioBooking) => void, cancelling: boolean }) {
  const cancellable = booking.status !== 'cancelled'
  return <article className="rounded-xl border border-[rgba(245,240,232,0.1)] bg-[#0C0A12] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-body text-[1rem] font-medium text-[#F5F0E8]">{booking.service.name}</h3><p className="mt-1 font-body text-[0.85rem] text-[#A9A3B8]">{showDallasTime(booking.startsAt)} · {booking.staff.displayName}</p></div><div className="flex gap-2"><span className="rounded-full bg-[rgba(242,177,31,0.14)] px-3 py-1 font-body text-[0.7rem] uppercase tracking-[1px] text-[#F2B11F]">{booking.status}</span><span className="rounded-full border border-[rgba(245,240,232,0.14)] px-3 py-1 font-body text-[0.7rem] uppercase tracking-[1px] text-[#A9A3B8]">{booking.paymentStatus}</span></div></div><dl className="mt-4 grid gap-2 border-t border-[rgba(245,240,232,0.08)] pt-4 font-body text-[0.9rem]"><div><dt className="sr-only">Client</dt><dd className="text-[#F5F0E8]">{booking.customer.name}</dd></div><div><dt className="sr-only">Email</dt><dd><a className="text-[#A9A3B8] transition-colors duration-200 hover:text-[#F2B11F]" href={`mailto:${booking.customer.email}`}>{booking.customer.email}</a>{booking.customer.phone ? <span className="text-[#A9A3B8]"> · {booking.customer.phone}</span> : null}</dd></div>{booking.notes ? <div className="rounded-[1.25rem] bg-[#15111C] p-3 text-[#A9A3B8]"><dt className="sr-only">Project notes</dt><dd>{booking.notes}</dd></div> : null}</dl>{booking.paymentStatus === 'paid' && cancellable ? <p className="mt-4 rounded-lg border border-[rgba(242,177,31,0.28)] bg-[rgba(242,177,31,0.06)] p-3 font-body text-[0.82rem] leading-relaxed text-[#A9A3B8]">Cancelling this booking does not issue a refund. Any refund must be handled manually in Stripe.</p> : null}{cancellable ? <button type="button" onClick={() => onCancel(booking)} disabled={cancelling} className="btn-press mt-4 inline-flex min-h-10 items-center gap-2 rounded-full border border-[rgba(245,240,232,0.22)] px-4 font-body text-[0.85rem] text-[#F5F0E8] transition-colors duration-200 hover:border-[#F2B11F] hover:text-[#F2B11F] disabled:opacity-50"><Ban size={15} aria-hidden="true" />Cancel booking</button> : null}</article>
}

function InquiryCard({ inquiry }: { inquiry: StudioInquiry }) {
  return <article className="rounded-xl border border-[rgba(245,240,232,0.1)] bg-[#0C0A12] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-body text-[1rem] font-medium text-[#F5F0E8]">{inquiry.name}</h3><p className="mt-1 font-body text-[0.85rem] text-[#A9A3B8]">{showDallasTime(inquiry.createdAt)}</p></div><span className="rounded-full border border-[rgba(245,240,232,0.14)] px-3 py-1 font-body text-[0.7rem] uppercase tracking-[1px] text-[#A9A3B8]">{inquiry.notificationState}</span></div><p className="mt-4 whitespace-pre-wrap border-y border-[rgba(245,240,232,0.08)] py-4 font-body text-[0.9rem] leading-relaxed text-[#A9A3B8]">{inquiry.message}</p><p className="mt-4 font-body text-[0.9rem]"><a className="text-[#F5F0E8] transition-colors duration-200 hover:text-[#F2B11F]" href={`mailto:${inquiry.email}`}>{inquiry.email}</a>{inquiry.phone ? <span className="text-[#A9A3B8]"> · {inquiry.phone}</span> : null}</p></article>
}

export default function StudioAdminPanel() {
  const [credential, setCredential] = useState('')
  const [csrfToken, setCsrfToken] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [bookings, setBookings] = useState<StudioBooking[]>([])
  const [inquiries, setInquiries] = useState<StudioInquiry[]>([])
  const [staff, setStaff] = useState<BookingStaff[]>([])
  const [scope, setScope] = useState<'upcoming' | 'history'>('upcoming')
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [pendingCancel, setPendingCancel] = useState<StudioBooking | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [block, setBlock] = useState({ staffId: '', startsAt: '', endsAt: '', reason: '' })
  const [blocking, setBlocking] = useState(false)

  async function loadDashboard(nextScope = scope) {
    setState('loading')
    setMessage('')
    try {
      const [bookingResult, inquiryResult, catalog] = await Promise.all([getStudioBookings(nextScope), getStudioInquiries(), getBookingCatalog()])
      setBookings(bookingResult.bookings)
      setInquiries(inquiryResult.inquiries)
      setStaff(catalog.staff)
      setState('ready')
    } catch (error) {
      setState('error')
      setMessage(errorMessage(error))
    }
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState('loading')
    setMessage('')
    try {
      const session = await createStudioSession(credential)
      setCredential('')
      setCsrfToken(session.csrfToken)
      setAuthenticated(true)
      await loadDashboard('upcoming')
    } catch (error) {
      setState('error')
      setMessage(errorMessage(error))
    }
  }

  async function changeScope(nextScope: 'upcoming' | 'history') {
    setScope(nextScope)
    await loadDashboard(nextScope)
  }

  async function signOut() {
    setState('loading')
    setMessage('')
    try {
      await endStudioSession(csrfToken)
      setAuthenticated(false)
      setCsrfToken('')
      setBookings([])
      setInquiries([])
      setStaff([])
      setPendingCancel(null)
      setState('idle')
    } catch (error) {
      setState('error')
      setMessage(errorMessage(error))
    }
  }

  async function confirmCancellation() {
    if (!pendingCancel || !csrfToken) return
    setCancelling(true)
    setMessage('')
    try {
      const result = await cancelStudioBooking(pendingCancel.id, csrfToken)
      setBookings((current) => current.map((booking) => booking.id === result.id ? { ...booking, status: result.status } : booking))
      setPendingCancel(null)
      setMessage(result.paymentActionRequired ? 'Booking cancelled. No refund was issued; complete any needed refund manually in Stripe.' : 'Booking cancelled. No refund was issued.')
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setCancelling(false)
    }
  }

  async function submitBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!csrfToken) return
    const startsAt = dallasInputToIso(block.startsAt)
    const endsAt = dallasInputToIso(block.endsAt)
    if (!startsAt || !endsAt) {
      setMessage('Use valid Dallas start and end times.')
      return
    }
    setBlocking(true)
    setMessage('')
    try {
      await createStudioBlock({ ...(block.staffId ? { staffId: block.staffId } : {}), startsAt, endsAt, reason: block.reason.trim() }, csrfToken)
      setBlock({ staffId: '', startsAt: '', endsAt: '', reason: '' })
      setMessage('Time block added. It is now excluded from new availability.')
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setBlocking(false)
    }
  }

  if (!authenticated) return <form onSubmit={signIn} className="mx-auto max-w-[480px] rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[#15111C] p-6 sm:p-8 shadow-[0_18px_56px_rgba(0,0,0,0.24)]"><LockKeyhole className="text-[#F2B11F]" aria-hidden="true" /><h2 className="mt-5 font-display text-2xl text-[#F5F0E8]">Private studio access</h2><p className="mt-2 font-body text-[0.9rem] leading-relaxed text-[#A9A3B8]">Use the current server-issued studio credential. It is not stored in this browser.</p><label className="mt-6 block font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A9A3B8]">Studio credential<input required type="password" autoComplete="current-password" value={credential} onChange={(event) => setCredential(event.target.value)} className={fieldClass} /></label>{state === 'error' && <p role="alert" className="mt-5 rounded-xl border border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] p-4 font-body text-[0.9rem] text-[#F5F0E8]">{message}</p>}<button type="submit" disabled={state === 'loading'} className="btn-press mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F2B11F] px-6 py-3 font-body text-[0.95rem] font-medium text-[#0C0A12] transition-colors duration-200 hover:bg-[#D9940A] disabled:cursor-not-allowed disabled:opacity-50">{state === 'loading' && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}{state === 'loading' ? 'Opening studio view' : 'Open studio view'}</button></form>

  return <section className="space-y-6"><div className="flex flex-col gap-4 border-b border-[rgba(245,240,232,0.1)] pb-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-body text-[0.75rem] uppercase tracking-[2px] text-[#F2B11F]">Private operator view</p><h2 className="mt-2 font-display text-3xl text-[#F5F0E8]">Studio operations</h2></div><button type="button" onClick={signOut} disabled={state === 'loading'} className="btn-press inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-[rgba(245,240,232,0.2)] px-5 font-body text-[0.9rem] text-[#F5F0E8] transition-colors duration-200 hover:border-[#F2B11F] hover:text-[#F2B11F] disabled:opacity-50"><LogOut size={16} aria-hidden="true" />Log out</button></div>{message && <p role="status" className="rounded-xl border border-[rgba(242,177,31,0.3)] bg-[rgba(242,177,31,0.08)] p-4 font-body text-[0.9rem] text-[#F5F0E8]">{message}</p>}<div className="flex flex-wrap gap-3"><button type="button" onClick={() => void changeScope('upcoming')} aria-pressed={scope === 'upcoming'} className={`btn-press min-h-11 rounded-full px-5 font-body text-[0.9rem] transition-colors duration-200 ${scope === 'upcoming' ? 'bg-[#F2B11F] text-[#0C0A12]' : 'border border-[rgba(245,240,232,0.2)] text-[#F5F0E8] hover:border-[#F2B11F]'}`}><CalendarDays className="mr-2 inline" size={16} aria-hidden="true" />Upcoming</button><button type="button" onClick={() => void changeScope('history')} aria-pressed={scope === 'history'} className={`btn-press min-h-11 rounded-full px-5 font-body text-[0.9rem] transition-colors duration-200 ${scope === 'history' ? 'bg-[#F2B11F] text-[#0C0A12]' : 'border border-[rgba(245,240,232,0.2)] text-[#F5F0E8] hover:border-[#F2B11F]'}`}>History</button></div>{state === 'loading' ? <div role="status" className="flex min-h-48 items-center justify-center"><LoaderCircle className="animate-spin text-[#F2B11F]" aria-hidden="true" /><span className="sr-only">Loading studio operations</span></div> : <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]"><section><h2 className="font-display text-2xl text-[#F5F0E8]">{scope === 'upcoming' ? 'Upcoming sessions' : 'Booking history'}</h2><div className="mt-4 space-y-3">{bookings.length ? bookings.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={setPendingCancel} cancelling={cancelling} />) : <p className="rounded-xl border border-[rgba(245,240,232,0.1)] bg-[#15111C] p-5 font-body text-[0.9rem] text-[#A9A3B8]">No {scope} bookings are available.</p>}</div></section><section className="space-y-6"><form onSubmit={submitBlock} className="rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[#15111C] p-5"><div className="flex items-center gap-2"><Plus className="text-[#F2B11F]" size={19} aria-hidden="true" /><h2 className="font-display text-2xl text-[#F5F0E8]">Add time block</h2></div><p className="mt-2 font-body text-[0.85rem] leading-relaxed text-[#A9A3B8]">Use Dallas local time. Leaving the engineer blank blocks the whole studio.</p><label className="mt-5 block font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A9A3B8]">Engineer<select value={block.staffId} onChange={(event) => setBlock({ ...block, staffId: event.target.value })} className={fieldClass}><option value="">Whole studio</option>{staff.map((member) => <option key={member.id} value={member.id}>{member.displayName}</option>)}</select></label><div className="mt-5 grid gap-5 sm:grid-cols-2"><label className="font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A9A3B8]">Start<input required type="datetime-local" value={block.startsAt} onChange={(event) => setBlock({ ...block, startsAt: event.target.value })} className={fieldClass} /></label><label className="font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A9A3B8]">End<input required type="datetime-local" value={block.endsAt} onChange={(event) => setBlock({ ...block, endsAt: event.target.value })} className={fieldClass} /></label></div><label className="mt-5 block font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A9A3B8]">Reason<textarea required maxLength={500} rows={3} value={block.reason} onChange={(event) => setBlock({ ...block, reason: event.target.value })} className={`${fieldClass} resize-y py-3`} /></label><button type="submit" disabled={blocking} className="btn-press mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F2B11F] px-5 font-body text-[0.9rem] font-medium text-[#0C0A12] transition-colors duration-200 hover:bg-[#D9940A] disabled:opacity-50">{blocking && <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />}{blocking ? 'Adding block' : 'Add time block'}</button></form><section><div className="flex items-center gap-2"><Mail className="text-[#F2B11F]" size={19} aria-hidden="true" /><h2 className="font-display text-2xl text-[#F5F0E8]">Recent inquiries</h2></div><div className="mt-4 space-y-3">{inquiries.length ? inquiries.map((inquiry) => <InquiryCard key={inquiry.id} inquiry={inquiry} />) : <p className="rounded-xl border border-[rgba(245,240,232,0.1)] bg-[#15111C] p-5 font-body text-[0.9rem] text-[#A9A3B8]">No inquiries are available.</p>}</div></section></section></div>}{pendingCancel && <div role="dialog" aria-modal="true" aria-labelledby="cancel-booking-title" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-5"><div className="w-full max-w-[520px] rounded-2xl border border-[rgba(242,177,31,0.35)] bg-[#15111C] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"><p className="font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#F2B11F]">Confirm cancellation</p><h2 id="cancel-booking-title" className="mt-2 font-display text-3xl text-[#F5F0E8]">Cancel this booking?</h2><p className="mt-4 font-body leading-relaxed text-[#A9A3B8]">This cancels {pendingCancel.service.name} for {pendingCancel.customer.name}. It does not issue a refund.</p>{pendingCancel.paymentStatus === 'paid' && <p className="mt-3 rounded-xl border border-[rgba(242,177,31,0.28)] bg-[rgba(242,177,31,0.08)] p-4 font-body text-[0.9rem] leading-relaxed text-[#F5F0E8]">This booking is paid. If a refund is warranted, process it manually in Stripe after cancellation.</p>}<div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={confirmCancellation} disabled={cancelling} className="btn-press min-h-11 rounded-full bg-[#F2B11F] px-5 font-body text-[0.9rem] font-medium text-[#0C0A12] transition-colors duration-200 hover:bg-[#D9940A] disabled:opacity-50">{cancelling ? 'Cancelling' : 'Confirm cancellation'}</button><button type="button" onClick={() => setPendingCancel(null)} disabled={cancelling} className="min-h-11 rounded-full border border-[rgba(245,240,232,0.2)] px-5 font-body text-[0.9rem] text-[#F5F0E8]">Keep booking</button></div></div></div>}</section>
}
