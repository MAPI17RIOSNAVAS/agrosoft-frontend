import type { ReactNode } from 'react'
import { AlertTriangle, Calendar } from 'lucide-react'

export function DateField({ label = 'Fecha' }: { label?: string }) {
  return (
    <span className="date-field">
      <Calendar size={12} />
      <input type="text" placeholder="dd/mm/aaaa" aria-label={label} />
    </span>
  )
}

export function DetailFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-fact">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  )
}

export function AlertCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="iot-alert">
      <span className="iot-alert-icon"><AlertTriangle size={16} /></span>
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </article>
  )
}

export function SummaryCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <article className="iot-panel iot-stat">
      <small>{label}</small>
      <strong style={{ color }}>{value}</strong>
    </article>
  )
}

export function Filter({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <div className="iot-filter">
      <label>{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}>{children}</select>
    </div>
  )
}

interface RegisterFieldProps {
  label: string
  required?: boolean
  optional?: boolean
  full?: boolean
  help?: string
  error?: string
  children: ReactNode
}

export function RegisterField({ label, required, optional, full, help, error, children }: RegisterFieldProps) {
  return (
    <div className={`sensor-register-field ${full ? 'full' : ''} ${error ? 'has-error' : ''}`}>
      <label>{label} {required && <b>*</b>}{optional && <em>(opcional)</em>}</label>
      {children}
      {error && <div className="sensor-field-error">{error}</div>}
      {help && <div className="sensor-register-help">{help}</div>}
    </div>
  )
}

export function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="sensor-active-control">
      <button type="button" onClick={onToggle} className={`switch ${on ? 'on' : ''}`} aria-label={label} />
      <span>{on ? 'Sí' : 'No'}</span>
    </div>
  )
}
