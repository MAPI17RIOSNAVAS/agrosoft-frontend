import type { ReactNode } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

export function Chip({ children }: { children: ReactNode }) {
  return <span className="profile-chip">{children}</span>
}

export function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <label className="profile-readonly" title="Solo el administrador puede modificar este dato.">
      <span>{label}</span>
      <div><Lock size={13} /><strong>{value}</strong><em>No editable</em></div>
    </label>
  )
}

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  required?: boolean
  error?: string
  type?: string
  prefix?: string
}

export function TextField({ label, value, onChange, disabled, required, error, type = 'text', prefix }: TextFieldProps) {
  return (
    <label className={`profile-field ${error ? 'has-error' : ''}`}>
      <span>{label}{required && <b>*</b>}</span>
      <div>
        {prefix && <em>{prefix}</em>}
        <input type={type} value={value} onChange={e => onChange(e.target.value)} disabled={disabled} />
      </div>
      {error && <small>{error}</small>}
    </label>
  )
}

interface PasswordFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  visible: boolean
  onToggle: () => void
  error?: string
}

export function PasswordField({ label, value, onChange, visible, onToggle, error }: PasswordFieldProps) {
  return (
    <label className={`profile-field ${error ? 'has-error' : ''}`}>
      <span>{label}<b>*</b></span>
      <div>
        <input type={visible ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder="••••••••" />
        <button type="button" onClick={onToggle} aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <small>{error}</small>}
    </label>
  )
}
