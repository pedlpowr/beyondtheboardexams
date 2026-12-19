import { buildTableRows, fmt } from '../utils/calculations'

export default function ComparisonTable({ params, annual }) {
  const rows = buildTableRows(params)
  const capEnabled = params.capEnabled !== false

  return (
    <div className="table-wrap">
      <h2>Take-Home by Caseload <span className="toggle-note">({annual ? 'Annual' : 'Monthly'})</span></h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Patients /<br />Week</th>
              <th>Total<br />Billings</th>
              <th className="col-teal">Split<br />Take-Home</th>
              <th className="col-orange">Rental<br />Take-Home</th>
              <th>Which Pays More</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isSelected = r.patients === params.patientsPerWeek
              const splitNet = capEnabled
                ? (annual ? r.annualNetCapped   : r.therapistNetCapped)
                : (annual ? r.annualNetUncapped  : r.therapistNetUncapped)
              const rentNet  = annual ? r.annualNetRent : r.therapistNetRent
              const diff     = splitNet - rentNet
              const tied     = Math.abs(diff) < 1

              return (
                <tr key={r.patients} className={isSelected ? 'row-selected' : ''}>
                  <td className="font-bold">{r.patients}/wk</td>
                  <td>{fmt(annual ? r.annualGross : r.grossMonthly, 0)}</td>
                  <td className="col-teal font-bold">{fmt(splitNet, 0)}</td>
                  <td className="col-orange font-bold">{fmt(rentNet, 0)}</td>
                  <td className={tied ? '' : diff > 0 ? 'col-teal' : 'col-orange'}>
                    {tied
                      ? '— tied'
                      : diff > 0
                        ? `Split +${fmt(diff, 0)}`
                        : `Rental +${fmt(-diff, 0)}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="table-note">
        Split take-home uses {capEnabled
          ? `a capped clinic fee (max $${params.capAmount.toLocaleString()}/mo)`
          : `a flat ${Math.round((1 - params.splitRatio) * 100)}% clinic fee`}.{' '}
        Rental take-home is after ${params.roomRent.toLocaleString()}/mo rent and $
        {params.selfPaidOverhead}/mo supplies &amp; software.
        {params.patientsPerWeek < 16 || params.patientsPerWeek > 25
          ? ` Your slider target (${params.patientsPerWeek} pts/wk) is outside the table range — adjust the range in the Table tab.`
          : ''}
      </p>
    </div>
  )
}
