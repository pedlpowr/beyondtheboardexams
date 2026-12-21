import { useState } from 'react'
import { subscribeToKlaviyo } from '../utils/klaviyo'
import { calcMonthly, fmt } from '../utils/calculations'

function buildReportUrl(params, firstName) {
  const p = {
    view:     'report',
    fee:      params.treatmentFeeGross,
    split:    Math.round(params.splitRatio * 100),
    capamt:   params.capAmount,
    rent:     params.roomRent,
    overhead: params.selfPaidOverhead,
    gst:      params.gstRate,
    wpm:      params.weeksPerMonth,
    ppw:      params.patientsPerWeek,
  }
  if (firstName) p.name = firstName
  return '/?' + new URLSearchParams(p).toString()
}

export default function EmailCapture({ params, careerPhase, onDismiss }) {
  const [firstName, setFirstName] = useState(() => localStorage.getItem('rmt_name') ?? '')
  const [email, setEmail]         = useState(() => localStorage.getItem('rmt_email') ?? '')
  const [status, setStatus]           = useState('idle') // idle | loading | success | error
  const [error, setError]             = useState('')
  const [marketingConsent, setConsent] = useState(false)

  const result    = calcMonthly(params)
  const splitWins = result.therapistNetCapped >= result.therapistNetRent
  const winner    = splitWins ? 'capped split' : 'room rental'
  const winnerNet = splitWins ? result.therapistNetCapped : result.therapistNetRent
  const diff      = Math.abs(result.therapistNetCapped - result.therapistNetRent)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || status === 'loading') return
    setStatus('loading')
    setError('')
    try {
      await subscribeToKlaviyo(email, params, careerPhase, firstName, marketingConsent)
      localStorage.setItem('rmt_email', email)
      if (firstName) localStorage.setItem('rmt_name', firstName)
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setError('Something went wrong — please try again.')
    }
  }

  if (status === 'success') {
    const reportUrl = buildReportUrl(params, firstName)
    return (
      <div className="ec-overlay">
        <div className="ec-card">
          <div className="ec-success-icon">✓</div>
          <h2 className="ec-title">{firstName ? `Check your inbox, ${firstName}` : 'Check your inbox'}</h2>
          <p className="ec-sub">
            Your personalized summary is on its way to <strong>{email}</strong>.
          </p>
          <a href={reportUrl} className="ec-primary-btn" style={{ textDecoration: 'none', textAlign: 'center' }}>
            View your report
          </a>
          <button className="ec-skip" onClick={onDismiss}>
            Go to calculator
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="ec-overlay">
      <div className="ec-card">

        {/* Summary preview */}
        <div className="ec-preview">
          <div className="ec-preview-label">Your scenario at {params.patientsPerWeek} pts/wk</div>
          <div className="ec-preview-row">
            <span>{splitWins ? '✓ Capped split' : '  Capped split'}</span>
            <span className={splitWins ? 'ec-winner-val' : ''}>{fmt(result.therapistNetCapped, 0)}/mo</span>
          </div>
          <div className="ec-preview-row">
            <span>{!splitWins ? '✓ Room rental' : '  Room rental'}</span>
            <span className={!splitWins ? 'ec-winner-val' : ''}>{fmt(result.therapistNetRent, 0)}/mo</span>
          </div>
          <div className="ec-preview-verdict">
            <strong>{winner}</strong> earns {fmt(diff, 0)}/mo more
            &ensp;·&ensp;{fmt(diff * 12, 0)}/yr
          </div>
        </div>

        <h2 className="ec-title">Want this emailed to you?</h2>
        <p className="ec-sub">
          Get a personalized summary of your results sent straight to your inbox — free, no spam.
        </p>

        <form onSubmit={handleSubmit} className="ec-form">
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="ec-input"
            autoFocus
          />
          <input
            type="email"
            required
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="ec-input"
          />
          <label className="ec-consent-row">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={e => setConsent(e.target.checked)}
              className="ec-consent-check"
            />
            <span className="ec-consent-label">
              Also send me guides, templates, and updates for BC new-grad RMTs. Unsubscribe any time.
            </span>
          </label>
          <button
            type="submit"
            className="ec-primary-btn"
            disabled={status === 'loading' || !email}
          >
            {status === 'loading' ? 'Sending…' : 'Email my results'}
          </button>
        </form>

        {error && <p className="ec-error">{error}</p>}

        <button className="ec-skip" onClick={onDismiss}>
          No thanks — go straight to calculator
        </button>
      </div>
    </div>
  )
}
