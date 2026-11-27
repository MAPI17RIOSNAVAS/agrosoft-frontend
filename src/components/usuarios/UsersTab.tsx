import { useEffect, useState } from 'react'
import { CheckCircle2, Pencil, XCircle } from 'lucide-react'
import { FormField, Modal, compactInputClass, secondaryButtonClass } from '../ui'
import type { Role } from '../../data/mock'
import { DEFAULT_PROGRAM_OPTIONS, ROL_LABEL, type ProgramOption, type UserRecord } from '../../data/usuarios'
import * as usuariosService from '../../services/usuarios'

interface UsersTabProps {
  users: UserRecord[]
  /** Vuelve a pedir la lista al servidor tras un cambio. */
  onReload: () => Promise<void>
  currentUserId: string
  onNew: () => void
  onToast: (message: string) => void
}

const select = `${compactInputClass} cursor-pointer`
const roles: Role[] = ['admin', 'aprendiz', 'productor']

export default function UsersTab({ users, onReload, currentUserId, onNew, onToast }: UsersTabProps) {
  const [search, setSearch] = useState('')
  const [filterRol, setFilterRol] = useState('todos')
  const [filterEstado, setFilterEstado] = useState('todos')
  const [editing, setEditing] = useState<UserRecord | null>(null)
  const [toggling, setToggling] = useState<UserRecord | null>(null)
  const [options, setOptions] = useState<ProgramOption[]>(DEFAULT_PROGRAM_OPTIONS)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { usuariosService.loadProgramOptions().then(setOptions) }, [])

  const filtered = users.filter(u =>
    `${u.nombre} ${u.apellido} ${u.correo}`.toLowerCase().includes(search.toLowerCase()) &&
    (filterRol === 'todos' || u.rol === filterRol) &&
    (filterEstado === 'todos' || u.estado === filterEstado),
  )

  const saveEdit = async () => {
    if (!editing) return
    if (!editing.nombre.trim() || !editing.apellido.trim() || !editing.correo.trim()) return setError('El nombre, el apellido y el correo son obligatorios.')
    if (editing.rol === 'aprendiz' && (!editing.programaFormacion || !/^[0-9]+$/.test(editing.idFicha ?? ''))) return setError('Un aprendiz necesita programa de formación y número de ficha.')
    setError('')
    setBusy(true)
    try {
      await usuariosService.updateUser(editing)
      await onReload()
      setEditing(null)
      onToast('Usuario actualizado correctamente')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo actualizar el usuario.')
    }
    setBusy(false)
  }

  const confirmToggle = async () => {
    if (!toggling) return
    const next = toggling.estado === 'activo' ? 'inactivo' : 'activo'
    setError('')
    setBusy(true)
    try {
      await usuariosService.setUserState(toggling.id, next)
      await onReload()
      onToast(`Usuario ${next === 'inactivo' ? 'desactivado' : 'activado'} correctamente`)
      setToggling(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cambiar el estado.')
    }
    setBusy(false)
  }

  const setField = <K extends keyof UserRecord>(key: K, value: UserRecord[K]) => setEditing(cur => (cur ? { ...cur, [key]: value } : cur))

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <FormField label="Buscar" className="min-w-[260px] flex-[1_1_260px]">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar usuarios..." className={compactInputClass} />
        </FormField>
        <FormField label="Rol" className="min-w-[180px] flex-[1_1_180px]">
          <select value={filterRol} onChange={e => setFilterRol(e.target.value)} className={select}>
            <option value="todos">Todos los roles</option>
            {roles.map(r => <option key={r} value={r}>{ROL_LABEL[r]}</option>)}
          </select>
        </FormField>
        <FormField label="Estado" className="min-w-[160px] flex-[1_1_160px]">
          <select value={filterEstado} onChange={e => setFilterEstado(e.target.value)} className={select}>
            <option value="todos">Todos</option><option value="activo">Activo</option><option value="inactivo">Inactivo</option>
          </select>
        </FormField>
        <button onClick={onNew} className="whitespace-nowrap rounded-lg border-0 bg-deep px-4 py-[7px] text-xs font-bold text-white">+ Nuevo Usuario</button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
        <table className="w-full min-w-[900px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b-2 border-slate-100 bg-[#F8F9F9]">
              {['Usuario', 'Identificación', 'Rol', 'Programa · ficha', 'Último ingreso', 'Estado', 'Acciones'].map(h => (
                <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.04em] text-[#9FA1A2]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-b border-slate-100 bg-white hover:bg-[#FAFAFA]">
                <td className="px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-deep text-[11px] font-bold text-white">{u.nombre[0]}{u.apellido[0]}</div>
                    <div>
                      <div className="font-semibold text-[#404142]">{u.nombre} {u.apellido}</div>
                      <div className="text-[11px] text-[#9FA1A2]">{u.correo}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3.5 py-3 text-xs text-[#606263]">{u.identificacion || '—'}</td>
                <td className="px-3.5 py-3 text-[11px] font-semibold text-slate-500">{ROL_LABEL[u.rol]}</td>
                <td className="max-w-[230px] px-3.5 py-3 text-[11.5px]">
                  <div className="font-semibold text-slate-600">{u.programaLabel || 'Sin programa'}</div>
                  <div className="mt-0.5 text-slate-400">{u.idFicha ? `Ficha ${u.idFicha}` : 'Sin ficha'}</div>
                </td>
                <td className="px-3.5 py-3 text-xs text-[#9FA1A2]">{u.ultimoAcceso}</td>
                <td className="px-3.5 py-3 text-[11px] font-semibold text-slate-500">{u.estado === 'activo' ? 'Activo' : 'Inactivo'}</td>
                <td className="px-3.5 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => { setError(''); setEditing({ ...u }) }} title="Editar" aria-label={`Editar ${u.nombre} ${u.apellido}`} className="flex size-[30px] items-center justify-center rounded-md border border-transparent bg-transparent text-slate-500"><Pencil size={14} /></button>
                    <button onClick={() => { setError(''); setToggling(u) }} disabled={u.id === currentUserId} title={u.id === currentUserId ? 'No puedes desactivar tu propia cuenta' : undefined} className="rounded-md disabled:opacity-40 border border-[#FECACA] bg-[#FFF5F5] px-3 py-1 text-[11px] font-semibold text-red-600">{u.estado === 'activo' ? 'Desactivar' : 'Activar'}</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-[13px] text-slate-400">No se encontraron usuarios</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title="Editar Usuario" width={540} onClose={() => setEditing(null)}>
          <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
            <FormField label="Nombre"><input value={editing.nombre} onChange={e => setField('nombre', e.target.value)} className={compactInputClass} /></FormField>
            <FormField label="Apellido"><input value={editing.apellido} onChange={e => setField('apellido', e.target.value)} className={compactInputClass} /></FormField>
            <FormField label="Correo electrónico"><input type="email" value={editing.correo} onChange={e => setField('correo', e.target.value)} className={compactInputClass} /></FormField>
            <FormField label="Identificación"><input value={editing.identificacion} onChange={e => setField('identificacion', e.target.value)} className={compactInputClass} /></FormField>
            <FormField label="Teléfono"><input value={editing.telefono} onChange={e => setField('telefono', e.target.value)} className={compactInputClass} /></FormField>
            <FormField label="Rol">
              <select value={editing.rol} onChange={e => setField('rol', e.target.value as Role)} className={select}>{roles.map(r => <option key={r} value={r}>{ROL_LABEL[r]}</option>)}</select>
            </FormField>
            <FormField label="Estado">
              <select value={editing.estado} onChange={e => setField('estado', e.target.value as UserRecord['estado'])} className={select}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select>
            </FormField>
            <FormField label={editing.rol === 'aprendiz' ? 'Programa de formación' : 'Programa (opcional)'}>
              <select value={editing.programaFormacion ?? ''} onChange={e => setField('programaFormacion', e.target.value || undefined)} className={select}>
                {editing.rol !== 'aprendiz' && <option value="">Sin programa</option>}
                {editing.rol === 'aprendiz' && !editing.programaFormacion && <option value="" disabled>Seleccionar programa</option>}
                {options.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </FormField>
            <FormField label={editing.rol === 'aprendiz' ? 'ID de ficha' : 'ID de ficha (opcional)'}>
              <input inputMode="numeric" value={editing.idFicha ?? ''} onChange={e => setField('idFicha', e.target.value.replace(/\D/g, '') || undefined)} className={compactInputClass} />
            </FormField>
          </div>
          {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
          <div className="mt-[18px] flex gap-2.5">
            <button onClick={() => setEditing(null)} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
            <button onClick={saveEdit} disabled={busy} className="flex-1 rounded-lg border-0 bg-[#39A900] py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Guardar cambios'}</button>
          </div>
        </Modal>
      )}

      {toggling && (
        <Modal title="" width={380} onClose={() => setToggling(null)}>
          <div className="text-center">
            <div className="mb-3 flex justify-center">
              {toggling.estado === 'activo' ? <XCircle size={40} color="#dc2626" /> : <CheckCircle2 size={40} color="#39A900" />}
            </div>
            <h3 className="mb-2 font-display text-base font-bold text-[#404142]">{toggling.estado === 'activo' ? 'Desactivar' : 'Activar'} usuario</h3>
            <p className="mb-5 text-[13px] text-[#606263]">
              ¿Estás seguro de que deseas {toggling.estado === 'activo' ? 'desactivar' : 'activar'} a <strong>{toggling.nombre} {toggling.apellido}</strong>?
            </p>
            {error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}
            <div className="flex gap-2.5">
              <button onClick={() => setToggling(null)} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
              <button onClick={confirmToggle} disabled={busy} className={`flex-1 disabled:opacity-60 rounded-lg border-0 py-2.5 text-[13px] font-bold text-white ${toggling.estado === 'activo' ? 'bg-red-600' : 'bg-[#39A900]'}`}>Confirmar</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
