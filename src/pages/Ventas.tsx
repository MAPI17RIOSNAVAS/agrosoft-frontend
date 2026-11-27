import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { ClienteComercial, Cosecha, Venta } from '../data/produccion'
import ClientsTab from '../components/ventas/ClientsTab'
import Invoice from '../components/ventas/Invoice'
import NewSale from '../components/ventas/NewSale'
import SaleDetail from '../components/ventas/SaleDetail'
import SalesList from '../components/ventas/SalesList'
import { SalesPageHeader, Tabs, primaryBtn } from '../components/ventas/parts'
import { useBreadcrumbExtra, useUrlTab } from '../lib/breadcrumb'
import { inCropScope, type CropScope } from '../lib/cropScope'
import type { NewClientInput, NewPaymentInput, NewSaleInput } from '../services/comercial'

type View = { name: 'list' } | { name: 'new' } | { name: 'detail'; saleId: string } | { name: 'invoice'; saleId: string }
type SalesTab = 'ventas' | 'clientes'

const TABS = [['ventas', 'Ventas'], ['clientes', 'Clientes']] as const
const TAB_DEFS = [{ id: 'ventas' as const, label: 'Ventas', crumb: 'Listado de ventas' }, { id: 'clientes' as const, label: 'Clientes' }]

interface VentasProps {
  sales: Venta[]
  clients: ClienteComercial[]
  harvests: Cosecha[]
  admin: boolean
  canCreate: boolean
  canEdit: boolean
  canDelete: boolean
  /** Crea la venta (descuenta stock y genera la factura) y devuelve la venta guardada. */
  onCreateSale: (input: NewSaleInput) => Promise<Venta>
  onPay: (saleId: string, input: NewPaymentInput) => Promise<Venta>
  onAnnul: (saleId: string, reason: string) => Promise<Venta>
  onCreateClient: (input: NewClientInput) => Promise<void>
  /** Cultivo activo: solo se muestran las ventas (y cosechas disponibles) de ese cultivo. */
  scope?: CropScope | null
}

export default function Ventas({ sales, clients, harvests, admin, canCreate, canEdit, canDelete, onCreateSale, onPay, onAnnul, onCreateClient, scope = null }: VentasProps) {
  const [view, setView] = useState<View>({ name: 'list' })
  const [tab, setTab] = useUrlTab<SalesTab>(TAB_DEFS, 'ventas')
  const [clientTrigger, setClientTrigger] = useState(0)
  const [focusPayment, setFocusPayment] = useState(false)

  // Con un cultivo activo solo se venden y se listan las cosechas de ese cultivo.
  const scopedHarvests = harvests.filter(h => inCropScope({ cultivoId: h.cultivoId, crop: h.cultivo }, scope))
  const scopedHarvestIds = new Set(scopedHarvests.map(h => h.id))
  const scopedSales = scope ? sales.filter(s => s.lineas.some(l => scopedHarvestIds.has(l.loteId)) || scopedHarvestIds.has(s.cosechaId)) : sales

  const back = (next: SalesTab = 'ventas') => { setTab(next); setView({ name: 'list' }) }

  const viewSale = view.name === 'detail' || view.name === 'invoice' ? sales.find(s => s.id === view.saleId) : undefined
  useBreadcrumbExtra(
    view.name === 'new' ? [{ label: 'Nueva venta' }]
      : view.name === 'detail' && viewSale ? [{ label: `Venta ${viewSale.factura}` }]
        : view.name === 'invoice' && viewSale ? [{ label: `Venta ${viewSale.factura}`, onClick: () => setView({ name: 'detail', saleId: viewSale.id }) }, { label: 'Factura' }] : [],
    () => setView({ name: 'list' }),
  )

  if (view.name === 'new') {
    return (
      <NewSale
        clients={clients}
        harvests={scopedHarvests}
        sales={sales}
        onCancel={() => back()}
        onNewClient={() => back('clientes')}
        onSave={async (input, goToPayment) => {
          const sale = await onCreateSale(input)
          setFocusPayment(goToPayment)
          setView({ name: 'detail', saleId: sale.id })
        }}
      />
    )
  }

  if (view.name === 'detail' || view.name === 'invoice') {
    const sale = sales.find(s => s.id === view.saleId)
    if (!sale) return null
    if (view.name === 'invoice') {
      return <Invoice sale={sale} client={clients.find(c => c.id === sale.clienteId)} />
    }
    return (
      <SaleDetail
        sale={sale}
        admin={admin}
        canEdit={canEdit}
        canDelete={canDelete}
        focusPayment={focusPayment}
        onInvoice={() => setView({ name: 'invoice', saleId: sale.id })}
        onPay={async input => { await onPay(sale.id, input) }}
        onAnnul={async reason => { await onAnnul(sale.id, reason) }}
      />
    )
  }

  return (
    <div>
      <SalesPageHeader
        title={tab === 'ventas' ? 'Comercial y Ventas' : 'Clientes'}
        subtitle={tab === 'ventas'
          ? 'Vende directamente las cosechas disponibles, genera su factura y registra los pagos por consignación o transferencia.'
          : 'Compradores de la producción, con su historial de compras y saldo pendiente.'}
        action={canCreate ? (
          tab === 'ventas'
            ? <button onClick={() => setView({ name: 'new' })} className={primaryBtn}><Plus size={15} /> Nueva venta</button>
            : <button onClick={() => setClientTrigger(v => v + 1)} className={primaryBtn}><Plus size={15} /> Nuevo cliente</button>
        ) : undefined}
      />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'ventas' && <SalesList sales={scopedSales} admin={admin} onOpen={sale => { setFocusPayment(false); setView({ name: 'detail', saleId: sale.id }) }} />}
      {tab === 'clientes' && <ClientsTab clients={clients} canCreate={canCreate} createTrigger={clientTrigger} onCreate={onCreateClient} />}
    </div>
  )
}
