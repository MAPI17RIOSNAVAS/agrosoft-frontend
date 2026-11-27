import type { ReactNode } from 'react'
import { Calendar, Pencil, Trash2, User } from 'lucide-react'
import { MONTHS_LONG, epaMeta, type Epa } from '../../data/wiki'

interface EpaViewProps {
  epa: Epa
  canEdit: boolean
  canDelete: boolean
  onEdit: () => void
  onDelete: () => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      <h2 className="mb-2.5 mt-0 font-display text-lg font-bold text-brand-700">{title}</h2>
      {children}
    </section>
  )
}

const Text = ({ value }: { value: string }) => (
  value.trim()
    ? <>{value.split('\n').map((line, i) => (line.trim() ? <p key={i} className="my-1 text-[13px] leading-[1.75] text-slate-600">{line}</p> : <div key={i} className="h-2" />))}</>
    : <p className="m-0 text-[13px] italic text-slate-400">Sin información registrada.</p>
)

function Gallery({ photos, label }: { photos?: string[]; label: string }) {
  if (!photos || photos.length === 0) return null
  return (
    <div className="mb-4">
      <div className="mb-2 text-xs font-bold text-slate-600">{label}</div>
      <div className="flex flex-wrap gap-2.5">
        {photos.map((src, i) => <img key={i} src={src} alt={`${label} ${i + 1}`} className="h-[150px] rounded-lg border border-slate-200 object-cover" />)}
      </div>
    </div>
  )
}

export default function EpaView({ epa, canEdit, canDelete, onEdit, onDelete }: EpaViewProps) {
  const meta = epaMeta(epa.tipoEpa)
  const hasPhotos = (epa.fotosSintomas?.length ?? 0) + (epa.fotosGenerales?.length ?? 0) > 0
  return (
    <div>
      <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-9 py-8 max-sm:px-5" style={{ background: `linear-gradient(135deg, ${meta.color}22, ${meta.bg})` }}>
          <div className="mb-3 flex flex-wrap items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-[10px]" style={{ background: meta.bg }}><meta.Icon size={20} color={meta.color} /></div>
            <span className="rounded-full px-2.5 py-[3px] text-xs font-bold" style={{ color: meta.color, background: meta.bg }}>{epa.tipoEpa}</span>
            {epa.tiposCultivo.map(t => <span key={t.id} className="rounded-full bg-white/70 px-2.5 py-[3px] text-xs font-semibold text-slate-600">{t.nombre}</span>)}
          </div>
          <h1 className="mb-2 mt-0 font-display text-2xl font-extrabold text-slate-800">{epa.nombre}</h1>
          <p className="mb-4 mt-0 text-sm leading-relaxed text-slate-600">{epa.descripcion || 'Sin descripción.'}</p>
          <div className="flex flex-wrap gap-5 text-xs text-slate-400">
            <span className="flex items-center gap-[5px]"><User size={12} /> {epa.creadoPor}</span>
            <span className="flex items-center gap-[5px]"><Calendar size={12} /> {epa.fecha}</span>
          </div>
        </div>

        <div className="px-9 py-8 max-sm:px-5">
          <Section title="Síntomas"><Text value={epa.sintomas} /></Section>
          <Section title="Manejo y control"><Text value={epa.manejo} /></Section>

          <Section title="Estacionalidad">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {epa.meses.length > 0
                ? epa.meses.map(m => <span key={m} className="rounded-full bg-amber-100 px-2.5 py-[3px] text-xs font-semibold capitalize text-amber-800">{MONTHS_LONG[m - 1]}</span>)
                : <span className="text-[13px] italic text-slate-400">Sin meses registrados.</span>}
            </div>
            {epa.temporadas.length > 0 && <p className="my-1 text-[13px] text-slate-600">Temporadas: {epa.temporadas.join(', ')}.</p>}
            {epa.notas.trim() && <Text value={epa.notas} />}
          </Section>

          {epa.tags.length > 0 && (
            <Section title="Etiquetas">
              <div className="flex flex-wrap gap-1.5">{epa.tags.map(t => <span key={t} className="rounded-full bg-slate-100 px-2.5 py-[3px] text-xs font-semibold text-slate-600">#{t}</span>)}</div>
            </Section>
          )}

          {hasPhotos && (
            <Section title="Fotografías">
              <Gallery photos={epa.fotosSintomas} label="Síntomas" />
              <Gallery photos={epa.fotosGenerales} label="Generales" />
            </Section>
          )}
        </div>
      </div>

      {(canEdit || canDelete) && (
        <div className="mt-4 flex gap-2.5">
          {canEdit && <button onClick={onEdit} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-600"><Pencil size={13} /> Editar</button>}
          {canDelete && <button onClick={onDelete} className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2 text-[13px] font-medium text-red-600"><Trash2 size={13} /> Eliminar</button>}
        </div>
      )}
    </div>
  )
}
