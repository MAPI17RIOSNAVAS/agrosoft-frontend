import type { InventoryTab } from '../../data/inventario'
import type { Can } from '../../lib/permissions'

export const INVENTORY_TABS: { id: InventoryTab; label: string }[] = [
  { id: 'items', label: 'Insumos y herramientas' },
  { id: 'movements', label: 'Movimientos' },
  { id: 'reservations', label: 'Reservas' },
  { id: 'catalogs', label: 'Catálogos' },
]

/** Movimientos es un formulario de registro y Catálogos es administración: solo se ven con permiso para crear / editar. */
export const inventoryTabsFor = (can: Can) =>
  INVENTORY_TABS.filter(t => (t.id === 'movements' ? can('inventario.crear') : t.id === 'catalogs' ? can('inventario.editar') : true))

interface InventoryTabsProps {
  active: InventoryTab
  onChange: (tab: InventoryTab) => void
  tabs?: typeof INVENTORY_TABS
}

export default function InventoryTabs({ active, onChange, tabs = INVENTORY_TABS }: InventoryTabsProps) {
  return (
    <nav className="mb-[18px] flex w-full flex-wrap gap-6 border-b border-slate-200">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`min-h-9 border-0 border-b-2 bg-transparent px-px pb-2.5 text-xs font-semibold ${active === id ? 'border-deep text-deep' : 'border-transparent text-slate-500'}`}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}
