import { Download, Printer } from 'lucide-react'
import { STATUS_VENTA, addDays, dateLabel, money, normalizeHarvestName, number2, type ClienteComercial, type Venta } from '../../data/produccion'
import { Qr, SummaryBox, invoiceUrl, TD, TH, Total, primaryBtn, secondaryBtn } from './parts'

interface InvoiceProps {
  sale: Venta
  client?: ClienteComercial
}

/** Datos de quien emite la factura. */
const EMISOR = {
  nombre: 'Tecnoparque Agroecológico Yamboró - SENA',
  nit: '899.999.034-1',
  direccion: 'Km 7 vía Pitalito - Vereda Yamboró / Vereda Aguadas, Pitalito, Huila',
  sedeAdministrativa: 'Cra. 8 # 7-53, Pitalito, Huila',
  telefono: '(608) 836 5960',
}

const muted ='mb-0 mt-1 text-[11px] leading-normal text-slate-500'

export default function Invoice({ sale, client }: InvoiceProps) {
  return (
    <div>
      <div className="mx-auto max-w-[900px] rounded-xl border border-slate-200 bg-white p-[38px] shadow-[0_2px_8px_rgba(15,23,42,0.06)] max-sm:p-5">
        <header className="flex justify-between gap-5 max-sm:flex-col">
          <div className="flex gap-[13px]">
            <img src="/agrosoft/sena.png" alt="Agrosoft" className="size-[54px] object-contain" />
            <div>
              <strong className="font-display text-[17px]">{EMISOR.nombre}</strong>
              <p className={muted}>
                NIT {EMISOR.nit}<br />
                {EMISOR.direccion}<br />
                Sede administrativa: {EMISOR.sedeAdministrativa}<br />
                Tel. {EMISOR.telefono}
              </p>
            </div>
          </div>
          <div className="text-right max-sm:text-left">
            <h1 className="m-0 font-display text-[22px] font-bold text-slate-900">FACTURA DE VENTA</h1>
            <strong className="text-deep">{sale.factura}</strong>
          </div>
        </header>

        <div className="my-6 grid grid-cols-[2fr_1fr_1fr] gap-5 rounded-[9px] bg-slate-50 p-4 text-[11px] leading-[1.7] text-slate-600 max-sm:grid-cols-1">
          <div>
            <b>Cliente</b><br />{client?.nombre ?? sale.cliente}
            {client && <><br />{client.tipoId} {client.identificacion}<br />{client.direccion}<br />{client.correo}</>}
          </div>
          <div><b>Emisión</b><br />{dateLabel(sale.fecha)}<br /><b>Vencimiento</b><br />{dateLabel(addDays(sale.fecha, 15))}</div>
          <div><b>Vendedor</b><br />{sale.vendedor}<br /><b>Estado</b><br />{STATUS_VENTA[sale.estado].label}</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-[11px]">
            <thead><tr>{['Producto', 'Cantidad', 'Precio/kg', 'Total'].map(h => <th key={h} className={TH}>{h}</th>)}</tr></thead>
            <tbody>
              {sale.lineas.map((l, i) => (
                <tr key={`${l.loteId}-${i}`}>
                  <td className={TD}>{normalizeHarvestName(l.producto)}</td>
                  <td className={`${TD} text-right`}>{number2(l.cantidad)} kg</td>
                  <td className={`${TD} text-right`}>{money(l.precioKg)}</td>
                  <td className={`${TD} text-right`}><strong>{money(l.cantidad * l.precioKg)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SummaryBox><Total label="Total" value={sale.total} big /></SummaryBox>

        {sale.codigoFactura && (
          <div className="my-[25px] flex items-center gap-[15px]">
            <Qr size={90} value={invoiceUrl(sale.codigoFactura)} />
            <p className={muted}>Escanea el código QR para ver esta factura<br />y descargarla en PDF.</p>
          </div>
        )}

        <footer className="border-t border-slate-200 pt-4">
          <strong>Pagos únicamente por consignación o transferencia a la cuenta [BANCO · NÚMERO DE CUENTA].</strong>
        </footer>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-[9px] pb-16 print:hidden">
        <button onClick={() => window.print()} className={secondaryBtn}><Printer size={14} /> Imprimir</button>
        <button onClick={() => window.print()} className={primaryBtn}><Download size={14} /> Descargar</button>
      </div>
    </div>
  )
}
