import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import {
  SUPPLIERS, WAREHOUSES, money, num, presentationPlural,
  type InventoryItem, type MovementType,
} from '../../data/inventario'
import { FilterEmptyRow, FilterHeader, TableToolbar, type FilterOption } from './FilterHeader'
import { InventoryStatusBadge, Kpi, StockAlert, TypeBadge, card, iconBtn, invTd, invTh } from './parts'

interface ItemsListProps {
  items: InventoryItem[]
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  hideValue: boolean
  onOpen: (item: InventoryItem) => void
  onEdit: (item: InventoryItem) => void
  onDelete: (item: InventoryItem) => void
  onMovement: (itemId: string, type: MovementType) => void
}

const ALL_FILTERS = { type: 'all', category: 'all', warehouse: 'all', supplier: 'all', status: 'all' }
const opts = (labels: string[]): FilterOption[] => labels.map((label, i) => ({ value: i === 0 ? 'all' : label, label }))

const itemStatus = (item: InventoryItem) => {
  if (item.status === 'Inactivo' || item.status === 'De baja') return item.status
  if (item.type === 'insumo' && item.stockUse - item.reserved <= item.minimum) return 'Bajo mínimo'
  return 'Activo'
}
const itemType = (item: InventoryItem) => (item.type === 'insumo' ? 'Insumo' : 'Herramienta')

