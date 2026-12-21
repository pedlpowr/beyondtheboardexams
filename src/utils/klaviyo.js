import { calcMonthly } from './calculations'

const PUBLIC_KEY = 'S8hN47'
const LIST_ID    = 'XQPGyU'

function money(n) {
  return n.toLocaleString('en-CA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export async function subscribeToKlaviyo(email, params, careerPhase, firstName = '', marketingConsent = false) {
  const result = calcMonthly(params)

  const netSplitCapped  = Math.round(result.therapistNetCapped)
  const netRental       = Math.round(result.therapistNetRent)
  const monthlyDiff     = Math.round(Math.abs(netSplitCapped - netRental))
  const annualDiff      = monthlyDiff * 12
  const splitWins       = netSplitCapped >= netRental
  const betterOption    = splitWins ? 'Capped Split' : 'Room Rental'
  const worseOption     = splitWins ? 'Room Rental' : 'Capped Split'

  const reportParams = {
    view:     'report',
    fee:      params.treatmentFeeGross,
    split:    Math.round(params.splitRatio * 100),
    capamt:   params.capAmount,
    rent:     params.roomRent,
    overhead: params.selfPaidOverhead,
    gst:      params.gstRate,
    wpm:      params.weeksPerMonth,
    ppw:      params.patientsPerWeek,
  }
  if (firstName) reportParams.name = firstName

  const reportUrl = 'https://beyondtheboardexams.ca/?' + new URLSearchParams(reportParams).toString()

  const calculatorUrl = 'https://beyondtheboardexams.ca/?' + new URLSearchParams({
    fee:      params.treatmentFeeGross,
    ppw:      params.patientsPerWeek,
    split:    Math.round(params.splitRatio * 100),
    cap:      params.capEnabled !== false ? 1 : 0,
    capamt:   params.capAmount,
    rent:     params.roomRent,
    overhead: params.selfPaidOverhead,
    gst:      params.gstRate,
    wpm:      params.weeksPerMonth,
  }).toString()

  const eventProps = {
    first_name:           firstName || '',
    patients_per_week:    params.patientsPerWeek,
    career_phase:         careerPhase,
    marketing_consent:    marketingConsent,
    better_option:        betterOption,
    worse_option:         worseOption,
    split_monthly:        money(netSplitCapped),
    rental_monthly:       money(netRental),
    diff_monthly:         money(monthlyDiff),
    diff_annual:          money(annualDiff),
    split_annual:         money(netSplitCapped * 12),
    rental_annual:        money(netRental * 12),
    gross_monthly_fmt:    money(Math.round(result.grossMonthly)),
    calculator_url:       calculatorUrl,
    report_url:           reportUrl,
  }

  const profileProps = {
    marketing_consent:    marketingConsent,
    treatment_fee:        params.treatmentFeeGross,
    patients_per_week:    params.patientsPerWeek,
    career_phase:         careerPhase,
    cap_enabled:          params.capEnabled !== false,
    cap_amount:           params.capAmount,
    room_rent:            params.roomRent,
    self_paid_overhead:   params.selfPaidOverhead,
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
    ...eventProps,
  }

  // Subscribe to list (adds profile to email list)
  const subResponse = await fetch(
    `https://a.klaviyo.com/client/subscriptions/?company_id=${PUBLIC_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'revision': '2023-12-15' },
      body: JSON.stringify({
        data: {
          type: 'subscription',
          attributes: {
            profile: {
              data: {
                type: 'profile',
                attributes: { email, first_name: firstName || undefined, properties: profileProps },
              },
            },
          },
          relationships: {
            list: { data: { type: 'list', id: LIST_ID } },
          },
        },
      }),
    }
  )

  if (!subResponse.ok && subResponse.status !== 202) {
    const text = await subResponse.text()
    throw new Error(`Klaviyo subscription error ${subResponse.status}: ${text}`)
  }

  // Fire event — this is what triggers the results email flow
  // Template variables use {{ event.X }} syntax, which always resolves reliably
  const eventResponse = await fetch(
    `https://a.klaviyo.com/client/events/?company_id=${PUBLIC_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'revision': '2023-12-15' },
      body: JSON.stringify({
        data: {
          type: 'event',
          attributes: {
            metric: {
              data: {
                type: 'metric',
                attributes: { name: 'Calculator Submitted' },
              },
            },
            profile: {
              data: {
                type: 'profile',
                attributes: { email },
              },
            },
            properties: eventProps,
          },
        },
      }),
    }
  )

  if (!eventResponse.ok && eventResponse.status !== 202) {
    const text = await eventResponse.text()
    throw new Error(`Klaviyo event error ${eventResponse.status}: ${text}`)
  }

  return true
}

export async function subscribeNewsletter(email, firstName = '', source = 'newsletter') {
  const subResponse = await fetch(
    `https://a.klaviyo.com/client/subscriptions/?company_id=${PUBLIC_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'revision': '2023-12-15' },
      body: JSON.stringify({
        data: {
          type: 'subscription',
          attributes: {
            profile: {
              data: {
                type: 'profile',
                attributes: {
                  email,
                  first_name: firstName || undefined,
                  properties: { newsletter_source: source, marketing_consent: true },
                },
              },
            },
          },
          relationships: {
            list: { data: { type: 'list', id: LIST_ID } },
          },
        },
      }),
    }
  )

  if (!subResponse.ok && subResponse.status !== 202) {
    const text = await subResponse.text()
    throw new Error(`Klaviyo subscription error ${subResponse.status}: ${text}`)
  }

  await fetch(
    `https://a.klaviyo.com/client/events/?company_id=${PUBLIC_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'revision': '2023-12-15' },
      body: JSON.stringify({
        data: {
          type: 'event',
          attributes: {
            metric: { data: { type: 'metric', attributes: { name: 'Newsletter Subscribed' } } },
            profile: { data: { type: 'profile', attributes: { email } } },
            properties: { first_name: firstName || '', source },
          },
        },
      }),
    }
  )

  return true
}
