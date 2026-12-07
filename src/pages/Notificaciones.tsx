import { useEffect, useState } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { EmptyState } from '../components/ui'
import * as service from '../services/notificaciones'
import type { Notificacion } from '../services/notificaciones'

interface NotificacionesProps {
  /** Avisa al layout cuántas quedan sin leer para actualizar la campana. */
  onUnreadChange: (count: number) => void
  /** Abre otra sección de la app (para los avisos que llevan a una acción). */
  onNavigate: (page: string) => void
}

/** Avisos que llevan a una sección donde hay que hacer algo. */
const ACCIONES: Record<string, { label: string; page: string }> = {
  usuario_por_aprobar: { label: 'Ir a Usuarios', page: 'usuarios' },
}

function timeAgo(iso: string | null) {
  if (!iso) return ''
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'ahora'
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Notificaciones({ onUnreadChange, onNavigate }: NotificacionesProps) {
  const [items, setItems] = useState<Notificacion[]>([])
  const [loading, setLoading] = useState(true)
  const [onlyUnread, setOnlyUnread] = useState(false)
  const [error, setError] = useState('')

  const sync = (next: Notificacion[]) => {
    setItems(next)
    onUnreadChange(next.filter(n => !n.leida).length)
  }

  useEffect(() => {
    let cancelled = false
    service.loadNotifications()
      .then(loaded => { if (!cancelled) sync(loaded) })
      .catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : 'No se pudieron cargar las notificaciones.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const run = async (action: () => Promise<unknown>, update: () => Notificacion[]) => {
    setError('')
    try { await action(); sync(update()) } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo completar la acción.') }
  }

  const open = (n: Notificacion) => { if (!n.leida) run(() => service.markAsRead(n.id), () => items.map(i => (i.id === n.id ? { ...i, leida: true } : i))) }
  const remove = (n: Notificacion) => run(() => service.deleteNotification(n.id), () => items.filter(i => i.id !== n.id))
  const readAll = () => run(service.markAllAsRead, () => items.map(i => ({ ...i, leida: true })))

  const unread = items.filter(n => !n.leida).length
  const visible = onlyUnread ? items.filter(n => !n.leida) : items

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
          {[{ v: false, label: 'Todas' }, { v: true, label: `Sin leer (${unread})` }].map(o => (
            <button key={String(o.v)} onClick={() => setOnlyUnread(o.v)} className={`rounded-md border-0 px-3 py-1.5 ${onlyUnread === o.v ? 'bg-white text-brand-900 shadow-sm' : 'bg-transparent text-slate-500'}`}>{o.label}</button>
          ))}
        </div>
        <button onClick={readAll} disabled={unread === 0} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40">
          <CheckCheck size={14} /> Marcar todas como leídas
        </button>
      </div>

      {error && <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Cargando…</div>
        ) : visible.length === 0 ? (
          <EmptyState icon={<Bell size={24} />} title={onlyUnread ? 'No tienes notificaciones sin leer' : 'Aún no tienes notificaciones'} description="Aquí verás las alertas de tus sensores y avisos del sistema." />
        ) : (
          <ul className="m-0 list-none divide-y divide-slate-100 p-0">
            {visible.map(n => (
              <li key={n.id} className={`flex items-start gap-3 px-4 py-3.5 ${n.leida ? '' : 'bg-brand-50/60'}`}>
                <button onClick={() => open(n)} className="flex min-w-0 flex-1 items-start gap-3 border-0 bg-transparent p-0 text-left">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${n.leida ? 'bg-transparent' : 'bg-brand-700'}`} aria-label={n.leida ? 'Leída' : 'Sin leer'} />
                  <span className="min-w-0">
                    <span className={`block text-[13px] text-slate-800 ${n.leida ? 'font-medium' : 'font-bold'}`}>{n.titulo}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{n.mensaje}</span>
                    <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(n.fecha)}</span>
                  </span>
                </button>
                {n.tipo && ACCIONES[n.tipo] && (
                  <button
                    onClick={() => { open(n); onNavigate(ACCIONES[n.tipo!].page) }}
                    className="shrink-0 self-center rounded-lg border-0 bg-brand-700 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    {ACCIONES[n.tipo].label}
                  </button>
                )}
                <button onClick={() => remove(n)} aria-label="Eliminar notificación" className="flex size-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-slate-400 hover:bg-slate-100 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
