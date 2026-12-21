import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import HomePage from './components/HomePage.jsx'
import ReportPage from './components/ReportPage.jsx'
import GuidePage from './components/GuidePage.jsx'
import BusinessPage from './components/BusinessPage.jsx'

function Root() {
  const sp = new URLSearchParams(window.location.search)
  const view = sp.get('view')

  if (view === 'guide') {
    const phase = ['early', 'mid', 'late'].includes(sp.get('phase')) ? sp.get('phase') : 'early'
    const ppw = parseInt(sp.get('ppw')) || 20
    return <GuidePage initialPhase={phase} initialPpw={ppw} />
  }

  if (view === 'business') {
    return <BusinessPage />
  }

  if (view === 'report') {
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
    const ppw         = parseInt(sp.get('ppw'))      || null
    const userRent    = parseFloat(sp.get('rent'))   || null
    const userOverhead= parseFloat(sp.get('overhead'))|| 0
    return <ReportPage params={params} name={sp.get('name') || ''} rentalTiers={rentalTiers} ppw={ppw} userRent={userRent} userOverhead={userOverhead} />
  }

  if (view === 'calculator') return <App />

  // Backward-compat: old calculator links use ?fee= without view=calculator
  if (sp.has('fee')) return <App />

  // Default: home page
  return <HomePage />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
