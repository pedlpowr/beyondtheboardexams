import { useState } from 'react'

export default function Wizard({ onComplete, onSkip }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [customMode, setCustomMode] = useState(false)
  const [customValue, setCustomValue] = useState('')

  const steps = buildSteps(answers)
  const current = steps[step]
  const progress = Math.round((step / steps.length) * 100)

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
        {/* Progress */}
        <div className="wizard-progress-track">
          <div className="wizard-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="wizard-step-counter">Step {step + 1} of {steps.length}</p>

        {/* Question */}
        <div className="wizard-body">
          <h2 className="wizard-question">{current.question}</h2>
          {current.sub && <p className="wizard-sub">{current.sub}</p>}

          {!customMode ? (
            <>
              <div className={`wizard-options ${current.options.length === 3 ? 'cols-3' : 'cols-2'}`}>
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
                  Enter a custom amount →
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
                  placeholder={current.placeholder ?? '0.00'}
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

        {/* Footer nav */}
        <div className="wizard-footer">
          {step > 0
            ? <button className="wizard-back-btn" onClick={back}>← Back</button>
            : <span />
          }
          <button className="wizard-skip-btn" onClick={onSkip}>
            Skip — go to calculator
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
      question: 'What do you charge per treatment?',
      sub: 'Your posted rate per 60-min session, taxes included (GST).',
      allowCustom: true,
      prefix: '$',
      placeholder: 'e.g. 136.50',
      options: [
        { label: '$120', value: 120 },
        { label: '$130', value: 130 },
        { label: '$136.50', value: 136.50, sub: 'PDF default' },
        { label: '$150', value: 150 },
      ],
    },
    {
      key: 'caseload',
      question: 'How many patients do you see per week?',
      sub: 'Rough weekly count — you can fine-tune this in the calculator.',
      options: [
        { label: '8–12 / wk', value: 10, sub: '~2–3 per day' },
        { label: '13–16 / wk', value: 15, sub: '~3–4 per day' },
        { label: '17–20 / wk', value: 18, sub: '~4–5 per day' },
        { label: '21–25 / wk', value: 22, sub: '~5–6 per day' },
      ],
    },
    {
      key: 'arrangement',
      question: 'What type of arrangement are you exploring?',
      sub: 'The calculator always shows all models — this tailors what gets set up first.',
      options: [
        { label: 'Revenue split', value: 'split', sub: 'Clinic takes a % of your billings' },
        { label: 'Room rental', value: 'rental', sub: 'Fixed monthly rent, you keep 100%' },
        { label: 'Comparing both', value: 'both', sub: 'Help me decide between them' },
      ],
    },
  ]

  const arr = answers.arrangement

  if (arr === 'split' || arr === 'both') {
    steps.push({
      key: 'capEnabled',
      question: 'Does the clinic cap their monthly fee?',
      sub: 'A cap limits what the clinic collects — once reached, every extra dollar goes entirely to you.',
      options: [
        { label: 'Yes — there\'s a cap', value: true },
        { label: 'No cap', value: false, sub: 'They take their % on all billings' },
      ],
    })

    if (answers.capEnabled === true) {
      steps.push({
        key: 'capAmount',
        question: 'What\'s the monthly cap on the clinic fee?',
        sub: 'The maximum the clinic can collect per month.',
        allowCustom: true,
        prefix: '$',
        placeholder: 'e.g. 2500',
        options: [
          { label: '$2,000 / mo', value: 2000 },
          { label: '$2,500 / mo', value: 2500, sub: 'PDF default' },
          { label: '$3,000 / mo', value: 3000 },
          { label: '$3,500 / mo', value: 3500 },
        ],
      })
    }
  }

  if (arr === 'rental' || arr === 'both') {
    steps.push({
      key: 'rent',
      question: 'What\'s the monthly room rental?',
      sub: 'Fixed fee you pay the clinic regardless of how many patients you see.',
      allowCustom: true,
      prefix: '$',
      placeholder: 'e.g. 1600',
      options: [
        { label: '$1,200 / mo', value: 1200 },
        { label: '$1,600 / mo', value: 1600, sub: 'PDF default' },
        { label: '$2,000 / mo', value: 2000 },
        { label: '$2,500 / mo', value: 2500 },
      ],
    })

    steps.push({
      key: 'overhead',
      question: 'How much would you spend on supplies & admin?',
      sub: 'Monthly cost of items you\'d cover yourself under a room rental — linens, oil, Jane software, laundry, reception. These are bundled into a split arrangement.',
      options: [
        { label: 'Minimal', value: 150, sub: '~$150 / mo' },
        { label: 'Moderate', value: 300, sub: '~$300 / mo (PDF default)' },
        { label: 'Full setup', value: 550, sub: '~$550 / mo' },
        { label: 'Not sure', value: 300, sub: 'Use the $300 default' },
      ],
    })
  }

  return steps
}

function toParams(answers) {
  return {
    treatmentFeeGross: answers.fee ?? 136.50,
    gstRate: 5,
    weeksPerMonth: 4.33,
    patientsPerWeek: answers.caseload ?? 20,
    splitRatio: 0.70,
    capEnabled: answers.capEnabled !== false,
    capAmount: answers.capAmount ?? 2500,
    roomRent: answers.rent ?? 1600,
    selfPaidOverhead: answers.overhead ?? 300,
  }
}
