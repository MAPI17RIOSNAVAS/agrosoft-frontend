import {
  LayoutDashboard, ClipboardList, Radio, Package, BarChart3, Users, User, Settings,
  LogOut, ChevronRight, BookOpen, ShieldAlert, ShoppingCart, Map, X, Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PermissionKey } from '../../lib/permissions'
import { usePermissions } from '../../lib/PermissionsContext'

interface NavItem {
  key: string
  label: string
  Icon: LucideIcon
  /** El ítem se muestra si el usuario tiene este permiso. */
  permission: PermissionKey
}

const NAV_ITEMS: NavItem[] = [
  { key: 'unidades', label: 'Territorio y cultivo', Icon: Map, permission: 'territorio.ver' },
  { key: 'actividades', label: 'Actividades', Icon: ClipboardList, permission: 'actividades.ver' },
  { key: 'tratamientos', label: 'Control fitosanitario', Icon: ShieldAlert, permission: 'fitosanitario.ver' },
  { key: 'sensores', label: 'Sensores', Icon: Radio, permission: 'sensores.ver' },
  { key: 'inventario', label: 'Inventario', Icon: Package, permission: 'inventario.ver' },
  { key: 'cosechas', label: 'Producción y cosecha', Icon: BarChart3, permission: 'produccion.ver' },
  { key: 'ventas', label: 'Ventas', Icon: ShoppingCart, permission: 'ventas.ver' },
  { key: 'finanzas', label: 'Finanzas y metas', Icon: Wallet, permission: 'finanzas.ver' },
  { key: 'usuarios', label: 'Usuarios', Icon: Users, permission: 'usuarios.ver' },
  { key: 'wiki', label: 'Wiki EPA', Icon: BookOpen, permission: 'wiki.ver' },
  { key: 'reportes', label: 'Reportes', Icon: BarChart3, permission: 'reportes.ver' },
]

const BOTTOM_ITEMS = [
  { key: 'configuracion', label: 'Configuración', Icon: Settings },
  { key: 'perfil', label: 'Mi Perfil', Icon: User },
]

/** Sin cultivo activo (modo general) solo se ven estas secciones. Producción y ventas también están aquí
 * para vender las cosechas de cultivos ya finalizados (con esos ya no se puede "trabajar"). */
const GENERAL_KEYS = ['unidades', 'inventario', 'cosechas', 'ventas', 'finanzas', 'usuarios', 'wiki', 'reportes']
/** Con un cultivo activo, el menú pasa a las secciones que trabajan sobre ese cultivo. */
const CROP_KEYS = ['unidades', 'actividades', 'tratamientos', 'sensores', 'cosechas', 'ventas']

interface SidebarProps {
  page: string
  /** Hay un cultivo activo: el menú cambia al modo cultivo. */
  cropMode?: boolean
  open: boolean
  onNavigate: (page: string) => void
  onLogout: () => void
  onClose: () => void
}

export default function Sidebar({ page, cropMode = false, open, onNavigate, onLogout, onClose }: SidebarProps) {
  const can = usePermissions()
  const dashboardActive = page === 'dashboard'
  const visibleKeys = cropMode ? CROP_KEYS : GENERAL_KEYS
  const items = NAV_ITEMS.filter(item => visibleKeys.includes(item.key) && can(item.permission))

  return (
    <aside
      aria-label="Navegación principal"
      className={`z-20 flex h-screen w-64 shrink-0 flex-col overflow-hidden bg-sidebar shadow-[4px_0_24px_rgba(5,46,22,0.2)] max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-[1000] max-lg:transition-transform max-lg:duration-200 ${open ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full'}`}
    >
      <div className="flex h-[86px] shrink-0 items-center gap-2.5 border-b border-white/10 pl-[18px] pr-3.5">
        <div className="flex size-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.2)]">
          <img src="/agrosoft/sena.png" alt="SENA" className="block size-full object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[17px] font-extrabold tracking-[0.02em] text-white">AGROSOFT</div>
          <div className="mt-px text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white/50">Sistema Agrícola</div>
        </div>
        <button onClick={onClose} aria-label="Cerrar menú" className="hidden size-9 items-center justify-center rounded-lg border-0 bg-white/10 text-white max-lg:flex">
          <X size={19} />
        </button>
      </div>

      <nav className="sidebar-scroll flex-1 overflow-y-auto px-2.5 pb-3 pt-2.5">
        <button
          onClick={() => onNavigate('dashboard')}
          aria-current={dashboardActive ? 'page' : undefined}
          className={`flex h-10 w-full items-center gap-[11px] rounded-lg border px-[11px] text-left font-sans text-[13px] transition hover:bg-white/10 ${
            dashboardActive
              ? 'border-[rgba(134,239,172,0.22)] bg-[rgba(74,222,128,0.18)] font-semibold text-white'
              : 'border-transparent bg-transparent font-medium text-white/70'
          }`}
        >
          <LayoutDashboard size={20} strokeWidth={dashboardActive ? 2.1 : 1.7} />
          <span className="flex-1">Dashboard</span>
          {dashboardActive && <span className="size-1.5 rounded-full bg-brand-400 shadow-[0_0_0_3px_rgba(74,222,128,0.12)]" />}
        </button>

        <div className="mt-1 flex flex-col gap-0.5">
          {items.map(({ key, label, Icon }) => {
            const active = page === key
            return (
              <button
                key={key}
                onClick={() => onNavigate(key)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-10 w-full items-center gap-2.5 rounded-[7px] border-0 px-[11px] text-left font-sans text-[12.5px] transition-colors hover:bg-white/10 ${
                  active ? 'bg-sidebar-active font-semibold text-white' : 'bg-transparent font-[450] text-white/70'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2 : 1.65} className={`shrink-0 ${active ? 'text-[#86efac]' : 'text-white/60'}`} />
                <span className="flex-1">{label}</span>
                <ChevronRight size={13} strokeWidth={1.7} className="shrink-0 text-white/50" />
              </button>
            )
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/10 bg-[rgba(5,46,22,0.16)] px-2.5 pb-[9px] pt-[7px]">
        {BOTTOM_ITEMS.map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => onNavigate(key)}
            className={`flex h-[38px] w-full items-center gap-2.5 rounded-[7px] border-0 px-[11px] text-left font-sans text-xs hover:bg-white/10 ${page === key ? 'bg-white/10 text-white' : 'bg-transparent text-white/65'}`}
          >
            <Icon size={19} strokeWidth={1.7} className="shrink-0" />
            <span>{label}</span>
          </button>
        ))}
        <button
          onClick={onLogout}
          className="flex h-[38px] w-full items-center gap-2.5 rounded-[7px] border-0 bg-transparent px-[11px] text-left font-sans text-xs text-red-200/70 transition-colors hover:bg-white/10 hover:text-red-400"
        >
          <LogOut size={19} strokeWidth={1.7} className="shrink-0" />
          <span>Salir</span>
        </button>
      </div>
    </aside>
  )
}
