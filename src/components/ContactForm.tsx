import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { BookingApiError, submitContactRequest } from '../lib/booking-api'

const labelClass = 'eyebrow block text-[rgba(245,240,232,0.72)]'
const fieldClass = 'mt-2 min-h-13 w-full rounded-full border border-[rgba(245,240,232,0.18)] bg-[rgba(12,10,18,0.55)] px-5 font-body text-[1rem] text-[#F5F0E8] outline-none transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus:border-[#F2B11F] focus:shadow-[0_0_0_4px_rgba(242,177,31,0.18)]'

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
      setMessage(response.message || (response.notificationState === 'pending' ? 'Your request was saved. Email notification is pending; call the studio if you need a quick answer.' : 'Thanks. Your message has been received.'))
      setDetails({ name: '', email: '', phone: '', notes: '' })
    } catch (error) {
      setState('error')
      setMessage(error instanceof BookingApiError ? error.message : 'Something went wrong. Please try again.')
    }
  }

  return <form onSubmit={submit} className="rounded-[1.75rem] border border-[rgba(245,240,232,0.14)] bg-[rgba(12,10,18,0.35)] p-6 sm:p-9"><div className="grid gap-5 sm:grid-cols-2"><label className={labelClass}>Name<input required autoComplete="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} className={fieldClass} /></label><label className={labelClass}>Email<input required type="email" autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} className={fieldClass} /></label><label className={`${labelClass} sm:col-span-2`}>Phone <span className="normal-case tracking-normal opacity-70">(optional)</span><input type="tel" autoComplete="tel" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} className={fieldClass} /></label><label className={`${labelClass} sm:col-span-2`}>What are you working on?<textarea required rows={5} value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} className={`${fieldClass} resize-y rounded-[1.5rem] py-4`} /></label></div>{state !== 'idle' && <p role={state === 'error' ? 'alert' : 'status'} className={`mt-5 rounded-xl border p-4 font-body text-[0.9rem] leading-relaxed ${state === 'success' ? 'border-[rgba(242,177,31,0.42)] bg-[rgba(242,177,31,0.08)] text-[#F5F0E8]' : 'border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] text-[#F5F0E8]'}`}>{message}</p>}<button type="submit" disabled={state === 'submitting'} className="btn-gold btn-press mt-7 font-body disabled:cursor-not-allowed disabled:opacity-50">{state === 'submitting' && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}{state === 'submitting' ? 'Sending message' : 'Send message'}</button></form>
}
