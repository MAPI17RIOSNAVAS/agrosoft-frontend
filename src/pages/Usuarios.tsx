import { useCallback, useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { Toast } from '../components/ui'
import { useBreadcrumbExtra, useUrlTab } from '../lib/breadcrumb'
import ProgramsTab from '../components/usuarios/ProgramsTab'
import UserForm from '../components/usuarios/UserForm'
import UsersTab from '../components/usuarios/UsersTab'
import PermissionsTab from '../components/usuarios/PermissionsTab'
import type { UserRecord } from '../data/usuarios'
import * as usuariosService from '../services/usuarios'
import { loadResponsables } from '../services/territorio'

type Section = 'usuarios' | 'programas' | 'permisos'
const SECTION_DEFS = [
  { id: 'usuarios' as const, label: 'Usuarios', crumb: 'Listado' },
  { id: 'programas' as const, label: 'Programas' },
  { id: 'permisos' as const, label: 'Permisos' },
]

interface UsuariosProps {
  isAdmin: boolean
  currentUserId: string
}

export default function Usuarios({ isAdmin, currentUserId }: UsuariosProps) {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loaded, setLoaded] = useState(false)
  const [section, setSection] = useUrlTab<Section>(SECTION_DEFS, 'usuarios')
  const [creating, setCreating] = useState(false)
  useBreadcrumbExtra(creating ? [{ label: 'Crear usuario' }] : [], () => setCreating(false))
  const [programTrigger, setProgramTrigger] = useState(0)
  const [toast, setToast] = useState('')

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3000) }

  // Tras crear, editar o activar a alguien también se actualiza la lista de responsables de los demás módulos.
  const reload = useCallback(async () => {
    setUsers(await usuariosService.loadUsers())
    await loadResponsables().catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!isAdmin) return
    reload().catch(e => setToast(e instanceof Error ? e.message : 'No se pudieron cargar los usuarios.')).finally(() => setLoaded(true))
  }, [isAdmin, reload])

  if (!isAdmin) {
    return (
      <div className="px-6 py-20 text-center text-[#9FA1A2]">
        <Lock size={48} className="mx-auto mb-3 text-slate-300" />
        <div className="text-base font-semibold">Acceso restringido</div>
        <div className="mt-1.5 text-[13px]">Solo los administradores pueden gestionar usuarios.</div>
      </div>
    )
  }

  if (creating) {
    return (
      <UserForm
        onCancel={() => setCreating(false)}
        onCreate={async input => {
          await usuariosService.createUser(input)
          await reload()
          setCreating(false)
          flash('Usuario creado y activado correctamente')
        }}
      />
    )
  }

  const tabs: [Section, string][] = [['usuarios', 'Usuarios'], ['programas', 'Programas'], ['permisos', 'Permisos']]

  return (
    <div>
      <Toast message={toast} />

      <nav aria-label="Secciones de gestión de usuarios" className="mb-[22px] flex items-center gap-12 overflow-x-auto border-b border-slate-200">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? 'page' : undefined}
            onClick={() => setSection(id)}
            className={`whitespace-nowrap border-0 border-b-[3px] bg-transparent px-0.5 pb-3 text-sm ${section === id ? 'border-deep font-bold text-deep' : 'border-transparent font-semibold text-slate-500'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {section === 'usuarios' ? (
        <>
        <UsersTab users={users} onReload={reload} currentUserId={currentUserId} onNew={() => setCreating(true)} onToast={flash} />
          {loaded && users.length === 0 && <p className="mt-3 text-center text-xs text-slate-400">No hay usuarios registrados.</p>}
        </>
      ) : section === 'permisos' ? (
        <PermissionsTab users={users} onToast={flash} />
      ) : (
        <div>
          <div className="mb-3 flex justify-end">
            <button type="button" onClick={() => setProgramTrigger(v => v + 1)} className="whitespace-nowrap rounded-lg border-0 bg-deep px-4 py-2 text-xs font-bold text-white">+ Nuevo Programa</button>
          </div>
          <div className="rounded-[14px] border border-slate-200 bg-white p-6">
            <ProgramsTab createTrigger={programTrigger} onToast={flash} />
          </div>
        </div>
      )}
    </div>
  )
}
