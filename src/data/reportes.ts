// Tipos de los reportes. El contenido se calcula con los datos reales en services/reportes.ts.

export type ReportType = 'ventas' | 'produccion' | 'inventario'
export type ChipTone = 'normal' | 'warning' | 'danger'
export type ReportCell = string | { label: string; tone: ChipTone }
export interface ReportRow { cells: ReportCell[]; total?: boolean }

export interface ReportDefinition {
  title: string
  kpis: { label: string; value: string }[]
  chartTitle: string
  chartSubtitle: string
  bars: { label: string; value: string; percent: number; minimum?: number }[]
  columns: string[]
  rows: ReportRow[]
  note: string
  /** Hay filas con datos (sin contar el total). */
  hasData: boolean
}

export const REPORT_TYPES: { id: ReportType; title: string; description: string }[] = [
  { id: 'ventas', title: 'Rendimiento de ventas', description: 'Ingresos, costo, utilidad y margen de las cosechas vendidas, por cultivo.' },
  { id: 'produccion', title: 'Rendimiento de producción', description: 'Kg cosechados por cultivo y lote, con kg por hectárea.' },
  { id: 'inventario', title: 'Inventario', description: 'Stock, entradas, salidas y valor de los insumos, con alertas de stock mínimo.' },
]

/** Filas de datos por hoja del PDF. */
export const ROWS_PER_PAGE = 14

export function formatDate(value: string) {
  if (!value) return '—'
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}
