// Datos de demostración de finanzas (extraídos del prototipo).

export type TransaccionOrigen = 'venta' | 'actividad' | 'compra' | 'manual'

export type TransaccionCategoria =
  | 'Venta de cosecha' | 'Mano de obra y labores' | 'Control fitosanitario' | 'Compra de insumos'
  | 'Compra de herramientas' | 'Mantenimiento' | 'Transporte' | 'Otros ingresos'

export interface Transaccion {
  id: string
  fechaHora: string
  tipo: 'ingreso' | 'egreso'
  categoria: TransaccionCategoria
  descripcion: string
  monto: number
  origen: TransaccionOrigen
  relacionado: string
  usuario: string
  unidadProductiva?: string
  cultivo?: string
}

export interface MetaProduccion {
  id: string
  unidadProductiva: string
  anio: number
  metaAnual: number
  esperadoFecha: number
  ventasMensuales: { mes: string; ventas: number; acumulado: number; avance: number }[]
}

export const CATEGORIAS_TRANSACCION: TransaccionCategoria[] = [
  'Mantenimiento', 'Transporte', 'Otros ingresos', 'Mano de obra y labores', 'Control fitosanitario', 'Compra de insumos', 'Venta de cosecha',
]

const todayLocal = new Date()
const isoLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** El listado abre en el mes en curso: del día 1 a hoy. */
export const DEFAULT_FROM = isoLocal(new Date(todayLocal.getFullYear(), todayLocal.getMonth(), 1))
export const DEFAULT_TO = isoLocal(todayLocal)

export const moneyShort = (value: number) => `$ ${Math.round(value).toLocaleString('es-CO')}`

export const formatDate = (value: string) => {
  if (!value) return '—'
  const [year, month, day] = value.split('-')
  return `${day}/${month}/${year}`
}

export const formatDateTime = (value: string) => {
  const [date, time] = value.split(' ')
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year} · ${time}`
}
