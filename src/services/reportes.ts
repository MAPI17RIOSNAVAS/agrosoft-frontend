import { api } from '../lib/api'
import type { Cosecha, Venta } from '../data/produccion'
import type { InventoryItem } from '../data/inventario'
import type { CultivoUnidad, Lote, UnidadProductiva } from '../data/territorio'
import type { ReportDefinition, ReportRow } from '../data/reportes'

export interface ReportData {
  units: UnidadProductiva[]
  lotes: Lote[]
  cultivos: CultivoUnidad[]
  harvests: Cosecha[]
  sales: Venta[]
  items: InventoryItem[]
}

export interface ReportFilters {
  start: string
  end: string
  /** Id de la unidad productiva o 'todas'. */
  unitId: string
}

const money = (n: number) => `$ ${Math.round(n).toLocaleString('es-CO')}`
const num = (n: number, d = 1) => n.toLocaleString('es-CO', { maximumFractionDigits: d })
const pct = (n: number) => `${num(n)} %`
const inRange = (date: string, f: ReportFilters) => date.slice(0, 10) >= f.start && date.slice(0, 10) <= f.end

/* ───────── Ventas ───────── */

function salesReport(data: ReportData, f: ReportFilters): ReportDefinition {
  type Group = { cultivo: string; unidad: string; kg: number; ingresos: number; costo: number }
  const groups = new Map<string, Group>()
  for (const sale of data.sales) {
    if (sale.estado === 'anulada' || !inRange(sale.fecha, f)) continue
    const unit = data.units.find(u => u.nombre === sale.unidad)
    if (f.unitId !== 'todas' && unit?.id !== f.unitId) continue
    for (const line of sale.lineas) {
      const key = `${line.cultivo}|${sale.unidad}`
      const g = groups.get(key) ?? { cultivo: line.cultivo, unidad: sale.unidad, kg: 0, ingresos: 0, costo: 0 }
      g.kg += line.cantidad
      g.ingresos += line.cantidad * line.precioKg
      g.costo += line.cantidad * line.costoKg
      groups.set(key, g)
    }
  }
  const list = [...groups.values()].sort((a, b) => b.ingresos - a.ingresos)
  const total = list.reduce((t, g) => ({ kg: t.kg + g.kg, ingresos: t.ingresos + g.ingresos, costo: t.costo + g.costo }), { kg: 0, ingresos: 0, costo: 0 })
  const margin = (ing: number, cost: number) => (ing > 0 ? ((ing - cost) / ing) * 100 : 0)
  const maxIncome = Math.max(...list.map(g => g.ingresos), 1)

  const rows: ReportRow[] = list.map(g => ({
    cells: [g.cultivo, g.unidad, `${num(g.kg)} kg`, money(g.kg ? g.ingresos / g.kg : 0), money(g.ingresos), money(g.costo), money(g.ingresos - g.costo), pct(margin(g.ingresos, g.costo))],
  }))
  if (list.length > 0) {
    rows.push({ total: true, cells: ['Total', 'Todas', `${num(total.kg)} kg`, money(total.kg ? total.ingresos / total.kg : 0), money(total.ingresos), money(total.costo), money(total.ingresos - total.costo), pct(margin(total.ingresos, total.costo))] })
  }
  return {
    title: 'Rendimiento de ventas de cosechas',
    kpis: [
      { label: 'Ingresos por ventas', value: money(total.ingresos) },
      { label: 'Costo de lo vendido', value: money(total.costo) },
      { label: 'Utilidad', value: money(total.ingresos - total.costo) },
      { label: 'Margen', value: pct(margin(total.ingresos, total.costo)) },
      { label: 'Kg vendidos', value: `${num(total.kg)} kg` },
    ],
    chartTitle: 'Ingresos por cultivo',
    chartSubtitle: 'Ventas facturadas en el periodo, sin ventas anuladas.',
    bars: list.slice(0, 8).map(g => ({ label: `${g.cultivo} · ${g.unidad}`, value: money(g.ingresos), percent: (g.ingresos / maxIncome) * 100 })),
    columns: ['Cultivo', 'Unidad productiva', 'Kg vendidos', 'Precio promedio / kg', 'Ingresos', 'Costo', 'Utilidad', 'Margen'],
    rows,
    note: 'Utilidad = ingresos − costo de producción de los kg vendidos (costo unitario por kg del lote de producción).',
    hasData: list.length > 0,
  }
}

/* ───────── Producción ───────── */

