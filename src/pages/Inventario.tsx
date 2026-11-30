import { useState } from 'react'
import { ArrowLeftRight, Plus } from 'lucide-react'
import type { Role } from '../data/mock'
import type { InventoryItem, InventoryTab, MovementType } from '../data/inventario'
import InventoryTabs, { inventoryTabsFor } from '../components/inventario/InventoryTabs'
import { useBreadcrumbExtra, useUrlTab } from '../lib/breadcrumb'
import { usePermissions } from '../lib/PermissionsContext'
import ItemsList from '../components/inventario/ItemsList'
import MovementsScreen from '../components/inventario/MovementsScreen'
import ReservationsScreen from '../components/inventario/ReservationsScreen'
import CatalogsScreen from '../components/inventario/CatalogsScreen'
import ItemForm from '../components/inventario/ItemForm'
import { SupplyDetail, ToolDetail } from '../components/inventario/ItemDetails'
import { PageHeader, primaryBtn, secondaryBtn } from '../components/inventario/parts'
import { registerMovement } from '../services/inventario'
import type { ReservationSummary } from '../services/actividades'

type View = { name: 'home' } | { name: 'form'; itemId?: string } | { name: 'detail'; itemId: string }

interface InventarioProps {
  items: InventoryItem[]
  role: Role
  onItemsChange: (items: InventoryItem[]) => void
  onOpenActivities: () => void
  /** Vuelve a cargar los ítems desde el backend (tras un movimiento cambia el stock). */
  onReload: () => Promise<void>
  unitNames: string[]
  reservations: ReservationSummary
}

export default function Inventario({ items, role, onItemsChange, onOpenActivities, onReload, unitNames, reservations }: InventarioProps) {
  const can = usePermissions()
  const [view, setView] = useState<View>({ name: 'home' })
  const tabs = inventoryTabsFor(can)
  const [tab, setTab] = useUrlTab<InventoryTab>(tabs, 'items')
  const [movementItemId, setMovementItemId] = useState('in-1')
  const [movementType, setMovementType] = useState<MovementType>('entrada')

  const canCreate = can('inventario.crear')
  const canEdit = can('inventario.editar')
  const canDelete = can('inventario.eliminar')
  // Costos y valor del inventario: solo quien ve las finanzas.
  const hideValue = !can('finanzas.ver')

  const openMovement = (itemId = 'in-1', type: MovementType = 'entrada') => {
    setMovementItemId(itemId)
    setMovementType(type)
    setTab('movements')
    setView({ name: 'home' })
  }
  const goHome = (next: InventoryTab = 'items') => { setTab(next); setView({ name: 'home' }) }

  const viewItem = view.name === 'home' ? undefined : items.find(i => i.id === (view.name === 'form' ? view.itemId : view.itemId))
  useBreadcrumbExtra(
    view.name === 'form' ? [{ label: viewItem ? `Editar ${viewItem.name}` : 'Registrar insumo o herramienta' }]
      : view.name === 'detail' && viewItem ? [{ label: viewItem.name }] : [],
    () => setView({ name: 'home' }),
  )

  if (view.name === 'form') {
    const editing = items.find(i => i.id === view.itemId)
    return (
      <div>
        <InventoryTabs active="items" onChange={goHome} tabs={tabs} />
        <ItemForm
          items={items}
          editing={editing}
          onCancel={() => goHome('items')}
          onSave={item => {
            onItemsChange(editing ? items.map(i => (i.id === editing.id ? item : i)) : [...items, item])
            goHome('items')
          }}
        />
      </div>
    )
  }

  if (view.name === 'detail') {
    const item = items.find(i => i.id === view.itemId)
    if (item) {
      const common = { item, canEdit, onEdit: () => setView({ name: 'form', itemId: item.id }) }
      return item.type === 'insumo'
        ? <SupplyDetail {...common} canCreate={canCreate} onMovement={() => openMovement(item.id)} onReservations={() => goHome('reservations')} />
        : <ToolDetail {...common} />
    }
  }

  return (
    <div className="min-h-full pb-28">
      {tab === 'reservations' ? (
        <PageHeader
          title="Reservas y herramientas ocupadas"
          subtitle="Consulta lo que está apartado para las actividades programadas o en curso. Las reservas se crean al programar una actividad y se liberan al ejecutarla o cancelarla."
        />
      ) : (
        <PageHeader
          title="Inventario"
          subtitle="Control de insumos, herramientas, stock, movimientos y reservas."
          actions={tab === 'items' && canCreate ? (
            <>
              <button onClick={() => openMovement()} className={secondaryBtn}><ArrowLeftRight size={14} /> Registrar movimiento</button>
              <button onClick={() => setView({ name: 'form' })} className={primaryBtn}><Plus size={14} /> Registrar insumo o herramienta</button>
            </>
          ) : undefined}
        />
      )}

      <InventoryTabs active={tab} onChange={setTab} tabs={tabs} />

      {tab === 'items' && (
        <ItemsList
          items={items}
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          hideValue={hideValue}
          onOpen={item => setView({ name: 'detail', itemId: item.id })}
          onEdit={item => setView({ name: 'form', itemId: item.id })}
          onDelete={item => onItemsChange(items.filter(i => i.id !== item.id))}
          onMovement={openMovement}
        />
      )}
      {tab === 'movements' && (
        <MovementsScreen
          key={`${movementItemId}-${movementType}`}
          items={items.filter(i => i.type === 'insumo')}
          initialItemId={movementItemId}
          initialType={movementType}
          canCreate={canCreate}
          unitNames={unitNames}
          onSubmit={async input => { await registerMovement(input); await onReload() }}
        />
      )}
      {tab === 'reservations' && <ReservationsScreen isApprentice={role === 'aprendiz'} summary={reservations} onOpenActivity={onOpenActivities} />}
      {tab === 'catalogs' && <CatalogsScreen canEdit={canEdit} canDelete={canDelete} />}
    </div>
  )
}
