import { useState, useEffect } from 'react'

const PHASE_THRESHOLDS = {
  early: { safe: 14, caution: 18 },
  mid:   { safe: 20, caution: 24 },
  late:  { safe: 16, caution: 20 },
}

const PROVINCES = [
  { code: 'AB', name: 'Alberta',                 rate: 5  },
  { code: 'BC', name: 'British Columbia',        rate: 5  },
  { code: 'MB', name: 'Manitoba',                rate: 5  },
  { code: 'NB', name: 'New Brunswick',           rate: 15 },
  { code: 'NL', name: 'Newfoundland & Labrador', rate: 15 },
  { code: 'NS', name: 'Nova Scotia',             rate: 15 },
  { code: 'NT', name: 'Northwest Territories',   rate: 5  },
  { code: 'NU', name: 'Nunavut',                 rate: 5  },
  { code: 'ON', name: 'Ontario',                 rate: 13 },
  { code: 'PE', name: 'Prince Edward Island',    rate: 15 },
  { code: 'QC', name: 'Quebec',                  rate: 5  },
  { code: 'SK', name: 'Saskatchewan',            rate: 5  },
  { code: 'YT', name: 'Yukon',                   rate: 5  },
]

function findProvince(code) {
  return PROVINCES.find((p) => p.code === code) ?? PROVINCES.find((p) => p.code === 'BC')
}

export default function InputPanel({ params, onChange, careerPhase, onPhaseChange }) {
  const [province, setProvince] = useState('BC')

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        try {
          const res  = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          )
          const data = await res.json()
          const code = data.principalSubdivisionCode?.split('-')[1]
          const match = PROVINCES.find((p) => p.code === code)
          if (match) {
            setProvince(match.code)
            onChange({ ...params, gstRate: match.rate })
          }
        } catch {}
      },
      () => {}
    )
  }, [])

  function handleProvince(e) {
    const p = findProvince(e.target.value)
    setProvince(p.code)
    onChange({ ...params, gstRate: p.rate })
  }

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

  const currentProvince = findProvince(province)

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

        <div className="field">
          <label>Province / Territory</label>
          <div className="field-input">
            <select value={province} onChange={handleProvince}>
              {PROVINCES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name} — {p.rate}% {p.rate === 5 ? 'GST' : 'HST'}
                </option>
              ))}
            </select>
          </div>
          <p className="field-hint">
            {currentProvince.rate === 5
              ? `${currentProvince.name}: 5% GST applies to treatment fees.`
              : `${currentProvince.name}: ${currentProvince.rate}% HST applies to treatment fees.`}
          </p>
        </div>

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
          if (pts <= t.safe)    return <p className="field-hint phase-hint-green">Within the sustainable range for this phase. See Career Guide tab for details.</p>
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
