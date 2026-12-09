export const WEEKS_PER_MONTH = 52 / 12 // 4.333...

export function calcMonthly(params) {
  const {
    treatmentFeeGross,
    gstRate,
    patientsPerWeek,
    weeksPerMonth,
    splitRatio,       // therapist share, e.g. 0.70
    capAmount,        // monthly cap on clinic fee, e.g. 2500
    roomRent,         // flat monthly rent
    selfPaidOverhead, // supplies etc. under room rental
  } = params

  const capEnabled = params.capEnabled !== false
  const effectiveCap = capEnabled ? capAmount : Infinity

  const treatmentsPerMonth = patientsPerWeek * weeksPerMonth
  const grossMonthly = treatmentFeeGross * treatmentsPerMonth
  const preGstBase = treatmentFeeGross / (1 + gstRate / 100)

  const clinicShare = 1 - splitRatio
  const uncappedClinicFee = grossMonthly * clinicShare
  const cappedClinicFee = Math.min(uncappedClinicFee, effectiveCap)

  const therapistNetUncapped = grossMonthly - uncappedClinicFee
  const therapistNetCapped = grossMonthly - cappedClinicFee
  const therapistNetRent = grossMonthly - roomRent - selfPaidOverhead

  const effectiveSplitCapped = therapistNetCapped / grossMonthly
  const capThresholdTreatments = capEnabled ? effectiveCap / (clinicShare * treatmentFeeGross) : null
  const capThresholdWeekly = capEnabled ? capThresholdTreatments / weeksPerMonth : null

  return {
    treatmentsPerMonth,
    grossMonthly,
    preGstBase,
    uncappedClinicFee,
    cappedClinicFee,
    therapistNetUncapped,
    therapistNetCapped,
    therapistNetRent,
    effectiveSplitCapped,
    capThresholdTreatments,
    capThresholdWeekly,
    capEnabled,
    isCapActive: capEnabled && uncappedClinicFee > capAmount,
    monthlySavingsFromCap: capEnabled ? Math.max(0, uncappedClinicFee - capAmount) : 0,
  }
}

export function calcAnnual(monthlyResult, params) {
  const months = 12
  return {
    annualGross: monthlyResult.grossMonthly * months,
    annualClinicFeeCapped: monthlyResult.cappedClinicFee * months,
    annualClinicFeeUncapped: monthlyResult.uncappedClinicFee * months,
    annualNetCapped: monthlyResult.therapistNetCapped * months,
    annualNetUncapped: monthlyResult.therapistNetUncapped * months,
    annualNetRent: monthlyResult.therapistNetRent * months,
    annualSavingsWithCap: monthlyResult.monthlySavingsFromCap * months,
    annualRentCost: params.roomRent * months,
  }
}

export function calcBreakevenCaseload(params) {
  const { treatmentFeeGross, weeksPerMonth, splitRatio, capAmount, roomRent, selfPaidOverhead } = params
  const capEnabled = params.capEnabled !== false
  const clinicShare = 1 - splitRatio
  const totalFixed = roomRent + selfPaidOverhead

  if (!capEnabled) {
    // No cap: rent is flat, split scales with volume → split keeps getting worse
    // Breakeven is where flat rent == % fee: totalFixed = gross * clinicShare
    // p = totalFixed / (treatmentFeeGross * weeksPerMonth * clinicShare)
    const breakeven = totalFixed / (treatmentFeeGross * weeksPerMonth * clinicShare)
    return { breakeven, type: 'nocap' }
  }

  if (totalFixed >= capAmount) {
    // rent+overhead >= cap → split is always better (or equal at cap)
    return { breakeven: null, type: 'capped' }
  }

  // below cap region: both are linear, breakeven before cap kicks in
  const breakeven = totalFixed / (treatmentFeeGross * weeksPerMonth * clinicShare)
  return { breakeven, type: 'capped' }
}

export function buildChartData(params, range = { min: 1, max: 35 }) {
  const rows = []
  for (let p = range.min; p <= range.max; p++) {
    const result = calcMonthly({ ...params, patientsPerWeek: p })
    rows.push({
      patients: p,
      grossMonthly: Math.round(result.grossMonthly),
      netUncapped: Math.round(result.therapistNetUncapped),
      netCapped: Math.round(result.therapistNetCapped),
      netRent: Math.round(result.therapistNetRent),
      clinicFeeCapped: Math.round(result.cappedClinicFee),
      clinicFeeUncapped: Math.round(result.uncappedClinicFee),
    })
  }
  return rows
}

export function buildTableRows(params) {
  const rows = []
  for (let p = 16; p <= 25; p++) {
    const result = calcMonthly({ ...params, patientsPerWeek: p })
    const annual = calcAnnual(result, params)
    rows.push({ patients: p, ...result, ...annual })
  }
  return rows
}

export function calcWastedWork(params) {
  const result = calcMonthly(params)
  const splitNet = result.therapistNetCapped
  const rentNet  = result.therapistNetRent
  const diff     = Math.abs(splitNet - rentNet)

  if (diff < 0.01) return { isEqual: true, diff: 0 }

  const splitWins = splitNet > rentNet

  // Marginal earning per extra patient on the LOSING arrangement
  // — determines how many extra sessions close the gap
  let loserMarginalPerTx
  if (splitWins) {
    // Rental is losing: therapist keeps 100% of each extra treatment
    loserMarginalPerTx = params.treatmentFeeGross
  } else {
    // Split is losing:
    //   - If cap already active → therapist keeps 100% of each extra tx (clinic gets nothing more)
    //   - If below cap → therapist keeps splitRatio % of each extra tx
    loserMarginalPerTx = result.isCapActive
      ? params.treatmentFeeGross
      : params.treatmentFeeGross * params.splitRatio
  }

  const extraTxPerMonth  = diff / loserMarginalPerTx
  const extraPtsPerWeek  = extraTxPerMonth / params.weeksPerMonth
  const extraTxPerYear   = extraTxPerMonth * 12

  return {
    isEqual: false,
    diff,
    splitWins,
    winnerLabel: splitWins
      ? (params.capEnabled !== false ? 'Capped split' : 'Split')
      : 'Room rental',
    loserLabel: splitWins
      ? 'Room rental'
      : (params.capEnabled !== false ? 'Capped split' : 'Split'),
    extraTxPerMonth,
    extraPtsPerWeek,
    extraTxPerYear,
    loserMarginalPerTx,
  }
}

export function fmt(value, decimals = 2) {
  return value.toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function pct(value) {
  return (value * 100).toFixed(1) + '%'
}
