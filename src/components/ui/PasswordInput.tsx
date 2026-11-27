import { useState } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import FieldWrap from './FieldWrap'
import { fieldInputClass } from './fieldStyles'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  icon: ReactNode
  /** Muestra el botón para mostrar/ocultar la contraseña. */
  toggle?: boolean
}

export default function PasswordInput({ label, icon, toggle = true, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <FieldWrap label={label} icon={icon}>
      <div className="relative">
        <input
          {...props}
          type={visible ? 'text' : 'password'}
          className={`${fieldInputClass} ${toggle ? 'pr-[42px]' : ''}`}
        />
        {toggle && (
          <button
            type="button"
            onClick={() => setVisible(v => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-1/2 flex -translate-y-1/2 border-0 bg-transparent p-0 text-slate-400"
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </FieldWrap>
  )
}
