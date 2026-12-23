import PageShell from './PageShell'
import LogoMark from './LogoMark'
import PageMeta from './PageMeta'

const fmt = (n, d = 2) =>
  '$' + n.toLocaleString('en-CA', { minimumFractionDigits: d, maximumFractionDigits: d })

const fmtPerDay = (n) => {
  const s = n.toFixed(2).replace(/\.?0+$/, '')
  return s.includes('.') ? s : s + '.0'
}

const pct = (n, d = 1) => `${(n * 100).toFixed(d)}%`

function calcMonthly(ppw, { treatmentFeeGross, splitRatio, capAmount, weeksPerMonth, daysPerWeek }) {
  const treatmentsPerMonth = ppw * weeksPerMonth
  const grossMonthly       = treatmentsPerMonth * treatmentFeeGross
  const clinicUncapped     = grossMonthly * (1 - splitRatio)
  const clinicCapped       = Math.min(clinicUncapped, capAmount)
  return {
    ppw,
    perDay: ppw / daysPerWeek,
    treatmentsPerMonth,
    grossMonthly,
    netCapped:   grossMonthly - clinicCapped,
    netUncapped: grossMonthly - clinicUncapped,
    savings:     clinicUncapped - clinicCapped,
  }
}

function calcAnnual(ppw, { treatmentFeeGross, splitRatio, capAmount }) {
  const annualGross          = ppw * 52 * treatmentFeeGross
  const annualClinicCapped   = capAmount * 12
  const annualNetCapped      = annualGross - annualClinicCapped
  const annualClinicUncapped = annualGross * (1 - splitRatio)
  const annualNetUncapped    = annualGross - annualClinicUncapped
  return {
    ppw, annualGross, annualNetCapped,
    therapistSplit: annualNetCapped / annualGross,
    annualNetUncapped,
    annualSavings: annualClinicUncapped - annualClinicCapped,
  }
}