export default function ItemsList({ items, canCreate, canEdit, canDelete, hideValue, onOpen, onEdit, onDelete, onMovement }: ItemsListProps) {
  const [search, setSearch] = useState('')
  const [openFilter, setOpenFilter] = useState<string | null>(null)
  const [filters, setFilters] = useState<Record<string, string>>(ALL_FILTERS)
  const setFilter = (key: string, value: string) => setFilters(f => ({ ...f, [key]: value }))
  const toggle = (key: string) => setOpenFilter(open => (open === key ? null : key))

  const matchesCategory = (item: InventoryItem) =>
    filters.category === 'all' ||
    (filters.category === 'Fertilizante' && item.category === 'Fertilizantes') ||
    (filters.category === 'Agroquímico' && ['Fungicidas', 'Herbicidas', 'Insecticidas'].includes(item.category)) ||
    item.category === filters.category

  const filtered = items.filter(item => {
    const q = search.trim().toLowerCase()
    return (
      (!q || item.name.toLowerCase().includes(q)) &&
      (filters.type === 'all' || filters.type === itemType(item)) &&
      matchesCategory(item) &&
      (filters.warehouse === 'all' || filters.warehouse === item.warehouse) &&
      (filters.supplier === 'all' || filters.supplier === item.supplier) &&
      (filters.status === 'all' || filters.status === itemStatus(item))
    )
  })

  const valueOf = (item: InventoryItem) => (item.type === 'insumo' ? item.stockPresentations * item.presentationPrice : item.acquisitionCost ?? 0)
  const totalValue = items.reduce((sum, item) => sum + valueOf(item), 0)
  const reserved = items.filter(i => i.type === 'insumo').reduce((sum, i) => sum + i.reserved, 0)
  const lowStock = items.filter(item => itemStatus(item) === 'Bajo mínimo')

  const header = (key: string, label: string, options: FilterOption[]) => (
    <FilterHeader label={label} options={options} value={filters[key]} onChange={v => setFilter(key, v)} open={openFilter === key} onToggle={() => toggle(key)} onClose={() => setOpenFilter(null)} />
  )

  return (
    <>
      {canCreate && lowStock.length > 0 && (
        <div className="mb-[15px] grid grid-cols-2 gap-2.5 max-sm:grid-cols-1">
          {lowStock.map(item => (
            <StockAlert
              key={item.id}
              text={`${item.name} ${item.stockUse - item.reserved <= 0 ? 'sin disponible' : 'bajo el mínimo'}`}
              onClick={() => onMovement(item.id, 'entrada')}
            />
          ))}
        </div>
      )}

      <div className={`mb-[15px] grid gap-[11px] max-lg:grid-cols-2 max-sm:grid-cols-1 ${hideValue ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {!hideValue && <Kpi label="Valor del inventario" value={money(totalValue)} />}
        <Kpi label="Insumos bajo mínimo" value={String(lowStock.length)} color={lowStock.length > 0 ? '#b91c1c' : undefined} />
        <Kpi label="Stock reservado" value={`${num(reserved)} unidades de uso`} />
        <Kpi label="Herramientas y activos" value={String(items.filter(i => i.type !== 'insumo').length)} />
      </div>

      <div className={`${card} overflow-hidden`}>
        <TableToolbar title="Insumos y herramientas" subtitle="Toca ▾ en una columna para filtrar." search={search} placeholder="Buscar insumo o herramienta" onSearch={setSearch} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-slate-50">
                <th className={invTh}>Nombre</th>
                {header('type', 'Tipo', opts(['Todos', 'Insumo', 'Herramienta']))}
                {header('category', 'Categoría', opts(['Todas', 'Fertilizante', 'Agroquímico', 'Semillas', 'Protección']))}
                {header('warehouse', 'Almacén', opts(['Todas', ...WAREHOUSES]))}
                {header('supplier', 'Proveedor', opts(['Todos', ...SUPPLIERS]))}
                <th className={invTh}>Stock</th>
                <th className={invTh}>Disponible</th>
                <th className={invTh}>Mínimo</th>
                <th className={`${invTh} text-right`}>Valor</th>
                {header('status', 'Estado', opts(['Todos', 'Activo', 'Bajo mínimo', 'Inactivo']))}
                <th className={`${invTh} text-right`}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const available = item.stockUse - item.reserved
                return (
                  <tr key={item.id} onClick={() => onOpen(item)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/60">
                    <td className={`${invTd} whitespace-normal break-words`}><strong className="block leading-snug text-slate-900">{item.name}</strong></td>
                    <td className={invTd}><TypeBadge type={item.type} /></td>
                    <td className={invTd}>{item.category}</td>
                    <td className={invTd}>{item.warehouse}</td>
                    <td className={invTd}>{item.supplier || '—'}</td>
                    <td className={invTd}>
                      {item.type === 'insumo' ? (
                        <>
                          <strong className="block text-slate-700">{num(item.stockPresentations, 2)} {presentationPlural(item.presentation)}</strong>
                          <span className="text-[10px] text-slate-400">{num(item.stockUse)} {item.useUnit}</span>
                        </>
                      ) : <strong className="text-slate-700">{num(item.stockUse)} und</strong>}
                    </td>
                    <td className={invTd}>
                      {item.type === 'insumo' ? (
                        <>
                          <strong className={`block ${available === 0 ? 'font-extrabold text-red-600' : 'text-slate-700'}`}>{num(available)} {item.useUnit}</strong>
                          <span className="text-[10px] text-slate-400">Reservado {num(item.reserved)} {item.useUnit}</span>
                        </>
                      ) : '—'}
                    </td>
                    <td className={invTd}>{item.type === 'insumo' ? `${num(item.minimum)} ${item.useUnit}` : '—'}</td>
                    <td className={`${invTd} text-right font-bold`}>{money(valueOf(item))}</td>
                    <td className={invTd}><InventoryStatusBadge status={itemStatus(item)} /></td>
                    <td className={invTd}>
                      <div className="flex justify-end gap-1.5">
                        {canEdit && <button aria-label={`Editar ${item.name}`} title="Editar" onClick={e => { e.stopPropagation(); onEdit(item) }} className={iconBtn}><Pencil size={13} /></button>}
                        {canDelete && <button aria-label={`Eliminar ${item.name}`} title="Eliminar" onClick={e => { e.stopPropagation(); onDelete(item) }} className={`${iconBtn} border-red-200 text-red-600`}><Trash2 size={13} /></button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && <FilterEmptyRow colSpan={11} onClear={() => setFilters(ALL_FILTERS)} />}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-[15px] py-3 text-[11px] text-slate-500">
          <span>Mostrando {filtered.length} de {items.length}</span>
          <div className="flex gap-[7px]">
            <button className="rounded-[7px] border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">Anterior</button>
            <button className="rounded-[7px] border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">Siguiente</button>
          </div>
        </div>
      </div>
    </>
  )
}
