const PHASE_THRESHOLDS = {
  early: { safe: 14, caution: 18 },
  mid:   { safe: 20, caution: 24 },
  late:  { safe: 16, caution: 20 },
}

export default function InputPanel({ params, onChange, careerPhase, onPhaseChange }) {
  const set = (key) => (e) => {
    const val = parseFloat(e.target.value)
    if (!isNaN(val)) onChange({ ...params, [key]: val })
  }

  const setInt = (key) => (e) => {
    const val = parseInt(e.target.value, 10)
    if (!isNaN(val)) onChange({ ...params, [key]: val })
  }

  const toggle = (key) => () => onChange({ ...params, [key]: !params[key] })

  const capThresholdPts = params.capEnabled !== false
    ? ((params.capAmount / ((1 - params.splitRatio) * params.treatmentFeeGross)) / params.weeksPerMonth)
    : null

  return (
    <div className="input-panel">
      <h2>Parameters</h2>

      <section>
        <h3>Treatment & Billing</h3>

        <Field
          label="Treatment Fee (incl. GST)"
          prefix="$"
          hint="What you charge per 60-min session, taxes included. Default: $130 base + $6.50 GST."
        >
          <input type="number" step="0.50" min="50" max="300"
            value={params.treatmentFeeGross} onChange={set('treatmentFeeGross')} />
        </Field>

        <Field label="GST Rate" suffix="%"
          hint="Federal goods & services tax applied to treatment fees. Currently 5% in Canada.">
          <input type="number" step="0.5" min="0" max="20"
            value={params.gstRate} onChange={set('gstRate')} />
        </Field>

        <Field label="Weeks per Month"
          hint="Average working weeks/month. 52 ÷ 12 = 4.33, the standard accounting convention.">
          <input type="number" step="0.01" min="1" max="6"
            value={parseFloat(params.weeksPerMonth.toFixed(4))} onChange={set('weeksPerMonth')} />
        </Field>
      </section>

      <section>
        <h3>Revenue Split</h3>

        <Field label="Therapist Share" suffix="%"
          hint="Your cut of each treatment's gross revenue. The clinic keeps the remainder as their fee, which covers overhead included under the split model.">
          <input type="number" step="1" min="50" max="95"
            value={Math.round(params.splitRatio * 100)}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10)
              if (!isNaN(v)) onChange({ ...params, splitRatio: v / 100 })
            }} />
        </Field>

        <div className="split-display">
          <span className="split-pill therapist">{Math.round(params.splitRatio * 100)}% Therapist</span>
          <span className="split-pill clinic">{Math.round((1 - params.splitRatio) * 100)}% Clinic</span>
        </div>

        <div className="cap-row">
          <label className="cap-toggle-label">
            <input type="checkbox" checked={params.capEnabled !== false}
              onChange={toggle('capEnabled')} className="cap-checkbox" />
            Monthly cap on clinic fee
          </label>
          <p className="field-hint" style={{ marginTop: 6 }}>
            {params.capEnabled !== false
              ? 'Limits what the clinic can collect per month — every dollar above the cap goes entirely to you.'
              : 'No cap — clinic takes their % on every treatment regardless of volume.'}
          </p>
        </div>

        {params.capEnabled !== false && (
          <Field label="Cap Amount" prefix="$"
            hint={capThresholdPts && isFinite(capThresholdPts)
              ? `Cap triggers at ~${capThresholdPts.toFixed(1)} pts/wk. Above that, all extra revenue goes to you.`
              : 'Set the maximum monthly clinic fee.'}>
            <input type="number" step="100" min="0" max="10000"
              value={params.capAmount} onChange={set('capAmount')} />
          </Field>
        )}
      </section>

      <section>
        <h3>Room Rental</h3>

        <Field label="Monthly Rent" prefix="$"
          hint="Fixed fee you pay the clinic regardless of how many patients you see that month.">
          <input type="number" step="100" min="0" max="10000"
            value={params.roomRent} onChange={set('roomRent')} />
        </Field>

        <Field label="Self-Paid Overhead / mo" prefix="$"
          hint="Items you'd cover yourself under a room rental — linens, oil, Jane software (~$74), laundry, reception. These are included under the split model.">
          <input type="number" step="50" min="0" max="5000"
            value={params.selfPaidOverhead} onChange={set('selfPaidOverhead')} />
        </Field>
      </section>

      <section>
        <h3>Caseload</h3>
        <div className="field">
          <label>Patients / Week</label>
          <p className="field-hint" style={{ marginTop: 2, marginBottom: 8 }}>
            Your weekly patient target. Highlighted in every table and chart.
          </p>
          <input type="range" min="1" max="35" step="1"
            value={params.patientsPerWeek}
            onChange={setInt('patientsPerWeek')} className="slider" />
          <span className="slider-value">{params.patientsPerWeek} pts / wk</span>
        </div>
      </section>

      <section>
        <h3>Career Phase</h3>
        <div className="phase-selector">
          {[['early','0–5 yrs'],['mid','5–15 yrs'],['late','15+ yrs']].map(([key, label]) => {
            const t = PHASE_THRESHOLDS[key]
            const pts = params.patientsPerWeek
            const status = pts <= t.safe ? 'green' : pts <= t.caution ? 'yellow' : 'orange'
            return (
              <button
                key={key}
                className={`phase-btn ${careerPhase === key ? 'active' : ''} ${careerPhase === key ? `phase-${status}` : ''}`}
                onClick={() => onPhaseChange(key)}
              >{label}</button>
            )
          })}
        </div>
        {(() => {
          const t = PHASE_THRESHOLDS[careerPhase]
          const pts = params.patientsPerWeek
          if (pts <= t.safe) return <p className="field-hint phase-hint-green">Within the sustainable range for this phase. See Career Guide tab for details.</p>
          if (pts <= t.caution) return <p className="field-hint phase-hint-yellow">Approaching the caution zone for this phase. See Career Guide tab.</p>
          return <p className="field-hint phase-hint-orange">Above the recommended range for this career phase. See Career Guide tab.</p>
        })()}
      </section>
    </div>
  )
}

function Field({ label, prefix, suffix, hint, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className="field-input">
        {prefix && <span className="affix">{prefix}</span>}
        {children}
        {suffix && <span className="affix affix-right">{suffix}</span>}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}
