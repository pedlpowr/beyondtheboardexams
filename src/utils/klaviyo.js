import { calcMonthly } from './calculations'

const PUBLIC_KEY = 'S8hN47'
const LIST_ID    = 'ViQTWD'

function money(n) {
  return n.toLocaleString('en-CA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export async function subscribeToKlaviyo(email, params, careerPhase) {
  const result = calcMonthly(params)

  const netSplitCapped  = Math.round(result.therapistNetCapped)
  const netRental       = Math.round(result.therapistNetRent)
  const monthlyDiff     = Math.round(Math.abs(netSplitCapped - netRental))
  const annualDiff      = monthlyDiff * 12
  const splitWins       = netSplitCapped >= netRental
  const betterOption    = splitWins ? 'Capped Split' : 'Room Rental'
  const worseOption     = splitWins ? 'Room Rental' : 'Capped Split'

  const profileProps = {
    // Calculator inputs
    treatment_fee:        params.treatmentFeeGross,
    patients_per_week:    params.patientsPerWeek,
    career_phase:         careerPhase,
    cap_enabled:          params.capEnabled !== false,
    cap_amount:           params.capAmount,
    room_rent:            params.roomRent,
    self_paid_overhead:   params.selfPaidOverhead,

    // Raw numbers (for Klaviyo logic/segmentation)
    gross_monthly:        Math.round(result.grossMonthly),
    net_split_capped:     netSplitCapped,
    net_split_uncapped:   Math.round(result.therapistNetUncapped),
    net_room_rental:      netRental,
    monthly_difference:   monthlyDiff,
    annual_difference:    annualDiff,
    net_split_annual:     netSplitCapped * 12,
    net_rental_annual:    netRental * 12,
    better_option:        betterOption,
    worse_option:         worseOption,

    // Pre-formatted strings (use these in email templates)
    fmt_net_split:        `$${money(netSplitCapped)}`,
    fmt_net_rental:       `$${money(netRental)}`,
    fmt_monthly_diff:     `$${money(monthlyDiff)}`,
    fmt_annual_diff:      `$${money(annualDiff)}`,
    fmt_net_split_annual: `$${money(netSplitCapped * 12)}`,
    fmt_net_rental_annual:`$${money(netRental * 12)}`,
    fmt_gross_monthly:    `$${money(Math.round(result.grossMonthly))}`,
  }

  const response = await fetch(
    `https://a.klaviyo.com/client/subscriptions/?company_id=${PUBLIC_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'revision': '2023-12-15',
      },
      body: JSON.stringify({
        data: {
          type: 'subscription',
          attributes: {
            profile: {
              data: {
                type: 'profile',
                attributes: {
                  email,
                  properties: profileProps,
                },
              },
            },
          },
          relationships: {
            list: {
              data: { type: 'list', id: LIST_ID },
            },
          },
        },
      }),
    }
  )

  if (!response.ok && response.status !== 202) {
    const text = await response.text()
    console.error('Klaviyo error', response.status, text)
    throw new Error(`Klaviyo error ${response.status}: ${text}`)
  }

  return true
}