function productionReport(data: ReportData, f: ReportFilters): ReportDefinition {
  type Group = { cultivo: string; lote: string; kg: number; ha: number }
  const groups = new Map<string, Group>()
  for (const h of data.harvests) {
    if (!inRange(h.fecha, f) || (f.unitId !== 'todas' && h.unidadId !== f.unitId)) continue
    const crop = data.cultivos.find(c => c.id === h.cultivoId)
    const lot = data.lotes.find(l => l.id === crop?.loteId)
    const key = `${h.cultivo}|${lot?.id ?? '-'}`
    const g = groups.get(key) ?? { cultivo: h.cultivo, lote: lot?.nombre ?? 'Sin lote', kg: 0, ha: lot?.areaHa ?? 0 }
    g.kg += h.cantidad
    groups.set(key, g)
  }
  const list = [...groups.values()].sort((a, b) => b.kg - a.kg)
  const totalKg = list.reduce((t, g) => t + g.kg, 0)
  const totalHa = list.reduce((t, g) => t + g.ha, 0)
  const perHa = (kg: number, ha: number) => (ha > 0 ? `${num(kg / ha, 0)} kg/ha` : '—')
  const maxKg = Math.max(...list.map(g => g.kg), 1)

  const rows: ReportRow[] = list.map(g => ({ cells: [g.cultivo, g.lote, `${num(g.kg)} kg`, g.ha ? `${num(g.ha, 2)} ha` : '—', perHa(g.kg, g.ha)] }))
  if (list.length > 0) rows.push({ total: true, cells: ['Total', `${new Set(list.map(g => g.lote)).size} lotes`, `${num(totalKg)} kg`, `${num(totalHa, 2)} ha`, perHa(totalKg, totalHa)] })
  return {
    title: 'Rendimiento de producción',
    kpis: [
      { label: 'Total cosechado', value: `${num(totalKg)} kg` },
      { label: 'Lotes productivos', value: String(new Set(list.map(g => g.lote)).size) },
      { label: 'Kg/ha promedio', value: perHa(totalKg, totalHa) },
    ],
    chartTitle: 'Kg cosechados por cultivo',
    chartSubtitle: 'Producción cosechada y registrada en el periodo seleccionado.',
    bars: list.slice(0, 8).map(g => ({ label: `${g.cultivo} · ${g.lote}`, value: `${num(g.kg)} kg`, percent: (g.kg / maxKg) * 100 })),
    columns: ['Cultivo', 'Lote', 'Kg cosechados', 'Área (ha)', 'Kg/ha'],
    rows,
    note: 'Los rendimientos se calculan con el área del lote donde está sembrado cada cultivo.',
    hasData: list.length > 0,
  }
}

/* ───────── Inventario ───────── */

interface MovimientoApi { insumoId: number; tipo: string; cantidadUso: number; createdAt: string }

export const loadMovements = () => api.get<MovimientoApi[]>('/movimientos-insumos')

function inventoryReport(data: ReportData, f: ReportFilters, movements: MovimientoApi[]): ReportDefinition {
  const supplies = data.items.filter(i => i.type === 'insumo')
  const flow = (id: string, tipo: string) =>
    movements.filter(m => String(m.insumoId) === id && m.tipo === tipo && inRange(m.createdAt, f)).reduce((t, m) => t + m.cantidadUso, 0)
  const state = (i: InventoryItem) =>
    i.stockUse <= 0 ? { label: 'Agotado', tone: 'danger' as const } : i.stockUse < i.minimum ? { label: 'Stock bajo', tone: 'warning' as const } : { label: 'Normal', tone: 'normal' as const }

  const rows: ReportRow[] = supplies.map(i => ({
    cells: [i.name, `${num(i.stockUse)} ${i.useUnit}`, `${num(flow(i.id, 'ENTRADA'))} ${i.useUnit}`, `${num(flow(i.id, 'SALIDA'))} ${i.useUnit}`, money(i.stockPresentations * i.presentationPrice), state(i)],
  }))
  const totalValue = supplies.reduce((t, i) => t + i.stockPresentations * i.presentationPrice, 0)
  const alerts = supplies.filter(i => state(i).tone !== 'normal')
  const maxScale = Math.max(...supplies.map(i => Math.max(i.stockUse, i.minimum)), 1)
  // Primero los que están en alerta
  const bars = [...supplies].sort((a, b) => (state(b).tone === 'normal' ? 0 : 1) - (state(a).tone === 'normal' ? 0 : 1)).slice(0, 8)
    .map(i => ({ label: i.name, value: `${num(i.stockUse)} / ${num(i.minimum)} ${i.useUnit}`, percent: (i.stockUse / maxScale) * 100, minimum: (i.minimum / maxScale) * 100 }))
  return {
    title: 'Inventario de insumos',
    kpis: [
      { label: 'Total de insumos', value: String(supplies.length) },
      { label: 'Valor del inventario', value: money(totalValue) },
      { label: 'Movimientos de entrada', value: String(movements.filter(m => m.tipo === 'ENTRADA' && inRange(m.createdAt, f)).length) },
      { label: 'Movimientos de salida', value: String(movements.filter(m => m.tipo === 'SALIDA' && inRange(m.createdAt, f)).length) },
      { label: 'Insumos en alerta', value: String(alerts.length) },
    ],
    chartTitle: 'Stock actual vs stock mínimo',
    chartSubtitle: 'Nivel disponible actual de cada insumo; la marca indica el mínimo.',
    bars,
    columns: ['Insumo', 'Stock actual', 'Entradas', 'Salidas', 'Valor', 'Estado'],
    rows,
    note: 'El stock y el valor son los actuales; las entradas y salidas corresponden al periodo. El inventario no depende de la unidad productiva.',
    hasData: supplies.length > 0,
  }
}

export function buildReport(type: 'ventas' | 'produccion' | 'inventario', data: ReportData, f: ReportFilters, movements: MovimientoApi[]): ReportDefinition {
  return type === 'ventas' ? salesReport(data, f) : type === 'produccion' ? productionReport(data, f) : inventoryReport(data, f, movements)
}
