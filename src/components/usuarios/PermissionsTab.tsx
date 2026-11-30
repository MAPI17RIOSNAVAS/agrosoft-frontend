import { useEffect, useMemo, useState } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { EmptyState, compactInputClass } from '../ui'
import * as permisosService from '../../services/permisos'
import type { PermissionDef, PermissionMatrix, UserPermissions } from '../../services/permisos'
import type { UserRecord } from '../../data/usuarios'

const MODULE_LABEL: Record<string, string> = {
  usuarios: 'Usuarios',
  territorio: 'Territorio y cultivos',
  actividades: 'Actividades',
  inventario: 'Inventario',
  produccion: 'Producción y cosecha',
  ventas: 'Ventas',
  finanzas: 'Finanzas y metas',
  sensores: 'Sensores IoT',
  wiki: 'Wiki EPA',
  fitosanitario: 'Control fitosanitario',
  reportes: 'Reportes',
}
const ACTION_LABEL: Record<string, string> = {
  ver: 'Ver',
  crear: 'Crear',
  editar: 'Editar',
  eliminar: 'Eliminar',
  aprobar: 'Aprobar tratamientos',
  definir_metas: 'Definir metas',
  tipos: 'Ver tipos de sensor',
  gestionar: 'Gestionar sensores y conexión',
}
const ROLE_LABEL: Record<string, string> = { ADMINISTRADOR: 'Administrador', ENCARGADO_TECNICO: 'Encargado técnico', APRENDIZ: 'Aprendiz' }
const ROLE_ORDER = ['APRENDIZ', 'ENCARGADO_TECNICO', 'ADMINISTRADOR']

const actionLabel = (p: PermissionDef) => ACTION_LABEL[p.accion] ?? p.accion
const moduleOf = (clave: string) => clave.split('.')[0]

/**
 * Marca o desmarca un permiso conservando la coherencia del módulo:
 * al marcar crear, editar… se marca también «Ver»; al quitar «Ver» se quita todo el módulo.
 * `locked` son los que no se pueden quitar (los que el usuario ya tiene por su rol).
 */
function toggle(current: ReadonlySet<string>, clave: string, on: boolean, locked: ReadonlySet<string> = new Set()): Set<string> {
  const next = new Set(current)
  const modulo = moduleOf(clave)
  if (on) {
    next.add(clave)
    next.add(`${modulo}.ver`)
  } else if (clave === `${modulo}.ver`) {
    for (const c of current) if (moduleOf(c) === modulo && !locked.has(c)) next.delete(c)
  } else {
    next.delete(clave)
  }
  return next
}

const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every(x => b.has(x))

function groupByModule(permisos: PermissionDef[]) {
  const groups = new Map<string, PermissionDef[]>()
  for (const p of permisos) groups.set(p.modulo, [...(groups.get(p.modulo) ?? []), p])
  return [...groups.entries()]
}

const primaryBtn = 'whitespace-nowrap rounded-lg border-0 bg-deep px-4 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40'
const secondaryBtn = 'whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40'
const checkbox = 'size-4 cursor-pointer accent-[#15733e] disabled:cursor-not-allowed disabled:opacity-60'

interface PermissionsTabProps {
  users: UserRecord[]
  onToast: (message: string) => void
}

export default function PermissionsTab({ users, onToast }: PermissionsTabProps) {
  const [view, setView] = useState<'roles' | 'usuarios'>('roles')
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
          {([['roles', 'Por rol'], ['usuarios', 'Por usuario']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setView(id)} className={`rounded-md border-0 px-3 py-1.5 ${view === id ? 'bg-white text-deep shadow-sm' : 'bg-transparent text-slate-500'}`}>{label}</button>
          ))}
        </div>
        <p className="m-0 max-w-[460px] text-xs text-slate-500">
          {view === 'roles'
            ? 'Lo que marques aplica a todas las personas de ese rol. Los cambios rigen de inmediato en el servidor; las pantallas se actualizan en menos de un minuto.'
            : 'Permisos extra para una persona, además de los de su rol.'}
        </p>
      </div>
      {view === 'roles' ? <RolesMatrix onToast={onToast} /> : <UserPermissionsView users={users} onToast={onToast} />}
    </div>
  )
}

/* ───────── Por rol ───────── */

