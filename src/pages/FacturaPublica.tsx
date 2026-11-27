import { useEffect, useState } from 'react'
import Invoice from '../components/ventas/Invoice'
import { loadPublicInvoice } from '../services/comercial'
import type { ClienteComercial, Venta } from '../data/produccion'

/** Pantalla a la que lleva el QR de la factura. No pide iniciar sesión. */
export default function FacturaPublica({ codigo }: { codigo: string }) {
  const [data, setData] = useState<{ sale: Venta; client: ClienteComercial } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    loadPublicInvoice(codigo)
      .then(result => { if (!cancelled) setData(result) })
      .catch(e => { if (!cancelled) setError(e instanceof Error ? e.message : 'No se pudo cargar la factura.') })
    return () => { cancelled = true }
  }, [codigo])

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 max-sm:px-2">
      {error && <p role="alert" className="mx-auto max-w-[480px] rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-700">{error}</p>}
      {!error && !data && <p className="text-center text-sm text-slate-500">Cargando factura...</p>}
      {data && <Invoice sale={data.sale} client={data.client} />}
    </div>
  )
}
