import { calcWastedWork, fmt } from '../utils/calculations'

export default function InsightStrip({ params, annual }) {
  const w = calcWastedWork(params)

  if (w.isEqual) {
    return (
      <div className="insight-strip insight-neutral">
        <span className="insight-icon">＝</span>
        <div>
          <strong>Breakeven</strong> — at {params.patientsPerWeek} pts/wk both arrangements
          earn the same net income.
        </div>
      </div>
    )
  }

  const annualDiff = w.diff * 12

  return (
    <div className={`insight-strip ${w.splitWins ? 'insight-teal' : 'insight-orange'}`}>
      <div className="insight-left">
        <div className="insight-winner-line">
          <span className="insight-winner-badge">{w.winnerLabel}</span>
          <span className="insight-winner-amt">
            {fmt(w.diff, 0)}/mo {annual ? `(${fmt(annualDiff, 0)}/yr)` : ''} more
          </span>
          <span className="insight-at">at {params.patientsPerWeek} pts/wk</span>
        </div>
        <p className="insight-wasted">
          On the <strong>{w.loserLabel}</strong>, you'd need{' '}
          <strong>{w.extraPtsPerWeek.toFixed(1)} extra patient{w.extraPtsPerWeek.toFixed(1) === '1.0' ? '' : 's'}/week</strong>
          {' '}({w.extraTxPerMonth.toFixed(1)} sessions/month,{' '}
          <strong>~{Math.round(w.extraTxPerYear)} sessions/year</strong>){' '}
          just to match — that's {Math.round(w.extraTxPerYear)} treatments of work for{' '}
          <strong>$0 extra income</strong>.
        </p>
      </div>
    </div>
  )
}
