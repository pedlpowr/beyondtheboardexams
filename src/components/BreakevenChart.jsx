import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceLine, ReferenceArea, ResponsiveContainer,
} from 'recharts'
import { buildChartData, calcBreakevenCaseload, fmt } from '../utils/calculations'

const COLORS = {
  capped:   '#0d9488',
  uncapped: '#3b82f6',
  rent:     '#f97316',
  current:  '#6366f1',
}

function CurrentDot({ cx, cy, payload, currentPts }) {
  if (payload?.patients !== currentPts) return null
  return <circle cx={cx} cy={cy} r={6} fill="white" stroke="#6366f1" strokeWidth={2.5} />
}

function CustomTooltip({ active, payload, label, capEnabled }) {
  if (!active || !payload?.length) return null

  const byKey = {}
  payload.forEach((p) => { byKey[p.dataKey] = p })

  const splitNet = capEnabled
    ? byKey.netCapped?.value
    : byKey.netUncapped?.value
  const rentNet  = byKey.netRent?.value
  const diff     = splitNet != null && rentNet != null ? splitNet - rentNet : null
  const leader   = diff > 0 ? 'Split leads' : diff < 0 ? 'Rental leads' : 'Tied'
  const leaderColor = diff > 0 ? COLORS.capped : diff < 0 ? COLORS.rent : '#6b7280'

  return (
    <div className="chart-tooltip">
      <p className="tooltip-title">{label} patients / week</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{fmt(p.value, 0)}</strong>
        </p>
      ))}
      {diff !== null && (
        <p className="tooltip-verdict" style={{ color: leaderColor }}>
          {leader} by {fmt(Math.abs(diff), 0)}/mo
        </p>
      )}
    </div>
  )
}

export default function BreakevenChart({ params }) {
  const data       = buildChartData(params, { min: 8, max: 35 })
  const { breakeven } = calcBreakevenCaseload(params)
  const capEnabled = params.capEnabled !== false
  const cur        = params.patientsPerWeek

  const beNote = breakeven === null
    ? { type: 'warning', text: 'Rent + overhead ≥ cap — split is always better across all caseloads.' }
    : breakeven > 35
    ? { type: 'warning', text: `Room rental ($${(params.roomRent + params.selfPaidOverhead).toLocaleString()}/mo total) doesn't overtake the split within the 8–35 pt/wk range.` }
    : { type: 'good',    text: `Room rental pulls ahead at ${breakeven.toFixed(1)} patients/week.` }

  const showBreakeven = breakeven !== null && breakeven > 8 && breakeven <= 35
  const beX           = showBreakeven ? Math.round(breakeven) : null

  return (
    <div className="chart-wrap">
      <h2>Therapist Net by Caseload</h2>
      <p className={`breakeven-note ${beNote.type === 'warning' ? 'warning' : ''}`}>{beNote.text}</p>

      <div className="chart-legend-hint">
        {showBreakeven ? (
          <>
            <span className="legend-swatch" style={{ background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.3)' }} />
            <span>Split wins</span>
            <span className="legend-swatch" style={{ background: 'rgba(249,115,22,0.10)', border: '1px solid rgba(249,115,22,0.25)', marginLeft: 12 }} />
            <span>Rental wins</span>
          </>
        ) : breakeven === null ? (
          <>
            <span className="legend-swatch" style={{ background: 'rgba(13,148,136,0.12)', border: '1px solid rgba(13,148,136,0.3)' }} />
            <span>Split always wins</span>
          </>
        ) : (
          <>
            <span className="legend-swatch" style={{ background: 'rgba(249,115,22,0.10)', border: '1px solid rgba(249,115,22,0.25)' }} />
            <span>Rental always wins</span>
          </>
        )}
        <span style={{ marginLeft: 16 }}>
          <svg width="12" height="12" style={{ verticalAlign: 'middle', marginRight: 4 }}>
            <circle cx="6" cy="6" r="5" fill="white" stroke="#6366f1" strokeWidth="2" />
          </svg>
          Your caseload
        </span>
      </div>

      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

          {/* Winner zone shading */}
          {showBreakeven ? (
            <>
              <ReferenceArea x1={8}   x2={beX} fill="rgba(13,148,136,0.08)"  ifOverflow="hidden" />
              <ReferenceArea x1={beX} x2={35}  fill="rgba(249,115,22,0.07)" ifOverflow="hidden" />
            </>
          ) : breakeven === null ? (
            <ReferenceArea x1={8} x2={35} fill="rgba(13,148,136,0.08)" ifOverflow="hidden" />
          ) : (
            <ReferenceArea x1={8} x2={35} fill="rgba(249,115,22,0.07)" ifOverflow="hidden" />
          )}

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
          <Tooltip content={<CustomTooltip capEnabled={capEnabled} />} />
          <Legend verticalAlign="top" />

          {/* Current caseload marker */}
          <ReferenceLine
            x={cur}
            stroke="#6366f1"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            label={{ value: `↑ ${cur} pts`, fill: '#6366f1', fontSize: 11, position: 'top' }}
          />

          {/* Breakeven marker */}
          {showBreakeven && (
            <ReferenceLine
              x={beX}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              label={{ value: 'Breakeven', fill: '#94a3b8', fontSize: 11, position: 'insideTopRight' }}
            />
          )}

          {capEnabled && (
            <Line
              type="monotone"
              dataKey="netCapped"
              name="Capped Split"
              stroke={COLORS.capped}
              strokeWidth={2.5}
              dot={(props) => <CurrentDot {...props} currentPts={cur} />}
              activeDot={{ r: 5 }}
            />
          )}
          <Line
            type="monotone"
            dataKey="netUncapped"
            name={capEnabled
              ? 'Uncapped Split'
              : `Split (${Math.round(params.splitRatio * 100)}/${Math.round((1 - params.splitRatio) * 100)}, no cap)`}
            stroke={capEnabled ? COLORS.uncapped : COLORS.capped}
            strokeWidth={capEnabled ? 1.5 : 2.5}
            strokeDasharray={capEnabled ? '5 3' : undefined}
            dot={capEnabled ? false : (props) => <CurrentDot {...props} currentPts={cur} />}
            activeDot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="netRent"
            name={`Rent ($${params.roomRent.toLocaleString()}/mo)`}
            stroke={COLORS.rent}
            strokeWidth={2}
            dot={(props) => <CurrentDot {...props} currentPts={cur} />}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
