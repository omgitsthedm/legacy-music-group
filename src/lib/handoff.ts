/**
 * The existing WordPress/Bookly property continues to own booking, commerce,
 * and contact intake. Production artifacts require a separately configured
 * HTTPS origin so the new main-site domain never loops back to itself.
 */
export const CURRENT_LEGACY_SITE = import.meta.env.VITE_SITE_ORIGIN
export const LEGACY_BACKEND_ORIGIN = import.meta.env.VITE_LEGACY_BACKEND_ORIGIN
export const BOOKING_HANDOFF_URL = `${LEGACY_BACKEND_ORIGIN}/service-plus/`
export const CONTACT_HANDOFF_URL = `${LEGACY_BACKEND_ORIGIN}/contacts/`
export const TERMS_HANDOFF_URL = `${LEGACY_BACKEND_ORIGIN}/terms-and-conditions/`
