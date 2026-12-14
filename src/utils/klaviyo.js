import { calcMonthly } from './calculations'

const PUBLIC_KEY = 'S8hN47'
const LIST_ID    = 'XQPGyU'

export async function subscribeToKlaviyo(email, params, careerPhase) {
  const result = calcMonthly(params)

  const profileProps = {
    // Calculator snapshot
    treatment_fee:       params.treatmentFeeGross,
    patients_per_week:   params.patientsPerWeek,
    career_phase:        careerPhase,
    arrangement:         params.capEnabled !== false ? 'split_capped' : 'split_uncapped',
    cap_enabled:         params.capEnabled !== false,
    cap_amount:          params.capAmount,
    room_rent:           params.roomRent,
    self_paid_overhead:  params.selfPaidOverhead,
    // Monthly results
    gross_monthly:       Math.round(result.grossMonthly),
    net_split_capped:    Math.round(result.therapistNetCapped),
    net_split_uncapped:  Math.round(result.therapistNetUncapped),
    net_room_rental:     Math.round(result.therapistNetRent),
    better_option:       result.therapistNetCapped >= result.therapistNetRent ? 'split' : 'rental',
    monthly_difference:  Math.round(Math.abs(result.therapistNetCapped - result.therapistNetRent)),
    // Annual
    net_split_annual:    Math.round(result.therapistNetCapped * 12),
    net_rental_annual:   Math.round(result.therapistNetRent * 12),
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
    throw new Error(`Klaviyo error ${response.status}: ${text}`)
  }

  return true
}
