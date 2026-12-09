import { buildTableRows, fmt, pct } from '../utils/calculations'

export default function ComparisonTable({ params, annual }) {
  const rows = buildTableRows(params)
  const capEnabled = params.capEnabled !== false

  return (
    <div className="table-wrap">
      <h2>Full Caseload Comparison <span className="toggle-note">({annual ? 'Annual' : 'Monthly'})</span></h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Pts/Wk</th>
              <th>Treatments/Mo</th>
              <th>Gross {annual ? 'Annual' : 'Monthly'}</th>
              <th className="col-teal">{capEnabled ? 'Net — Capped Split' : 'Net — Split (No Cap)'}</th>
              {capEnabled && <th>Net — Uncapped</th>}
              <th className="col-orange">Net — Rent (${params.roomRent.toLocaleString()})</th>
              {capEnabled && <th>Savings vs No Cap</th>}
              <th>Effective Split</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isSelected = r.patients === params.patientsPerWeek
              const rentBeatsSplit = r.therapistNetRent > r.therapistNetCapped
              return (
                <tr key={r.patients} className={isSelected ? 'row-selected' : ''}>
                  <td className="font-bold">{r.patients}/wk</td>
                  <td>{r.treatmentsPerMonth.toFixed(1)}</td>
                  <td>{fmt(annual ? r.annualGross : r.grossMonthly, 0)}</td>
                  <td className="col-teal font-bold">{fmt(annual ? r.annualNetCapped : r.therapistNetCapped, 0)}</td>
                  {capEnabled && <td>{fmt(annual ? r.annualNetUncapped : r.therapistNetUncapped, 0)}</td>}
                  <td className={`font-bold ${rentBeatsSplit ? 'col-green' : 'col-orange'}`}>
                    {fmt(annual ? r.annualNetRent : r.therapistNetRent, 0)}
                    {rentBeatsSplit && <span className="better-badge">↑ better</span>}
                  </td>
                  {capEnabled && (
                    <td className="col-green">{fmt(annual ? r.annualSavingsWithCap : r.monthlySavingsFromCap, 0)}</td>
                  )}
                  <td>{pct(r.effectiveSplitCapped)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="table-note">
        Room rental net shown before self-paid overhead (${params.selfPaidOverhead}/mo for supplies, software, laundry, reception).
        {capEnabled && ' "Savings vs No Cap" = how much the cap saves you each month vs an uncapped split.'}
      </p>
    </div>
  )
}
