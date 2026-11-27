import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Download } from 'lucide-react'
import '../styles/reportes.css'
import { REPORT_TYPES, ROWS_PER_PAGE, type ReportType } from '../data/reportes'
import { buildReport, loadMovements, type ReportData } from '../services/reportes'
import PdfPreview from '../components/reportes/PdfPreview'
import ReportContent from '../components/reportes/ReportContent'

function FilterField({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <label className={`reports-field ${error ? 'has-error' : ''}`}>
      <span>{label}{required && <b>*</b>}</span>
      {children}
      {error && <small>{error}</small>}
    </label>
  )
}

const today = () => new Date().toISOString().slice(0, 10)
const monthStart = () => `${today().slice(0, 8)}01`

export default function Reportes({ data }: { data: ReportData }) {
  const [type, setType] = useState<ReportType>('ventas')
  const [start, setStart] = useState(monthStart)
  const [end, setEnd] = useState(today)
  const [movements, setMovements] = useState<Awaited<ReturnType<typeof loadMovements>>>([])
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('todas')
  const [pdfOpen, setPdfOpen] = useState(false)

  const valid = Boolean(start && end && unit) && start <= end
  const definition = useMemo(() => buildReport(type, data, { start, end, unitId: unit }, movements), [type, data, start, end, unit, movements])
  const hasData = valid && definition.hasData
  const unitLabel = unit === 'todas' ? 'Todas las unidades productivas' : data.units.find(u => u.id === unit)?.nombre ?? ''
  const pages = Math.max(1, Math.ceil(definition.rows.length / ROWS_PER_PAGE))

  // Los movimientos de inventario (entradas y salidas) se consultan al elegir ese reporte.
  useEffect(() => {
    if (type !== 'inventario') return
    loadMovements().then(setMovements).catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar los movimientos.'))
  }, [type])

  return (
    <div className="reports-page">
      <section className="reports-card reports-filter-card">
        <div className="reports-config-grid">
          <div className="reports-radio-grid">
            {REPORT_TYPES.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setType(item.id)}
                title={item.description}
                aria-pressed={type === item.id}
                className={`reports-radio-card ${type === item.id ? 'is-selected' : ''}`}
              >
                <strong>{item.title}</strong>
              </button>
            ))}
          </div>
          <div className="reports-filter-grid">
            <FilterField label="Fecha de inicio" required error={!start ? 'Selecciona la fecha de inicio.' : start > end ? 'Debe ser anterior a la fecha final.' : ''}>
              <input type="date" value={start} onChange={e => setStart(e.target.value)} />
            </FilterField>
            <FilterField label="Fecha de fin" required error={!end ? 'Selecciona la fecha final.' : start > end ? 'Debe ser posterior a la fecha inicial.' : ''}>
              <input type="date" value={end} onChange={e => setEnd(e.target.value)} />
            </FilterField>
            <FilterField label="Unidad productiva" required error={!unit ? 'Selecciona una unidad.' : ''}>
              <select value={unit} onChange={e => setUnit(e.target.value)}>
                <option value="todas">Todas las unidades</option>
                {data.units.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select>
            </FilterField>
          </div>
        </div>
      </section>

      <div className="reports-download-row">
        <button disabled={!hasData} onClick={() => setPdfOpen(true)} className="reports-primary-button">
          <Download size={16} />Descargar PDF
        </button>
      </div>

      <section className="reports-card reports-preview-card">
        <div className="reports-preview-eyebrow"><div><span>Vista previa</span><small>Así se verá el PDF.</small></div></div>
        {error && <div role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}
        {!hasData ? (
          <div className="reports-empty">
            <strong>No hay datos para este periodo</strong>
            <span>Prueba ampliando el rango de fechas o seleccionando otra unidad productiva.</span>
          </div>
        ) : (
          <ReportContent definition={definition} unit={unitLabel} start={start} end={end} />
        )}
      </section>

      {pdfOpen && <PdfPreview definition={definition} unit={unitLabel} start={start} end={end} pages={pages} onClose={() => setPdfOpen(false)} />}
    </div>
  )
}
