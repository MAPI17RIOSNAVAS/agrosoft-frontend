import { useEffect, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { FormField, Modal, Toast, compactInputClass, secondaryButtonClass } from '../components/ui'
import EpaFormModal from '../components/wiki/EpaFormModal'
import EpaView from '../components/wiki/EpaView'
import EpaTable from '../components/wiki/EpaTable'
import CatalogoAgrovision from '../components/wiki/CatalogoAgrovision'
import { useBreadcrumbExtra } from '../lib/breadcrumb'
import { MONTHS_LONG, SEASONS, type CatalogItem, type Epa } from '../data/wiki'
import * as wikiService from '../services/wiki'

interface WikiProps {
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
}

const select = `${compactInputClass} cursor-pointer`
const WIKI_TABS = [
  { id: 'propias', label: 'Mis fichas' },
  { id: 'agrovision', label: 'Catálogo AgroVisión' },
]

export default function Wiki({ canCreate, canEdit, canDelete }: WikiProps) {
  const [epas, setEpas] = useState<Epa[]>([])
  const [epaTypes, setEpaTypes] = useState<CatalogItem[]>([])
  const [cropTypes, setCropTypes] = useState<CatalogItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('todos')
  const [filterCrop, setFilterCrop] = useState('todos')
  const [filterMonth, setFilterMonth] = useState('todos')
  const [filterSeason, setFilterSeason] = useState('todos')
  const [selected, setSelected] = useState<Epa | null>(null)
  const [form, setForm] = useState<{ editing: Epa | null } | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [toast, setToast] = useState('')
  const [tab, setTab] = useState('propias')
  useBreadcrumbExtra(selected ? [{ label: selected.nombre }] : [], () => setSelected(null))

  const flash = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 3000) }
  const fail = (e: unknown) => flash(e instanceof Error ? e.message : 'No se pudo completar la acción.')

  useEffect(() => {
    Promise.all([wikiService.loadEpas().then(setEpas), wikiService.loadEpaTypes().then(setEpaTypes), wikiService.loadCropTypes().then(setCropTypes)])
      .catch(fail)
      .finally(() => setLoaded(true))
  }, [])

  const filtered = epas.filter(e => {
    const q = search.trim().toLowerCase()
    return (
      (filterType === 'todos' || e.tipoEpa === filterType) &&
      (filterCrop === 'todos' || e.tiposCultivo.some(t => t.id === filterCrop)) &&
      (filterMonth === 'todos' || e.meses.includes(Number(filterMonth))) &&
      (filterSeason === 'todos' || e.temporadas.includes(filterSeason)) &&
      (!q || `${e.nombre} ${e.descripcion} ${e.tags.join(' ')}`.toLowerCase().includes(q))
    )
  })

  // Abre la ficha completa (con fotografías)
  const open = async (epa: Epa) => {
    try { setSelected(await wikiService.loadEpa(epa.id)) } catch (e) { fail(e) }
  }
  const edit = async (epa: Epa) => {
    try { setForm({ editing: await wikiService.loadEpa(epa.id) }) } catch (e) { fail(e) }
  }

  const submit = async (values: wikiService.EpaInput) => {
    if (form?.editing) {
      const updated = await wikiService.updateEpa(form.editing.id, values)
      setEpas(list => list.map(e => (e.id === updated.id ? updated : e)))
      if (selected?.id === updated.id) setSelected(updated)
      flash('Ficha actualizada')
    } else {
      const created = await wikiService.createEpa(values)
      setEpas(list => [...list, created].sort((a, b) => a.nombre.localeCompare(b.nombre)))
      flash('Ficha registrada')
    }
    setForm(null)
  }

  const createEpaType = async (nombre: string) => { await wikiService.createEpaType(nombre); setEpaTypes(await wikiService.loadEpaTypes()) }
  const createCropType = async (nombre: string) => { await wikiService.createCropType(nombre); setCropTypes(await wikiService.loadCropTypes()) }

  const confirmDelete = async () => {
    if (!deleteId) return
    setDeleteError('')
    try {
      await wikiService.deleteEpa(deleteId)
      setEpas(list => list.filter(e => e.id !== deleteId))
      setSelected(null)
      setDeleteId(null)
      flash('Ficha eliminada')
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : 'No se pudo eliminar la ficha.')
    }
  }

  const formModal = form && (
    <EpaFormModal
      initial={form.editing ?? undefined}
      epaTypes={epaTypes}
      cropTypes={cropTypes}
      onClose={() => setForm(null)}
      onSubmit={submit}
      onCreateEpaType={createEpaType}
      onCreateCropType={createCropType}
    />
  )
  const deleteModal = deleteId && (
    <Modal title="" width={360} onClose={() => { setDeleteId(null); setDeleteError('') }}>
      <div className="text-center">
        <Trash2 size={36} color="#dc2626" className="mx-auto mb-3" />
        <div className="mb-2 font-display text-base font-bold">¿Eliminar ficha de EPA?</div>
        <div className="mb-5 text-[13px] text-slate-600">Esta acción no se puede deshacer.</div>
        {deleteError && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{deleteError}</div>}
        <div className="flex gap-2.5">
          <button onClick={() => { setDeleteId(null); setDeleteError('') }} className={`${secondaryButtonClass} flex-1 py-2.5 text-[13px] font-medium`}>Cancelar</button>
          <button onClick={confirmDelete} className="flex-1 rounded-lg border-0 bg-red-600 py-2.5 text-[13px] font-bold text-white">Eliminar</button>
        </div>
      </div>
    </Modal>
  )

  if (selected) {
    return (
      <div>
        <Toast message={toast} />
        <EpaView epa={selected} canEdit={canEdit} canDelete={canDelete} onEdit={() => setForm({ editing: selected })} onDelete={() => setDeleteId(selected.id)} />
        {formModal}
        {deleteModal}
      </div>
    )
  }

  // Mismo estilo de pestañas que Inventario
  const tabs = (
    <nav className="mb-[18px] flex w-full flex-wrap gap-6 border-b border-slate-200">
      {WIKI_TABS.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => setTab(id)}
          className={`min-h-9 border-0 border-b-2 bg-transparent px-px pb-2.5 text-xs font-semibold ${tab === id ? 'border-deep text-deep' : 'border-transparent text-slate-500'}`}
        >
          {label}
        </button>
      ))}
    </nav>
  )

  if (tab === 'agrovision') return <div>{tabs}<CatalogoAgrovision /></div>
  return (
    <div>
      <Toast message={toast} />
      {tabs}

      <div className="mb-5">
        <h2 className="m-0 font-display text-xl font-bold text-brand-700">Wiki EPA</h2>
        <p className="mb-0 mt-1 text-[13px] text-slate-400">Enfermedades, plagas y arvenses del cultivo · {filtered.length} fichas disponibles</p>
      </div>

      <div className="mb-5 flex gap-2.5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, descripción o etiqueta..." className="h-[42px] w-full rounded-[10px] border border-slate-200 bg-white pl-[38px] pr-3 font-sans text-[13px] outline-none" />
        </div>
        {canCreate && (
          <button onClick={() => setForm({ editing: null })} className="flex items-center gap-1.5 whitespace-nowrap rounded-[10px] border-0 bg-brand-600 px-[18px] text-[13px] font-bold text-white">
            <Plus size={14} /> Nueva ficha
          </button>
        )}
      </div>

      <div className="mb-5 grid grid-cols-4 gap-3 rounded-xl border border-slate-200 bg-white p-3.5 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <FormField label="Tipo de EPA">
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className={select}>
            <option value="todos">Todos los tipos</option>
            {epaTypes.map(t => <option key={t.id} value={t.nombre}>{t.nombre}</option>)}
          </select>
        </FormField>
        <FormField label="Cultivo">
          <select value={filterCrop} onChange={e => setFilterCrop(e.target.value)} className={select}>
            <option value="todos">Todos los cultivos</option>
            {cropTypes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </FormField>
        <FormField label="Mes">
          <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} className={select}>
            <option value="todos">Todos los meses</option>
            {MONTHS_LONG.map((m, i) => <option key={m} value={i + 1} className="capitalize">{m[0].toUpperCase() + m.slice(1)}</option>)}
          </select>
        </FormField>
        <FormField label="Temporada">
          <select value={filterSeason} onChange={e => setFilterSeason(e.target.value)} className={select}>
            <option value="todos">Todas las temporadas</option>
            {SEASONS.map(s => <option key={s}>{s}</option>)}
          </select>
        </FormField>
      </div>

      <EpaTable epas={filtered} canEdit={canEdit} canDelete={canDelete} onOpen={open} onEdit={edit} onDelete={setDeleteId} />
      {loaded && epas.length === 0 && <p className="mt-3 text-center text-xs text-slate-400">Aún no hay fichas. {canCreate ? 'Crea la primera con «Nueva ficha».' : ''}</p>}

      {formModal}
      {deleteModal}
    </div>
  )
}
