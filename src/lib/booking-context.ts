import { createContext } from 'react'
import { BOOKING_HANDOFF_URL } from './handoff'

export type SessionType = 'with' | 'without'

function openBooking() {
  window.location.assign(BOOKING_HANDOFF_URL)
}

/**
 * Compatibility context for authored secondary pages that open native booking.
 */
export const BookingContext = createContext<{
  openSessionBooking: (sessionType: SessionType) => void
  openBooking: () => void
}>({
  openBooking,
  openSessionBooking: openBooking,
})
