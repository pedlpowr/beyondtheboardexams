import { calcBreakevenCaseload, calcMonthly, fmt } from '../utils/calculations'

export default function BreakevenFinder({ params }) {
  const { breakeven, type } = calcBreakevenCaseload(params)
  const result = calcMonthly(params)
  const totalRentOverhead = params.roomRent + params.selfPaidOverhead
  const capEnabled = params.capEnabled !== false

  const breakevenDisplay = breakeven === null
    ? 'N/A'
    : breakeven > 35
    ? '> 35 pts/wk'
    : `${breakeven.toFixed(1)} pts/wk`

  const breakevenSub = breakeven === null
    ? 'Rent + overhead ≥ cap — split always wins at any volume'
    : breakeven > 35
    ? 'At current rent + overhead, split is always better within normal range'
    : type === 'nocap'
    ? 'Below this: rent wins (you keep 100%). Above this: split takes a bigger slice.'
    : 'Below this: split wins. Above: rent wins (once cap is active).'

  const currentIsSplitBetter = params.patientsPerWeek < (breakeven ?? Infinity)

  return (
    <div className="breakeven-finder">
      <h2>Breakeven Analysis</h2>

      <div className="breakeven-grid">
        {capEnabled && (
          <div className="breakeven-block">
            <div className="be-label">Cap Threshold</div>
            <div className="be-value">
              {result.capThresholdWeekly !== null ? `${result.capThresholdWeekly.toFixed(1)} pts/wk` : 'N/A'}
            </div>
            <div className="be-sub">
              {result.capThresholdTreatments !== null
                ? `Cap kicks in at ${result.capThresholdTreatments.toFixed(1)} treatments/month`
                : 'Cap is disabled'}
            </div>
          </div>
        )}

        <div className="breakeven-block">
          <div className="be-label">Current Status</div>
          <div className={`be-value ${result.isCapActive ? 'green' : capEnabled ? 'orange' : 'neutral-val'}`}>
            {!capEnabled
              ? 'No Cap'
              : result.isCapActive
              ? 'Cap Active'
              : 'Below Cap'}
          </div>
          <div className="be-sub">
            {!capEnabled
              ? `Clinic takes ${Math.round((1 - params.splitRatio) * 100)}% on every treatment`
              : result.isCapActive
              ? `Saving ${fmt(result.monthlySavingsFromCap)}/mo vs no cap`
              : result.capThresholdWeekly !== null
              ? `${(result.capThresholdWeekly - params.patientsPerWeek).toFixed(1)} more pts/wk to hit cap`
              : ''}
          </div>
        </div>

        <div className="breakeven-block">
          <div className="be-label">Rent vs Split Breakeven</div>
          <div className="be-value">{breakevenDisplay}</div>
          <div className="be-sub">{breakevenSub}</div>
        </div>

        <div className="breakeven-block">
          <div className="be-label">Total Monthly Overhead (Rent)</div>
          <div className="be-value">{fmt(totalRentOverhead)}</div>
          <div className="be-sub">Rent {fmt(params.roomRent)} + Overhead {fmt(params.selfPaidOverhead)}</div>
        </div>
      </div>

      <div className="insight-box">
        <strong>Current recommendation:</strong>{' '}
        {currentIsSplitBetter
          ? `At ${params.patientsPerWeek} pts/wk, the split nets more than room rental (${fmt(result.therapistNetCapped)} vs ${fmt(result.therapistNetRent)}).`
          : `At ${params.patientsPerWeek} pts/wk, room rental nets more than the split (${fmt(result.therapistNetRent)} vs ${fmt(result.therapistNetCapped)}).`}
        {!capEnabled && ' Note: cap is disabled — the split percentage applies on all revenue.'}
      </div>
    </div>
  )
}
