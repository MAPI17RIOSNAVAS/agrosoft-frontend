import { useState } from 'react'
import { ChevronLeft, ChevronRight, Printer, X } from 'lucide-react'
import type { ReportDefinition } from '../../data/reportes'
import ReportContent from './ReportContent'

interface PdfPreviewProps {
  definition: ReportDefinition
  unit: string
  start: string
  end: string
  pages: number
  onClose: () => void
}

/** Hoja tamaño carta con barra de acciones (imprimir/descargar). */
export default function PdfPreview({ definition, unit, start, end, pages, onClose }: PdfPreviewProps) {
  const [page, setPage] = useState(1)
  const generated = new Date().toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' })

  return (
    <div className="reports-pdf-overlay">
      <div className="reports-pdf-toolbar">
        <strong>Vista previa del PDF</strong>
        <div>
          {pages > 1 && (
            <span className="reports-page-nav">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} aria-label="Página anterior"><ChevronLeft size={16} /></button>
              Página {page} de {pages}
              <button disabled={page === pages} onClick={() => setPage(p => p + 1)} aria-label="Página siguiente"><ChevronRight size={16} /></button>
            </span>
          )}
          {/* El navegador permite elegir «Guardar como PDF» en el diálogo de impresión */}
          <button className="reports-primary-button" onClick={() => window.print()}><Printer size={15} /> Imprimir / Guardar PDF</button>
          <button className="reports-close-button" onClick={onClose} aria-label="Cerrar"><X size={17} /></button>
        </div>
      </div>
      <div className="reports-paper-stage">
        <article className="reports-paper">
          <div className="reports-paper-brand">
            <div><img src="/agrosoft/sena.png" alt="AgroSoft" /><strong>AgroSoft</strong></div>
            <span>Generado: {generated}</span>
          </div>
          <ReportContent definition={definition} unit={unit} start={start} end={end} print page={page} />
          <footer className="reports-paper-footer"><span>Página {page} de {pages}</span><span>Generado por AgroSoft</span></footer>
        </article>
      </div>
    </div>
  )
}
