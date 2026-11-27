import type { ReactNode } from 'react'

interface FieldWrapProps {
  label: string
  icon: ReactNode
  children: ReactNode
}

/** Etiqueta + icono a la izquierda + control (input/select). */
export default function FieldWrap({ label, icon, children }: FieldWrapProps) {
  return (
    <div className="mb-3.5">
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 z-[1] flex -translate-y-1/2">{icon}</div>
        {children}
      </div>
    </div>
  )
}
