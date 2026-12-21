import { useState } from 'react'

// Thresholds based on practitioner experience ("20-25 as a starting point")
// and the early-career risk pattern from the research
const THRESHOLDS = {
  early: { safe: 14, caution: 18 },  // ≤14 green, 15–18 yellow, 19+ orange
  mid:   { safe: 20, caution: 24 },  // ≤20 green, 21–24 yellow, 25+ orange
  late:  { safe: 16, caution: 20 },  // ≤16 green, 17–20 yellow, 21+ orange
}

function getCaseloadStatus(pts, phase) {
  const t = THRESHOLDS[phase]
  if (pts <= t.safe)    return 'green'
  if (pts <= t.caution) return 'yellow'
  return 'orange'
}

const PHASE_LABELS = {
  early: 'Years 0–5',
  mid:   'Years 5–15',
  late:  'Years 15+',
}

const PHASE_SUMMARY = {
  early: 'The highest-risk window. Injuries most often begin here - many before therapists realise it. Prioritise technique and gradual load-building over filling your schedule.',
  mid:   'Typically peak caseload years. Sustainable for most at 20–25 sessions/week, but start building income that doesn\'t depend entirely on hands-on hours.',
  late:  'Pain tends to be more severe and more likely to force an involuntary cut in hours. Plan the transition ahead of time - don\'t let an injury decide it for you.',
}

const PHASE_ADVICE = {
  early: [
    { heading: 'Treat years 0–5 as the danger zone', body: 'Being under 30 with five years of experience or less is a documented risk factor for low back pain in physiotherapy research. Many new grads fill schedules as fast as possible to pay off school - that\'s exactly the wrong time to max out.' },
    { heading: 'Build caseload like an athlete builds training load', body: 'Increase step by step rather than jumping to a full schedule. The connection between daily hours of client contact and injury risk supports watching daily load, not just the weekly total.' },
    { heading: 'The shape of your day matters as much as the total', body: 'Risk comes from sessions stacked on top of each other, not from any single treatment. Breaks between clients, mixing deep and lighter work, and avoiding long sessions back-to-back all reduce that load.' },
    { heading: 'Protect your hands and thumbs first', body: 'Wrist and hand pain are among the most commonly reported problems. Pinch grip is a documented risk factor. Use forearms, elbows, and tools so thumbs aren\'t doing all the deep pressure work.' },
    { heading: 'Treat pain as information, not something to push through', body: 'Many therapists get informal help from colleagues instead of addressing injuries properly, keeping the problem hidden. If something persists more than a couple of weeks, get it assessed.' },
    { heading: 'Set up your finances so your body isn\'t your only lever', body: 'When income depends on client count, there\'s constant pressure to book more. Set prices high enough that a sustainable caseload pays your bills. Keep a cash buffer. Get disability insurance early while you\'re healthy and it\'s cheaper. Budget for CE - high continuing education costs were linked to injury-forced work reduction, possibly because therapists skip training that would protect them.' },
  ],
  mid: [
    { heading: 'Peak caseload - build in a ceiling', body: 'Experienced practitioners commonly cite 20–25 sessions/week as a rough sustainable limit. Treat that as a starting point to adjust to your own body and the kind of work you do - not a research-backed number.' },
    { heading: 'Diversify income away from hands-on hours', body: 'Specialising can let you charge more per session for fewer sessions. Teaching, mentoring, supervising, or clinic ownership are other ways to maintain income without proportional body load.' },
    { heading: 'Conditioning stays non-negotiable', body: 'Grip strength, shoulder stability, core work, and cardio - along with getting regular treatment yourself. Therapists who reported coping well in the Ontario survey described active self-care.' },
    { heading: 'Keep CE current', body: 'High CE costs were associated with injury-forced cutbacks, likely because therapists skip training they can\'t afford. Techniques that protect your body - proper mechanics, tool use, body weight leverage - are worth prioritising.' },
  ],
  late: [
    { heading: 'Plan the shift before an injury forces it', body: 'Later in a career, pain tends to be more severe and more likely to cause an involuntary reduction in hours. Many long-career therapists have made the transition to fewer, higher-value sessions or moved into education, assessment-heavy work, or management.' },
    { heading: 'Fewer, better-paid sessions beats more sessions', body: 'If you can command a higher fee, 15 sessions at $160 may net you more than 22 at $130 - with significantly less load on your body. The calculator can help you model this.' },
    { heading: 'Education, mentorship, and clinic roles', body: 'Supervision, teaching, and clinic ownership are common later-career pivots. They draw on accumulated clinical knowledge without the same repetitive physical load.' },
    { heading: 'Don\'t skip the financial planning', body: 'If a forced reduction is coming, having disability coverage and savings built up over the peak years makes an enormous difference in what that transition looks like.' },
  ],
}

