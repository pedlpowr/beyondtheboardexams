import { useState } from 'react'

export default function Wizard({ onComplete, onSkip }) {
  const [step, setStep]           = useState(0)
  const [answers, setAnswers]     = useState({})
  const [customMode, setCustomMode] = useState(false)
  const [customValue, setCustomValue] = useState('')

  const steps   = buildSteps(answers)
  const current = steps[step]
  const progress = Math.round(((step + 1) / (steps.length + 1)) * 100)

  function answer(key, value) {
    const next = { ...answers, [key]: value }
    setAnswers(next)
    setCustomMode(false)
    setCustomValue('')
    const nextSteps = buildSteps(next)
    if (step + 1 >= nextSteps.length) {
      onComplete(toParams(next))
    } else {
      setStep(step + 1)
    }
  }

  function submitCustom() {
    const val = parseFloat(customValue)
    if (!isNaN(val) && val > 0) answer(current.key, val)
  }

  function back() {
    setCustomMode(false)
    setCustomValue('')
    if (step > 0) setStep(step - 1)
  }

  return (
    <div className="wizard-overlay">
      <div className="wizard-card">
        <div className="wizard-progress-track">
          <div className="wizard-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="wizard-step-counter">Step {step + 1} of {steps.length}</p>

        <div className="wizard-body">
          <h2 className="wizard-question">{current.question}</h2>
          {current.sub && <p className="wizard-sub">{current.sub}</p>}

          {!customMode ? (
            <>
              <div className={`wizard-options ${current.options.length === 3 ? 'cols-3' : current.options.length === 2 ? 'cols-2' : 'cols-2'}`}>
                {current.options.map((opt) => (
                  <button
                    key={opt.label}
                    className={`wizard-opt ${answers[current.key] === opt.value ? 'selected' : ''}`}
                    onClick={() => answer(current.key, opt.value)}
                  >
                    <span className="opt-main">{opt.label}</span>
                    {opt.sub && <span className="opt-sub">{opt.sub}</span>}
                  </button>
                ))}
              </div>
              {current.allowCustom && (
                <button className="wizard-custom-trigger" onClick={() => setCustomMode(true)}>
                  Enter a different amount →
                </button>
              )}
            </>
          ) : (
            <div className="wizard-custom-block">
              <div className="wizard-custom-input">
                {current.prefix && <span className="wizard-prefix">{current.prefix}</span>}
                <input
                  type="number"
                  autoFocus
                  value={customValue}
                  placeholder={current.placeholder ?? '0'}
                  onChange={(e) => setCustomValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitCustom()}
                />
              </div>
              <button className="wizard-continue-btn" disabled={!customValue} onClick={submitCustom}>
                Continue
              </button>
              <button className="wizard-back-link" onClick={() => setCustomMode(false)}>
                ← Back to options
              </button>
            </div>
          )}
        </div>

        <div className="wizard-footer">
          {step > 0
            ? <button className="wizard-back-btn" onClick={back}>← Back</button>
            : <span />
          }
          <button className="wizard-skip-btn" onClick={onSkip}>
            Skip — use defaults
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Step definitions ───────────────────────────── */
function buildSteps(answers) {
  const steps = [

    {
      key: 'fee',
      question: 'What do you charge per session?',
      sub: 'Your rate for a 60-minute massage. Not sure yet? Pick the closest — you can change it after.',
      allowCustom: true,
      prefix: '$',
      placeholder: 'e.g. 135',
      options: [
        { label: '$120', value: 120, sub: 'Starting out / lower cost area' },
        { label: '$130', value: 130, sub: 'Common new-grad rate' },
        { label: '$140', value: 140, sub: 'Mid-range, established practice' },
        { label: '$150', value: 150, sub: 'Higher-end or metro area' },
      ],
    },

    {
      key: 'gstCollected',
      question: 'Do you collect GST or HST from clients?',
      sub: 'In Canada you only need to register for sales tax once you earn over $30,000/year. Many new grads don\'t collect it yet — that\'s completely fine.',
      options: [
        { label: 'Yes, I collect it', value: true,  sub: 'I\'m GST/HST registered' },
        { label: 'No, not yet',       value: false, sub: 'Under $30k/yr or just starting' },
        { label: 'Not sure',          value: false, sub: 'We\'ll assume no tax for now' },
      ],
    },

    {
      key: 'caseload',
      question: 'How many clients do you see each week?',
      sub: 'Pick the range closest to your current or target caseload. 20/wk is a typical full-time load.',
      options: [
        { label: 'Part-time',    value: 10, sub: '8–12/wk · ~2–3 per day' },
        { label: 'Building up',  value: 15, sub: '13–16/wk · ~3–4 per day' },
        { label: 'Full-time',    value: 18, sub: '17–20/wk · ~4–5 per day' },
        { label: 'High volume',  value: 23, sub: '21–25/wk · ~5–6 per day' },
      ],
    },

    {
      key: 'arrangement',
      question: 'What clinic arrangement are you in — or considering?',
      sub: 'The calculator shows all models side by side. This just tells us what to set up first.',
      options: [
        { label: 'Revenue split',      value: 'split',  sub: 'Clinic takes a % of each session fee' },
        { label: 'Room rental',        value: 'rental', sub: 'Pay fixed monthly rent, keep 100% of fees' },
        { label: 'Compare both',       value: 'both',   sub: 'Show me which works better for my situation' },
      ],
    },

  ]

  const arr = answers.arrangement

  if (arr === 'split' || arr === 'both') {
    steps.push({
      key: 'capEnabled',
      question: 'Does your clinic set a maximum on their monthly fee?',
      sub: 'Some clinics cap what they collect each month. Once you hit that ceiling, every extra dollar goes entirely to you — it\'s a big deal when you\'re busy. Check your contract, or ask.',
      options: [
        { label: 'Yes — there\'s a maximum',    value: true,  sub: 'The clinic\'s cut is capped each month' },
        { label: 'No — they take % every time', value: false, sub: 'No ceiling on the clinic\'s share' },
        { label: 'Not sure',                     value: true,  sub: 'We\'ll assume there is one — adjust later' },
      ],
    })

    if (answers.capEnabled === true) {
      steps.push({
        key: 'capAmount',
        question: 'What\'s the most the clinic collects from you per month?',
        sub: 'This is the cap — the ceiling on the clinic\'s cut. It\'s usually written in your contract. Common BC amounts:',
        allowCustom: true,
        prefix: '$',
        placeholder: 'e.g. 2500',
        options: [
          { label: '$2,000 / mo', value: 2000 },
          { label: '$2,500 / mo', value: 2500 },
          { label: '$3,000 / mo', value: 3000 },
          { label: '$3,500 / mo', value: 3500 },
        ],
      })
    }
  }

  if (arr === 'rental' || arr === 'both') {
    steps.push({
      key: 'rent',
      question: 'What\'s your monthly room rental fee?',
      sub: 'The fixed amount you pay the clinic each month — whether you see 5 clients or 25.',
      allowCustom: true,
      prefix: '$',
      placeholder: 'e.g. 1600',
      options: [
        { label: '$1,200 / mo', value: 1200, sub: 'Lower-volume or shared space' },
        { label: '$1,600 / mo', value: 1600, sub: 'Typical BC full-time room' },
        { label: '$2,000 / mo', value: 2000, sub: 'Higher-end or prime location' },
        { label: '$2,500 / mo', value: 2500, sub: 'Metro / premium clinic space' },
      ],
    })

    steps.push({
      key: 'overhead',
      question: 'How much do you spend on supplies each month?',
      sub: 'Under a rental you cover these yourself. Under a split, the clinic usually provides them. Typical items: massage oil, linens, Jane booking (~$74/mo), laundry.',
      options: [
        { label: 'Minimal',    value: 150, sub: '~$150/mo · oil and basic supplies only' },
        { label: 'Typical',    value: 300, sub: '~$300/mo · linens, oil, Jane, laundry' },
        { label: 'Full setup', value: 550, sub: '~$550/mo · includes reception service' },
        { label: 'Not sure',   value: 300, sub: 'Start with $300 — easy to adjust later' },
      ],
    })
  }

  return steps
}

function toParams(answers) {
  return {
    treatmentFeeGross: answers.fee          ?? 135,
    gstEnabled:        answers.gstCollected !== false,
    gstRate:           5,
    weeksPerMonth:     4.33,
    patientsPerWeek:   answers.caseload     ?? 20,
    splitRatio:        0.70,
    capEnabled:        answers.capEnabled   !== false,
    capAmount:         answers.capAmount    ?? 2500,
    roomRent:          answers.rent         ?? 1600,
    selfPaidOverhead:  answers.overhead     ?? 300,
  }
}
