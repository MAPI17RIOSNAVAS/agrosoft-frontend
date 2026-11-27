import { useState } from 'react'
import { Plus, Trash2, UserPlus } from 'lucide-react'
import { FormField } from '../ui'
import {
  availableKgForHarvest, dateLabel, money, normalizeHarvestName, number2,
  type ClienteComercial, type Cosecha, type Venta,
} from '../../data/produccion'
import type { NewSaleInput } from '../../services/comercial'
import { Card, Help, SalesPageHeader, SectionTitle, SummaryBox, Total, ValidationMessage, control, primaryBtn, secondaryBtn } from './parts'

type DraftLine = { id: string; harvestId: string; quantity: number | ''; priceKg: number | '' }

interface NewSaleProps {
  clients: ClienteComercial[]
  harvests: Cosecha[]
  sales: Venta[]
  onCancel: () => void
  onNewClient: () => void
  /** Guarda la venta en el backend (descuenta el stock y genera la factura); si falla lanza el error. */
  onSave: (input: NewSaleInput, goToPayment: boolean) => Promise<void>
}

export default function NewSale({ clients, harvests, sales, onCancel, onNewClient, onSave }: NewSaleProps) {
  const availableHarvests = harvests.filter(h => availableKgForHarvest(h, sales) > 0)

  const [clientId, setClientId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16))
  const [lines, setLines] = useState<DraftLine[]>([{ id: '1', harvestId: '', quantity: '', priceKg: '' }])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const harvestOf = (row: DraftLine) => harvests.find(h => h.id === row.harvestId)
  const quantityFor = (harvestId: string) => lines.filter(r => r.harvestId === harvestId).reduce((s, r) => s + (Number(r.quantity) || 0), 0)
  const errorsOf = (row: DraftLine) => {
    const harvest = harvestOf(row)
    const available = harvest ? availableKgForHarvest(harvest, sales) : 0
    return {
      harvest: !harvest ? 'Selecciona una cosecha.' : '',
      quantity: !row.quantity || Number(row.quantity) <= 0 ? 'Ingresa la cantidad en kg.' : harvest && quantityFor(harvest.id) > available ? `Supera el disponible de esta cosecha (${number2(available)} kg).` : '',
      price: !row.priceKg || Number(row.priceKg) <= 0 ? 'Ingresa el precio por kg.' : '',
    }
  }

  const total = lines.reduce((s, r) => s + (Number(r.quantity) || 0) * (Number(r.priceKg) || 0), 0)
  const invalid = !clientId || lines.length === 0 || lines.some(r => Object.values(errorsOf(r)).some(Boolean))
  const update = (id: string, patch: Partial<DraftLine>) => setLines(cur => cur.map(r => (r.id === id ? { ...r, ...patch } : r)))

  const save = async (goToPayment: boolean) => {
    if (invalid) return
    setError('')
    setBusy(true)
    try {
      await onSave({
        clientId,
        dateTime: date,
        lines: lines.map(row => ({ harvestId: row.harvestId, quantity: Number(row.quantity), priceKg: Number(row.priceKg) })),
      }, goToPayment)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la venta.')
      setBusy(false)
    }
  }

  return (
    <div>
      <SalesPageHeader title="Nueva venta" subtitle="Selecciona las cosechas disponibles, las cantidades y el precio de venta por kg." />

      <Card className="mb-[15px] p-[18px]">
        <SectionTitle title="Datos de la venta" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3.5">
          <FormField label="Cliente" required>
            <select value={clientId} onChange={e => setClientId(e.target.value)} className={`${control} ${clientId ? '' : '!border-red-600'}`}>
              <option value="">Seleccionar cliente</option>
              {clients.map(c => <option value={c.id} key={c.id}>{c.nombre}</option>)}
            </select>
            {!clientId && <ValidationMessage>Selecciona el cliente.</ValidationMessage>}
            <button onClick={onNewClient} className="mt-1.5 inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[10px] font-extrabold text-deep"><UserPlus size={12} /> ¿No está? Registrar cliente</button>
          </FormField>
          <FormField label="Fecha y hora" required><input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className={control} /></FormField>
          <FormField label="Estado" required>
            <select value="pendiente_pago" disabled className={control}><option value="pendiente_pago">Pendiente de pago</option></select>
            <Help>Pasa a Pagada cuando los pagos cubren el total.</Help>
          </FormField>
        </div>
      </Card>

      <Card className="mb-[15px] p-[18px]">
        <SectionTitle title="Productos" subtitle="Cada línea descuenta directamente los kg disponibles de la cosecha seleccionada." />
        <div className="grid gap-2.5">
          {lines.map(row => {
            const harvest = harvestOf(row)
            const errors = errorsOf(row)
            const available = harvest ? availableKgForHarvest(harvest, sales) : 0
            return (
              <div key={row.id} className="grid grid-cols-[minmax(300px,1.7fr)_minmax(145px,.65fr)_minmax(145px,.65fr)_minmax(140px,.65fr)_34px] items-start gap-2.5 overflow-x-auto rounded-[10px] border border-slate-200 bg-slate-50 p-[13px]">
                <FormField label="Producto y lote de producción (stock disponible)" required>
                  <select value={row.harvestId} onChange={e => update(row.id, { harvestId: e.target.value, quantity: '' })} className={`${control} ${errors.harvest ? '!border-red-600' : ''}`}>
                    <option value="">Selecciona una cosecha</option>
                    {availableHarvests.map(o => <option value={o.id} key={o.id}>{normalizeHarvestName(o.cultivo)} · {o.unidad} · {dateLabel(o.fecha)} · {number2(availableKgForHarvest(o, sales))} kg disponibles</option>)}
                  </select>
                  {errors.harvest ? <ValidationMessage>{errors.harvest}</ValidationMessage> : harvest && <Help>Cultivo: {normalizeHarvestName(harvest.cultivo)} · Unidad productiva: {harvest.unidad}</Help>}
                </FormField>
                <FormField label="Cantidad (kg)" required>
                  <input type="number" min="0" step="0.01" value={row.quantity} onChange={e => update(row.id, { quantity: e.target.value === '' ? '' : Number(e.target.value) })} className={`${control} ${errors.quantity ? '!border-red-600' : ''}`} />
                  {errors.quantity ? <ValidationMessage>{errors.quantity}</ValidationMessage> : harvest && <Help>Disponible {number2(available)} kg</Help>}
                </FormField>
                <FormField label="Precio por kg" required>
                  <input type="number" min="0" step="1" value={row.priceKg} onChange={e => update(row.id, { priceKg: e.target.value === '' ? '' : Number(e.target.value) })} placeholder="Ej.: 4.200" className={`${control} ${errors.price ? '!border-red-600' : ''}`} />
                  {errors.price && <ValidationMessage>{errors.price}</ValidationMessage>}
                </FormField>
                <div>
                  <small className="text-[10px] font-bold text-slate-400">Total de línea</small>
                  <strong className="block min-h-10 whitespace-nowrap pt-2.5 text-[13px] font-extrabold text-slate-900">{money((Number(row.quantity) || 0) * (Number(row.priceKg) || 0))}</strong>
                </div>
                <button type="button" onClick={() => setLines(cur => cur.filter(r => r.id !== row.id))} aria-label="Eliminar línea" className="flex size-8 items-center justify-center rounded-[7px] border border-red-200 bg-white text-red-600"><Trash2 size={14} /></button>
              </div>
            )
          })}
        </div>
        <button type="button" onClick={() => setLines(cur => [...cur, { id: String(Date.now()), harvestId: '', quantity: '', priceKg: '' }])} className="mt-3 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-400 bg-white text-[11px] font-bold text-deep">
          <Plus size={14} /> Agregar producto
        </button>
        <SummaryBox><Total label="Total" value={total} big /></SummaryBox>
      </Card>

      {error && <div role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
      <div className="mt-4 flex flex-wrap justify-end gap-[9px] pb-28">
        <button onClick={onCancel} className={secondaryBtn}>Cancelar</button>
        <button onClick={() => save(true)} disabled={invalid || busy} className={`${secondaryBtn} disabled:opacity-60`}>Guardar y registrar pago</button>
        <button onClick={() => save(false)} disabled={invalid || busy} className={`${primaryBtn} disabled:opacity-60`}>{busy ? 'Guardando...' : 'Guardar y generar factura'}</button>
      </div>
    </div>
  )
}
