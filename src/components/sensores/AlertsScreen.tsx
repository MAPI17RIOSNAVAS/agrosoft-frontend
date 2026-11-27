import { useState } from 'react'
import type { SensorAlert } from '../../data/sensores'
import { SummaryCard } from './parts'

interface AlertFilterHeaderProps {
  label: string
  value: string
  options: string[]
  onChange: (value: string) => void
}

function AlertFilterHeader({ label, value, options, onChange }: AlertFilterHeaderProps) {
  const isFiltered = value !== 'all'
  return (
    <th>
      <label className={`alert-filter-control ${isFiltered ? 'is-filtered' : ''}`}>
        <span>{label}</span>
        <span className="alert-filter-caret" aria-hidden="true">▾</span>
        {isFiltered && <span className="alert-filter-dot" aria-hidden="true" />}
        <select aria-label={`Filtrar por ${label.toLowerCase()}`} value={value} onChange={e => onChange(e.target.value)}>
          <option value="all">Todos</option>
          {options.map(o => <option key={o}>{o}</option>)}
        </select>
      </label>
    </th>
  )
}

interface AlertsScreenProps {
  /** Alertas ya filtradas por el cultivo activo (si lo hay). */
  alerts: SensorAlert[]
}

const DAY = 86_400_000
// «dd/mm/aaaa hh:mm:ss» → milisegundos
const toMs = (text: string) => {
  const [d, m, rest] = text.split('/')
  const [y, time] = rest.split(' ')
  return new Date(`${y}-${m}-${d}T${time}`).getTime()
}

export default function AlertsScreen({ alerts }: AlertsScreenProps) {
  const [sensor, setSensor] = useState('all')
  const [lot, setLot] = useState('all')
  const [type, setType] = useState('all')
  const sensorNames = [...new Set(alerts.map(a => a.sensor))]
  const lots = [...new Set(alerts.map(a => a.lot))]
  const filtered = alerts.filter(a =>
    (sensor === 'all' || a.sensor === sensor) && (lot === 'all' || a.lot === lot) && (type === 'all' || a.type === type),
  )
  const now = Date.now()
  const startOfToday = new Date().setHours(0, 0, 0, 0)
  const lastWeek = alerts.filter(a => now - toMs(a.date) <= 7 * DAY)

  return (
    <>
      <div className="iot-summary alerts-summary">
        <SummaryCard label="Alertas hoy" value={String(alerts.filter(a => toMs(a.date) >= startOfToday).length)} />
        <SummaryCard label="Activas ahora" value={String(alerts.filter(a => a.active).length)} color="#c73535" />
        <SummaryCard label="Por exceso (7 días)" value={String(lastWeek.filter(a => a.type === 'Exceso').length)} />
        <SummaryCard label="Por déficit (7 días)" value={String(lastWeek.filter(a => a.type === 'Déficit').length)} />
      </div>

      <section className="iot-panel alerts-card">
        <div className="alerts-table-wrap">
          <table className="alerts-table">
            <thead>
              <tr>
                <th>Fecha de la alerta</th>
                <AlertFilterHeader label="Sensor" value={sensor} options={sensorNames} onChange={setSensor} />
                <AlertFilterHeader label="Lote" value={lot} options={lots} onChange={setLot} />
                <th>Sublote</th>
                <th>Valor medido</th>
                <th>Umbral superado</th>
                <AlertFilterHeader label="Tipo de alerta" value={type} options={['Exceso', 'Déficit']} onChange={setType} />
                <th>Notificado a</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td style={{ fontWeight: a.active ? 800 : 650, color: a.active ? '#344039' : undefined }}>{a.sensor}</td>
                  <td>{a.lot}</td>
                  <td>{a.sublot}</td>
                  <td style={{ fontWeight: a.active ? 800 : 650, color: a.active ? (a.type === 'Exceso' ? '#b92f2f' : '#365f78') : undefined }}>{a.measured}</td>
                  <td>{a.threshold}</td>
                  <td>
                    <span className="alert-type-badge" style={a.type === 'Exceso' ? { background: '#fee7e7', color: '#b92f2f' } : { background: '#e7f0f5', color: '#365f78' }}>
                      {a.type}
                    </span>
                  </td>
                  <td>{a.notified}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ padding: 30, textAlign: 'center', color: '#89918c' }}>
                  {alerts.length === 0 ? 'Aún no se ha generado ninguna alerta.' : 'No hay alertas que coincidan con los filtros seleccionados.'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
