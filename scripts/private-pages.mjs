// Publicly reachable entry points. Account and transaction details only come
// from their existing authenticated or session-specific APIs in the browser.
export const privatePages = new Map([
  ['studio-admin', ['Studio Access', 'Private Legacy Music Group studio operations.']],
  ['booking/confirmation', ['Booking Confirmation', 'Check the status of your Legacy Music Group booking.']],
])
