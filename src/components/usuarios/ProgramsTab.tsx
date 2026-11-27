import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, Pencil, Search, Trash2 } from 'lucide-react'
import { EmptyState, FormField, Modal, compactInputClass, secondaryButtonClass } from '../ui'
import { useBreadcrumbExtra } from '../../lib/breadcrumb'
import { DEFAULT_PROGRAM_OPTIONS, type Programa, type ProgramOption } from '../../data/usuarios'
import * as usuariosService from '../../services/usuarios'

interface ProgramsTabProps {
  /** Cambia cada vez que se pulsa «Nuevo Programa». */
  createTrigger: number
  onToast: (message: string) => void
}

type FormValues = Omit<Programa, 'id' | 'nombreLabel'>
const EMPTY: FormValues = { numeroFicha: '', nombre: 'ADSO', nivel: 'Técnico', estado: 'en_ejecucion', fechaInicio: '', fechaFin: '', finalizado: false, aprendices: 0 }
const select = `${compactInputClass} cursor-pointer`
const NIVELES = ['Técnico', 'Tecnólogo', 'Especialización']
const iconBtn = 'flex size-[30px] items-center justify-center rounded-md border bg-white'

function ProgramFields({ form, setForm, options }: { form: FormValues; setForm: (f: FormValues) => void; options: ProgramOption[] }) {
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setForm({ ...form, [key]: value })
  return (
    <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
      <FormField label="Número de ficha" required><input required value={form.numeroFicha} onChange={e => set('numeroFicha', e.target.value)} placeholder="Ej. 2854791" className={compactInputClass} /></FormField>
      <FormField label="Programa" required>
        <select required value={form.nombre} onChange={e => set('nombre', e.target.value)} className={select}>{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      </FormField>
      <FormField label="Tipo de formación">
        <select value={form.nivel} onChange={e => set('nivel', e.target.value)} className={select}>{NIVELES.map(n => <option key={n}>{n}</option>)}</select>
      </FormField>
      <FormField label="Estado">
        <select value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value as Programa['estado'], finalizado: e.target.value === 'finalizado' })} className={select}>
          <option value="en_ejecucion">En ejecución</option><option value="finalizado">Finalizado</option>
        </select>
      </FormField>
      <FormField label="Fecha de inicio" required><input type="date" required value={form.fechaInicio} onChange={e => set('fechaInicio', e.target.value)} className={compactInputClass} /></FormField>
      <FormField label="Fecha de fin" required><input type="date" required value={form.fechaFin} onChange={e => set('fechaFin', e.target.value)} className={compactInputClass} /></FormField>
      <FormField label="Cantidad de aprendices" required className="col-span-full">
        <input type="number" min="0" required value={form.aprendices} onChange={e => set('aprendices', Math.max(0, Number(e.target.value)))} placeholder="0" className={compactInputClass} />
      </FormField>
    </div>
  )
}

