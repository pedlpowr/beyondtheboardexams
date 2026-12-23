import { useState } from 'react'
import PageShell from './PageShell'
import NewsletterStrip from './NewsletterStrip'
import PageMeta from './PageMeta'

const THRESHOLDS = {
  early: { safe: 14, caution: 18 },
  mid:   { safe: 20, caution: 24 },
  late:  { safe: 16, caution: 20 },
}

const PHASE_LABELS = { early: 'Years 0–5', mid: 'Years 5–15', late: 'Years 15+' }

const PHASE_SUMMARY = {
  early: 'The highest-risk window. Injuries most often begin here — many before therapists realise it. Prioritise technique and gradual load-building over filling your schedule.',
  mid:   "Typically peak caseload years. Sustainable for most at 20–25 sessions/week, but start building income that doesn't depend entirely on hands-on hours.",
  late:  "Pain tends to be more severe and more likely to force an involuntary cut in hours. Plan the transition ahead of time — don't let an injury decide it for you.",
}

const PHASE_ADVICE = {
  early: [
    { heading: 'Treat years 0–5 as the danger zone', body: "Being under 30 with five years of experience or less is a documented risk factor for low back pain in physiotherapy research. Many new grads fill schedules as fast as possible to pay off school — that's exactly the wrong time to max out." },
    { heading: 'Build caseload like an athlete builds training load', body: 'Increase step by step rather than jumping to a full schedule. The connection between daily hours of client contact and injury risk supports watching daily load, not just the weekly total.' },
    { heading: 'The shape of your day matters as much as the total', body: 'Risk comes from sessions stacked on top of each other, not from any single treatment. Breaks between clients, mixing deep and lighter work, and avoiding long sessions back-to-back all reduce that load.' },
    { heading: 'Protect your hands and thumbs first', body: "Wrist and hand pain are among the most commonly reported problems. Pinch grip is a documented risk factor. Use forearms, elbows, and tools so thumbs aren't doing all the deep pressure work." },
    { heading: 'Treat pain as information, not something to push through', body: 'Many therapists get informal help from colleagues instead of addressing injuries properly, keeping the problem hidden. If something persists more than a couple of weeks, get it assessed.' },
    { heading: "Set up your finances so your body isn't your only lever", body: "When income depends on client count, there's constant pressure to book more. Set prices high enough that a sustainable caseload pays your bills. Keep a cash buffer. Get disability insurance early while you're healthy and it's cheaper." },
  ],
  mid: [
    { heading: 'Peak caseload — build in a ceiling', body: "Experienced practitioners commonly cite 20–25 sessions/week as a rough sustainable limit. Treat that as a starting point to adjust to your own body and the kind of work you do — not a research-backed number." },
    { heading: 'Diversify income away from hands-on hours', body: "Specialising can let you charge more per session for fewer sessions. Teaching, mentoring, supervising, or clinic ownership are other ways to maintain income without proportional body load." },
    { heading: 'Conditioning stays non-negotiable', body: "Grip strength, shoulder stability, core work, and cardio — along with getting regular treatment yourself. Therapists who reported coping well described active self-care." },
    { heading: 'Keep CE current', body: "Techniques that protect your body — proper mechanics, tool use, body weight leverage — are worth prioritising. High CE costs were associated with injury-forced cutbacks, likely because therapists skip training they can't afford." },
  ],
  late: [
    { heading: 'Plan the shift before an injury forces it', body: "Later in a career, pain tends to be more severe and more likely to cause an involuntary reduction in hours. Many long-career therapists have made the transition to fewer, higher-value sessions or moved into education, assessment-heavy work, or management." },
    { heading: 'Fewer, better-paid sessions beats more sessions', body: "If you can command a higher fee, 15 sessions at $160 may net you more than 22 at $130 — with significantly less load on your body." },
    { heading: 'Education, mentorship, and clinic roles', body: "Supervision, teaching, and clinic ownership are common later-career pivots. They draw on accumulated clinical knowledge without the same repetitive physical load." },
    { heading: "Don't skip the financial planning", body: "If a forced reduction is coming, having disability coverage and savings built up over the peak years makes an enormous difference in what that transition looks like." },
  ],
}

function getStatus(pts, phase) {
  const t = THRESHOLDS[phase]
  if (pts <= t.safe) return 'green'
  if (pts <= t.caution) return 'yellow'
  return 'orange'
}

function getStatusContent(pts, phase) {
  const t = THRESHOLDS[phase]
  const status = getStatus(pts, phase)
  if (status === 'green') {
    return {
      icon: '✓',
      label: 'Sustainable',
      detail: `Sustainable range for this phase is roughly ≤${t.safe} pts/wk.`,
    }
  }
  if (status === 'yellow') {
    return {
      icon: '!',
      label: 'Caution',
      detail: `Caution zone: ${t.safe + 1}–${t.caution} pts/wk. Watch daily load and schedule shape.`,
    }
  }
  return {
    icon: '↑',
    label: 'High Load',
    detail: `Above ~${t.caution} pts/wk for this phase. Consider whether the financial gain justifies the load.`,
  }
}

