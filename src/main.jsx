import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import { GA_MEASUREMENT_ID } from './analytics'

function GAPageTracker() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: pathname + search,
        send_to: GA_MEASUREMENT_ID,
      })
    }
  }, [pathname, search])
  return null
}
import App from './App.jsx'
import HomePage from './components/HomePage.jsx'
import ReportPage from './components/ReportPage.jsx'
import GuidePage from './components/GuidePage.jsx'
import BusinessPage from './components/BusinessPage.jsx'

function ReportRoute() {
  const [sp] = useSearchParams()
  const params = {
    treatmentFeeGross: parseFloat(sp.get('fee'))    || 136.50,
    gstRate:           parseFloat(sp.get('gst'))    || 5,
    splitRatio:        (parseInt(sp.get('split'))   || 70) / 100,
    capAmount:         parseFloat(sp.get('capamt')) || 2500,
    weeksPerMonth:     parseFloat(sp.get('wpm'))    || 4.33,
    daysPerWeek:       parseInt(sp.get('days'))     || 4,
  }
  const rentalTiers = [
    parseFloat(sp.get('rent1')) || 1200,
    parseFloat(sp.get('rent2')) || 1600,
    parseFloat(sp.get('rent3')) || 2000,
    parseFloat(sp.get('rent4')) || 2500,
  ]
  const ppw          = parseInt(sp.get('ppw'))       || null
  const userRent     = parseFloat(sp.get('rent'))    || null
  const userOverhead = parseFloat(sp.get('overhead')) || 0
  return <ReportPage params={params} name={sp.get('name') || ''} rentalTiers={rentalTiers} ppw={ppw} userRent={userRent} userOverhead={userOverhead} />
}

function GuideRoute() {
  const [sp] = useSearchParams()
  const phase = ['early', 'mid', 'late'].includes(sp.get('phase')) ? sp.get('phase') : 'early'
  const ppw = parseInt(sp.get('ppw')) || 20
  return <GuidePage initialPhase={phase} initialPpw={ppw} />
}

// Handles old ?view= links from Klaviyo emails and bookmarks
function LegacyRedirect() {
  const { search } = useLocation()
  const sp = new URLSearchParams(search)
  const view = sp.get('view')

  if (view === 'calculator' || sp.has('fee')) {
    sp.delete('view')
    return <Navigate to={`/calculator${sp.toString() ? '?' + sp : ''}`} replace />
  }
  if (view === 'guide') {
    sp.delete('view')
    return <Navigate to={`/career${sp.toString() ? '?' + sp : ''}`} replace />
  }
  if (view === 'business') {
    return <Navigate to="/business" replace />
  }
  if (view === 'report') {
    sp.delete('view')
    return <Navigate to={`/report${sp.toString() ? '?' + sp : ''}`} replace />
  }
  return <HomePage />
}

function NotFound() {
  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: 'inherit', textAlign: 'center', padding: '0 24px' }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#14b8a6' }}>404</span>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.03em' }}>Page not found</h1>
      <p style={{ margin: 0, fontSize: 15, color: '#94a3b8', maxWidth: 360 }}>The page you're looking for doesn't exist. Head back to the home page.</p>
      <a href="/" style={{ marginTop: 8, padding: '12px 24px', background: '#14b8a6', color: '#0f172a', borderRadius: 8, fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>Go home</a>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <GAPageTracker />
        <Routes>
          <Route path="/"           element={<LegacyRedirect />} />
          <Route path="/calculator" element={<App />} />
          <Route path="/career"      element={<GuideRoute />} />
          <Route path="/business"   element={<BusinessPage />} />
          <Route path="/report"     element={<ReportRoute />} />
          <Route path="*"           element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
)
