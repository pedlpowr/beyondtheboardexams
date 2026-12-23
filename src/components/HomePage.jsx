import { useState } from 'react'
import SiteNav from './SiteNav'
import LogoMark from './LogoMark'
import NewsletterStrip from './NewsletterStrip'
import PageMeta from './PageMeta'

const PILLARS = [
  {
    cls: 'pillar-teal',
    num: '01',
    heading: 'Business & Practice Systems',
    desc: 'Decode the financial and admin hurdles of BC RMT life — from percentage splits and GST to clinic contracts and direct billing.',
    cta: 'Business Structure',
    ctaHref: '/business',
    note: 'Tax Prep & GST Tool — coming soon',
  },
  {
    cls: 'pillar-sky',
    num: '02',
    heading: 'Career Longevity',
    desc: 'Navigate the milestones that shape a 20-year practice — caseload pacing, when to specialize, pricing decisions, and the path to independent practice.',
    cta: 'Career Guide',
    ctaHref: '/guide',
  },
  {
    cls: 'pillar-purple',
    num: '03',
    heading: 'Protect Your Hands',
    desc: 'For therapists who want year 20 to feel like year 2. Honest comparisons of hand-saving tools — biomechanics, durability, and what actually works between patients.',
    cta: null,
    ctaLabel: 'Coming soon',
    ctaHref: null,
  },
]

