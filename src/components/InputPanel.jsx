import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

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

  function handleProvince(e) {
    const p = findProvince(e.target.value)
    setProvince(p.code)
    onChange({ ...params, gstRate: p.rate })
  }

  const set    = (key) => (v) => onChange({ ...params, [key]: v })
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
          label="Treatment Fee"
          prefix="$"
          tooltip={params.gstEnabled !== false
            ? "The full amount you charge per session, taxes included. E.g. $136.50 = $130 base + 5% GST. The tax portion is collected from clients and remitted to the government — it's not income you keep."
            : "The amount you charge per session. Since you're not collecting GST/HST, this is your full revenue per treatment."}
        >
          <NumericInput type="number" step="0.50" min="50" max="300"
            value={params.treatmentFeeGross} onChange={set('treatmentFeeGross')} />
        </Field>

        <div className="cap-row">
          <label className="cap-toggle-label">
            <input type="checkbox" checked={params.gstEnabled !== false}
              onChange={toggle('gstEnabled')} className="cap-checkbox" />
            I collect GST / HST
            <FieldTooltip text="In Canada, you must register for GST/HST and charge it once you exceed $30,000 in annual revenue. If you're under that threshold and not yet registered, uncheck this — your fee is your full revenue with no tax to remit." />
          </label>
          {params.gstEnabled !== false && (
            <p className="field-hint" style={{ marginTop: 6 }}>
              Registered for GST/HST — select your province for the applicable rate.
            </p>
          )}
          {params.gstEnabled === false && (
            <p className="field-hint" style={{ marginTop: 6 }}>
              Not GST/HST registered — your full fee is your revenue, no remittance required.
            </p>
          )}
        </div>

        {params.gstEnabled !== false && (
          <div className="field">
            <label>Province / Territory <FieldTooltip text="Selects the sales tax rate for your location. Most provinces use 5% GST; Ontario and Atlantic provinces use HST (13–15%). Tax is collected from clients and remitted to the government — it doesn't affect your take-home." /></label>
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
        )}

        <Field label="Weeks per Month"
          tooltip="How many weeks you work in an average month. 4.33 (52 ÷ 12) is the standard and accounts for months with extra weeks. Only lower it if you take regular unpaid time off.">
          <NumericInput type="number" step="0.01" min="1" max="6"
            value={parseFloat(params.weeksPerMonth.toFixed(4))} onChange={set('weeksPerMonth')} />
        </Field>
      </section>

      <section>
        <h3>Revenue Split</h3>

        <Field label="Your Cut" suffix="%"
          tooltip="Under a revenue split, the clinic keeps a percentage of each treatment to cover overhead — table, linens, booking software, reception, laundry. You keep the rest. At 70%, you'd keep $94.50 of a $135 treatment.">
          <NumericInput type="number" step="1" min="50" max="95"
            parse={(s) => parseInt(s, 10)}
            value={Math.round(params.splitRatio * 100)}
            onChange={(v) => onChange({ ...params, splitRatio: v / 100 })} />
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
            <FieldTooltip text="A ceiling on how much the clinic can collect per month. Once your billings reach the threshold, every additional dollar goes entirely to you — a volume incentive for busier months." />
          </label>
          <p className="field-hint" style={{ marginTop: 6 }}>
            {params.capEnabled !== false
              ? 'Limits what the clinic can collect per month — every dollar above the cap goes entirely to you.'
              : 'No cap — clinic takes their % on every treatment regardless of volume.'}
          </p>
        </div>

        {params.capEnabled !== false && (
          <Field label="Cap Amount" prefix="$"
            tooltip="The maximum the clinic earns from your billings in a month. Above this threshold you keep 100% of additional revenue."
            hint={capThresholdPts && isFinite(capThresholdPts)
              ? `Cap triggers at ~${capThresholdPts.toFixed(1)} pts/wk — above that, all extra revenue is yours.`
              : 'Set the maximum monthly clinic fee.'}>
            <NumericInput type="number" step="100" min="0" max="10000"
              value={params.capAmount} onChange={set('capAmount')} />
          </Field>
        )}
      </section>

      <section>
        <h3>Room Rental</h3>

        <Field label="Monthly Rent" prefix="$"
          tooltip="Under room rental you pay the clinic a flat monthly fee for use of the room — whether or not you're busy. You keep 100% of your fees, but rent is due even on slow months.">
          <NumericInput type="number" step="100" min="0" max="10000"
            value={params.roomRent} onChange={set('roomRent')} />
        </Field>

        <Field label="Supplies & Software / mo" prefix="$"
          tooltip="What you'd pay yourself under a room rental for things the clinic covers under a split: linens, massage oil, Jane booking software (~$74/mo), laundry. Typically $200–$500/mo for a full-time practice.">
          <NumericInput type="number" step="50" min="0" max="5000"
            value={params.selfPaidOverhead} onChange={set('selfPaidOverhead')} />
        </Field>
      </section>

      <section>
        <h3>Caseload</h3>
        <div className="field">
          <label>Patients / Week <FieldTooltip text="The number of treatment sessions you do each week. Full-time RMTs typically see 20–25 patients/week; part-time is 10–15. Use the slider to set your target — your row is highlighted in every chart and table." /></label>
          <input type="range" min="1" max="35" step="1"
            value={params.patientsPerWeek}
            onChange={(e) => set('patientsPerWeek')(parseInt(e.target.value, 10))} className="slider" />
          <span className="slider-value">{params.patientsPerWeek} pts / wk</span>
        </div>
      </section>

      <section>
        <h3>Career Phase <FieldTooltip text="Colour-codes your caseload as sustainable, approaching the upper limit, or above the recommended range. Research links high caseloads early in a career to greater injury risk — this helps you assess your own load." /></h3>
        <div className="phase-selector">
          {[['early','0–5 yrs'],['mid','5–15 yrs'],['late','15+ yrs']].map(([key, label]) => (
            <button
              key={key}
              className={`phase-btn ${careerPhase === key ? 'active' : ''}`}
              onClick={() => onPhaseChange(key)}
            >{label}</button>
          ))}
        </div>
        {(() => {
          const t = PHASE_THRESHOLDS[careerPhase]
          const pts = params.patientsPerWeek
          if (pts <= t.safe)    return <p className="field-hint phase-hint-green">Within the sustainable range for this phase. See Career Guide tab for details.</p>
          if (pts <= t.caution) return <p className="field-hint phase-hint-green">Approaching the upper range for this phase. See Career Guide tab.</p>
          return <p className="field-hint phase-hint-green">Above the recommended range for this career phase. See Career Guide tab.</p>
        })()}
      </section>
    </div>
  )
}

