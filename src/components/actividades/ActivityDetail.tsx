import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ImagePlus, Pencil } from 'lucide-react'
import { ACTIVITY_DETAIL, currency, formatActivityDate, getMeta, type Actividad } from '../../data/actividades'
import { FormField, compactTextareaClass } from '../ui'
import { compressImage } from '../../lib/image'
import { addEvidencia, loadEvidencias, type Evidence } from '../../services/actividades'
import StatusBadge from './StatusBadge'
import EditActivityModal, { type EditActivityValues } from './EditActivityModal'
import type { ActivityPerson } from './ActivityFormModal'

type TabId = 'resumen' | 'insumos' | 'herramientas' | 'evidencias' | 'historial'

const CHANGE_LABEL: Record<string, string> = {
  nombre: 'Nombre', tipo: 'Tipo', subtipo: 'Subtipo', descripcion: 'Descripción', estado: 'Estado', fecha: 'Fecha',
  cantidadPlantas: 'Plantas', costoInsumos: 'Costo de insumos', depreciacion: 'Depreciación',
  horasTrabajo: 'Horas de trabajo', manoObra: 'Mano de obra',
}
const ESTADO_LABEL: Record<string, string> = { pendiente: 'Pendiente', en_progreso: 'En progreso', completada: 'Completada' }

const cardClass = 'rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.05)]'
const thClass = 'whitespace-nowrap px-3.5 py-2.5 text-left text-[10.5px] font-bold uppercase tracking-[0.04em] text-slate-400'
const tdClass = 'px-3.5 py-3 text-[13px] text-slate-700'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="mb-3.5 mt-0 font-display text-[15px] font-bold text-brand-700">{title}</h2>
      {children}
    </section>
  )
}

function Value({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <small className="mb-[3px] block text-[10px] font-bold uppercase text-slate-400">{label}</small>
      <strong className="text-[13px] text-slate-800">{value}</strong>
    </div>
  )
}

function CostRow({ label, value, total }: { label: string; value: number; total?: boolean }) {
  return (
    <div className={`flex justify-between py-2 text-[13px] ${total ? 'mt-1 border-t border-slate-200 font-bold text-slate-900' : 'text-slate-600'}`}>
      <span>{label}</span>
      <strong>{currency(value)}</strong>
    </div>
  )
}