const ARC_CARDS = [
  {
    phase: 'early',
    text: 'New grads often fill schedules fast to repay debt — the highest-risk combination. Gradual load-building and protecting technique pays off over the full career.',
  },
  {
    phase: 'mid',
    text: 'Peak earning years. Most therapists sustain 20–25 sessions/week. The smart move is diversifying income before the body starts signalling its limits.',
  },
  {
    phase: 'late',
    text: 'Many experienced therapists reduce hands-on hours by choice or necessity. Fewer, higher-value sessions or a shift to education and management extends the career.',
  },
]

export default function GuidePage({ initialPhase = 'early', initialPpw = 20 }) {
  const [phase, setPhase]       = useState(initialPhase)
  const [ppw, setPpw]           = useState(initialPpw)
  const [openIdx, setOpenIdx]   = useState(null)

  const status = getStatus(ppw, phase)
  const { icon, label, detail } = getStatusContent(ppw, phase)

  function switchPhase(p) {
    setPhase(p)
    setOpenIdx(null)
  }

  return (
    <PageShell current="guide">
    <div className="report-page">
      <PageMeta
        title="BC RMT Career Guide"
        description="Caseload targets, income benchmarks, and career milestones for new-grad registered massage therapists in British Columbia."
        path="/career"
      />
      <header className="report-header">
        <div className="report-eyebrow">Career Resource</div>
        <h1 className="report-title">Career Sustainability Guide</h1>
        <p className="report-subtitle">
          Caseload thresholds, injury risk, and long-term income planning for BC RMTs
        </p>
      </header>

      {/* Phase selector + PPW slider */}
      <section className="report-section">
        <div className="guide-controls">
          <div>
            <span className="guide-ctrl-label">Career phase</span>
            <div className="guide-phase-pills">
              {Object.entries(PHASE_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  className={`guide-phase-pill ${phase === key ? 'guide-phase-pill-active' : ''}`}
                  onClick={() => switchPhase(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="guide-ppw-selector">
            <span className="guide-ctrl-label">Current caseload: {ppw} pts/wk</span>
            <input
              type="range"
              min={1}
              max={30}
              value={ppw}
              onChange={(e) => setPpw(Number(e.target.value))}
              className="guide-ppw-slider"
            />
          </div>
        </div>

        {/* Status box */}
        <div className={`guide-status-box guide-status-${status}`}>
          <div className="guide-status-row">
            <div className="guide-status-icon">{icon}</div>
            <div>
              <div className="guide-status-label">{ppw} pts/wk — {label}</div>
              <div className="guide-status-detail">{detail}</div>
            </div>
          </div>
          <div className="guide-status-caveat">
            No evidence-based limit exists — these thresholds reflect practitioner experience, not research.
          </div>
        </div>
      </section>

      {/* Phase summary */}
      <section className="report-section">
        <h2 className="report-section-heading">{PHASE_LABELS[phase]} — Phase Overview</h2>
        <div className="report-callout-closing">
          <p>{PHASE_SUMMARY[phase]}</p>
        </div>
      </section>

      {/* Advice accordion */}
      <section className="report-section">
        <h2 className="report-section-heading">Practical Advice</h2>
        <div className="guide-accordion">
          {PHASE_ADVICE[phase].map((item, i) => (
            <div key={i} className="guide-accordion-item">
              <button
                className="guide-accordion-btn"
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span className="guide-accordion-num">{i + 1}</span>
                <span className="guide-accordion-heading">{item.heading}</span>
                <span className="guide-accordion-chevron">{openIdx === i ? '▲' : '▼'}</span>
              </button>
              {openIdx === i && (
                <div className="guide-accordion-body">{item.body}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Career arc */}
      <section className="report-section">
        <h2 className="report-section-heading">Career Arc</h2>
        <div className="guide-arc">
          {ARC_CARDS.map((card) => (
            <div
              key={card.phase}
              className={`guide-arc-card ${phase === card.phase ? 'guide-arc-active' : ''}`}
              onClick={() => switchPhase(card.phase)}
            >
              <div className="guide-arc-label">{PHASE_LABELS[card.phase]}</div>
              <div className="guide-arc-text">{card.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sources note */}
      <div className="guide-sources">
        <strong>Sources note:</strong> Thresholds and advice draw on published physiotherapy and massage therapy
        occupational health research, practitioner surveys, and college practice guidelines. No single
        evidence-based sessions-per-week limit exists in the literature — the figures here represent
        common practitioner experience and are intended as starting points for reflection, not clinical targets.
      </div>

      <NewsletterStrip source="career-guide" />

      <footer className="report-footer">
        <p>Beyond the Board Exams &nbsp;&middot;&nbsp; RMT Career Resources</p>
      </footer>
    </div>
    </PageShell>
  )
}