const SOURCES_NOTE = `Research basis: physiotherapy and massage therapy-specific occupational health literature,
including studies from Taiwan and Ontario examining injury prevalence, risk factors (age, years of experience,
daily client contact, pinch grip), and self-reported coping strategies. Where findings are from practitioner
surveys rather than controlled studies, that is noted. The 20–25 session guideline is practitioner experience,
not a research-backed figure.`

export default function CareerGuide({ params, careerPhase, onPhaseChange }) {
  const [openSection, setOpenSection] = useState(null)
  const status = getCaseloadStatus(params.patientsPerWeek, careerPhase)
  const advice = PHASE_ADVICE[careerPhase]
  const t = THRESHOLDS[careerPhase]

  const statusConfig = {
    green:  { label: 'Within sustainable range',     color: 'status-green',  icon: '✓' },
    yellow: { label: 'Approaching the caution zone', color: 'status-yellow', icon: '⚠' },
    orange: { label: 'Above recommended range',      color: 'status-orange', icon: '!' },
  }[status]

  return (
    <div className="career-guide">

      {/* Phase selector */}
      <div className="guide-phase-bar">
        <span className="guide-phase-label">Career phase:</span>
        <div className="guide-phase-btns">
          {Object.entries(PHASE_LABELS).map(([key, label]) => (
            <button
              key={key}
              className={`guide-phase-btn ${careerPhase === key ? 'active' : ''}`}
              onClick={() => onPhaseChange(key)}
            >{label}</button>
          ))}
        </div>
      </div>

      {/* Caseload check */}
      <div className={`caseload-check ${statusConfig.color}`}>
        <div className="check-left">
          <span className="check-icon">{statusConfig.icon}</span>
          <div>
            <div className="check-status">{statusConfig.label}</div>
            <div className="check-detail">
              {params.patientsPerWeek} pts/wk in {PHASE_LABELS[careerPhase].toLowerCase()}&ensp;·&ensp;
              {status === 'green'
                ? `Sustainable range for this phase is roughly ≤${t.safe} pts/wk.`
                : status === 'yellow'
                ? `Caution zone: ${t.safe + 1}–${t.caution} pts/wk. Watch daily load and schedule shape.`
                : `Above ~${t.caution} pts/wk in this phase. Consider whether the financial gain justifies the load.`}
            </div>
          </div>
        </div>
        <div className="check-caveat">
          No evidence-based limit exists - these thresholds reflect practitioner experience, not research.
        </div>
      </div>

      {/* Phase summary */}
      <div className="phase-summary-block">
        <h3 className="phase-summary-heading">{PHASE_LABELS[careerPhase]}</h3>
        <p className="phase-summary-text">{PHASE_SUMMARY[careerPhase]}</p>
      </div>

      {/* Advice cards for this phase */}
      <div className="guide-advice-list">
        {advice.map((item, i) => (
          <div key={i} className="guide-advice-item">
            <button
              className="guide-advice-toggle"
              onClick={() => setOpenSection(openSection === i ? null : i)}
            >
              <span className="advice-num">{i + 1}</span>
              <span className="advice-heading">{item.heading}</span>
              <span className="advice-chevron">{openSection === i ? '▲' : '▼'}</span>
            </button>
            {openSection === i && (
              <p className="advice-body">{item.body}</p>
            )}
          </div>
        ))}
      </div>

      {/* Career arc summary */}
      <div className="career-arc">
        <h3>Planning a long career</h3>
        <div className="arc-phases">
          <div className={`arc-phase ${careerPhase === 'early' ? 'arc-active' : ''}`}>
            <div className="arc-phase-label">Years 0–5</div>
            <p>Focus on technique, conditioning, and a gradual ramp-up. This is when habits get locked in.</p>
          </div>
          <div className={`arc-phase ${careerPhase === 'mid' ? 'arc-active' : ''}`}>
            <div className="arc-phase-label">Years 5–15</div>
            <p>Usually peak caseload. Start building income that doesn't depend only on hands-on hours. Specialising, teaching, mentoring, supervising, or clinic ownership.</p>
          </div>
          <div className={`arc-phase ${careerPhase === 'late' ? 'arc-active' : ''}`}>
            <div className="arc-phase-label">Years 15+</div>
            <p>Plan the shift before an injury forces it. Fewer, higher-value sessions; education; assessment-heavy work; management.</p>
          </div>
        </div>
      </div>

      {/* Research note */}
      <div className="sources-note">
        <strong>Research basis</strong><br />
        {SOURCES_NOTE}
      </div>

    </div>
  )
}
