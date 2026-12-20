import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ReferenceArea, ResponsiveContainer,
} from 'recharts'
import { buildChartData, calcBreakevenCaseload, fmt } from '../utils/calculations'

const COLORS = {
  capped:      '#0d9488',
  uncapped:    '#3b82f6',
  uncappedDim: '#64748b',
  rent:        '#fb7185',
  current:     '#6366f1',
}

function CurrentDot({ cx, cy, payload, currentPts }) {
  if (payload?.patients !== currentPts) return null
  return <circle cx={cx} cy={cy} r={6} fill="white" stroke="#6366f1" strokeWidth={2.5} />
}

function CustomTooltip({ active, payload, label, capEnabled }) {
  if (!active || !payload?.length) return null

  const byKey = {}
  payload.forEach((p) => { byKey[p.dataKey] = p })

  const splitNet = capEnabled ? byKey.netCapped?.value : byKey.netUncapped?.value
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

function CurrentCallout({ viewBox, splitNet, rentNet, cur }) {
  if (!viewBox || splitNet == null || rentNet == null) return null
  const { x } = viewBox
  const splitBetter = splitNet >= rentNet
  const diff = Math.abs(splitNet - rentNet)
  const flip = cur > 22
  const bx = flip ? x - 112 : x + 10
  const tx = bx + 51

  return (
    <g>
      <rect x={bx} y={4} width={102} height={56} rx={5}
        fill="#1e293b" stroke="#475569" strokeWidth={1} />
      <text x={tx} y={21} fill={COLORS.capped} fontSize={10} fontWeight={600} textAnchor="middle">
        Split  {fmt(splitNet, 0)}
      </text>
      <text x={tx} y={35} fill={COLORS.rent} fontSize={10} fontWeight={600} textAnchor="middle">
        Rental  {fmt(rentNet, 0)}
      </text>
      <text x={tx} y={50} fill={splitBetter ? COLORS.capped : COLORS.rent} fontSize={9} textAnchor="middle">
        {splitBetter ? 'split' : 'rental'} +{fmt(diff, 0)}/mo
      </text>
    </g>
  )
}

function LineSwatch({ color, dashed }) {
  return (
    <svg width="22" height="10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
      <line
        x1="0" y1="5" x2="22" y2="5"
        stroke={color} strokeWidth="2.5"
        strokeDasharray={dashed ? '5 3' : undefined}
      />
    </svg>
  )
}

export default function BreakevenChart({ params }) {
  const data       = buildChartData(params, { min: 8, max: 35 })
  const { breakeven } = calcBreakevenCaseload(params)
  const capEnabled = params.capEnabled !== false
  const cur        = params.patientsPerWeek

  const curData = data.find(d => d.patients === cur)
  const curNet  = curData ? (capEnabled ? curData.netCapped : curData.netUncapped) : null
  const curRent = curData?.netRent ?? null

  const beNote = breakeven === null
    ? { type: 'warning', text: 'With these costs, the revenue split always pays more than room rental.' }
    : breakeven > 35
    ? { type: 'warning', text: `Room rental ($${(params.roomRent + params.selfPaidOverhead).toLocaleString()}/mo total) doesn't become the better deal within the 8–35 pt/wk range shown.` }
    : { type: 'good',    text: `Room rental pays more above ~${breakeven.toFixed(1)} pts/week. Below that, the revenue split puts more in your pocket.` }

  const showBreakeven = breakeven !== null && breakeven > 8 && breakeven <= 35
  const beX           = showBreakeven ? Math.round(breakeven) : null

  return (
    <div className="chart-wrap">
      <h2>Your Monthly Take-Home</h2>
      <p className={`breakeven-note ${beNote.type === 'warning' ? 'warning' : ''}`}>{beNote.text}</p>

      {/* Custom legend — lines + zones, no overlap */}
      <div className="chart-custom-legend">
        <div className="chart-legend-lines">
          <span className="legend-item">
            <LineSwatch color={COLORS.capped} />
            Revenue Split
          </span>
          <span className="legend-item">
            <LineSwatch color={COLORS.rent} />
            Room Rental
          </span>
          <span className="legend-item">
            <svg width="14" height="14" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
              <circle cx="7" cy="7" r="5.5" fill="white" stroke="#6366f1" strokeWidth="2" />
            </svg>
            Your caseload
          </span>
        </div>
        <div className="chart-legend-zones">
          {showBreakeven ? (
            <>
              <span className="legend-item">
                <span className="legend-zone-swatch zone-teal" />Split pays more
              </span>
              <span className="legend-item">
                <span className="legend-zone-swatch zone-orange" />Rental pays more
              </span>
            </>
          ) : breakeven === null ? (
            <span className="legend-item">
              <span className="legend-zone-swatch zone-teal" />Split always pays more
            </span>
          ) : (
            <span className="legend-item">
              <span className="legend-zone-swatch zone-orange" />Rental always pays more
            </span>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 70, right: 16, left: 4, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#3c5070" />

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
            tick={{ fontSize: 12 }}
          />
          <YAxis
            domain={[
              (dataMin) => Math.min(0, Math.floor(dataMin / 500) * 500),
              'auto',
            ]}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 12 }}
            width={42}
          />
          <Tooltip content={<CustomTooltip capEnabled={capEnabled} />} />

          <ReferenceLine
            x={cur}
            stroke="#6366f1"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            label={<CurrentCallout splitNet={curNet} rentNet={curRent} cur={cur} />}
          />
          {showBreakeven && (
            <ReferenceLine
              x={beX}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              label={{ value: `↑ models tie at ${beX} pts/wk`, fill: '#94a3b8', fontSize: 10, position: 'insideTopRight' }}
            />
          )}

          <Line
            type="monotone"
            dataKey={capEnabled ? 'netCapped' : 'netUncapped'}
            name="Revenue Split"
            stroke={COLORS.capped} strokeWidth={2.5}
            dot={(props) => <CurrentDot {...props} currentPts={cur} />}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone" dataKey="netRent"
            name={`Rent ($${params.roomRent.toLocaleString()}/mo)`}
            stroke={COLORS.rent} strokeWidth={2}
            dot={(props) => <CurrentDot {...props} currentPts={cur} />}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
