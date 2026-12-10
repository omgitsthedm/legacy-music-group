import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CalendarDays, Clock3, CreditCard, LoaderCircle } from 'lucide-react'
import {
  BookingApiError,
  type AvailabilitySlot,
  type BookingCatalog,
  type BookingDuration,
  type CustomerDetails,
  createCheckout,
  getAvailability,
  getBookingCatalog,
} from '../lib/booking-api'

const studioTimeZone = 'America/Chicago'

const labelClass = 'block font-body text-[0.72rem] uppercase tracking-[1.6px] text-[#b8aea0]'
const fieldClass = 'mt-2 min-h-12 w-full rounded-xl border border-[rgba(241,234,223,0.16)] bg-[#0b0a08] px-4 font-body text-[0.95rem] text-[#f1eadf] outline-none transition-colors duration-200 focus:border-[#c99b58]'

function localStudioDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: studioTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ''
  return `${value('year')}-${value('month')}-${value('day')}`
}

function displayDallasTime(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: studioTimeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso))
}

function durationLabel(option: BookingDuration) {
  return option.label ?? `${option.durationMinutes} minutes`
}

function priceLabel(option: BookingDuration) {
  if (typeof option.priceCents !== 'number' || !option.currency) return null
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: option.currency }).format(option.priceCents / 100)
}

function durationPriceLabel(options: BookingDuration[]) {
  const priced = options.filter((option) => typeof option.priceCents === 'number' && option.currency)
  if (!priced.length) return null
  const currencies = new Set(priced.map((option) => option.currency))
  if (currencies.size !== 1) return 'Prices vary by engineer'
  const currency = priced[0]?.currency
  const amounts = [...new Set(priced.map((option) => option.priceCents))].sort((left = 0, right = 0) => left - right)
  const lowest = amounts[0]
  const highest = amounts.at(-1)
  if (!currency || lowest === undefined || highest === undefined) return null
  if (amounts.length === 1) return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(lowest / 100)
  const format = new Intl.NumberFormat('en-US', { style: 'currency', currency })
  return `${format.format(lowest / 100)}–${format.format(highest / 100)}`
}

function responseMessage(error: unknown) {
  return error instanceof BookingApiError ? error.message : 'Something went wrong. Please try again.'
}

