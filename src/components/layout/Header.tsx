import { useState } from 'react'
import { Bell, ChevronDown, LogOut, Menu, Settings, User as UserIcon } from 'lucide-react'
import type { User } from '../../data/mock'
import { ROLE_LABEL } from '../../lib/permissions'
import PageHeader from './PageHeader'

interface HeaderProps {
  user: User
  unreadCount: number
  onOpenMenu: () => void
  onNavigate: (page: string) => void
  onLogout: () => void
}

export default function Header({ user, unreadCount, onOpenMenu, onNavigate, onLogout }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="flex h-[60px] shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] max-sm:h-14 max-sm:gap-[9px] max-sm:px-3">
      <button onClick={onOpenMenu} aria-label="Abrir menú" className="hidden size-9 shrink-0 items-center justify-center rounded-lg border-0 bg-brand-50 text-brand-900 max-lg:flex">
        <Menu size={20} />
      </button>

      <PageHeader />

      <button
        onClick={() => onNavigate('notificaciones')}
        aria-label="Notificaciones"
        className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border-0 bg-slate-100 text-slate-600"
      >
        <Bell size={16} strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      <div className="relative">
        <button onClick={() => setMenuOpen(v => !v)} className="flex items-center gap-2 rounded-lg border-0 bg-transparent px-2 py-1">
          <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-700 text-xs font-bold text-white">
            {user.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : <>{user.nombre[0]}{user.apellido[0]}</>}
          </div>
          <div className="text-left max-sm:hidden">
            <div className="text-xs font-semibold leading-none text-slate-800">{user.nombre} {user.apellido}</div>
            <div className="text-[10px] leading-[1.4] text-slate-400">{ROLE_LABEL[user.rol]}</div>
          </div>
          <ChevronDown size={12} className="text-slate-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full z-[100] mt-1 w-[180px] animate-fade-in overflow-hidden rounded-[10px] border border-slate-200 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <div className="border-b border-slate-100 px-3.5 py-3">
              <div className="text-xs font-semibold text-slate-800">{user.nombre} {user.apellido}</div>
              <div className="truncate text-[11px] text-slate-400">{user.correo}</div>
            </div>
            {[
              { label: 'Mi perfil', page: 'perfil', Icon: UserIcon },
              { label: 'Configuración', page: 'configuracion', Icon: Settings },
            ].map(({ label, page, Icon }) => (
              <button
                key={page}
                onClick={() => { onNavigate(page); setMenuOpen(false) }}
                className="flex w-full items-center gap-2 border-0 bg-transparent px-3.5 py-[9px] text-left text-xs text-slate-700 hover:bg-slate-50"
              >
                <Icon size={13} className="text-slate-400" /> {label}
              </button>
            ))}
            <div className="border-t border-slate-100">
              <button
                onClick={() => { setMenuOpen(false); onLogout() }}
                className="flex w-full items-center gap-2 border-0 bg-transparent px-3.5 py-[9px] text-left text-xs text-red-600 hover:bg-red-50"
              >
                <LogOut size={13} /> Cerrar sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
