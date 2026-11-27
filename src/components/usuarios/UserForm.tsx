import { useEffect, useState } from 'react'
import { FormField, compactInputClass, secondaryButtonClass } from '../ui'
import type { Role } from '../../data/mock'
import { DEFAULT_PROGRAM_OPTIONS, ROL_LABEL, type ProgramOption } from '../../data/usuarios'
import { loadProgramOptions, type NewUserInput } from '../../services/usuarios'

interface UserFormProps {
  onCancel: () => void
  /** Crea la cuenta en el backend; si falla lanza el error para mostrarlo aquí. */
  onCreate: (input: NewUserInput) => Promise<void>
}

const select = `${compactInputClass} cursor-pointer`
// El rol Administrador no se crea desde aquí: se asigna editando un usuario existente.
const roles: Role[] = ['aprendiz', 'productor']
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function UserForm({ onCancel, onCreate }: UserFormProps) {
  const [options, setOptions] = useState<ProgramOption[]>(DEFAULT_PROGRAM_OPTIONS)
  const [form, setForm] = useState<NewUserInput>({
    nombre: '', apellido: '', correo: '', identificacion: '', telefono: '', password: '',
    rol: 'aprendiz', programaFormacion: DEFAULT_PROGRAM_OPTIONS[0].value, idFicha: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof NewUserInput>(key: K, value: NewUserInput[K]) => setForm(f => ({ ...f, [key]: value }))
  const isApprentice = form.rol === 'aprendiz'

  useEffect(() => { loadProgramOptions().then(setOptions) }, [])

  const create = async () => {
    if (!form.nombre.trim() || !form.apellido.trim() || !form.identificacion.trim()) return setError('Completa nombre, apellido e identificación.')
    if (!EMAIL_RX.test(form.correo)) return setError('Ingresa un correo válido.')
    if (form.password.length < 8) return setError('La contraseña temporal debe tener al menos 8 caracteres.')
    if (isApprentice && (!form.programaFormacion || !/^\d+$/.test(form.idFicha))) return setError('Un aprendiz necesita programa de formación y un número de ficha (solo dígitos).')
    setError('')
    setBusy(true)
    try {
      await onCreate({ ...form, programaFormacion: form.programaFormacion, idFicha: form.idFicha })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo crear el usuario.')
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto w-[min(100%,900px)] pb-16">
      <div className="mb-[18px] flex items-start justify-between gap-5">
        <div>
          <h1 className="m-0 font-display text-2xl font-bold leading-[1.2] text-slate-900">Crear Usuario</h1>
          <p className="mb-0 mt-1.5 text-xs text-slate-500">Ingresa los datos personales, el rol y la información de formación.</p>
        </div>
        <button onClick={onCancel} className={`${secondaryButtonClass} px-5 py-2.5`}>Volver</button>
      </div>

      <section className="rounded-[14px] border border-slate-200 bg-white p-[26px] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
          <FormField label="Nombre" required><input value={form.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Nombre del usuario" className={compactInputClass} /></FormField>
          <FormField label="Apellido" required><input value={form.apellido} onChange={e => set('apellido', e.target.value)} placeholder="Apellido" className={compactInputClass} /></FormField>
          <FormField label="Correo electrónico" required><input type="email" value={form.correo} onChange={e => set('correo', e.target.value)} placeholder="correo@agrosoft.co" className={compactInputClass} /></FormField>
          <FormField label="Identificación" required><input value={form.identificacion} onChange={e => set('identificacion', e.target.value)} placeholder="Cédula o documento" className={compactInputClass} /></FormField>
          <FormField label="Teléfono"><input value={form.telefono} onChange={e => set('telefono', e.target.value)} placeholder="300 000 0000" className={compactInputClass} /></FormField>
          <FormField label="Contraseña temporal" required><input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="Mínimo 8 caracteres" className={compactInputClass} /></FormField>
          <FormField label="Rol" required>
            <select value={form.rol} onChange={e => { const rol = e.target.value as Role; setForm(f => ({ ...f, rol, programaFormacion: rol === 'aprendiz' ? (f.programaFormacion || options[0].value) : '' })) }} className={select}>{roles.map(r => <option key={r} value={r}>{ROL_LABEL[r]}</option>)}</select>
          </FormField>
          <FormField label={isApprentice ? 'Programa de formación' : 'Programa de formación (opcional)'} required={isApprentice}>
            <select value={form.programaFormacion} onChange={e => set('programaFormacion', e.target.value)} className={select}>
              {!isApprentice && <option value="">Sin programa</option>}
              {options.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </FormField>
          <FormField label={isApprentice ? 'ID de ficha' : 'ID de ficha (opcional)'} required={isApprentice} className="col-span-full">
            <input inputMode="numeric" value={form.idFicha} onChange={e => set('idFicha', e.target.value.replace(/\D/g, ''))} placeholder="Número de ficha" className={compactInputClass} />
          </FormField>
        </div>
        {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200 pt-[18px]">
          <button onClick={onCancel} className={`${secondaryButtonClass} px-5 py-2.5`}>Cancelar</button>
          <button onClick={create} disabled={busy} className="rounded-lg border-0 bg-deep px-5 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Creando...' : 'Crear y activar'}</button>
        </div>
      </section>
    </div>
  )
}