function Table({ headers, children, empty }: { headers: string[]; children: ReactNode; empty?: string }) {
  return (
    <div className={`${cardClass} overflow-x-auto`}>
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">{headers.map(h => <th key={h} className={thClass}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {children}
          {empty && <tr><td colSpan={headers.length} className="p-8 text-center text-[13px] text-slate-400">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

const formatChange = (field: string, value: unknown) => {
  if (value === null || value === undefined || value === '') return '—'
  if (field === 'estado') return ESTADO_LABEL[String(value)] ?? String(value)
  if (field === 'fecha') return new Date(String(value)).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })
  if (field === 'costoInsumos' || field === 'depreciacion' || field === 'manoObra') return currency(Number(value))
  if (field === 'horasTrabajo') return `${value} h`
  return String(value)
}

interface ActivityDetailProps {
  activity: Actividad
  /** Puede editar la actividad y agregar evidencias (encargado técnico o administrador). */
  canManage?: boolean
  /** Personal que puede figurar como responsable al corregir las horas de trabajo. */
  people?: ActivityPerson[]
  onEdit?: (values: EditActivityValues) => Promise<void>
}

/** Detalle de una actividad con pestañas: resumen, insumos, herramientas, evidencias e historial. */
export default function ActivityDetail({ activity, canManage = false, people = [], onEdit }: ActivityDetailProps) {
  const meta = getMeta(activity)
  const detail = ACTIVITY_DETAIL[activity.id]
  const costs = detail?.costs
  const total = costs ? costs.labor + costs.supplies + costs.services + costs.depreciation : meta.costo
  const done = activity.estado === 'completada'
  const [tab, setTab] = useState<TabId>('resumen')
  const [editing, setEditing] = useState(false)

  const supplies = detail?.supplies ?? []
  const tools = detail?.tools ?? []
  const history = detail?.history ?? []
  const [evidences, setEvidences] = useState<Evidence[] | null>(null)
  const [evidenceError, setEvidenceError] = useState('')

  // Las imágenes pesan: las evidencias se piden solo cuando se abre la pestaña.
  useEffect(() => {
    if (tab !== 'evidencias' || evidences) return
    loadEvidencias(activity.id).then(setEvidences).catch(e => setEvidenceError(e instanceof Error ? e.message : 'No se pudieron cargar las evidencias.'))
  }, [tab, evidences, activity.id])

  const TABS: { id: TabId; label: string; count?: number }[] = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'insumos', label: 'Insumos', count: supplies.length },
    { id: 'herramientas', label: 'Herramientas', count: tools.length },
    { id: 'evidencias', label: 'Evidencias', count: evidences?.length },
    { id: 'historial', label: 'Historial', count: history.length },
  ]

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 font-display text-[26px] font-extrabold tracking-[-0.02em] text-brand-900">{activity.nombre}</h1>
          <p className="mb-0 mt-1.5 max-w-[740px] text-[13px] leading-normal text-slate-500">{activity.descripcion}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <StatusBadge estado={activity.estado} />
          {canManage && onEdit && (
            <button onClick={() => setEditing(true)} className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700">
              <Pencil size={13} /> Editar
            </button>
          )}
        </div>
      </div>

      {editing && onEdit && (
        <EditActivityModal
          activity={activity}
          detail={detail}
          people={people}
          onClose={() => setEditing(false)}
          onSave={async values => { await onEdit(values); setEditing(false) }}
        />
      )}

      <div className="mb-[18px] flex overflow-x-auto border-b border-slate-200">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap border-0 border-b-2 bg-transparent px-4 py-3 text-xs ${tab === t.id ? 'border-brand-600 font-bold text-brand-700' : 'border-transparent font-medium text-slate-500'}`}
          >
            {t.label}{t.count !== undefined && t.count > 0 ? ` (${t.count})` : ''}
          </button>
        ))}
      </div>

      {tab === 'resumen' && (
        <div className="grid grid-cols-[2fr_1fr] gap-[18px] max-lg:grid-cols-1">
          <div className="grid gap-[18px]">
            <Section title="Resumen">
              <div className="grid grid-cols-3 gap-4 max-sm:grid-cols-2">
                <Value label="Fecha" value={`${formatActivityDate(activity.fecha)} · ${activity.hora}`} />
                <Value label="Tipo" value={`${meta.tipo} · ${meta.subtipo}`} />
                <Value label="Ubicación" value={`${meta.unidad} · ${meta.lote}`} />
                <Value label="Cultivo" value={meta.cultivo} />
                <Value label="Horas" value={detail ? String(detail.hours) : '—'} />
                <Value label="Plantas" value={detail ? detail.plants.toLocaleString('es-CO') : '—'} />
              </div>
              {detail && <p className="mb-0 mt-4 text-xs text-slate-500">Último cambio: {detail.changeReason}</p>}
            </Section>

            <Section title="Responsables">
              {detail?.responsibles.length ? (
                <div className="grid gap-2">
                  {detail.responsibles.map(r => (
                    <div key={r.name} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-[13px]">
                      <div>
                        <div className="font-semibold text-slate-800">{r.name}</div>
                        <div className="text-[11px] text-slate-400">{r.role}</div>
                      </div>
                      <div className="text-right text-xs text-slate-600">{r.hours} h · {currency(r.hours * r.rate)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[13px] text-slate-600">{activity.responsable}</div>
              )}
            </Section>
          </div>

          <Section title="Costos">
            {costs ? (
              <>
                <CostRow label="Mano de obra" value={costs.labor} />
                <CostRow label="Insumos" value={costs.supplies} />
                <CostRow label="Depreciación" value={costs.depreciation} />
                <CostRow label="Costo total" value={total} total />
              </>
            ) : (
              <CostRow label="Costo total" value={total} total />
            )}
          </Section>
        </div>
      )}

      {tab === 'insumos' && (
        <Table headers={['Insumo', 'Reservado', done ? 'Usado' : 'Estado', 'Costo']} empty={supplies.length === 0 ? 'Esta actividad no tiene insumos reservados.' : undefined}>
          {supplies.map(s => {
            const used = detail?.usedSupplies?.find(u => u.itemId === s.itemId)
            return (
              <tr key={s.itemId} className="border-b border-slate-100">
                <td className={`${tdClass} font-semibold text-slate-900`}>{s.name}</td>
                <td className={tdClass}>{s.quantity.toLocaleString('es-CO')} {s.unit}</td>
                <td className={tdClass}>{done ? `${(used?.quantity ?? 0).toLocaleString('es-CO')} ${s.unit}` : <span className="rounded-full bg-[#e0f2fe] px-2 py-[3px] text-[10px] font-semibold text-[#0369a1]">Reservado</span>}</td>
                <td className={tdClass}>{done ? currency(used?.cost ?? 0) : '—'}</td>
              </tr>
            )
          })}
        </Table>
      )}

      {tab === 'herramientas' && (
        <Table headers={['Herramienta', 'Horas estimadas', 'Horas de uso', 'Depreciación', 'Valor en libros']} empty={tools.length === 0 ? 'Esta actividad no tiene herramientas asignadas.' : undefined}>
          {tools.map(t => {
            const used = detail?.usedTools?.find(u => u.itemId === t.itemId)
            return (
              <tr key={t.itemId} className="border-b border-slate-100">
                <td className={`${tdClass} font-semibold text-slate-900`}>{t.name}</td>
                <td className={tdClass}>{t.hours} h</td>
                <td className={tdClass}>{done ? `${used?.hours ?? 0} h` : <span className="rounded-full bg-[#fef3c7] px-2 py-[3px] text-[10px] font-semibold text-[#92400e]">Ocupada</span>}</td>
                <td className={tdClass}>{done ? currency(used?.depreciation ?? 0) : '—'}</td>
                <td className={tdClass}>{done && used ? `${currency(used.bookBefore)} → ${currency(used.bookAfter)}` : '—'}</td>
              </tr>
            )
          })}
        </Table>
      )}

      {tab === 'evidencias' && (
        <EvidencesTab
          evidences={evidences}
          error={evidenceError}
          canAdd={canManage}
          onAdd={async (description, images) => {
            const created = await addEvidencia(activity.id, description, images)
            setEvidences(current => [created, ...(current ?? [])])
          }}
        />
      )}

      {tab === 'historial' && (
        history.length === 0 ? (
          <div className={`${cardClass} p-8 text-center text-[13px] text-slate-400`}>Aún no hay cambios registrados.</div>
        ) : (
          <div className="grid gap-2.5">
            {history.map(h => (
              <article key={h.id} className={`${cardClass} p-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-[13px] text-slate-900">{h.user || 'Usuario'}</strong>
                  <span className="text-[11px] text-slate-400">{new Date(h.date).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </div>
                {h.reason && <p className="mb-0 mt-1.5 text-[13px] text-slate-600">{h.reason}</p>}
                <ul className="mb-0 mt-2.5 list-none p-0 text-xs text-slate-500">
                  {Object.entries(h.changes).map(([field, change]) => (
                    <li key={field} className="py-0.5">
                      <strong className="text-slate-700">{CHANGE_LABEL[field] ?? field}:</strong>{' '}
                      {typeof change === 'object' && change !== null && 'despues' in change
                        ? `${formatChange(field, change.antes)} → ${formatChange(field, change.despues)}`
                        : formatChange(field, change)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )
      )}
    </div>
  )
}

