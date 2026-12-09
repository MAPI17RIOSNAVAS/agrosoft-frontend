import { useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../data/mock'
import Sidebar from './Sidebar'
import Header from './Header'
import LogoutModal from './LogoutModal'
import ChatAssistant from './ChatAssistant'
import { BreadcrumbProvider } from '../../lib/breadcrumb'
import { NAV_ALIAS } from '../../lib/routes'

interface AppLayoutProps {
  user: User
  page: string
  unreadCount?: number
  /** Cultivo activo con sus nombres resueltos; null en modo general. */
  cropContext?: { unidad: string; lote: string; sublote?: string; cultivo: string } | null
  onChangeCrop?: () => void
  onNavigate: (page: string) => void
  onLogout: () => void
  children: ReactNode
}

/** Pantallas que muestran la barra del cultivo activo. */
const CROP_BAR_PAGES = ['actividades', 'incidencias', 'tratamientos', 'aprobaciones', 'sensores', 'cosechas', 'ventas']

/** Shell de la aplicación: sidebar + header + contenido. */
export default function AppLayout({ user, page, unreadCount = 0, cropContext = null, onChangeCrop, onNavigate, onLogout, children }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const navigate = (p: string) => { onNavigate(p); setMobileOpen(false) }

  return (
    <BreadcrumbProvider>
    <div className="flex h-screen overflow-hidden bg-page">
      {mobileOpen && (
        <div className="fixed inset-0 z-[999] bg-slate-900/45 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
      )}
      <Sidebar
        page={NAV_ALIAS[page] ?? page}
        cropMode={Boolean(cropContext)}
        open={mobileOpen}
        onNavigate={navigate}
        onLogout={() => setLogoutOpen(true)}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          user={user}
          unreadCount={unreadCount}
          onOpenMenu={() => setMobileOpen(true)}
          onNavigate={navigate}
          onLogout={() => setLogoutOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-6 max-lg:p-[18px] max-sm:p-3.5">
          {cropContext && CROP_BAR_PAGES.includes(page) && (
            <div role="status" aria-label="Cultivo activo" className="mb-[18px] flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border border-[#bbd8c5] bg-[#f0fdf4] px-3.5 py-2.5 text-xs leading-normal text-[#166534]">
              <span className="font-semibold">
                Unidad: {cropContext.unidad} · Lote: {cropContext.lote} · Sublote: {cropContext.sublote ?? 'Sin sublote'} · Cultivo: {cropContext.cultivo}
              </span>
              <button type="button" onClick={onChangeCrop} className="rounded-lg border border-[#86c79f] bg-white px-3 py-1.5 text-xs font-bold text-[#15733e]">
                Cambiar cultivo
              </button>
            </div>
          )}
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>

      {/* Asistente virtual flotante (bot de n8n a través del backend), disponible para todos los roles */}
      <ChatAssistant />

      {logoutOpen && <LogoutModal onCancel={() => setLogoutOpen(false)} onConfirm={onLogout} />}
    </div>
    </BreadcrumbProvider>
  )
}
