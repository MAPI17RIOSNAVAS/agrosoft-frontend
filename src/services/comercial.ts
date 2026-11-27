import { api } from '../lib/api'
import { RESPONSABLES } from '../data/territorio'
import type { ClienteComercial, Cosecha, EstadoVenta, LineaVenta, PagoVenta, Venta } from '../data/produccion'

/* ───────── Respuestas del backend ───────── */

interface ClienteApi {
  id: number
  nombre: string
  tipoIdentificacion?: string | null
  identificacion?: string | null
  telefono?: string | null
  email?: string | null
  direccion?: string | null
  notas?: string | null
}

interface VentaApi {
  id: number
  fecha: string
  clienteId: number
  cliente: string
  vendedor: string
  subtotal: number
  descuento: number
  impuestos: number
  total: number
  estado: EstadoVenta
  pagado: number
  costo: number
  detalles: {
    loteProduccionId: number | null
    producto: string
    cantidadKg: number
    precioUnitarioKg: number
    costoUnitarioKg: number
  }[]
  pagos: { id: number; fecha: string; metodo: string; monto: number; moneda: string; referencia: string | null }[]
  factura: { numero: string; prefijo: string | null; codigoPublico?: string } | null
  anulacion: { motivo: string; fecha: string | null; usuarioId: number | null } | null
}

const two = (n: number) => String(n).padStart(2, '0')
const localDate = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}
const localTime = (iso: string) => {
  const d = new Date(iso)
  return `${two(d.getHours())}:${two(d.getMinutes())}`
}

/* ───────── Clientes ───────── */

const toClient = (c: ClienteApi): ClienteComercial => ({
  id: String(c.id),
  nombre: c.nombre,
  identificacion: c.identificacion ?? '',
  tipoId: c.tipoIdentificacion === 'NIT' ? 'NIT' : 'CC',
  telefono: c.telefono ?? '',
  correo: c.email ?? '',
  direccion: c.direccion ?? '',
  notas: c.notas ?? '',
  compras: 0,
  saldoPendiente: 0,
})

/** Las compras y el saldo de cada cliente salen de sus ventas no anuladas. */
export function withClientTotals(clients: ClienteComercial[], sales: Venta[]): ClienteComercial[] {
  return clients.map(c => {
    const own = sales.filter(s => s.clienteId === c.id && s.estado !== 'anulada')
    return { ...c, compras: own.length, saldoPendiente: own.reduce((sum, s) => sum + Math.max(0, s.total - s.pagado), 0) }
  })
}

export async function loadClients(): Promise<ClienteComercial[]> {
  return (await api.get<ClienteApi[]>('/clientes')).map(toClient)
}

export interface NewClientInput {
  nombre: string
  identificacion: string
  telefono: string
  correo: string
  direccion: string
  notas: string
}

export async function createClient(input: NewClientInput): Promise<ClienteComercial> {
  const created = await api.post<ClienteApi>('/clientes', {
    nombre: input.nombre.trim(),
    tipoIdentificacion: input.identificacion.includes('-') ? 'NIT' : 'CC',
    identificacion: input.identificacion.trim(),
    telefono: input.telefono.trim() || undefined,
    email: input.correo.trim() || undefined,
    direccion: input.direccion.trim() || undefined,
    notas: input.notas.trim() || undefined,
  })
  return toClient(created)
}

/* ───────── Ventas ───────── */

const QUALITY: Record<string, LineaVenta['calidad']> = { excelente: 'Primera', buena: 'Segunda' }

function toVenta(v: VentaApi, harvests: Cosecha[]): Venta {
  const lineas: LineaVenta[] = v.detalles.map(d => {
    const harvest = harvests.find(h => h.id === String(d.loteProduccionId))
    return {
      loteId: String(d.loteProduccionId ?? ''),
      producto: d.producto,
      loteProduccion: `Cosecha #${d.loteProduccionId ?? '—'}`,
      cultivo: harvest?.cultivo ?? d.producto,
      ubicacion: harvest?.unidad ?? 'Sin asignar',
      calidad: QUALITY[harvest?.calidad ?? ''] ?? 'Tercera',
      cantidad: d.cantidadKg,
      precioKg: d.precioUnitarioKg,
      costoKg: d.costoUnitarioKg,
    }
  })
  const quantity = lineas.reduce((sum, l) => sum + l.cantidad, 0)
  const pagos: PagoVenta[] = v.pagos.map(p => ({
    id: String(p.id), fecha: localDate(p.fecha), metodo: p.metodo === 'Consignación' ? 'Consignación' : 'Transferencia',
    monto: p.monto, moneda: 'COP', referencia: p.referencia ?? 'Sin referencia',
  }))
  const seller = RESPONSABLES.find(r => String(r.id) === String(v.anulacion?.usuarioId))
  return {
    id: String(v.id),
    codigoFactura: v.factura?.codigoPublico,
    factura: v.factura ? `${v.factura.prefijo ?? 'AGS'}-${v.factura.numero}` : `AGS-${String(v.id).padStart(6, '0')}`,
    cosechaId: lineas[0]?.loteId ?? '',
    unidad: lineas[0]?.ubicacion ?? '',
    producto: [...new Set(lineas.map(l => l.producto))].join(', '),
    cantidad: quantity,
    unidadMedida: 'kg',
    precioUnitario: Math.round(v.subtotal / Math.max(1, quantity)),
    total: v.total,
    cliente: v.cliente,
    clienteId: String(v.clienteId),
    fecha: localDate(v.fecha),
    fechaHora: `${localDate(v.fecha)} ${localTime(v.fecha)}`,
    vendedor: v.vendedor,
    estado: v.estado,
    lineas,
    subtotal: v.subtotal,
    descuento: v.descuento,
    impuestos: v.impuestos,
    pagado: v.pagado,
    costo: v.costo,
    pagos,
    anulacion: v.anulacion
      ? { motivo: v.anulacion.motivo, fecha: v.anulacion.fecha ?? '', usuario: seller ? `${seller.nombre} ${seller.apellido}` : '' }
      : undefined,
  }
}