export default function ProgramsTab({ createTrigger, onToast }: ProgramsTabProps) {
  const [programs, setPrograms] = useState<Programa[]>([])
  const [options, setOptions] = useState<ProgramOption[]>(DEFAULT_PROGRAM_OPTIONS)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const reload = () => usuariosService.loadPrograms().then(setPrograms)
  const [search, setSearch] = useState('')
  const [filterTipo, setFilterTipo] = useState('todos')
  const [filterEstado, setFilterEstado] = useState('todos')
  const [form, setForm] = useState<FormValues>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  useBreadcrumbExtra(showForm && !editId ? [{ label: 'Nuevo programa' }] : [], () => setShowForm(false))

  useEffect(() => {
    usuariosService.loadProgramOptions().then(setOptions)
    reload().catch(e => onToast(e instanceof Error ? e.message : 'No se pudieron cargar los programas.')).finally(() => setLoaded(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (createTrigger > 0) { setForm(EMPTY); setEditId(null); setError(''); setShowForm(true) }
  }, [createTrigger])

  const filtered = programs.filter(p =>
    (`${p.nombreLabel} ${p.nombre}`.toLowerCase().includes(search.toLowerCase()) || p.numeroFicha.includes(search)) &&
    (filterTipo === 'todos' || p.nivel === filterTipo) &&
    (filterEstado === 'todos' || p.estado === filterEstado),
  )

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (editId) {
        await usuariosService.updateProgram(editId, form)
        onToast('Programa actualizado')
      } else {
        await usuariosService.createProgram(form)
        onToast('Programa registrado')
      }
      await reload()
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el programa.')
    }
    setBusy(false)
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    try {
      await usuariosService.deleteProgram(deleteId)
      setPrograms(ps => ps.filter(p => p.id !== deleteId))
      onToast('Programa eliminado')
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'No se pudo eliminar el programa.')
    }
    setDeleteId(null)
  }

  // Alta: pantalla completa. Edición: ventana emergente.
  if (showForm && !editId) {
    return (
      <div className="mx-auto w-[min(100%,860px)] pb-10">
        <div className="mb-[18px] flex items-start justify-between gap-5">
          <div>
            <h2 className="m-0 font-display text-2xl font-bold leading-[1.2] text-slate-900">Nuevo Programa</h2>
            <p className="mb-0 mt-1.5 text-xs text-slate-500">Registra los datos generales y las fechas del programa de formación.</p>
          </div>
          <button type="button" onClick={() => setShowForm(false)} className={`${secondaryButtonClass} px-5 py-2.5`}>Volver</button>
        </div>
        <form onSubmit={submit} className="rounded-[14px] border border-slate-200 bg-white p-[26px] shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
          <ProgramFields form={form} setForm={setForm} options={options} />
          {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
          <div className="mt-6 flex justify-end gap-2.5 border-t border-slate-200 pt-[18px]">
            <button type="button" onClick={() => setShowForm(false)} className={`${secondaryButtonClass} px-5 py-2.5`}>Cancelar</button>
            <button type="submit" disabled={busy} className="rounded-lg border-0 bg-deep px-5 py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Registrar programa'}</button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
        <div className="relative min-w-[200px] flex-1">
          <label htmlFor="program-search" className="mb-[5px] block text-xs font-semibold text-slate-600">Buscar</label>
          <Search size={14} className="absolute bottom-3 left-2.5 text-slate-400" />
          <input id="program-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar programa..." className={`${compactInputClass} pl-8`} />
        </div>
        <div className="min-w-[150px]">
          <label htmlFor="program-type" className="mb-[5px] block text-xs font-semibold text-slate-600">Tipo</label>
          <select id="program-type" value={filterTipo} onChange={e => setFilterTipo(e.target.value)} className={select}>
            <option value="todos">Todos</option>{NIVELES.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="min-w-[150px]">
          <label htmlFor="program-status" className="mb-[5px] block text-xs font-semibold text-slate-600">Estado</label>
          <select id="program-status" value={filterEstado} onChange={e => setFilterEstado(e.target.value)} className={select}>
            <option value="todos">Todos</option><option value="en_ejecucion">En ejecución</option><option value="finalizado">Finalizados</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {filtered.map(p => (
          <div key={p.id} className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50 px-[18px] py-3.5">
            <div className="min-w-0 flex-1">
              <div className="mb-0.5 text-sm font-bold text-slate-800">{p.nombreLabel}</div>
              <div className="text-xs text-slate-400">Ficha {p.numeroFicha} · {p.nivel} · {p.fechaInicio} a {p.fechaFin} · {p.aprendices} aprendices</div>
            </div>
            <span className={`mr-4 rounded-full px-[9px] py-0.5 text-[11px] font-semibold ${p.estado === 'en_ejecucion' ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-slate-100 text-slate-500'}`}>
              {p.estado === 'en_ejecucion' ? 'En ejecución' : 'Finalizado'}
            </span>
            <div className="flex shrink-0 gap-1.5">
              <button onClick={() => { const { id, nombreLabel, ...rest } = p; void id; void nombreLabel; setError(''); setForm(rest); setEditId(p.id); setShowForm(true) }} aria-label={`Editar ${p.nombreLabel}`} className={`${iconBtn} border-transparent bg-transparent`}><Pencil size={13} color="#64748b" /></button>
              <button onClick={() => setDeleteId(p.id)} aria-label={`Eliminar ${p.nombreLabel}`} className={`${iconBtn} border-red-200`}><Trash2 size={13} color="#dc2626" /></button>
            </div>
          </div>
        ))}
        {loaded && filtered.length === 0 && <EmptyState icon={<BookOpen size={28} />} title="No se encontraron programas" />}
      </div>

      {showForm && editId && (
        <Modal title="Editar Programa" width={540} onClose={() => setShowForm(false)}>
          <form onSubmit={submit}>
            <ProgramFields form={form} setForm={setForm} options={options} />
          {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
            <div className="mt-5 flex gap-2.5">
              <button type="button" onClick={() => setShowForm(false)} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
              <button type="submit" disabled={busy} className="flex-1 rounded-lg border-0 bg-deep py-2.5 text-[13px] font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Guardar cambios'}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteId && (
        <Modal title="" width={360} onClose={() => setDeleteId(null)}>
          <div className="text-center">
            <Trash2 size={36} color="#dc2626" className="mx-auto mb-3" />
            <div className="mb-2 font-display text-base font-bold">¿Eliminar?</div>
            <div className="mb-5 text-[13px] text-slate-600">¿Eliminar este programa de formación?</div>
            <div className="flex gap-2.5">
              <button onClick={() => setDeleteId(null)} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
              <button onClick={confirmDelete} className="flex-1 rounded-lg border-0 bg-red-600 py-2.5 text-[13px] font-bold text-white">Eliminar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