function RolesMatrix({ onToast }: { onToast: (message: string) => void }) {
  const [matrix, setMatrix] = useState<PermissionMatrix | null>(null)
  const [draft, setDraft] = useState<Record<number, Set<string>>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () =>
    permisosService.loadPermissionMatrix()
      .then(m => {
        setMatrix(m)
        setDraft(Object.fromEntries(m.roles.map(r => [r.id, new Set(r.permisos)])))
        setError('')
      })
      .catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar los permisos.'))

  useEffect(() => { load() }, [])

  const roles = useMemo(
    () => (matrix ? [...matrix.roles].sort((a, b) => ROLE_ORDER.indexOf(a.nombre) - ROLE_ORDER.indexOf(b.nombre)) : []),
    [matrix],
  )
  const groups = useMemo(() => (matrix ? groupByModule(matrix.permisos) : []), [matrix])
  const dirtyRoles = roles.filter(r => r.editable && !sameSet(draft[r.id] ?? new Set(), new Set(r.permisos)))

  const save = async () => {
    setSaving(true)
    try {
      for (const r of dirtyRoles) await permisosService.saveRolePermissions(r.id, [...draft[r.id]])
      await load()
      onToast(`Permisos guardados: ${dirtyRoles.map(r => ROLE_LABEL[r.nombre] ?? r.nombre).join(', ')}`)
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'No se pudieron guardar los permisos.')
    } finally {
      setSaving(false)
    }
  }

  if (error) return <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
  if (!matrix) return <p className="m-0 py-6 text-center text-sm text-slate-400">Cargando permisos…</p>

  return (
    <div className="rounded-[14px] border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th scope="col" className="px-4 py-3 text-xs font-bold text-slate-600">Permiso</th>
              {roles.map(r => (
                <th key={r.id} scope="col" className="w-[140px] px-3 py-3 text-center text-xs font-bold text-slate-600">
                  {ROLE_LABEL[r.nombre] ?? r.nombre}
                  {!r.editable && <span className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-medium text-slate-400"><Lock size={10} /> siempre todo</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map(([modulo, perms]) => (
              <GroupRows key={modulo} modulo={modulo} perms={perms} roles={roles} draft={draft} onToggle={(rolId, clave, on) => setDraft(d => ({ ...d, [rolId]: toggle(d[rolId], clave, on) }))} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
        <span className="text-xs text-slate-500" role="status">{dirtyRoles.length === 0 ? 'Sin cambios pendientes' : `Cambios sin guardar en: ${dirtyRoles.map(r => ROLE_LABEL[r.nombre] ?? r.nombre).join(', ')}`}</span>
        <div className="flex gap-2">
          <button type="button" disabled={dirtyRoles.length === 0 || saving} onClick={() => setDraft(Object.fromEntries(matrix.roles.map(r => [r.id, new Set(r.permisos)])))} className={secondaryBtn}>Descartar</button>
          <button type="button" disabled={dirtyRoles.length === 0 || saving} onClick={save} className={primaryBtn}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </div>
    </div>
  )
}

function GroupRows({ modulo, perms, roles, draft, onToggle }: {
  modulo: string
  perms: PermissionDef[]
  roles: PermissionMatrix['roles']
  draft: Record<number, Set<string>>
  onToggle: (rolId: number, clave: string, on: boolean) => void
}) {
  return (
    <>
      <tr className="bg-slate-50/70"><th scope="rowgroup" colSpan={roles.length + 1} className="px-4 py-2 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500">{MODULE_LABEL[modulo] ?? modulo}</th></tr>
      {perms.map(p => (
        <tr key={p.id} className="border-b border-slate-100">
          <th scope="row" className="px-4 py-2.5 text-left font-medium text-slate-700">{actionLabel(p)}</th>
          {roles.map(r => (
            <td key={r.id} className="px-3 py-2.5 text-center">
              <input
                type="checkbox"
                className={checkbox}
                checked={!r.editable || (draft[r.id]?.has(p.clave) ?? false)}
                disabled={!r.editable}
                onChange={e => onToggle(r.id, p.clave, e.target.checked)}
                aria-label={`${ROLE_LABEL[r.nombre] ?? r.nombre}: ${MODULE_LABEL[modulo] ?? modulo}, ${actionLabel(p)}`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

/* ───────── Por usuario ───────── */

function UserPermissionsView({ users, onToast }: { users: UserRecord[]; onToast: (message: string) => void }) {
  const [matrix, setMatrix] = useState<PermissionMatrix | null>(null)
  const [userId, setUserId] = useState('')
  const [data, setData] = useState<UserPermissions | null>(null)
  const [extras, setExtras] = useState<Set<string>>(new Set())
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // El administrador ya lo tiene todo: no aparece.
  const candidates = users.filter(u => u.rol !== 'admin')

  useEffect(() => {
    permisosService.loadPermissionMatrix().then(setMatrix).catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar los permisos.'))
  }, [])

  const loadUser = (id: string) => {
    setUserId(id)
    setData(null)
    setError('')
    if (!id) return
    permisosService.loadUserPermissions(id)
      .then(d => { setData(d); setExtras(new Set(d.propios)) })
      .catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar los permisos del usuario.'))
  }

  const groups = useMemo(() => (matrix ? groupByModule(matrix.permisos) : []), [matrix])
  const byRole = useMemo(() => new Set(data?.delRol ?? []), [data])
  const dirty = data ? !sameSet(extras, new Set(data.propios)) : false

  const save = async () => {
    setSaving(true)
    try {
      await permisosService.saveUserPermissions(userId, [...extras])
      loadUser(userId)
      onToast('Permisos del usuario guardados')
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'No se pudieron guardar los permisos.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-[14px] border border-slate-200 bg-white p-4">
      <label className="mb-1 block text-xs font-bold text-slate-600" htmlFor="perm-user">Usuario</label>
      <select id="perm-user" value={userId} onChange={e => loadUser(e.target.value)} className={`${compactInputClass} max-w-[420px] cursor-pointer`}>
        <option value="">Selecciona un usuario…</option>
        {candidates.map(u => <option key={u.id} value={u.id}>{u.nombre} {u.apellido} · {ROLE_LABEL[{ admin: 'ADMINISTRADOR', productor: 'ENCARGADO_TECNICO', aprendiz: 'APRENDIZ' }[u.rol]] ?? u.rol}</option>)}
      </select>

      {error && <p role="alert" className="mb-0 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
      {!userId && !error && <EmptyState icon={<ShieldCheck size={24} />} title="Elige un usuario" description="Verás lo que ya tiene por su rol y podrás darle permisos adicionales." />}
      {userId && !data && !error && <p className="m-0 py-6 text-center text-sm text-slate-400">Cargando…</p>}

      {data && matrix && (
        <>
          <p className="mb-3 mt-4 text-xs text-slate-500">
            <strong className="text-slate-700">{data.usuario.nombre} {data.usuario.apellido}</strong> ({ROLE_LABEL[data.usuario.rol ?? ''] ?? 'sin rol'}). Los permisos con candado los tiene por su rol: para quitarlos, cámbialos en «Por rol».
          </p>
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 max-md:grid-cols-1">
            {groups.map(([modulo, perms]) => (
              <fieldset key={modulo} className="m-0 min-w-0 border-0 p-0">
                <legend className="mb-1.5 p-0 text-[11px] font-bold uppercase tracking-wide text-slate-500">{MODULE_LABEL[modulo] ?? modulo}</legend>
                {perms.map(p => {
                  const fromRole = byRole.has(p.clave)
                  return (
                    <label key={p.id} className="flex cursor-pointer items-center gap-2 py-1 text-[13px] text-slate-700">
                      <input
                        type="checkbox"
                        className={checkbox}
                        checked={fromRole || extras.has(p.clave)}
                        disabled={fromRole}
                        onChange={e => setExtras(cur => toggle(cur, p.clave, e.target.checked, byRole))}
                      />
                      {actionLabel(p)}
                      {fromRole && <Lock size={11} className="text-slate-400" aria-label="Lo tiene por su rol" />}
                    </label>
                  )
                })}
              </fieldset>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-3">
            <button type="button" disabled={!dirty || saving} onClick={() => setExtras(new Set(data.propios))} className={secondaryBtn}>Descartar</button>
            <button type="button" disabled={!dirty || saving} onClick={save} className={primaryBtn}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
          </div>
        </>
      )}
    </div>
  )
}
