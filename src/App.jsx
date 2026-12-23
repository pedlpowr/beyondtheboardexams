import { useState, useEffect } from 'react'
import PageMeta from './components/PageMeta'
import InputPanel from './components/InputPanel'
import SiteNav from './components/SiteNav'
import LogoMark from './components/LogoMark'
import SummaryCards from './components/SummaryCards'
import ComparisonTable from './components/ComparisonTable'
import BreakevenChart from './components/BreakevenChart'
import BreakevenFinder from './components/BreakevenFinder'
import InsightStrip from './components/InsightStrip'
import Wizard from './components/Wizard'
import EmailCapture from './components/EmailCapture'

const DEFAULTS = {
  treatmentFeeGross: 135,
  gstRate: 5,
  gstEnabled: true,
  patientsPerWeek: 20,
  weeksPerMonth: 4.33,
  splitRatio: 0.70,
  capEnabled: true,
  capAmount: 2500,
  roomRent: 1600,
  selfPaidOverhead: 300,
}

const TABS = [
  { key: 'overview',  label: 'Chart' },
  { key: 'table',     label: 'Table' },
  { key: 'breakeven', label: 'Breakeven' },
]

function paramsFromUrl() {
  const sp = new URLSearchParams(window.location.search)
  if (!sp.has('fee')) return null
  return {
    treatmentFeeGross: parseFloat(sp.get('fee'))   || DEFAULTS.treatmentFeeGross,
    patientsPerWeek:   parseInt(sp.get('ppw'))      || DEFAULTS.patientsPerWeek,
    splitRatio:        (parseInt(sp.get('split')) || 70) / 100,
    capEnabled:        sp.get('cap') !== '0',
    capAmount:         parseFloat(sp.get('capamt')) || DEFAULTS.capAmount,
    roomRent:          parseFloat(sp.get('rent'))   || DEFAULTS.roomRent,
    selfPaidOverhead:  parseFloat(sp.get('overhead'))|| DEFAULTS.selfPaidOverhead,
    gstRate:           parseFloat(sp.get('gst'))    || DEFAULTS.gstRate,
    gstEnabled:        sp.get('gston') !== '0',
    weeksPerMonth:     parseFloat(sp.get('wpm'))    || DEFAULTS.weeksPerMonth,
  }
}

export default function App() {
  const urlParams = paramsFromUrl()
  const [params, setParams]               = useState(urlParams ?? DEFAULTS)
  const [annual, setAnnual]               = useState(false)
  const [activeTab, setActiveTab]         = useState('overview')
  const [showWizard, setShowWizard]       = useState(!urlParams && !localStorage.getItem('rmt_visited'))
  const [showEmail, setShowEmail]         = useState(false)
  const [careerPhase, setCareerPhase]     = useState('early')
  const [mobileSidebar, setMobileSidebar] = useState(false)
  const [resetKey, setResetKey]           = useState(0)

  function handleWizardComplete(wizardParams) {
    localStorage.setItem('rmt_visited', '1')
    setParams(wizardParams)
    setShowWizard(false)
    setShowEmail(true)
  }

  const reset = () => {
    setParams(DEFAULTS)
    setShowWizard(false)
    setShowEmail(false)
    setResetKey((k) => k + 1)
  }

  return (
    <div className="app">
      <PageMeta
        title="RMT Compensation Calculator"
        description="Compare capped split vs. room rental income as a BC RMT. See your monthly and annual take-home pay at any caseload."
        path="/calculator"
      />
      {showWizard && (
        <Wizard
          onComplete={handleWizardComplete}
          onSkip={() => { localStorage.setItem('rmt_visited', '1'); setShowWizard(false) }}
        />
      )}

      {!showWizard && showEmail && (
        <EmailCapture
          params={params}
          careerPhase={careerPhase}
          onDismiss={() => setShowEmail(false)}
        />
      )}

      <header className="app-header app-header-calc">
        <div className="header-inner">
          <a href="/" className="header-brand">
            <div className="header-logo-box">
              <LogoMark size={28} />
            </div>
            <div className="header-title-block">
              <h1>Beyond the Board Exams</h1>
              <p className="header-sub">RMT Compensation Calculator</p>
            </div>
          </a>
          <div className="header-actions">
            <div className="toggle-group hide-mobile">
              <button className={`toggle-btn ${!annual ? 'active' : ''}`} onClick={() => setAnnual(false)}>Monthly</button>
              <button className={`toggle-btn ${annual ? 'active' : ''}`} onClick={() => setAnnual(true)}>Annual</button>
            </div>
            <button className="email-cta-btn hide-mobile" onClick={() => setShowEmail(true)}>Email Results</button>
            <button className="wizard-relaunch-btn hide-mobile" onClick={() => setShowWizard(true)}>Wizard</button>
            <button className="reset-btn hide-mobile" onClick={reset}>Reset</button>
            <div className="toggle-group show-mobile">
              <button
                className="toggle-btn toggle-btn-highlight"
                onClick={() => setMobileSidebar((v) => !v)}
              >
                {mobileSidebar ? 'Close' : 'Inputs'}
              </button>
            </div>
          </div>
        </div>
        <SiteNav current="calculator" dark />
      </header>

      <div className="app-body">
        <aside className={`sidebar${mobileSidebar ? ' mobile-open' : ''}`}>
          <InputPanel
            key={resetKey}
            params={params}
            onChange={setParams}
            careerPhase={careerPhase}
            onPhaseChange={setCareerPhase}
          />
          <div className="mobile-sidebar-footer show-mobile">
            <div className="toggle-group mobile-period-toggle">
              <button className={`toggle-btn ${!annual ? 'active' : ''}`} onClick={() => setAnnual(false)}>Monthly</button>
              <button className={`toggle-btn ${annual ? 'active' : ''}`} onClick={() => setAnnual(true)}>Annual</button>
            </div>
            <button className="email-cta-btn" onClick={() => { setShowEmail(true); setMobileSidebar(false) }}>Email my results</button>
            <button className="wizard-relaunch-btn" onClick={() => { setShowWizard(true); setMobileSidebar(false) }}>Setup Wizard</button>
            <button className="reset-btn" onClick={reset}>Reset</button>
          </div>
        </aside>

        {mobileSidebar && (
          <div className="mobile-sidebar-backdrop show-mobile" onClick={() => setMobileSidebar(false)} />
        )}

        <main className="main-content">
          <InsightStrip params={params} annual={annual} />
          <SummaryCards params={params} annual={annual} />

          <nav className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`tab ${activeTab === t.key ? 'tab-active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          {activeTab === 'overview'  && <BreakevenChart params={params} />}
          {activeTab === 'table'     && <ComparisonTable params={params} annual={annual} />}
          {activeTab === 'breakeven' && <BreakevenFinder params={params} />}
        </main>
      </div>
    </div>
  )
}
