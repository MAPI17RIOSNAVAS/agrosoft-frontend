import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  required?: boolean
  help?: string
  className?: string
  children: ReactNode
}

/** Etiqueta (con asterisco opcional) + control + texto de ayuda. */
export default function FormField({ label, required, help, className = '', children }: FormFieldProps) {
  return (
    <div className={className}>
      <label className="mb-[5px] block text-xs font-semibold text-slate-600">
        {label} {required && <span className="font-extrabold text-red-600">*</span>}
      </label>
      {children}
      {help && <div className="mt-[5px] text-[10.5px] leading-[1.4] text-slate-400">{help}</div>}
    </div>
  )
}