function CalcPreview() {
  const [split, setSplit] = useState(65)
  const [rate,  setRate]  = useState(130)
  const [tx,    setTx]    = useState(20)

  const weeklyNet  = rate * tx * (split / 100)
  const monthlyNet = weeklyNet * (52 / 12)
  const annualNet  = weeklyNet * 48
  const annualClinic = rate * tx * ((100 - split) / 100) * 48

  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-CA')

  return (
    <div className="home-calc-card">
      {/* Controls */}
      <div>
        <h2 className="home-calc-heading">Estimate your BC RMT take-home pay.</h2>
        <p className="home-calc-sub">Adjust your clinic split, treatment rate, and weekly caseload.</p>

        <div className="home-calc-slider-group">
          <div className="home-calc-slider-row">
            <span className="home-calc-slider-label">Clinic Split (Your Share)</span>
            <strong className="home-calc-slider-val" style={{ color: '#2dd4bf' }}>{split}% / {100 - split}%</strong>
          </div>
          <input type="range" min="60" max="75" step="1" value={split}
            onChange={e => setSplit(Number(e.target.value))} className="home-calc-slider" />
        </div>

        <div className="home-calc-slider-group">
          <div className="home-calc-slider-row">
            <span className="home-calc-slider-label">60-Min Treatment Rate</span>
            <strong className="home-calc-slider-val" style={{ color: '#38bdf8' }}>${rate} / hr</strong>
          </div>
          <input type="range" min="100" max="175" step="5" value={rate}
            onChange={e => setRate(Number(e.target.value))} className="home-calc-slider" />
        </div>

        <div className="home-calc-slider-group">
          <div className="home-calc-slider-row">
            <span className="home-calc-slider-label">Treatments per Week</span>
            <strong className="home-calc-slider-val" style={{ color: '#c084fc' }}>{tx} tx / wk</strong>
          </div>
          <input type="range" min="8" max="32" step="1" value={tx}
            onChange={e => setTx(Number(e.target.value))} className="home-calc-slider" />
        </div>
      </div>

      {/* Summary */}
      <div className="home-calc-summary">
        <div className="home-calc-summary-top">
          <span className="home-calc-summary-label">Your Estimated Share</span>
          <span className="home-calc-badge">48 Weeks / Yr</span>
        </div>

        <div>
          <p className="home-calc-annual-label">Annual Gross Income (Before Tax)</p>
          <p className="home-calc-annual">{fmt(annualNet)}</p>
        </div>

        <div className="home-calc-mini-grid">
          <div className="home-calc-mini">
            <p className="home-calc-mini-label">Weekly Take-Home</p>
            <p className="home-calc-mini-val" style={{ color: '#2dd4bf' }}>{fmt(weeklyNet)}</p>
          </div>
          <div className="home-calc-mini">
            <p className="home-calc-mini-label">Monthly Avg.</p>
            <p className="home-calc-mini-val" style={{ color: '#38bdf8' }}>{fmt(monthlyNet)}</p>
          </div>
        </div>

        <div className="home-calc-clinic-row">
          <span>Annual Clinic Portion</span>
          <span>{fmt(annualClinic)}</span>
        </div>

        <p className="home-calc-note">
          *Estimates assume 48 working weeks/year. Excludes GST, CPP, income tax, and personal overhead.
        </p>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="app home-page">
      <PageMeta
        title="The Missing Manual for BC New-Grad RMTs"
        description="Practical guides, tools, and career frameworks for BC registered massage therapists — from your first clinic contract to a sustainable 20-year practice."
        path="/"
      />
      <header className="app-header">
        <div className="header-inner">
          <a href="/" className="header-brand">
            <div className="header-logo-box">
              <LogoMark size={28} />
            </div>
            <div className="header-title-block">
              <h1>Beyond the Board Exams</h1>
              <p className="header-sub">The Missing Manual for BC New-Grad RMTs</p>
            </div>
          </a>
        </div>
        <SiteNav current="home" dark />
      </header>

      <main className="home-main">

        {/* ── Hero ── */}
        <section className="home-hero">
          <div className="home-hero-glow-teal" aria-hidden="true" />
          <div className="home-hero-glow-sky"  aria-hidden="true" />
          <div className="home-hero-inner">
            <div className="home-eyebrow">
              <span className="home-eyebrow-dot" />
              For BC Massage Therapists
            </div>
            <h2 className="home-headline">
              Everything massage therapy school didn't teach you.
            </h2>
            <p className="home-subheadline">
              Practical guides, clinic contract tools, and career frameworks — from your first split agreement to a sustainable 20-year practice.
            </p>
            <div className="home-hero-ctas">
              <a href="/calculator" className="home-cta-primary">
                <span>Open Calculator</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
              <a href="/guide"    className="home-cta-secondary">Career Guide</a>
              <a href="/business" className="home-cta-secondary">Business Guide</a>
            </div>
          </div>
        </section>

        {/* ── Three Pillars ── */}
        <section className="home-pillars-section">
          <div className="home-section-wrap">
            <p className="home-section-eyebrow">Three Core Pillars</p>
            <h2 className="home-section-heading">Built for your first year — and your twentieth.</h2>
            <div className="home-pillars-grid">
              {PILLARS.map((p) => (
                <article key={p.num} className={`home-pillar ${p.cls}`}>
                  <span className="pillar-num">{p.num}</span>
                  <h3 className="pillar-heading">{p.heading}</h3>
                  <p className="pillar-desc">{p.desc}</p>
                  <hr className="pillar-divider" />
                  {p.ctaHref ? (
                    <a href={p.ctaHref} className="pillar-cta">
                      {p.cta} →
                    </a>
                  ) : (
                    <span className="pillar-coming">{p.ctaLabel}</span>
                  )}
                  {p.note && <p className="pillar-note">{p.note}</p>}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Calculator Preview ── */}
        <section className="home-calc-section">
          <div className="home-section-wrap">
            <p className="home-section-eyebrow">Quick Estimate</p>
            <h2 className="home-section-heading">Estimate your BC RMT take-home pay.</h2>
            <p className="home-calc-intro">
              Adjust the sliders for a ballpark figure. The full calculator below compares
              revenue split vs. room rental, finds your breakeven caseload, and models cap thresholds — built to your exact numbers.
            </p>
            <CalcPreview />

            {/* Full calculator CTA */}
            <div className="home-calc-cta-box">
              <div>
                <p className="home-calc-cta-heading">Ready for the full picture?</p>
                <p className="home-calc-cta-desc">
                  The compensation calculator shows split vs. room rental side by side, your breakeven caseload, how a monthly cap changes your take-home at every volume, and an interactive chart — all tuned to your actual fee and contract.
                </p>
              </div>
              <a href="/calculator" className="home-cta-primary home-cta-nowrap">
                <span>Open Full Calculator</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </div>
          </div>
        </section>

      </main>

      {/* ── Newsletter ── */}
      <NewsletterStrip source="home-page" />

      {/* ── Footer ── */}
      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="home-footer-top">
            <a href="/" className="home-footer-brand">
              <div className="home-footer-brand-box">
                <LogoMark size={22} />
              </div>
              <div>
                <p className="home-footer-brand-name">Beyond the Board Exams</p>
                <p className="home-footer-brand-tag">The Missing Manual for BC New-Grad RMTs</p>
              </div>
            </a>
            <nav className="home-footer-links">
              <a href="/">Home</a>
              <a href="/calculator">Calculator</a>
              <a href="/guide">Career Guide</a>
              <a href="/business">Business Structure</a>
            </nav>
          </div>
          <p className="home-footer-copy">
            &copy; {new Date().getFullYear()} Beyond the Board Exams. Crafted for Registered Massage Therapists in British Columbia.
          </p>
        </div>
      </footer>
    </div>
  )
}
