import { api } from '../lib/api'
import type { MetaProduccion, Transaccion, TransaccionCategoria, TransaccionOrigen } from '../data/finanzas'

interface TransaccionApi {
  id: number
  fecha: string
  tipo: 'ingreso' | 'egreso'
  categoria: TransaccionCategoria
  descripcion: string
  monto: number
  origen: TransaccionOrigen
  referencia: string | null
  usuario: string
}

interface MetaApi {
  id: number
  unidadProductivaId: number
  anio: number
  metaAnual: number
  esperadoFecha: number
  ventasMensuales: { mes: number; ventas: number; acumulado: number; avance: number }[]
}

const two = (n: number) => String(n).padStart(2, '0')

const toTransaccion = (t: TransaccionApi): Transaccion => {
  const d = new Date(t.fecha)
  return {
    id: String(t.id),
    fechaHora: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`,
    tipo: t.tipo,
    categoria: t.categoria,
    descripcion: t.descripcion || t.categoria,
    monto: t.monto,
    origen: t.origen,
    relacionado: t.referencia ?? '—',
    usuario: t.usuario,
  }
}

export async function loadTransactions(): Promise<Transaccion[]> {
  return (await api.get<TransaccionApi[]>('/transacciones-financieras')).map(toTransaccion)
}

export interface NewTransactionInput {
  tipo: 'ingreso' | 'egreso'
  categoria: TransaccionCategoria
  monto: number
  descripcion: string
  /** Fecha y hora en formato de <input type="datetime-local">. */
  fecha: string
  actividadId?: string
  insumoId?: string
  ventaId?: string
}

export async function createTransaction(input: NewTransactionInput): Promise<Transaccion> {
  const created = await api.post<TransaccionApi>('/transacciones-financieras', {
    tipo: input.tipo,
    categoria: input.categoria,
    monto: input.monto,
    descripcion: input.descripcion.trim() || undefined,
    fecha: input.fecha,
    actividadId: input.actividadId ? Number(input.actividadId) : undefined,
    insumoId: input.insumoId ? Number(input.insumoId) : undefined,
    ventaId: input.ventaId ? Number(input.ventaId) : undefined,
  })
  return toTransaccion(created)
}

export interface GenerateResult { creadas: number; actualizadas: number; eliminadas: number }

/** Genera las transacciones de ventas, compras y actividades que aún no existen y corrige las que cambiaron. */
export const generateTransactions = () => api.post<GenerateResult>('/transacciones-financieras/generar')

/* ───────── Metas de producción ───────── */

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function toMeta(m: MetaApi, unitNames: Map<number, string>): MetaProduccion {
  const today = new Date()
  return {
    id: String(m.id),
    unidadProductiva: unitNames.get(m.unidadProductivaId) ?? `Unidad ${m.unidadProductivaId}`,
    anio: m.anio,
    metaAnual: m.metaAnual,
    esperadoFecha: m.esperadoFecha,
    ventasMensuales: m.ventasMensuales.map(row => ({
      mes: m.anio === today.getFullYear() && row.mes === today.getMonth() + 1 ? `${MONTHS[row.mes - 1]} (al día ${today.getDate()})` : MONTHS[row.mes - 1],
      ventas: row.ventas,
      acumulado: row.acumulado,
      avance: row.avance,
    })),
  }
}

export async function loadGoals(units: { id: string; nombre: string }[]): Promise<MetaProduccion[]> {
  const names = new Map(units.map(u => [Number(u.id), u.nombre]))
  return (await api.get<MetaApi[]>('/metas-produccion')).map(m => toMeta(m, names))
}

export async function defineGoal(unitId: string, year: number, amount: number): Promise<void> {
  await api.post('/metas-produccion', { unidadProductivaId: Number(unitId), anio: year, valorMeta: amount })
}
