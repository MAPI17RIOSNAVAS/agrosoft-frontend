import { useState } from 'react'
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, CheckCircle2 } from 'lucide-react'
import { WAREHOUSES, money, num, type InventoryItem, type MovementType } from '../../data/inventario'
import type { MovementInput } from '../../services/inventario'
import { Calc, Field, Readonly, card, inputClass, primaryBtn, sectionTitle, selectClass, subcopy, textareaClass } from './parts'

interface MovementsScreenProps {
  items: InventoryItem[]
  initialItemId: string
  initialType: MovementType
  canCreate: boolean
  /** Guarda el movimiento en el backend (descuenta o suma stock). */
  onSubmit?: (input: MovementInput) => Promise<void>
  /** Nombres de las unidades productivas para el destino de una salida. */
  unitNames?: string[]
}

const TYPES = [
  ['entrada', 'Entrada', 'Compra o ingreso', ArrowDownToLine],
  ['salida', 'Salida', 'Consumo o despacho', ArrowUpFromLine],
  ['ajuste', 'Ajuste', 'Corrección por conteo', CheckCircle2],
  ['traslado', 'Traslado', 'Entre almacenes', ArrowLeftRight],
] as const

export default function MovementsScreen({ items, initialItemId, initialType, canCreate, onSubmit, unitNames = [] }: MovementsScreenProps) {
  const [type, setType] = useState<MovementType>(initialType)
  const [itemId, setItemId] = useState(initialItemId)
  const [presentations, setPresentations] = useState(1)
  const [price, setPrice] = useState(50000)
  const [saved, setSaved] = useState(false)
  const [origin, setOrigin] = useState(WAREHOUSES[0] ?? '')
  const [destination, setDestination] = useState(WAREHOUSES[0] ?? '')
  const [unitName, setUnitName] = useState(unitNames[0] ?? '')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const item = items.find(i => i.id === itemId) ?? items[0]
  if (!item) return null
  const quantityUse = presentations * item.conversionFactor
  const unitCost = price / item.conversionFactor
  const total = presentations * price
  const resultValue = item.stockPresentations * item.presentationPrice + (type === 'entrada' ? total : -total)

  return (
    <div>
      <h2 className={sectionTitle}>Registrar movimiento</h2>
      <p className={`${subcopy} mb-4 mt-[5px]`}>Selecciona el tipo y registra la afectación del inventario.</p>

      <div className="mb-[15px] grid grid-cols-4 gap-2.5 max-lg:grid-cols-2">
        {TYPES.map(([id, label, text, Icon]) => (
          <button
            key={id}
            onClick={() => setType(id)}
            className={`${card} cursor-pointer p-3.5 text-left ${type === id ? 'border-deep bg-brand-50' : ''}`}
          >
            <Icon size={17} color="#15733e" />
            <strong className="mt-[7px] block text-xs text-slate-900">{label}</strong>
            <span className={subcopy}>{text}</span>
          </button>
        ))}
      </div>

      <section className={`${card} mb-[15px] p-[18px]`}>
        <div className="grid grid-cols-2 gap-3.5 max-sm:grid-cols-1">
          <Field label="Insumo *">
            <select value={item.id} onChange={e => setItemId(e.target.value)} className={selectClass}>
              {items.map(v => <option key={v.id} value={v.id}>{v.name} · Disponible {num(v.stockUse - v.reserved)} {v.useUnit}</option>)}
            </select>
          </Field>
          <Field label={type === 'ajuste' ? 'Conteo real en presentaciones *' : 'Cantidad en presentaciones *'}>
            <input required type="number" min="0" value={presentations} onChange={e => setPresentations(Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="Cantidad en unidad de uso *"><Readonly value={`${num(quantityUse)} ${item.useUnit}`} /></Field>
          <Field label="Costo unitario de la presentación *">
            <input required type="number" min="0" value={price} onChange={e => setPrice(Number(e.target.value))} className={inputClass} />
          </Field>
          {(type === 'salida' || type === 'traslado' || type === 'ajuste') && (
            <Field label="Almacén de origen *"><select required value={origin} onChange={e => setOrigin(e.target.value)} className={selectClass}>{WAREHOUSES.map(w => <option key={w}>{w}</option>)}</select></Field>
          )}
          {(type === 'entrada' || type === 'traslado') && (
            <Field label="Almacén de destino *"><select required value={destination} onChange={e => setDestination(e.target.value)} className={selectClass}>{WAREHOUSES.map(w => <option key={w}>{w}</option>)}</select></Field>
          )}
          {(type === 'salida' || type === 'traslado') && (
            <Field label="Unidad productiva destino *"><select required value={unitName} onChange={e => setUnitName(e.target.value)} className={selectClass}>{unitNames.map(u => <option key={u}>{u}</option>)}</select></Field>
          )}
          <div className="col-span-full">
            <Field label="Descripción"><textarea value={description} onChange={e => setDescription(e.target.value)} className={textareaClass} /></Field>
          </div>
        </div>

        <div className="mt-[17px] rounded-[10px] border border-slate-200 bg-slate-50 p-[15px]">
          <h3 className="mb-3 mt-0 text-[11.5px] text-slate-600">Calculado por el sistema</h3>
          <div className="grid grid-cols-3 gap-[11px] max-sm:grid-cols-1">
            <Calc label="Costo unitario de uso" value={money(unitCost)} />
            <Calc label="Costo total" value={money(total)} />
            <Calc label="Valor resultante" value={money(Math.max(0, resultValue))} />
          </div>
        </div>

        {canCreate && (
          <div className="mt-4 flex items-center justify-end gap-3">
            {error && <span role="alert" className="text-xs font-semibold text-red-600">{error}</span>}
            {saved && <span className="text-xs font-semibold text-[#166534]">Movimiento guardado</span>}
            <button
              disabled={busy}
              onClick={async () => {
                setError(''); setSaved(false); setBusy(true)
                try {
                  await onSubmit?.({
                    itemId: item.id, type, presentations, price,
                    originWarehouse: type === 'entrada' ? undefined : origin,
                    destinationWarehouse: type === 'entrada' || type === 'traslado' ? destination : undefined,
                    description: [type === 'salida' && unitName ? `Destino: ${unitName}` : '', description].filter(Boolean).join(' · '),
                  })
                  setSaved(true)
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'No se pudo guardar el movimiento.')
                }
                setBusy(false)
              }}
              className={`${primaryBtn} disabled:opacity-60`}
            >
              {busy ? 'Guardando...' : 'Guardar movimiento'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
