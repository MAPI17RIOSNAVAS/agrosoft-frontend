import { useState } from 'react'
import { Download } from 'lucide-react'
import { FormField } from '../ui'
import { addDays, dateLabel, money, normalizeHarvestName, number2, type Venta } from '../../data/produccion'
import type { NewPaymentInput } from '../../services/comercial'
import { Card, Fact, Help, Kpi, Qr, SaleBadge, invoiceUrl, SectionTitle, SummaryBox, TD, TH, Total, control, primaryBtn, secondaryBtn, textareaCls } from './parts'

interface SaleDetailProps {
  sale: Venta
  admin: boolean
  canEdit: boolean
  canDelete: boolean
  focusPayment: boolean
  onInvoice: () => void
  /** Registra un pago en el backend; si falla lanza el error. */
  onPay: (input: NewPaymentInput) => Promise<void>
  /** Anula la venta: reintegra los kg a la cosecha. */
  onAnnul: (reason: string) => Promise<void>
}

export default function SaleDetail({ sale, admin, canEdit, canDelete, focusPayment, onInvoice, onPay, onAnnul }: SaleDetailProps) {
  const [method, setMethod] = useState<'Transferencia' | 'Consignación'>('Transferencia')
  const [amount, setAmount] = useState(0)
  const [reference, setReference] = useState('')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')
  const balance = Math.max(0, sale.total - sale.pagado)

  const [busy, setBusy] = useState(false)
  const run = async (action: () => Promise<void>, done: string) => {
    setBusy(true)
    try {
      await action()
      setNotice(done)
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'No se pudo completar la acción.')
    }
    setBusy(false)
  }

  const pay = () => {
    if (amount <= 0 || amount > balance) return setNotice('Ingresa un monto válido que no supere el saldo.')
    void run(async () => { await onPay({ method, amount, reference }); setAmount(0); setReference('') }, 'Pago guardado correctamente.')
  }

  const cancel = () => {
    if (!reason.trim()) return setNotice('Escribe el motivo de la anulación.')
    void run(() => onAnnul(reason), 'Venta anulada y kg reintegrados a las cosechas.')
  }

  return (
    <div>
      <header className="mb-4 flex items-center justify-between gap-[18px] max-sm:flex-col max-sm:items-start">
        <div>
          <div className="flex items-center gap-[9px]">
            <h1 className="m-0 font-display text-[28px] font-bold leading-tight text-slate-900">Venta {sale.factura}</h1>
            <SaleBadge status={sale.estado} />
          </div>
          <p className="mb-0 mt-[7px] text-[13px] text-slate-500">{sale.cliente} · {dateLabel(sale.fecha)} · Vendedor: {sale.vendedor}</p>
        </div>
        <button onClick={onInvoice} className={primaryBtn}>Ver factura</button>
      </header>

      {notice && <div className="mb-[15px] rounded-[9px] border border-sky-200 bg-sky-100 p-3 text-[11px] text-sky-800">{notice}</div>}

      <div className="mb-[15px] grid grid-cols-[repeat(auto-fit,minmax(175px,1fr))] gap-[11px]">
        <Kpi label="Total" value={money(sale.total)} />
        <Kpi label="Pagado" value={money(sale.pagado)} />
        <Kpi label="Saldo" value={money(balance)} color="#d97706" />
        {admin && <Kpi label="Productos" value={String(sale.lineas.length)} color="#15733e" />}
      </div>

      <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(300px,.65fr)] items-start gap-[15px] max-lg:grid-cols-1">
        <main>
          <Card className="mb-[15px] p-[18px]">
            <SectionTitle title="Productos vendidos" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-[11px]">
                <thead><tr>{['Producto', 'Cosecha', 'Unidad productiva', 'Cantidad', 'Precio/kg', 'Total'].map(h => <th key={h} className={TH}>{h}</th>)}</tr></thead>
                <tbody>
                  {sale.lineas.map((l, i) => (
                    <tr key={`${l.loteId}-${i}`}>
                      <td className={TD}><strong>{normalizeHarvestName(l.producto)}</strong></td>
                      <td className={TD}>{l.loteProduccion}</td>
                      <td className={TD}>{l.ubicacion}</td>
                      <td className={`${TD} text-right`}>{number2(l.cantidad)} kg</td>
                      <td className={`${TD} text-right`}>{money(l.precioKg)}</td>
                      <td className={`${TD} text-right`}><strong>{money(l.cantidad * l.precioKg)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <SummaryBox><Total label="Total" value={sale.total} big /></SummaryBox>
          </Card>

          <Card className="mb-[15px] p-[18px]">
            <SectionTitle title="Pagos" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-[11px]">
                <thead><tr>{['Fecha', 'Método', 'Monto', 'Moneda', 'Referencia'].map(h => <th key={h} className={TH}>{h}</th>)}</tr></thead>
                <tbody>
                  {sale.pagos.map(p => (
                    <tr key={p.id}>
                      <td className={TD}>{dateLabel(p.fecha)}</td><td className={TD}>{p.metodo}</td>
                      <td className={`${TD} text-right`}>{money(p.monto)}</td><td className={TD}>{p.moneda}</td><td className={TD}>{p.referencia}</td>
                    </tr>
                  ))}
                  {!sale.pagos.length && <tr><td colSpan={5} className={TD}>No hay pagos registrados</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </main>

        <aside className="grid content-start gap-[15px]">
          <Card className="p-[18px]">
            <SectionTitle title="Factura" />
            <div className="grid grid-cols-[80px_1fr] items-start gap-[13px]">
              <Qr size={70} value={invoiceUrl(sale.codigoFactura)} />
              <div className="grid gap-2">
                <Fact label="Número" value={sale.factura} />
                <Fact label="Emisión" value={dateLabel(sale.fecha)} />
                <Fact label="Vencimiento" value={dateLabel(addDays(sale.fecha, 15))} />
                <Fact label="Estado" value="Generada" />
              </div>
            </div>
            <div className="mt-[13px] grid grid-cols-2 gap-2">
              <button onClick={onInvoice} className={secondaryBtn}>Ver PDF</button>
              <button onClick={() => window.print()} className={secondaryBtn}><Download size={13} /> Descargar</button>
            </div>
          </Card>

          {canEdit && (
            <Card className={`p-[18px] ${focusPayment ? 'shadow-[0_0_0_3px_rgba(21,115,62,0.12)]' : ''}`}>
              <SectionTitle title="Registrar pago" />
              <div className="grid gap-3">
                <FormField label="Método de pago" required>
                  <select value={method} onChange={e => setMethod(e.target.value as typeof method)} className={control}><option>Transferencia</option><option>Consignación</option></select>
                </FormField>
                <FormField label="Monto" required>
                  <input type="number" value={amount || ''} onChange={e => setAmount(Number(e.target.value))} className={control} />
                  <Help>Saldo pendiente: {money(balance)}</Help>
                </FormField>
                <FormField label="Moneda" required><select className={control}><option>COP</option></select></FormField>
                <FormField label="Referencia">
                  <input value={reference} onChange={e => setReference(e.target.value)} placeholder="Número de consignación o transferencia" className={control} />
                </FormField>
                <button onClick={pay} disabled={busy || sale.estado === 'anulada'} className={`${primaryBtn} disabled:opacity-60`}>{busy ? 'Guardando...' : 'Guardar pago'}</button>
              </div>
            </Card>
          )}

          {canDelete && (
            <Card className="p-[18px]">
              <SectionTitle title="Anular venta" subtitle="Reintegra los kg a las cosechas. Queda registrado quién y cuándo anuló." />
              <FormField label="Motivo de la anulación" required>
                <textarea value={reason} onChange={e => setReason(e.target.value)} className={textareaCls} />
              </FormField>
              <button disabled={busy || sale.estado === 'anulada'} onClick={cancel} className={`${primaryBtn} mt-3 w-full !bg-red-600`}>Anular venta</button>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
