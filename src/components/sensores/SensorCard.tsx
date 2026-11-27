import { ChevronRight } from 'lucide-react'
import type { LiveSensor } from '../../data/sensores'

const STATUS = {
  range: { label: 'En rango', bg: '#e3f3e7', color: '#2f6b3f' },
  alert: { label: 'Fuera de rango', bg: '#fee7e7', color: '#b92f2f' },
  offline: { label: 'Desconectado', bg: '#eef0ee', color: '#737c76' },
}

export default function SensorCard({ sensor, onOpen }: { sensor: LiveSensor; onOpen: () => void }) {
  const status = STATUS[sensor.status]
  return (
    <article
      className={`sensor-live-card ${sensor.status === 'offline' ? 'offline' : ''}`}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen()
        }
      }}
    >
      <div className="sensor-card-head">
        <div>
          <h3>{sensor.name}</h3>
          <div className="sensor-code">{sensor.code} · {sensor.location}</div>
        </div>
        <span className="sensor-status" style={{ background: status.bg, color: status.color }}>{status.label}</span>
      </div>
      <div className="sensor-value">{sensor.displayValue}<span>{sensor.measure}</span></div>
      <div className="sensor-footer">
        <span>{sensor.updated}</span>
        <button type="button" onClick={e => { e.stopPropagation(); onOpen() }} className="iot-outline sensor-detail-link">
          Ver detalle <ChevronRight size={12} />
        </button>
      </div>
    </article>
  )
}