export default function ReportPage({ params = {}, name = '', rentalTiers: propTiers, ppw = null, userRent = null, userOverhead = 0 }) {
  const {
    treatmentFeeGross = 136.50,
    gstRate           = 5,
    gstEnabled        = true,
    splitRatio        = 0.70,
    capAmount         = 2500,
    weeksPerMonth     = 4.33,
    daysPerWeek       = 4,
  } = params

  const clinicRatio       = 1 - splitRatio
  const effectiveGstRate  = gstEnabled ? gstRate : 0
  const preGstFee         = treatmentFeeGross / (1 + effectiveGstRate / 100)
  const capThresholdGross = capAmount / clinicRatio
  const capThresholdTx    = capThresholdGross / treatmentFeeGross
  const capThresholdWkly  = capThresholdTx / weeksPerMonth

  const patientRange = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25]
  const annualSubset = [16, 18, 20, 22, 25]
  const tiers        = propTiers || [1200, 1600, 2000, 2500]

  const p = { treatmentFeeGross, splitRatio, capAmount, weeksPerMonth, daysPerWeek }
  const monthlyRows = patientRange.map(n => calcMonthly(n, p))
  const annualRows  = annualSubset.map(n => calcAnnual(n, { treatmentFeeGross, splitRatio, capAmount }))

  const annualNetRental = (n, tier) => n * 52 * treatmentFeeGross - tier * 12

  const splitPct  = Math.round(splitRatio * 100)
  const clinicPct = Math.round(clinicRatio * 100)
  const r16       = monthlyRows[0]
  const r25       = monthlyRows[9]
  const a25       = annualRows[annualRows.length - 1]
  const today     = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })

  // Winner at the user's specific caseload
  const winnerPpw        = ppw && ppw >= 16 && ppw <= 25 ? ppw : null
  const winnerRow        = winnerPpw ? calcMonthly(winnerPpw, p) : null
  const userRentTotal    = userRent !== null ? userRent + userOverhead : null
  const winnerSplitNet   = winnerRow ? winnerRow.netCapped : null
  const winnerRentalNet  = winnerRow && userRentTotal !== null ? winnerRow.grossMonthly - userRentTotal : null
  const winnerOption     = winnerRentalNet !== null
    ? (winnerRentalNet >= winnerSplitNet ? 'Room Rental' : 'Capped Split')
    : null
  const winnerDiff       = winnerRentalNet !== null
    ? Math.abs(winnerRentalNet - winnerSplitNet)
    : null

  return (
    <PageShell current={null} subtitle="RMT Compensation Calculator">
    <div className="report-page">
      <PageMeta
        title="Your RMT Compensation Report"
        description="Your personalised RMT income comparison — capped split vs. room rental — based on your treatment fee and caseload."
        path="/report"
      />
      <div className="report-actions no-print">
        <button className="report-print-btn" onClick={() => window.print()}>Print / Save PDF</button>
      </div>

      {/* ── Header ── */}
      <header className="report-header">
        <div className="report-brand">
          <LogoMark size={22} />
          <span>Beyond the Board Exams</span>
        </div>
        <div className="report-eyebrow">Compensation &amp; Overhead Analysis</div>
        <h1 className="report-title">RMT Clinic Cost &amp; Revenue Comparison</h1>
        <p className="report-subtitle">
          {splitPct}/{clinicPct} Split (Capped {fmt(capAmount, 0)} vs. Uncapped) &amp; Room Rental ({fmt(tiers[0], 0)} – {fmt(tiers[tiers.length - 1], 0)}/Month)
        </p>
        {name && <p className="report-recipient">Prepared for: <strong>{name}</strong></p>}
        <p className="report-date">{today}</p>
      </header>

      {/* ── Summary Cards ── */}
      <div className="report-stat-cards">
        <div className="report-stat-card">
          <div className="rsc-label">Monthly Net · 16 pts/wk</div>
          <div className="rsc-value">{fmt(r16.netCapped)}</div>
          <div className="rsc-sub">Starting caseload, capped split</div>
        </div>
        <div className="report-stat-card rsc-featured">
          <div className="rsc-label">Monthly Net · 25 pts/wk</div>
          <div className="rsc-value">{fmt(r25.netCapped)}</div>
          <div className="rsc-sub">Full caseload, capped split</div>
        </div>
        <div className="report-stat-card">
          <div className="rsc-label">Cap Kicks In At</div>
          <div className="rsc-value">~{capThresholdWkly.toFixed(1)} pts/wk</div>
          <div className="rsc-sub">{capThresholdTx.toFixed(0)} treatments/month</div>
        </div>
        {winnerOption ? (
          <div className="report-stat-card rsc-winner">
            <div className="rsc-label">Winner at {winnerPpw} pts/wk</div>
            <div className="rsc-value rsc-winner-val">{winnerOption}</div>
            <div className="rsc-sub">{fmt(winnerDiff, 0)}/mo more than the alternative</div>
          </div>
        ) : (
          <div className="report-stat-card">
            <div className="rsc-label">Annual Savings with Cap</div>
            <div className="rsc-value rsc-green">{fmt(a25.annualSavings)}</div>
            <div className="rsc-sub">vs. uncapped 30% at 25 pts/wk</div>
          </div>
        )}
      </div>

      {/* ── 1. Parameters ── */}
      <section className="report-section">
        <h2 className="report-section-heading">1. Scenario Parameters</h2>
        <div className="report-table-scroll">
          <table className="report-table report-params-table">
            <tbody>
              <tr>
                <td>Treatment Fee</td>
                <td>
                  {fmt(treatmentFeeGross)} per 60-min session
                  {gstEnabled
                    ? ` (incl. ${gstRate}% ${gstRate === 5 ? 'GST' : 'HST'} · pre-tax base ${fmt(preGstFee)})`
                    : ' (GST/HST not collected — full fee is revenue)'}
                </td>
              </tr>
              <tr>
                <td>Revenue Split</td>
                <td>
                  {splitPct}% therapist · {clinicPct}% clinic — with {fmt(capAmount, 0)}/month cap on clinic's share
                </td>
              </tr>
              <tr>
                <td>Schedule</td>
                <td>{daysPerWeek} days/week · {weeksPerMonth} weeks/month average · 52-week year for annual figures</td>
              </tr>
              <tr>
                <td>Cap Threshold</td>
                <td>
                  Reached at {fmt(capThresholdGross)} gross/month (~{capThresholdWkly.toFixed(1)} pts/wk) —
                  applies at every caseload shown in this report
                </td>
              </tr>
              <tr>
                <td>Included in Split</td>
                <td>Linens, massage oil, treatment table, Jane booking software, reception, laundry</td>
              </tr>
              <tr>
                <td>Rental Note</td>
                <td>Room rental net figures below are <em>before</em> self-paid overhead. Deduct your estimated
                  monthly costs (supplies, software, reception) before comparing to the capped split.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 2. Monthly Net by Caseload ── */}
      <section className="report-section">
        <h2 className="report-section-heading">2. Monthly Net by Caseload</h2>
        <div className="report-table-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th rowSpan={2}>Patients/wk</th>
                <th rowSpan={2}>Gross Monthly</th>
                <th colSpan={2} className="rpt-th-capped">70/{clinicPct} Split</th>
                <th colSpan={tiers.length} className="rpt-th-rental">
                  Room Rental Net <span className="rpt-th-note">(before self-paid overhead)</span>
                </th>
              </tr>
              <tr>
                <th className="rpt-th-capped-sub">Capped {fmt(capAmount, 0)}</th>
                <th className="rpt-th-capped-sub">Uncapped 30%</th>
                {tiers.map(t => (
                  <th key={t} className="rpt-th-rental-sub">{fmt(t, 0)}/mo</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthlyRows.map((row, i) => (
                <tr key={row.ppw} className={i === 9 ? 'report-row-bold' : ''}>
                  <td>
                    {row.ppw}/wk
                    <span className="report-sub"> ({fmtPerDay(row.perDay)}/day)</span>
                  </td>
                  <td>{fmt(row.grossMonthly)}</td>
                  <td className="rpt-capped-cell">{fmt(row.netCapped)}</td>
                  <td className="rpt-dimmed">{fmt(row.netUncapped)}</td>
                  {tiers.map(t => (
                    <td key={t}>{fmt(row.grossMonthly - t)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="report-table-note">
          The uncapped {clinicPct}% clinic fee exceeds {fmt(capAmount, 0)}/month at every caseload shown above —
          the cap applies throughout, so "Capped {fmt(capAmount, 0)}" is always the better option vs. uncapped.
        </p>
      </section>

      {/* ── 3. Annual Summary ── */}
      <section className="report-section">
        <h2 className="report-section-heading">3. Annual Summary (52 weeks)</h2>
        <div className="report-table-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th>Caseload</th>
                <th>Annual Gross</th>
                <th className="rpt-th-capped-sub">Capped Net</th>
                <th className="rpt-th-capped-sub">Uncapped Net</th>
                <th className="rpt-th-capped-sub">Effective Split (Capped)</th>
                <th className="rpt-th-rental-sub">{fmt(tiers[0], 0)} Rent Net *</th>
                <th>Annual Cap Savings</th>
              </tr>
            </thead>
            <tbody>
              {annualRows.map((row, i) => (
                <tr key={row.ppw} className={i === annualRows.length - 1 ? 'report-row-bold' : ''}>
                  <td>{row.ppw} pts/wk</td>
                  <td>{fmt(row.annualGross)}</td>
                  <td className="rpt-capped-cell">{fmt(row.annualNetCapped)}</td>
                  <td className="rpt-dimmed">{fmt(row.annualNetUncapped)}</td>
                  <td>{pct(row.therapistSplit)} / {pct(1 - row.therapistSplit)}</td>
                  <td>{fmt(annualNetRental(row.ppw, tiers[0]))}</td>
                  <td className="rpt-green">{fmt(row.annualSavings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="report-table-note">
          * {fmt(tiers[0], 0)}/month rent · annual net before self-paid overhead. At {fmt(tiers[0], 0)}/month rent you keep an extra{' '}
          {fmt(capAmount - tiers[0], 0)}/month ({fmt((capAmount - tiers[0]) * 12, 0)}/year) vs. the capped split —
          but only if your self-paid overhead stays below that margin.
        </p>
      </section>

      {/* ── Closing Callout ── */}
      <div className="report-callout report-callout-closing">
        <div className="rcc-heading">Bottom Line</div>
        {winnerOption ? (
          <p>
            At {winnerPpw} patients/week, <strong>{winnerOption}</strong> puts{' '}
            <strong>{fmt(winnerDiff, 0)}/month more</strong> in your pocket
            ({fmt(winnerDiff * 12, 0)}/year). The cap kicks in at ~{capThresholdWkly.toFixed(1)} pts/wk —
            {winnerOption === 'Capped Split'
              ? ` above your caseload, so the split is ahead here. If your volume grows past that threshold, the gap narrows and room rental may overtake it — check the table above.`
              : ` your caseload is already above that point, so the split is growing faster, but the lower fixed cost of room rental still wins at this volume. Check the table above to see where the lines cross.`
            }
          </p>
        ) : (
          <p>
            The {fmt(capAmount, 0)}/month cap kicks in at just ~{capThresholdWkly.toFixed(1)} patients per week — below your
            starting caseload — so you benefit from day one. Scaling from 16 to 25 patients/week
            grows your monthly take-home from{' '}
            <strong>{fmt(r16.netCapped)}</strong> to <strong>{fmt(r25.netCapped)}</strong> while your clinic
            cost stays fixed at {fmt(capAmount, 0)}/month (all supplies, software, and reception included).
            Over a full year at 25 patients/week, the cap saves you{' '}
            <strong>{fmt(a25.annualSavings)}</strong> vs. an uncapped 30% split.
          </p>
        )}
      </div>

      <footer className="report-footer">
        <p>Beyond the Board Exams &nbsp;&middot;&nbsp; RMT Compensation Calculator</p>
        <p>Generated {today}</p>
      </footer>
    </div>
    </PageShell>
  )
}
