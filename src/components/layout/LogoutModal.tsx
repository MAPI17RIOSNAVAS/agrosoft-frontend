import { LogOut } from 'lucide-react'

interface LogoutModalProps {
  onCancel: () => void
  onConfirm: () => void
}

export default function LogoutModal({ onCancel, onConfirm }: LogoutModalProps) {
  return (
    <div className="fixed inset-0 z-[999] flex animate-fade-in items-center justify-center bg-black/40">
      <div role="dialog" aria-modal="true" className="w-[380px] max-w-[calc(100vw-28px)] rounded-[14px] bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3.5 flex size-14 items-center justify-center rounded-full bg-red-100">
            <LogOut size={24} className="text-red-600" />
          </div>
          <div className="mb-2 font-display text-lg font-bold text-slate-900">¿Cerrar sesión?</div>
          <div className="text-[13px] leading-normal text-slate-500">
            ¿Estás seguro de que deseas cerrar sesión? Tendrás que volver a iniciar sesión para acceder al sistema.
          </div>
        </div>
        <div className="flex gap-2.5">
          <button onClick={onCancel} className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-[13px] font-medium text-slate-600">Cancelar</button>
          <button onClick={onConfirm} className="flex-1 rounded-lg border-0 bg-red-600 py-2.5 text-[13px] font-semibold text-white">Cerrar sesión</button>
        </div>
      </div>
    </div>
  )
}
