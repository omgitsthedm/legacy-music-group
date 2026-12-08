import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { BookingApiError, submitContactRequest } from '../lib/booking-api'

const labelClass = 'block font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#A38F7B]'
const fieldClass = 'mt-2 min-h-12 w-full rounded-xl border border-[rgba(245,240,232,0.16)] bg-[#0A0A0A] px-4 font-body text-[0.95rem] text-[#F5F0E8] outline-none transition-colors duration-200 focus:border-[#E8A33D]'

export default function ContactForm() {
  const [details, setDetails] = useState({ name: '', email: '', phone: '', notes: '' })
  const [state, setState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setState('submitting')
    setMessage('')
    try {
      const response = await submitContactRequest({ name: details.name, email: details.email, phone: details.phone, message: details.notes.trim() })
      setState('success')
      setMessage(response.message || (response.notificationState === 'pending' ? 'Your request was saved. Email notification is pending; call the studio if you need a quick answer.' : 'Thanks — your message has been received.'))
      setDetails({ name: '', email: '', phone: '', notes: '' })
    } catch (error) {
      setState('error')
      setMessage(error instanceof BookingApiError ? error.message : 'Something went wrong. Please try again.')
    }
  }

  return <form onSubmit={submit} className="rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[#111111] p-6 sm:p-8 shadow-[0_18px_56px_rgba(0,0,0,0.24)]"><div className="grid gap-5 sm:grid-cols-2"><label className={labelClass}>Name<input required autoComplete="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} className={fieldClass} /></label><label className={labelClass}>Email<input required type="email" autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} className={fieldClass} /></label><label className={`${labelClass} sm:col-span-2`}>Phone <span className="normal-case tracking-normal">(optional)</span><input type="tel" autoComplete="tel" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} className={fieldClass} /></label><label className={`${labelClass} sm:col-span-2`}>What are you working on?<textarea required rows={5} value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} className={`${fieldClass} resize-y py-3`} /></label></div>{state !== 'idle' && <p role={state === 'error' ? 'alert' : 'status'} className={`mt-5 rounded-xl border p-4 font-body text-[0.9rem] leading-relaxed ${state === 'success' ? 'border-[rgba(232,163,61,0.42)] bg-[rgba(232,163,61,0.08)] text-[#F5F0E8]' : 'border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] text-[#F5F0E8]'}`}>{message}</p>}<button type="submit" disabled={state === 'submitting'} className="btn-press mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#E8A33D] px-6 py-3 font-body text-[0.95rem] font-medium text-[#0A0A0A] transition-colors duration-200 hover:bg-[#D4873C] disabled:cursor-not-allowed disabled:opacity-50">{state === 'submitting' && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}{state === 'submitting' ? 'Sending message' : 'Send message'}</button></form>
}
