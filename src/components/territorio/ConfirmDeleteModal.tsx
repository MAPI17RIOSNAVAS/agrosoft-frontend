import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal, secondaryButtonClass } from '../ui'

interface ConfirmDeleteModalProps {
  title: string
  /** Qué se va a eliminar, con el nombre en negrilla. */
  name: string
  /** Aviso adicional sobre lo que implica. */
  warning?: string
  /** Si falla, el mensaje del servidor se muestra aquí y el modal sigue abierto. */
  onConfirm: () => Promise<void>
  onClose: () => void
}

export default function ConfirmDeleteModal({ title, name, warning, onConfirm, onClose }: ConfirmDeleteModalProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar.')
      setBusy(false)
    }
  }

  return (
    <Modal title="" width={400} onClose={onClose}>
      <div className="text-center">
        <div className="mb-3 flex justify-center"><Trash2 size={38} color="#dc2626" /></div>
        <h3 className="mb-2 font-display text-base font-bold text-[#404142]">{title}</h3>
        <p className="mb-2 text-[13px] text-[#606263]">¿Seguro que quieres eliminar <strong>{name}</strong>? Esta acción no se puede deshacer.</p>
        {warning && <p className="mb-4 text-xs text-slate-500">{warning}</p>}
        {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-left text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-4 flex gap-2.5">
          <button type="button" onClick={onClose} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
          <button type="button" onClick={confirm} disabled={busy} className="flex-1 rounded-lg border-0 bg-red-600 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Eliminando...' : 'Eliminar'}</button>
        </div>
      </div>
    </Modal>
  )
}
