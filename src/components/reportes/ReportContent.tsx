import { ROWS_PER_PAGE, formatDate, type ReportDefinition } from '../../data/reportes'

interface ReportContentProps {
  definition: ReportDefinition
  unit: string
  start: string
  end: string
  print?: boolean
  page?: number
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return <div className="reports-kpi"><small>{label}</small><strong>{value}</strong></div>
}

function BarRow({ label, value, percent, minimum }: { label: string; value: string; percent: number; minimum?: number }) {
  return (
    <div className="reports-bar-row">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="reports-bar-track"><i style={{ width: `${percent}%` }} />{minimum !== undefined && <em style={{ left: `${minimum}%` }} />}</div>
    </div>
  )
}

/** Contenido de un reporte: se usa tanto en la vista previa como en la hoja del PDF. */
export default function ReportContent({ definition, unit, start, end, print = false, page = 1 }: ReportContentProps) {
  const rows = print ? definition.rows.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE) : definition.rows
  // KPIs y gráfica solo en la primera hoja
  const first = !print || page === 1

  return (
    <div className={print ? 'reports-content is-print' : 'reports-content'}>
      <div className="reports-report-head">
        <h2>{definition.title}</h2>
        <p>{unit} · Del {formatDate(start)} al {formatDate(end)}</p>
      </div>
      {first && <div className="reports-kpi-grid">{definition.kpis.map(k => <KpiCard key={k.label} label={k.label} value={k.value} />)}</div>}
      {first && (
        <section className="reports-chart">
          <h3>{definition.chartTitle}</h3>
          <p>{definition.chartSubtitle}</p>
          <div>{definition.bars.map(b => <BarRow key={b.label} {...b} />)}</div>
        </section>
      )}
      <div className="reports-table-wrap">
        <table className="reports-table">
          <thead>
            <tr>{definition.columns.map((c, i) => <th key={c} className={i > 1 ? 'is-number' : ''}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={row.total ? 'is-total' : ''}>
                {row.cells.map((cell, c) => (
                  <td key={c} className={c > 1 ? 'is-number' : ''}>
                    {typeof cell === 'string' ? cell : <span className={`reports-chip is-${cell.tone}`}>{cell.label}</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="reports-note">{definition.note}</p>
    </div>
  )
}
