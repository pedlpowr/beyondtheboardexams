import { calcMonthly, calcAnnual, fmt, pct } from '../utils/calculations'

export default function SummaryCards({ params, annual }) {
  const result = calcMonthly(params)
  const ann = calcAnnual(result, params)
  const capEnabled = params.capEnabled !== false

  const splitLabel = capEnabled ? 'Take-Home · Revenue Split' : 'Take-Home · Revenue Split'
  const splitSub = capEnabled
    ? `Clinic fee: ${fmt(annual ? ann.annualClinicFeeCapped : result.cappedClinicFee)}${result.isCapActive ? ' (capped ✓)' : ''}`
    : `Clinic fee: ${fmt(annual ? ann.annualClinicFeeUncapped : result.uncappedClinicFee)} (${Math.round((1 - params.splitRatio) * 100)}% flat)`

  return (
    <div className="summary-cards">
      <Card
        label="Gross Billings"
        value={fmt(annual ? ann.annualGross : result.grossMonthly)}
        sub={`${result.treatmentsPerMonth.toFixed(1)} treatments / month`}
        color="neutral"
      />
      <Card
        label={splitLabel}
        value={fmt(annual ? ann.annualNetCapped : result.therapistNetCapped)}
        sub={splitSub}
        badge={result.isCapActive ? 'CAP ACTIVE' : null}
        color="teal"
      />
      {capEnabled && (
        <Card
          label="Take-Home · No Cap"
          value={fmt(annual ? ann.annualNetUncapped : result.therapistNetUncapped)}
          sub={`${Math.round(params.splitRatio * 100)}/${Math.round((1 - params.splitRatio) * 100)} flat split, no ceiling`}
          color="blue"
        />
      )}
      <Card
        label="Take-Home · Room Rental"
        value={fmt(annual ? ann.annualNetRent : result.therapistNetRent)}
        sub={`After rent + overhead: ${fmt(params.roomRent + params.selfPaidOverhead)}/mo`}
        color="orange"
      />
      {result.isCapActive && (
        <Card
          label="Cap Savings / mo"
          value={fmt(result.monthlySavingsFromCap)}
          sub={`${fmt(result.monthlySavingsFromCap * 12, 0)} saved / year`}
          color="green"
        />
      )}
    </div>
  )
}

function Card({ label, value, sub, badge, color }) {
  return (
    <div className={`card card-${color}`}>
      <div className="card-label">
        {label}
        {badge && <span className="badge">{badge}</span>}
      </div>
      <div className="card-value">{value}</div>
      {sub && <div className="card-sub">{sub}</div>}
    </div>
  )
}
