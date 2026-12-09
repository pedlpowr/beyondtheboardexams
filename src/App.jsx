import { useState } from 'react'
import InputPanel from './components/InputPanel'
import SummaryCards from './components/SummaryCards'
import ComparisonTable from './components/ComparisonTable'
import BreakevenChart from './components/BreakevenChart'
import BreakevenFinder from './components/BreakevenFinder'
import InsightStrip from './components/InsightStrip'
import CareerGuide from './components/CareerGuide'
import Wizard from './components/Wizard'

const DEFAULTS = {
  treatmentFeeGross: 136.50,
  gstRate: 5,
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
  { key: 'table',     label: 'Full Table' },
  { key: 'breakeven', label: 'Breakeven' },
  { key: 'guide',     label: 'Career Guide' },
]

export default function App() {
  const [params, setParams] = useState(DEFAULTS)
  const [annual, setAnnual] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [showWizard, setShowWizard] = useState(true)
  const [careerPhase, setCareerPhase] = useState('early')

  function handleWizardComplete(wizardParams) {
    setParams(wizardParams)
    setShowWizard(false)
  }

  const reset = () => {
    setParams(DEFAULTS)
    setShowWizard(false)
  }

  return (
    <div className="app">
      {showWizard && (
        <Wizard
          onComplete={handleWizardComplete}
          onSkip={() => setShowWizard(false)}
        />
      )}

      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1>RMT Compensation Calculator</h1>
            <p className="header-sub">70/30 Split (Capped vs. Uncapped) & Straight Room Rental — real-time comparison</p>
          </div>
          <div className="header-actions">
            <button className={`toggle-btn ${!annual ? 'active' : ''}`} onClick={() => setAnnual(false)}>Monthly</button>
            <button className={`toggle-btn ${annual ? 'active' : ''}`} onClick={() => setAnnual(true)}>Annual</button>
            <button className="wizard-relaunch-btn" onClick={() => setShowWizard(true)}>✦ Setup Wizard</button>
            <button className="reset-btn" onClick={reset}>Reset</button>
          </div>
        </div>
      </header>

      <div className="app-body">
        <aside className="sidebar">
          <InputPanel
            params={params}
            onChange={setParams}
            careerPhase={careerPhase}
            onPhaseChange={setCareerPhase}
          />
        </aside>

        <main className="main-content">
          <SummaryCards params={params} annual={annual} />
          <InsightStrip params={params} annual={annual} />

          <nav className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`tab ${activeTab === t.key ? 'tab-active' : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
                {t.key === 'guide' && <span className="tab-dot" />}
              </button>
            ))}
          </nav>

          {activeTab === 'overview'  && <BreakevenChart params={params} />}
          {activeTab === 'table'     && <ComparisonTable params={params} annual={annual} />}
          {activeTab === 'breakeven' && <BreakevenFinder params={params} />}
          {activeTab === 'guide'     && (
            <CareerGuide
              params={params}
              careerPhase={careerPhase}
              onPhaseChange={setCareerPhase}
            />
          )}
        </main>
      </div>
    </div>
  )
}
