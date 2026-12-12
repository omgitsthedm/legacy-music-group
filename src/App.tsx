import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { SectionLeads, RoomReturn } from './components/SectionLeads'
import AnalyticsConsent from './components/AnalyticsConsent'
import { scrollToTop } from './lib/scroll'
import { applyMotionAttribute } from './lib/motion'
import Dock from './components/Dock'
import Home from './pages/Home'
import { BOOKING_HANDOFF_URL } from './lib/handoff'
import { BookingContext, type SessionType } from './lib/booking-context'
import JsonLd from './components/JsonLd'
import { localBusinessSchema, organizationSchema, websiteSchema } from './lib/schemas'

const Engineers = import.meta.env.SSR ? (await import('./pages/Engineers')).default : lazy(() => import('./pages/Engineers'))
const EngineerProfile = import.meta.env.SSR ? (await import('./pages/EngineerProfile')).default : lazy(() => import('./pages/EngineerProfile'))
const Services = import.meta.env.SSR ? (await import('./pages/Services')).default : lazy(() => import('./pages/Services'))
const ServicePage = import.meta.env.SSR ? (await import('./pages/ServicePage')).default : lazy(() => import('./pages/ServicePage'))
const Sessions = import.meta.env.SSR ? (await import('./pages/Sessions')).default : lazy(() => import('./pages/Sessions'))
const Studio = import.meta.env.SSR ? (await import('./pages/Studio')).default : lazy(() => import('./pages/Studio'))
const Gear = import.meta.env.SSR ? (await import('./pages/Gear')).default : lazy(() => import('./pages/Gear'))
const Pricing = import.meta.env.SSR ? (await import('./pages/Pricing')).default : lazy(() => import('./pages/Pricing'))
const NeighborhoodPage = import.meta.env.SSR ? (await import('./pages/NeighborhoodPage')).default : lazy(() => import('./pages/NeighborhoodPage'))
const Blog = import.meta.env.SSR ? (await import('./pages/Blog')).default : lazy(() => import('./pages/Blog'))
const BlogPost = import.meta.env.SSR ? (await import('./pages/BlogPost')).default : lazy(() => import('./pages/BlogPost'))
const Reviews = import.meta.env.SSR ? (await import('./pages/Reviews')).default : lazy(() => import('./pages/Reviews'))
const Events = import.meta.env.SSR ? (await import('./pages/Events')).default : lazy(() => import('./pages/Events'))
const Contact = import.meta.env.SSR ? (await import('./pages/Contact')).default : lazy(() => import('./pages/Contact'))
const Booking = import.meta.env.SSR ? (await import('./pages/Booking')).default : lazy(() => import('./pages/Booking'))
const BookingConfirmation = import.meta.env.SSR ? (await import('./pages/BookingConfirmation')).default : lazy(() => import('./pages/BookingConfirmation'))
const StudioAdmin = import.meta.env.SSR ? (await import('./pages/StudioAdmin')).default : lazy(() => import('./pages/StudioAdmin'))
const FAQ = import.meta.env.SSR ? (await import('./pages/FAQ')).default : lazy(() => import('./pages/FAQ'))
const Policies = import.meta.env.SSR ? (await import('./pages/Policies')).default : lazy(() => import('./pages/Policies'))
const Privacy = import.meta.env.SSR ? (await import('./pages/Privacy')).default : lazy(() => import('./pages/Privacy'))
const Terms = import.meta.env.SSR ? (await import('./pages/Terms')).default : lazy(() => import('./pages/Terms'))
const NotFound = import.meta.env.SSR ? (await import('./pages/NotFound')).default : lazy(() => import('./pages/NotFound'))

function PageLoader() {
  return <div className="flex min-h-[120svh] items-start justify-center pt-[40svh]"><div className="loader-dot" aria-hidden="true" /></div>
}

function App() {
  const location = useLocation()
  const interior = location.pathname !== '/' && !/^\/(?:studio-admin|booking\/confirmation)(?:\/|$)/.test(location.pathname)
  useEffect(() => {
    // A shared section link should land on the photograph, including after hydration.
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      if (target) target.scrollIntoView({ block: 'start' })
      return
    }
    scrollToTop()
  }, [location.key, location.hash])
  useEffect(() => { applyMotionAttribute() }, [])
  const openBooking = () => window.location.assign(BOOKING_HANDOFF_URL)
  const openSessionBooking = (_sessionType: SessionType) => { void _sessionType; openBooking() }

  return (
    <BookingContext.Provider value={{ openBooking, openSessionBooking }}>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <AnalyticsConsent />
      <Dock />
      <div className="legacy-site print-edition min-h-screen text-[#342b24]">
        <JsonLd id="studio-identity" data={{ '@context': 'https://schema.org', '@graph': [organizationSchema, localBusinessSchema, websiteSchema] }} />
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <div key={location.pathname} className="page-enter" data-print-route={interior?'interior':location.pathname==='/'?'home':'utility'}>
            {interior&&<SectionLeads route={location.pathname}/>}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/engineers" element={<Engineers />} />
              <Route path="/engineers/:id" element={<EngineerProfile />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServicePage />} />
              <Route path="/music" element={<Sessions type="music" />} />
              <Route path="/spoken-word" element={<Sessions type="speech" />} />
              <Route path="/studio" element={<Studio />} />
              <Route path="/gear" element={<Gear />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/neighborhoods/:slug" element={<NeighborhoodPage />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/events" element={<Events />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/book" element={<Booking />} />
              <Route path="/booking/confirmation" element={<BookingConfirmation />} />
              <Route path="/studio-admin" element={<StudioAdmin />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/policies" element={<Policies />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            {interior&&<RoomReturn route={location.pathname}/>}
            </div>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BookingContext.Provider>
  )
}

export default App