function EvidencesTab({ evidences, error, canAdd, onAdd }: {
  evidences: Evidence[] | null
  error: string
  canAdd: boolean
  onAdd: (description: string, images: string[]) => Promise<void>
}) {
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  const pick = async (files: FileList | null) => {
    if (!files) return
    setFormError('')
    try {
      const compressed = await Promise.all([...files].slice(0, 4 - images.length).map(f => compressImage(f)))
      setImages(current => [...current, ...compressed].slice(0, 4))
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'No se pudo procesar la imagen.')
    }
  }

  const submit = async () => {
    if (!description.trim()) return setFormError('Describe la evidencia.')
    setFormError('')
    setBusy(true)
    try {
      await onAdd(description, images)
      setDescription('')
      setImages([])
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'No se pudo guardar la evidencia.')
    }
    setBusy(false)
  }

  return (
    <div className="grid gap-[18px]">
      {canAdd && (
        <section className={`${cardClass} p-5`}>
          <h2 className="mb-3.5 mt-0 font-display text-[15px] font-bold text-brand-700">Agregar evidencia</h2>
          <FormField label="Descripción" required>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Qué muestra la evidencia..." className={compactTextareaClass} />
          </FormField>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700 ${images.length >= 4 ? 'pointer-events-none opacity-50' : ''}`}>
              <ImagePlus size={14} /> Adjuntar imágenes ({images.length}/4)
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e => { void pick(e.target.files); e.target.value = '' }} />
            </label>
            {images.map((src, i) => (
              <div key={i} className="relative">
                <img src={src} alt={`Vista previa ${i + 1}`} className="size-[54px] rounded-lg object-cover" />
                <button type="button" aria-label="Quitar imagen" onClick={() => setImages(current => current.filter((_, n) => n !== i))} className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full border-0 bg-red-600 p-0 text-[11px] leading-none text-white">×</button>
              </div>
            ))}
          </div>
          <div className="mt-3.5 flex items-center justify-end gap-3">
            {formError && <span role="alert" className="text-xs font-semibold text-red-600">{formError}</span>}
            <button onClick={submit} disabled={busy} className="rounded-lg border-0 bg-deep px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60">{busy ? 'Guardando...' : 'Guardar evidencia'}</button>
          </div>
        </section>
      )}

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">{error}</div>}
      {!error && evidences === null && <div className={`${cardClass} p-8 text-center text-[13px] text-slate-400`}>Cargando evidencias...</div>}
      {evidences?.length === 0 && <div className={`${cardClass} p-8 text-center text-[13px] text-slate-400`}>Aún no hay evidencias registradas.</div>}
      {evidences?.map(e => (
        <article key={e.id} className={`${cardClass} p-4`}>
          <div className="mb-2 text-[11px] text-slate-400">{new Date(e.date).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}</div>
          <p className="m-0 text-[13px] leading-[1.55] text-slate-700">{e.description}</p>
          {e.images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {e.images.map((src, i) => <img key={i} src={src} alt={`Evidencia ${i + 1}`} className="h-[120px] rounded-lg border border-slate-200 object-cover" />)}
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
