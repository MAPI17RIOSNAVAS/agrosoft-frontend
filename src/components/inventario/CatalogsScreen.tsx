import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Field, card, iconBtn, inputClass, invTd, invTh, primaryBtn, sectionTitle, selectClass } from './parts'
import { almacenesApi, categoriasApi, loadCatalogos, proveedoresApi } from '../../services/inventario'

type Kind = 'category' | 'supplier' | 'warehouse'

/** Fila común de los tres catálogos: `extra` es el tipo (categorías) o la ubicación (almacenes). */
interface CatalogRow { id: number; name: string; extra: string; description: string }

interface FormValues { name: string; type: string; location: string; description: string }
const EMPTY_FORM: FormValues = { name: '', type: 'Insumo', location: '', description: '' }

interface CatalogManagerProps {
  title: string
  subtitle: string
  kind: Kind
  rows: CatalogRow[]
  canEdit: boolean
  canDelete: boolean
  onSave: (id: number | null, values: FormValues) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

function CatalogTypeBadge({ type }: { type: string }) {
  const tool = type === 'Herramienta'
  return (
    <span className={`inline-flex rounded-full px-2 py-[3px] text-[10px] font-semibold ${tool ? 'bg-[#fef3c7] text-[#92400e]' : 'bg-[#e0f2fe] text-[#0369a1]'}`}>{type}</span>
  )
}

function CatalogManager({ title, subtitle, kind, rows, canEdit, canDelete, onSave, onDelete }: CatalogManagerProps) {
  const [edit, setEdit] = useState<number | null>(null)
  const [form, setForm] = useState<FormValues>(EMPTY_FORM)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const reset = () => { setForm(EMPTY_FORM); setEdit(null) }
  const run = async (action: () => Promise<void>) => {
    setError('')
    setBusy(true)
    try { await action() } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo completar la acción.') }
    setBusy(false)
  }
  const submit = () => run(async () => { await onSave(edit, form); reset() })

  const actions = (row: CatalogRow): ReactNode => (
    <div className="flex justify-end gap-1.5">
      {canEdit && (
        <button aria-label={`Editar ${row.name}`} title="Editar" onClick={() => { setEdit(row.id); setForm({ name: row.name, type: row.extra || 'Insumo', location: kind === 'warehouse' ? row.extra : '', description: row.description }) }} className={iconBtn}>
          <Pencil size={12} />
        </button>
      )}
      {canDelete && (
        <button aria-label={`Eliminar ${row.name}`} title="Eliminar" onClick={() => run(() => onDelete(row.id))} className={`${iconBtn} border-red-200 text-red-600`}>
          <Trash2 size={12} />
        </button>
      )}
    </div>
  )

  const headers = kind === 'category' ? ['Nombre', 'Tipo', 'Descripción', 'Acciones'] : kind === 'warehouse' ? ['Nombre', 'Ubicación', 'Descripción', 'Acciones'] : ['Nombre', 'Acciones']
  const tableRows: ReactNode[][] = rows.map(row =>
    kind === 'category' ? [row.name, <CatalogTypeBadge key="t" type={row.extra} />, row.description, actions(row)]
      : kind === 'warehouse' ? [row.name, row.extra, row.description, actions(row)]
        : [row.name, actions(row)],
  )
  const disabled = busy || !form.name.trim()

  return (
    <section className={`${card} p-[18px]`}>
      <h2 className={`${sectionTitle} !mb-1`}>{title}</h2>
      <p className="m-0 text-[11px] leading-normal text-slate-400">{subtitle}</p>

      <div className="my-4 overflow-x-auto rounded-[9px] border border-slate-200">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {headers.map((h, i) => <th key={h} className={`${invTh} ${i === headers.length - 1 ? 'text-right' : ''}`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {tableRows.map((row, i) => (
              <tr key={rows[i].id} className="border-t border-slate-100">
                {row.map((v, c) => <td key={c} className={`${invTd} ${c === row.length - 1 ? 'text-right' : ''}`}>{v}</td>)}
              </tr>
            ))}
            {tableRows.length === 0 && (
              <tr><td colSpan={headers.length} className="p-5 text-center text-xs text-slate-400">Aún no hay registros.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {error && <p role="alert" className="mb-3 mt-0 rounded-lg border border-red-200 bg-[#fff5f5] px-3 py-2 text-xs text-red-600">{error}</p>}

      {canEdit && (
        <div className="border-t border-slate-200 pt-4">
          <h3 className="mb-[13px] mt-0 text-xs font-bold text-slate-600">{edit === null ? 'Agregar' : 'Editar'}</h3>
          <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
            <Field label="Nombre *"><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputClass} /></Field>
            {kind === 'category' && (
              <Field label="Tipo *">
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className={selectClass}><option>Insumo</option><option>Herramienta</option></select>
              </Field>
            )}
            {kind === 'warehouse' && <Field label="Ubicación"><input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className={inputClass} /></Field>}
            {kind !== 'supplier' && <Field label="Descripción"><input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={inputClass} /></Field>}
          </div>
          <div className="mt-3.5 flex justify-end gap-2">
            {edit !== null && <button onClick={reset} className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600">Cancelar</button>}
            <button disabled={disabled} onClick={submit} className={`${primaryBtn} min-w-[104px] disabled:bg-[#bbd8c5] disabled:text-[#f8fffa]`}>
              {busy ? 'Guardando...' : edit === null ? 'Agregar' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default function CatalogsScreen({ canEdit, canDelete }: { canEdit: boolean; canDelete: boolean }) {
  const [categories, setCategories] = useState<CatalogRow[]>([])
  const [suppliers, setSuppliers] = useState<CatalogRow[]>([])
  const [warehouses, setWarehouses] = useState<CatalogRow[]>([])
  const [loadError, setLoadError] = useState('')

  // Recarga los tres catálogos (y las listas que usan los formularios de inventario).
  const reload = async () => {
    const data = await loadCatalogos()
    setCategories(data.categorias.map(c => ({ id: c.id, name: c.nombre, extra: c.tipo, description: c.descripcion })))
    setSuppliers(data.proveedores.map(p => ({ id: p.id, name: p.nombre, extra: '', description: '' })))
    setWarehouses(data.almacenes.map(a => ({ id: a.id, name: a.nombre, extra: a.ubicacion, description: a.descripcion ?? '' })))
  }
  useEffect(() => { reload().catch(e => setLoadError(e instanceof Error ? e.message : 'No se pudieron cargar los catálogos.')) }, [])

  const afterChange = async (action: Promise<unknown>) => { await action; await reload() }

  return (
    <div className="grid gap-[15px]">
      {loadError && <p role="alert" className="m-0 rounded-lg border border-red-200 bg-[#fff5f5] px-3 py-2 text-xs text-red-600">{loadError}</p>}
      <CatalogManager
        canEdit={canEdit} canDelete={canDelete} title="Categorías" subtitle="Clasifican los insumos y las herramientas." kind="category" rows={categories}
        onSave={(id, v) => afterChange(id === null ? categoriasApi.create({ nombre: v.name.trim(), descripcion: v.description.trim(), tipo: v.type }) : categoriasApi.update(id, { nombre: v.name.trim(), descripcion: v.description.trim(), tipo: v.type }))}
        onDelete={id => afterChange(categoriasApi.remove(id))}
      />
      <CatalogManager
        canEdit={canEdit} canDelete={canDelete} title="Proveedores" subtitle="A quién se le compran los insumos y las herramientas." kind="supplier" rows={suppliers}
        onSave={(id, v) => afterChange(id === null ? proveedoresApi.create({ nombre: v.name.trim() }) : proveedoresApi.update(id, { nombre: v.name.trim() }))}
        onDelete={id => afterChange(proveedoresApi.remove(id))}
      />
      <CatalogManager
        canEdit={canEdit} canDelete={canDelete} title="Almacenes" subtitle="Dónde se guardan los productos." kind="warehouse" rows={warehouses}
        onSave={(id, v) => afterChange(id === null ? almacenesApi.create({ nombre: v.name.trim(), ubicacion: v.location.trim() || 'Sin ubicación', descripcion: v.description.trim() }) : almacenesApi.update(id, { nombre: v.name.trim(), ubicacion: v.location.trim() || 'Sin ubicación', descripcion: v.description.trim() }))}
        onDelete={id => afterChange(almacenesApi.remove(id))}
      />
    </div>
  )
}
