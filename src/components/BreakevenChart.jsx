import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts'
import { buildChartData, calcBreakevenCaseload, fmt } from '../utils/calculations'

const COLORS = {
  capped: '#0d9488',
  uncapped: '#3b82f6',
  rent: '#f97316',
}

export default function BreakevenChart({ params }) {
  const data = buildChartData(params, { min: 8, max: 35 })
  const { breakeven } = calcBreakevenCaseload(params)
  const capEnabled = params.capEnabled !== false

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="chart-tooltip">
        <p className="tooltip-title">{label} patients/week</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: {fmt(p.value, 0)}
          </p>
        ))}
      </div>
    )
  }

  const beNote = breakeven === null
    ? { type: 'warning', text: 'Rent + overhead ≥ cap — split is always better.' }
    : breakeven > 35
    ? { type: 'warning', text: `Room rental ($${(params.roomRent + params.selfPaidOverhead).toLocaleString()}/mo total) doesn't beat the split within the 1–35 pt/wk range.` }
    : { type: 'good', text: `Room rental beats the split at ${breakeven.toFixed(1)} patients/week.` }

  return (
    <div className="chart-wrap">
      <h2>Therapist Net by Caseload</h2>
      <p className={`breakeven-note ${beNote.type === 'warning' ? 'warning' : ''}`}>{beNote.text}</p>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="patients"
            label={{ value: 'Patients / Week', position: 'insideBottom', offset: -12 }}
          />
          <YAxis
            domain={[
              (dataMin) => Math.min(0, Math.floor(dataMin / 500) * 500),
              'auto',
            ]}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" />
          <ReferenceLine
            x={params.patientsPerWeek}
            stroke="#6366f1"
            strokeDasharray="4 4"
            label={{ value: 'Current', fill: '#6366f1', fontSize: 11 }}
          />
          {breakeven !== null && breakeven > 0 && breakeven <= 35 && (
            <ReferenceLine
              x={Math.round(breakeven)}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              label={{ value: 'Breakeven', fill: '#94a3b8', fontSize: 11 }}
            />
          )}
          {capEnabled ? (
            <Line
              type="monotone"
              dataKey="netCapped"
              name="Capped Split"
              stroke={COLORS.capped}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
          ) : null}
          <Line
            type="monotone"
            dataKey="netUncapped"
            name={capEnabled ? 'Uncapped Split' : `Split (${Math.round(params.splitRatio * 100)}/${Math.round((1 - params.splitRatio) * 100)}, no cap)`}
            stroke={capEnabled ? COLORS.uncapped : COLORS.capped}
            strokeWidth={capEnabled ? 1.5 : 2.5}
            strokeDasharray={capEnabled ? '5 3' : undefined}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="netRent"
            name={`Rent ($${params.roomRent.toLocaleString()}/mo)`}
            stroke={COLORS.rent}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