export async function loadSales(harvests: Cosecha[]): Promise<Venta[]> {
  return (await api.get<VentaApi[]>('/ventas')).map(v => toVenta(v, harvests))
}

export interface NewSaleInput {
  clientId: string
  /** Fecha y hora en formato de <input type="datetime-local">. */
  dateTime: string
  lines: { harvestId: string; quantity: number; priceKg: number }[]
}

export async function createSale(input: NewSaleInput, harvests: Cosecha[]): Promise<Venta> {
  const created = await api.post<VentaApi>('/ventas', {
    fecha: input.dateTime,
    clienteId: Number(input.clientId),
    detalles: input.lines.map(l => ({ loteProduccionId: Number(l.harvestId), cantidadKg: l.quantity, precioUnitarioKg: l.priceKg })),
  })
  return toVenta(created, harvests)
}

export interface NewPaymentInput {
  method: 'Transferencia' | 'Consignación'
  amount: number
  reference: string
}

export async function addPayment(saleId: string, input: NewPaymentInput, harvests: Cosecha[]): Promise<Venta> {
  const updated = await api.post<VentaApi>(`/ventas/${saleId}/pagos`, {
    metodo: input.method,
    monto: input.amount,
    referencia: input.reference.trim() || undefined,
  })
  return toVenta(updated, harvests)
}

export async function annulSale(saleId: string, reason: string, harvests: Cosecha[]): Promise<Venta> {
  const updated = await api.post<VentaApi>(`/ventas/${saleId}/anular`, { motivo: reason })
  return toVenta(updated, harvests)
}

/* ───────── Factura pública (la que abre el QR) ───────── */

interface FacturaPublicaApi {
  factura: { numero: string; prefijo: string | null; fechaEmision: string; vencimiento: string; codigoPublico: string }
  fecha: string
  estado: EstadoVenta
  vendedor: string
  cliente: { nombre: string; tipoIdentificacion: string | null; identificacion: string | null; direccion: string | null }
  detalles: { producto: string; cantidadKg: number; precioUnitarioKg: number; precioTotal: number }[]
  subtotal: number
  descuento: number
  impuestos: number
  total: number
  pagado: number
}

/** Sin sesión: la factura se identifica solo por el código firmado del QR. */
export async function loadPublicInvoice(codigo: string): Promise<{ sale: Venta; client: ClienteComercial }> {
  const f = await api.get<FacturaPublicaApi>(`/ventas/factura-publica/${encodeURIComponent(codigo)}`)
  const lineas: LineaVenta[] = f.detalles.map((d, i) => ({
    loteId: String(i), producto: d.producto, loteProduccion: '', cultivo: d.producto, ubicacion: '',
    calidad: 'Primera', cantidad: d.cantidadKg, precioKg: d.precioUnitarioKg, costoKg: 0,
  }))
  const sale: Venta = {
    id: codigo, factura: `${f.factura.prefijo ?? 'AGS'}-${f.factura.numero}`, codigoFactura: f.factura.codigoPublico,
    cosechaId: '', unidad: '', producto: '', cantidad: lineas.reduce((s, l) => s + l.cantidad, 0), unidadMedida: 'kg',
    precioUnitario: 0, total: f.total, cliente: f.cliente.nombre, clienteId: '', fecha: localDate(f.fecha), fechaHora: '',
    vendedor: f.vendedor, estado: f.estado, lineas, subtotal: f.subtotal, descuento: f.descuento, impuestos: f.impuestos,
    pagado: f.pagado, costo: 0, pagos: [],
  }
  const client: ClienteComercial = {
    id: '', nombre: f.cliente.nombre, identificacion: f.cliente.identificacion ?? '',
    tipoId: f.cliente.tipoIdentificacion === 'NIT' ? 'NIT' : 'CC', telefono: '', correo: '',
    direccion: f.cliente.direccion ?? '', notas: '', compras: 0, saldoPendiente: 0,
  }
  return { sale, client }
}
