import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  title: string
  width?: number
  onClose: () => void
  children: ReactNode
}

export default function Modal({ title, width = 680, onClose, children }: ModalProps) {
  return (
    <div className="fixed inset-0 z-[999] flex animate-fade-in items-center justify-center bg-black/40">
      <div
        role="dialog"
        aria-modal="true"
        style={{ width }}
        className="max-h-[90vh] max-w-[calc(100vw-28px)] overflow-y-auto rounded-[14px] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="m-0 font-display text-[17px] font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} aria-label="Cerrar" className="flex size-7 items-center justify-center rounded-md border-0 bg-slate-100 text-slate-500">
            <X size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
