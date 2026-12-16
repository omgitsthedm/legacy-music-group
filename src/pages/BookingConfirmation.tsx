import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock3, LoaderCircle, XCircle } from 'lucide-react'
import { BookingApiError, type BookingStatusResponse, getBookingStatus } from '../lib/booking-api'
import { useSeo } from '../lib/seo'

const studioTimeZone = 'America/Chicago'

function displayDallasTime(iso: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone: studioTimeZone, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(new Date(iso))
}

export default function BookingConfirmation() {
  useSeo({ title: 'Booking Confirmation', description: 'Check the status of your Legacy Music Group booking.', path: '/booking/confirmation', noindex: true })
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')
  const [result, setResult] = useState<BookingStatusResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(Boolean(sessionId))

  useEffect(() => {
    if (!sessionId) return
    let active = true
    getBookingStatus(sessionId).then((response) => { if (active) setResult(response) }).catch((reason: unknown) => { if (active) setError(reason instanceof BookingApiError ? reason.message : 'We could not retrieve this booking status.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [sessionId])

  const paid = result?.status === 'paid'
  const pending = result?.status === 'pending'
  const failed = result?.status === 'failed' || result?.status === 'expired'
  return <div className="pt-20"><section className="min-h-[65vh] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,10vw,8rem)]"><div className="mx-auto max-w-[680px] rounded-2xl border border-[rgba(52,43,36,0.1)] bg-[#e8dcc5] p-7 sm:p-10 text-center shadow-[0_18px_56px_rgba(0,0,0,0.24)]">{loading && <><LoaderCircle className="mx-auto animate-spin text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">Checking your booking</h1></>}{!sessionId && <><XCircle className="mx-auto text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">Looking for a booking?</h1><p className="mt-3 font-body leading-relaxed text-[#655442]">Open the link in your original confirmation email, or email the studio to check your session.</p></>}{error && <><XCircle className="mx-auto text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">We could not confirm this booking.</h1><p role="alert" className="mt-3 font-body leading-relaxed text-[#655442]">{error}</p></>}{paid && <><CheckCircle2 className="mx-auto text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">Your session is booked.</h1><p className="mt-3 font-body leading-relaxed text-[#655442]">Your payment was received. The studio will follow up with any remaining session details.</p></>}{pending && <><Clock3 className="mx-auto text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">Your payment is still pending.</h1><p className="mt-3 font-body leading-relaxed text-[#655442]">We’ll confirm the session once payment is complete. Do not submit another booking unless the studio asks you to.</p></>}{failed && <><XCircle className="mx-auto text-[#85452f]" aria-hidden="true" /><h1 className="mt-5 font-display text-3xl text-[#342b24]">This checkout was not completed.</h1><p className="mt-3 font-body leading-relaxed text-[#655442]">This session was not booked. Email the studio to ask about another time.</p></>}{result?.booking && <dl className="mt-7 space-y-3 rounded-xl bg-[#0b0a08] p-5 text-left font-body text-[0.95rem]"><div><dt className="text-[#655442]">Session</dt><dd className="mt-1 text-[#342b24]">{result.booking.serviceName}</dd></div>{result.booking.staffName && <div><dt className="text-[#655442]">Engineer</dt><dd className="mt-1 text-[#342b24]">{result.booking.staffName}</dd></div>}<div><dt className="text-[#655442]">Time</dt><dd className="mt-1 text-[#342b24]">{displayDallasTime(result.booking.startIso)} · Dallas local time</dd></div></dl>}<Link to="/book" className="btn-press mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c99b58] px-6 py-3 font-body text-[0.95rem] font-medium text-[#0b0a08] transition-colors duration-200 hover:bg-[#a87638]">{paid ? 'Plan another session' : 'Contact the studio'}</Link></div></section></div>
}
