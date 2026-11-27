import { useCallback, useEffect, useState } from 'react'
import { Pencil, PlugZap, Trash2 } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { LiveSensor } from '../../data/sensores'
import { addManualReading, formatDateTime, formatValue, loadReadings, type Reading } from '../../services/sensores'
import { DetailFact } from './parts'

interface SensorDetailProps {
  sensor: LiveSensor
  canManage: boolean
  onEdit: () => void
  /** Activa o desactiva el sensor. */
  onToggleConnection: () => void
  onDelete: () => void
  /** Se llama tras registrar una lectura de prueba para refrescar los datos. */
  onReading: () => void
}

const PERIODS: { label: string; hours: number }[] = [
  { label: '24 h', hours: 24 },
  { label: '7 días', hours: 168 },
  { label: '30 días', hours: 720 },
]
const two = (n: number) => String(n).padStart(2, '0')

export default function SensorDetail({ sensor, canManage, onEdit, onToggleConnection, onDelete, onReading }: SensorDetailProps) {
  const [period, setPeriod] = useState(PERIODS[0])
  const [readings, setReadings] = useState<Reading[] | null>(null)
  const [error, setError] = useState('')
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const connected = sensor.status !== 'offline'
  const decimals = sensor.displayValue.includes(',') ? sensor.displayValue.split(',')[1].length : 0

  const load = useCallback(() => {
    loadReadings(sensor.id, period.hours).then(setReadings).catch(e => setError(e instanceof Error ? e.message : 'No se pudo cargar el histórico.'))
  }, [sensor.id, period.hours])
  // Se recarga al cambiar el período y cada vez que llega una medición nueva
  useEffect(() => { load() }, [load, sensor.lastMeasurement])

  const chartData = (readings ?? []).map(r => {
    const d = new Date(r.date)
    return {
      time: period.hours <= 24 ? `${two(d.getHours())}:${two(d.getMinutes())}` : `${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`,
      value: r.value,
    }
  })
  const values = chartData.map(p => p.value)
  const low = Math.min(sensor.min, ...values)
  const high = Math.max(sensor.max, ...values)
  const pad = Math.max((high - low) * 0.15, 1)
  const domain: [number, number] = [Math.floor(low - pad), Math.ceil(high + pad)]

  const sendManual = async () => {
    if (!manual.trim()) return
    setBusy(true)
    setNotice('')
    try {
      const res = await addManualReading(sensor.id, manual)
      setNotice(res.alertaGenerada ? `Lectura registrada: ${res.condicion}. Se generó una alerta.` : `Lectura registrada: ${res.condicion}.`)
      setManual('')
      load()
      onReading()
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'No se pudo registrar la lectura.')
    }
    setBusy(false)
  }

  const recent = [...(readings ?? [])].reverse().slice(0, 10)

  return (
    <>
      <header className="sensor-detail-heading">
        <div>
          <div className="sensor-detail-title">
            <h1>{sensor.name}</h1>
            <span className="detail-badge" style={connected ? { background: '#e3f3e7', color: '#2f6b3f' } : { background: '#eef0ee', color: '#737c76' }}>
              {connected ? 'Conectado' : sensor.active ? 'Sin lecturas vigentes' : 'Inactivo'}
            </span>
            {sensor.status === 'alert' && <span className="detail-badge" style={{ background: '#fee7e7', color: '#b92f2f' }}>Fuera de rango</span>}
          </div>
          <div className="sensor-detail-meta">{sensor.code} · {sensor.type} · {sensor.location}</div>
        </div>
        <div className="detail-actions">
          {canManage && <button onClick={onEdit} className="iot-outline"><Pencil size={12} /> Editar sensor</button>}
          {canManage && <button onClick={onToggleConnection} className="iot-outline"><PlugZap size={12} /> {sensor.active ? 'Desactivar' : 'Activar'}</button>}
          {canManage && <button onClick={onDelete} className="iot-outline danger-action"><Trash2 size={12} /> Eliminar</button>}
        </div>
      </header>

      <div className="detail-layout">
        <div className="detail-column">
          <section className="iot-panel detail-card">
            <div className="detail-card-head">
              <div>
                <h2>Histórico de lecturas</h2>
                <p className="detail-card-subtitle">Últimas {period.label === '24 h' ? '24 horas' : period.label}. La franja verde es el rango óptimo para el cultivo.</p>
              </div>
              <div className="period-control">
                {PERIODS.map(item => (
                  <button key={item.label} onClick={() => setPeriod(item)} className={`period-button ${period.label === item.label ? 'active' : ''}`}>{item.label}</button>
                ))}
              </div>
            </div>
            {error && <div role="alert" className="sensor-notice" style={{ background: '#fee7e7', color: '#b92f2f' }}>{error}</div>}
            {readings && readings.length === 0 ? (
              <div style={{ padding: '60px 0', textAlign: 'center', color: '#89918c', fontSize: 12 }}>Aún no hay lecturas en este período.</div>
            ) : (
              <div style={{ width: '100%', height: 285 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 14, right: 18, left: -12, bottom: 2 }}>
                    <CartesianGrid stroke="#e8ece8" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="time" tick={{ fill: '#8a938d', fontSize: 9 }} axisLine={{ stroke: '#dfe4df' }} tickLine={false} minTickGap={24} />
                    <YAxis domain={domain} tickFormatter={v => `${v} ${sensor.measure}`} tick={{ fill: '#8a938d', fontSize: 9 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ border: '1px solid #dce2dc', borderRadius: 8, fontSize: 10 }} formatter={v => [`${formatValue(Number(v ?? 0), decimals)} ${sensor.measure}`, 'Lectura']} />
                    <ReferenceArea y1={sensor.min} y2={sensor.max} fill="#dff1e3" fillOpacity={0.72} />
                    <ReferenceLine y={sensor.max} stroke="#78a986" strokeDasharray="4 4" label={{ value: `Máx. ${sensor.max} ${sensor.measure}`, fill: '#6d8875', fontSize: 9, position: 'insideTopRight' }} />
                    <ReferenceLine y={sensor.min} stroke="#78a986" strokeDasharray="4 4" label={{ value: `Mín. ${sensor.min} ${sensor.measure}`, fill: '#6d8875', fontSize: 9, position: 'insideBottomRight' }} />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2f6b3f"
                      strokeWidth={2.2}
                      dot={(props: { cx?: number; cy?: number; payload?: { value: number } }) => {
                        const outside = (props.payload?.value ?? 0) > sensor.max || (props.payload?.value ?? 0) < sensor.min
                        return <circle key={`${props.cx}-${props.cy}`} cx={props.cx} cy={props.cy} r={outside ? 4 : 2.5} fill={outside ? '#c73535' : '#2f6b3f'} stroke="#fff" strokeWidth={1.5} />
                      }}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="chart-legend">
              <span className="legend-key"><i className="legend-dot" style={{ background: '#2f6b3f' }} /> Lectura</span>
              <span className="legend-key"><i className="legend-dot" style={{ background: '#c73535' }} /> Fuera de rango</span>
              <span className="legend-key"><i style={{ width: 17, height: 8, borderRadius: 3, background: '#dff1e3' }} /> Rango óptimo</span>
            </div>
          </section>

          <section className="iot-panel detail-card">
            <div className="detail-card-head"><h2>Lecturas recientes</h2></div>
            <div className="detail-table-wrap">
              <table className="detail-table">
                <thead><tr><th>Fecha de la lectura</th><th>Valor</th><th>Unidad</th><th>Observaciones</th></tr></thead>
                <tbody>
                  {recent.map((r, index) => {
                    const outside = r.condition !== 'Normal'
                    return (
                      <tr key={r.id}>
                        <td>{formatDateTime(r.date)}</td>
                        <td style={{ fontWeight: index === 0 ? 800 : 650, color: outside ? '#b92f2f' : '#445047' }}>{formatValue(r.value, decimals)}</td>
                        <td>{r.unit}</td>
                        <td>{outside ? <span className="detail-badge" style={{ background: '#fee7e7', color: '#b92f2f' }}>{r.condition === 'Exceso' ? 'Fuera de rango · exceso' : 'Fuera de rango · déficit'}</span> : r.notes ?? '—'}</td>
                      </tr>
                    )
                  })}
                  {readings && recent.length === 0 && <tr><td colSpan={4} style={{ padding: 24, textAlign: 'center', color: '#89918c' }}>Sin lecturas en este período.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="detail-column">
          <section className="iot-panel detail-card">
            <h2>Último valor</h2>
            <div className="latest-value">{sensor.displayValue}<span>{sensor.measure}</span></div>
            <div className="detail-facts">
              <DetailFact label="Rango óptimo" value={`${sensor.min} – ${sensor.max} ${sensor.measure}`} />
              <DetailFact label="Última medición" value={sensor.lastMeasurement ? formatDateTime(sensor.lastMeasurement) : '—'} />
              <DetailFact label="Visto por última vez" value={sensor.updated} />
              <DetailFact label="Tiempo de vida" value={`${sensor.ttlMinutes} min`} />
              <DetailFact label="Protocolo" value={sensor.protocol} />
              <DetailFact label={sensor.protocol === 'MQTT' ? 'Tópico' : 'Dirección'} value={(sensor.protocol === 'MQTT' ? sensor.topic : sensor.url) || '—'} />
            </div>
          </section>

          {canManage && (
            <section className="iot-panel detail-card">
              <h2>Lectura de prueba</h2>
              <p className="detail-card-subtitle" style={{ marginBottom: 10 }}>Escribe un valor para ver cómo reacciona el sensor y si genera alerta. Los dispositivos reales envían sus lecturas por la red local.</p>
              <div className="sensor-unit-input">
                <input value={manual} onChange={e => setManual(e.target.value)} placeholder="Ej.: 31,5" inputMode="decimal" />
                <span>{sensor.measure}</span>
              </div>
              <button onClick={sendManual} disabled={busy || !sensor.active} className="iot-primary" style={{ marginTop: 10, width: '100%' }}>{busy ? 'Registrando…' : 'Registrar lectura'}</button>
              {!sensor.active && <div className="sensor-register-help" style={{ marginTop: 6 }}>Activa el sensor para registrar lecturas.</div>}
              {notice && <div role="status" className="sensor-info-box" style={{ marginTop: 10 }}><span>{notice}</span></div>}
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
