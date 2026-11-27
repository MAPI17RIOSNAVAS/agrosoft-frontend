import type { InventoryTab } from '../../data/inventario'

export const INVENTORY_TABS: { id: InventoryTab; label: string }[] = [
  { id: 'items', label: 'Insumos y herramientas' },
  { id: 'movements', label: 'Movimientos' },
  { id: 'reservations', label: 'Reservas' },
  { id: 'catalogs', label: 'Catálogos' },
]

export default function InventoryTabs({ active, onChange }: { active: InventoryTab; onChange: (tab: InventoryTab) => void }) {
  return (
    <nav className="mb-[18px] flex w-full flex-wrap gap-6 border-b border-slate-200">
      {INVENTORY_TABS.map(({ id, label }) => (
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