export default function BookingFlow() {
  const [catalog, setCatalog] = useState<BookingCatalog | null>(null)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [serviceId, setServiceId] = useState('')
  const [staffId, setStaffId] = useState('any')
  const [durationMinutes, setDurationMinutes] = useState('')
  const [date, setDate] = useState(localStudioDate)
  const [slots, setSlots] = useState<AvailabilitySlot[] | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null)
  const [availabilityError, setAvailabilityError] = useState<string | null>(null)
  const [checkingAvailability, setCheckingAvailability] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [checkingOut, setCheckingOut] = useState(false)
  const [customer, setCustomer] = useState<CustomerDetails>({ name: '', email: '', phone: '', notes: '' })

  useEffect(() => {
    let active = true
    getBookingCatalog()
      .then((nextCatalog) => {
        if (active) setCatalog(nextCatalog)
      })
      .catch((error: unknown) => {
        if (active) setCatalogError(responseMessage(error))
      })
      .finally(() => {
        if (active) setLoadingCatalog(false)
      })
    return () => { active = false }
  }, [])

  const service = catalog?.services.find((item) => item.id === serviceId)
  const durationOptions = useMemo(() => {
    if (!service) return []
    return [...new Set(service.durationOptions.map((option) => option.durationMinutes))].sort((left, right) => left - right).map((minutes) => ({ minutes, options: service.durationOptions.filter((option) => option.durationMinutes === minutes) }))
  }, [service])
  const selectedDuration = durationOptions.find((duration) => duration.minutes === Number(durationMinutes))
  const eligibleStaff = useMemo(() => {
    if (!catalog || !selectedDuration) return []
    const staffIds = new Set(selectedDuration.options.flatMap((option) => option.staffIds))
    return catalog.staff.filter((member) => staffIds.has(member.id))
  }, [catalog, selectedDuration])
  const selectedSlotOption = selectedSlot && selectedDuration?.options.find((option) => option.staffIds.includes(selectedSlot.staffId))

  useEffect(() => {
    setDurationMinutes('')
    setStaffId('any')
    setSlots(null)
    setSelectedSlot(null)
  }, [serviceId])

  useEffect(() => {
    if (staffId !== 'any' && !eligibleStaff.some((member) => member.id === staffId)) setStaffId('any')
  }, [eligibleStaff, staffId])

  function clearAvailability() {
    setSlots(null)
    setSelectedSlot(null)
    setAvailabilityError(null)
  }

  async function checkAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!service || !durationMinutes || !date) return
    setCheckingAvailability(true)
    setAvailabilityError(null)
    setSelectedSlot(null)
    try {
      const result = await getAvailability({
        serviceId: service.id,
        staffId,
        date,
        durationMinutes: Number(durationMinutes),
      })
      setSlots(result.slots)
    } catch (error) {
      setSlots(null)
      setAvailabilityError(responseMessage(error))
    } finally {
      setCheckingAvailability(false)
    }
  }

  async function beginCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!service || !selectedSlot || !durationMinutes) return
    setCheckoutError(null)
    setCheckingOut(true)
    try {
      const result = await createCheckout({
        serviceId: service.id,
        staffId: selectedSlot.staffId,
        startIso: selectedSlot.startIso,
        durationMinutes: Number(durationMinutes),
        customer: { ...customer, notes: customer.notes?.trim() },
      })
      if (!result.checkoutUrl) throw new BookingApiError('The studio could not begin secure checkout. Please try again.')
      window.location.assign(result.checkoutUrl)
    } catch (error) {
      setCheckoutError(responseMessage(error))
      setCheckingOut(false)
    }
  }

  if (loadingCatalog) {
    return <div className="flex min-h-56 items-center justify-center" role="status"><LoaderCircle className="animate-spin text-[#c99b58]" aria-hidden="true" /><span className="sr-only">Loading studio sessions</span></div>
  }

  if (catalogError) {
    return <p className="rounded-2xl border border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] p-5 font-body text-[0.95rem] leading-relaxed text-[#f1eadf]" role="alert">{catalogError}</p>
  }

  if (!catalog?.services.length) {
    return <p className="rounded-2xl border border-[rgba(241,234,223,0.14)] bg-[#15120f] p-5 font-body text-[0.95rem] leading-relaxed text-[#b8aea0]">Online booking is not available right now. Please call the studio for current session options.</p>
  }

  return (
    <div className="space-y-8">
      <form onSubmit={checkAvailability} className="rounded-2xl border border-[rgba(241,234,223,0.1)] bg-[#15120f] p-6 sm:p-8 shadow-[0_18px_56px_rgba(0,0,0,0.24)]">
        <div className="flex items-start gap-3"><CalendarDays className="mt-0.5 shrink-0 text-[#c99b58]" aria-hidden="true" /><div><h2 className="font-display text-2xl text-[#f1eadf]">Choose your session</h2><p className="mt-1 font-body text-[0.9rem] leading-relaxed text-[#b8aea0]">Availability is shown in Dallas time.</p></div></div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>Service<select required value={serviceId} onChange={(event) => setServiceId(event.target.value)} className={fieldClass}><option value="">Choose a service</option>{catalog.services.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <label className={labelClass}>Length<select required disabled={!service} value={durationMinutes} onChange={(event) => { setDurationMinutes(event.target.value); setStaffId('any'); clearAvailability() }} className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-50`}><option value="">Choose a length</option>{durationOptions.map((duration) => <option key={duration.minutes} value={duration.minutes}>{durationLabel(duration.options[0])}{durationPriceLabel(duration.options) ? ` — ${durationPriceLabel(duration.options)}` : ''}</option>)}</select></label>
          <label className={labelClass}>Engineer<select disabled={!selectedDuration} value={staffId} onChange={(event) => { setStaffId(event.target.value); clearAvailability() }} className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-50`}><option value="any">No preference</option>{eligibleStaff.map((member) => <option key={member.id} value={member.id}>{member.displayName}</option>)}</select></label>
          <label className={labelClass}>Date<input required type="date" min={localStudioDate()} value={date} onChange={(event) => { setDate(event.target.value); clearAvailability() }} className={fieldClass} /></label>
        </div>
        <button type="submit" disabled={!service || !durationMinutes || !date || checkingAvailability} className="btn-press mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c99b58] px-6 py-3 font-body text-[0.95rem] font-medium text-[#0b0a08] transition-colors duration-200 hover:bg-[#a87638] disabled:cursor-not-allowed disabled:opacity-50">{checkingAvailability && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}{checkingAvailability ? 'Checking availability' : 'Check availability'}</button>
      </form>

      {availabilityError && <p role="alert" className="rounded-xl border border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] p-4 font-body text-[0.9rem] text-[#f1eadf]">{availabilityError}</p>}

      {slots && <section aria-labelledby="available-times" className="rounded-2xl border border-[rgba(241,234,223,0.1)] bg-[#15120f] p-6 sm:p-8"><h2 id="available-times" className="font-display text-2xl text-[#f1eadf]">Available times</h2>{slots.length === 0 ? <p className="mt-3 font-body text-[0.95rem] leading-relaxed text-[#b8aea0]">No times are available for that date. Try another date or call the studio.</p> : <div className="mt-5 grid gap-3 sm:grid-cols-2">{slots.map((slot) => { const slotStaff = catalog?.staff.find((member) => member.id === slot.staffId); const slotOption = selectedDuration?.options.find((option) => option.staffIds.includes(slot.staffId)); const chosen = selectedSlot?.startIso === slot.startIso && selectedSlot.staffId === slot.staffId; return <button type="button" key={`${slot.startIso}-${slot.staffId}`} onClick={() => setSelectedSlot(slot)} aria-pressed={chosen} className={`btn-press min-h-14 rounded-xl border px-4 py-3 text-left font-body text-[0.95rem] transition-colors duration-200 ${chosen ? 'border-[#c99b58] bg-[rgba(242,177,31,0.14)] text-[#f1eadf]' : 'border-[rgba(241,234,223,0.14)] bg-[#0b0a08] text-[#b8aea0] hover:border-[rgba(242,177,31,0.55)] hover:text-[#f1eadf]'}`}><Clock3 size={16} className="mr-2 inline text-[#c99b58]" aria-hidden="true" />{displayDallasTime(slot.startIso)}{slotStaff ? ` · ${slotStaff.displayName}` : ''}{slotOption && priceLabel(slotOption) ? ` · ${priceLabel(slotOption)}` : ''}</button> })}</div>}</section>}

      {selectedSlot && <form onSubmit={beginCheckout} className="rounded-2xl border border-[rgba(242,177,31,0.3)] bg-[#15120f] p-6 sm:p-8 shadow-[0_18px_56px_rgba(0,0,0,0.28)]"><div className="flex items-start gap-3"><CreditCard className="mt-0.5 shrink-0 text-[#c99b58]" aria-hidden="true" /><div><h2 className="font-display text-2xl text-[#f1eadf]">Your details</h2><p className="mt-1 font-body text-[0.9rem] leading-relaxed text-[#b8aea0]">{displayDallasTime(selectedSlot.startIso)} · Dallas local time{selectedSlotOption && priceLabel(selectedSlotOption) ? ` · ${priceLabel(selectedSlotOption)}` : ''}</p></div></div><div className="mt-7 grid gap-5 sm:grid-cols-2"><label className={labelClass}>Name<input required autoComplete="name" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} className={fieldClass} /></label><label className={labelClass}>Email<input required type="email" autoComplete="email" value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} className={fieldClass} /></label><label className={labelClass}>Phone<input required type="tel" autoComplete="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} className={fieldClass} /></label><label className={`${labelClass} sm:col-span-2`}>Project notes <span className="normal-case tracking-normal text-[#b8aea0]">(optional)</span><textarea maxLength={5000} value={customer.notes} onChange={(event) => setCustomer({ ...customer, notes: event.target.value })} rows={4} className={`${fieldClass} resize-y py-3`} /></label></div>{checkoutError && <p role="alert" className="mt-5 rounded-xl border border-[rgba(214,77,77,0.55)] bg-[rgba(214,77,77,0.08)] p-4 font-body text-[0.9rem] text-[#f1eadf]">{checkoutError}</p>}<button type="submit" disabled={checkingOut} className="btn-press mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#c99b58] px-6 py-3 font-body text-[0.95rem] font-medium text-[#0b0a08] transition-colors duration-200 hover:bg-[#a87638] disabled:cursor-not-allowed disabled:opacity-50">{checkingOut && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}{checkingOut ? 'Opening secure checkout' : 'Continue to secure payment'}</button></form>}
    </div>
  )
}
