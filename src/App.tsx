import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AnalyticsConsent from './components/AnalyticsConsent'
import { scrollToTop } from './lib/scroll'
import { applyMotionAttribute } from './lib/motion'
import Dock from './components/Dock'
import Home from './pages/Home'
import { BOOKING_HANDOFF_URL } from './lib/handoff'
import { BookingContext, type SessionType } from './lib/booking-context'

const Engineers = lazy(() => import('./pages/Engineers'))
const EngineerProfile = lazy(() => import('./pages/EngineerProfile'))
const Services = lazy(() => import('./pages/Services'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const Sessions = lazy(() => import('./pages/Sessions'))
const Studio = lazy(() => import('./pages/Studio'))
const Gear = lazy(() => import('./pages/Gear'))
const Pricing = lazy(() => import('./pages/Pricing'))
const NeighborhoodPage = lazy(() => import('./pages/NeighborhoodPage'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const Reviews = lazy(() => import('./pages/Reviews'))
const Events = lazy(() => import('./pages/Events'))
const Contact = lazy(() => import('./pages/Contact'))
const Booking = lazy(() => import('./pages/Booking'))
const BookingConfirmation = lazy(() => import('./pages/BookingConfirmation'))
const StudioAdmin = lazy(() => import('./pages/StudioAdmin'))
const FAQ = lazy(() => import('./pages/FAQ'))
const Policies = lazy(() => import('./pages/Policies'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageLoader() {
  return <div className="flex min-h-[120svh] items-start justify-center pt-[40svh]"><div className="loader-dot" aria-hidden="true" /></div>
}

function App() {
  const location = useLocation()
  useEffect(() => { scrollToTop() }, [location.key])
  useEffect(() => { applyMotionAttribute() }, [])
  const openBooking = () => window.location.assign(BOOKING_HANDOFF_URL)
  const openSessionBooking = (_sessionType: SessionType) => { void _sessionType; openBooking() }

  return (
    <BookingContext.Provider value={{ openBooking, openSessionBooking }}>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <AnalyticsConsent />
      <Dock />
      <div className="legacy-site min-h-screen text-[#342b24]">
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            <div key={location.pathname} className="page-enter">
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
            </div>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BookingContext.Provider>
  )
}

export default App