function Field({ label, prefix, suffix, hint, tooltip, children }) {
  return (
    <div className="field">
      <label>
        {label}
        {tooltip && <FieldTooltip text={tooltip} />}
      </label>
      <div className="field-input">
        {prefix && <span className="affix">{prefix}</span>}
        {children}
        {suffix && <span className="affix affix-right">{suffix}</span>}
      </div>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  )
}

function FieldTooltip({ text }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos]   = useState({ top: 0, left: 0 })
  const btnRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function close(e)  { if (!btnRef.current?.contains(e.target)) setOpen(false) }
    function dismiss() { setOpen(false) }
    document.addEventListener('mousedown', close)
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('scroll', dismiss, true)
      window.removeEventListener('resize', dismiss)
    }
  }, [open])

  function show() {
    if (btnRef.current) {
      const r    = btnRef.current.getBoundingClientRect()
      const left = Math.min(r.left, window.innerWidth - 246)
      setPos({ top: r.bottom + 6, left: Math.max(8, left) })
    }
    setOpen(true)
  }

  return (
    <span className="ftip-wrap">
      <button
        type="button"
        className="ftip-btn"
        ref={btnRef}
        onMouseEnter={show}
        onMouseLeave={() => setOpen(false)}
        onClick={() => open ? setOpen(false) : show()}
        aria-label="More info"
      >?</button>
      {open && createPortal(
        <div className="ftip-pop" style={{ top: pos.top, left: pos.left }}>{text}</div>,
        document.body
      )}
    </span>
  )
}

function NumericInput({ value, parse = parseFloat, onChange, ...props }) {
  const [raw, setRaw] = useState(() => String(value))

  useEffect(() => {
    // Only sync from parent if the value changed externally (e.g. Reset),
    // not when our own typing caused the update.
    setRaw((cur) => {
      const parsed = parse(cur)
      if (!isNaN(parsed) && parsed === value) return cur
      return String(value)
    })
  }, [value, parse])

  function handleChange(e) {
    setRaw(e.target.value)
    const num = parse(e.target.value)
    if (!isNaN(num)) onChange(num)
  }

  function handleBlur() {
    setRaw((cur) => (isNaN(parse(cur)) ? String(value) : cur))
  }

  return <input {...props} value={raw} onChange={handleChange} onBlur={handleBlur} />
}
