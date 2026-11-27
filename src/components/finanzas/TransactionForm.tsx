import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Info } from 'lucide-react'
import { CATEGORIAS_TRANSACCION, type TransaccionCategoria } from '../../data/finanzas'
import type { NewTransactionInput } from '../../services/finanzas'
import { Field, FinanceHeading, card, control, infoBox, primaryBtn, secondaryBtn } from './parts'

/** Registro al que se puede ligar una transacción manual. */
export interface RelatedOption {
  id: string
  label: string
}

interface TransactionFormProps {
  userName: string
  activities: RelatedOption[]
  supplies: RelatedOption[]
  sales: RelatedOption[]
  onCancel: () => void
  /** Guarda la transacción en el backend; si falla lanza el error. */
  onSave: (input: NewTransactionInput) => Promise<void>
}

function AutoItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-slate-100 pb-[13px]">
      <strong className="block text-[11.5px] text-slate-700">{title}</strong>
      <span className="mt-1 block text-[10.5px] leading-normal text-slate-500">{children}</span>
    </div>
  )
}

const nowLocal = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function TransactionForm({ userName, activities, supplies, sales, onCancel, onSave }: TransactionFormProps) {
  const [type, setType] = useState<'ingreso' | 'egreso'>('egreso')
  const [category, setCategory] = useState<TransaccionCategoria>('Mantenimiento')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(nowLocal)
  const [description, setDescription] = useState('')
  const [activity, setActivity] = useState('')
  const [supply, setSupply] = useState('')
  const [sale, setSale] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const monto = Number(amount.replace(/\./g, '').replace(',', '.'))
    if (!(monto > 0)) return setError('Ingresa un monto mayor a cero.')
    setError('')
    setBusy(true)
    try {
      await onSave({ tipo: type, categoria: category, monto, descripcion: description, fecha: date, actividadId: activity || undefined, insumoId: supply || undefined, ventaId: sale || undefined })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la transacción.')
      setBusy(false)
    }
  }

  const typeBtn = (value: 'ingreso' | 'egreso') =>
    `h-12 rounded-[9px] border bg-white text-xs font-bold ${
      type !== value ? 'border-slate-200 text-slate-500'
        : value === 'ingreso' ? 'border-brand-600 bg-brand-50 text-brand-700 shadow-[0_0_0_2px_rgba(22,163,74,0.08)]'
          : 'border-[#efcaca] bg-[#fee7e7] text-[#b92f2f] shadow-[0_0_0_2px_rgba(185,47,47,0.08)]'
    }`

  return (
    <>
      <FinanceHeading title="Registrar transacción" subtitle="Agrega ingresos o egresos que no vienen de una venta, una compra o una actividad." />
      <form onSubmit={submit}>
        <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(290px,.75fr)] items-start gap-[15px] max-lg:grid-cols-1">
          <div className="grid gap-[15px]">
            <section className={`${card} p-[19px]`}>
              <h2 className="m-0 font-display text-sm font-bold text-slate-900">Datos de la transacción</h2>
              <div className="mt-[15px]">
                <Field label="Tipo *">
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['ingreso', 'egreso'] as const).map(v => (
                      <button key={v} type="button" onClick={() => setType(v)} className={typeBtn(v)}>{v === 'ingreso' ? 'Ingreso' : 'Egreso'}</button>
                    ))}
                  </div>
                </Field>
              </div>
              <div className="mt-[13px] grid grid-cols-2 gap-[13px] max-sm:grid-cols-1">
                <Field label="Categoría *" help="Valores por confirmar con el cliente.">
                  <select value={category} onChange={e => setCategory(e.target.value as TransaccionCategoria)} className={control}>
                    {CATEGORIAS_TRANSACCION.map(v => <option key={v}>{v}</option>)}
                  </select>
                </Field>
                <Field label="Monto *" help="En pesos colombianos.">
                  <input required value={amount} onChange={e => setAmount(e.target.value)} placeholder="Ej.: 45.000" inputMode="decimal" className={control} />
                </Field>
                <Field label="Fecha *"><input required type="datetime-local" value={date} onChange={e => setDate(e.target.value)} className={control} /></Field>
                <Field label="Registrado por" help="Lo asigna el sistema.">
                  <input readOnly value={userName} className={`${control} !bg-slate-100 !text-slate-500`} />
                </Field>
                <div className="col-span-full">
                  <Field label="Descripción (opcional)">
                    <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Ej.: Mantenimiento de la guadaña" className={control} />
                  </Field>
                </div>
              </div>
            </section>

            <section className={`${card} p-[19px]`}>
              <h2 className="m-0 font-display text-sm font-bold text-slate-900">Relacionar con (opcional)</h2>
              <p className="mb-[15px] mt-[5px] text-[10.5px] text-slate-500">Sirve para que el egreso o el ingreso se sume al cultivo o al registro correcto.</p>
              <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1">
                <Field label="Actividad">
                  <select value={activity} onChange={e => setActivity(e.target.value)} className={control}>
                    <option value="">Ninguna</option>{activities.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </Field>
                <Field label="Insumo">
                  <select value={supply} onChange={e => setSupply(e.target.value)} className={control}>
                    <option value="">Ninguno</option>{supplies.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </Field>
                <Field label="Venta">
                  <select value={sale} onChange={e => setSale(e.target.value)} className={control}>
                    <option value="">Ninguna</option>{sales.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </Field>
              </div>
            </section>
          </div>

          <aside className={`${card} p-[19px]`}>
            <h2 className="m-0 font-display text-sm font-bold text-slate-900">Se generan con un botón</h2>
            <div className="mt-4 grid gap-3.5">
              <AutoItem title="Ingreso por venta">Por el total de cada venta no anulada.</AutoItem>
              <AutoItem title="Egreso por compra">Por el lote inicial de cada insumo o herramienta y por cada entrada de inventario.</AutoItem>
              <AutoItem title="Egreso por actividad">Por la mano de obra de cada actividad. Los insumos no se cuentan dos veces: ya se pagaron al comprarlos.</AutoItem>
            </div>
            <div className={infoBox}><Info size={15} className="shrink-0" /><span>Usa «Generar transacciones automáticas» en el listado. Si anulas una venta o corriges horas de trabajo, al generar de nuevo se corrige.</span></div>
          </aside>
        </div>
        {error && <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-[13px] py-[11px] text-xs font-semibold text-red-700">{error}</div>}
        <div className="mt-4 flex justify-end gap-[9px]">
          <button type="button" onClick={onCancel} className={secondaryBtn}>Cancelar</button>
          <button type="submit" disabled={busy} className={`${primaryBtn} disabled:opacity-60`}>{busy ? 'Guardando...' : 'Guardar transacción'}</button>
        </div>
      </form>
    </>
  )
}
