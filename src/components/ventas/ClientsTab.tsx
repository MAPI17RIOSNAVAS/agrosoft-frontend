import { useEffect, useRef, useState } from 'react'
import { FormField } from '../ui'
import { money, type ClienteComercial } from '../../data/produccion'
import type { NewClientInput } from '../../services/comercial'
import { Card, SalesFilterHeader, SectionTitle, TD, TH, control, linkBtn, primaryBtn, secondaryBtn, textareaCls } from './parts'

interface ClientsTabProps {
  clients: ClienteComercial[]
  canCreate: boolean
  /** Cambia cada vez que se pulsa «Nuevo cliente» para llevar el foco al formulario. */
  createTrigger: number
  /** Guarda el cliente en el backend; si falla lanza el error. */
  onCreate: (input: NewClientInput) => Promise<void>
}

const EMPTY = { nombre: '', identificacion: '', telefono: '', correo: '', direccion: '', notas: '' }

export default function ClientsTab({ clients, canCreate, createTrigger, onCreate }: ClientsTabProps) {
  const [nameFilter, setNameFilter] = useState('todos')
  const [idFilter, setIdFilter] = useState('todos')
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  const filtered = clients.filter(c => (nameFilter === 'todos' || c.nombre === nameFilter) && (idFilter === 'todos' || c.identificacion === idFilter))
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [key]: e.target.value }))

  const save = async () => {
    if (!form.nombre.trim() || !form.identificacion.trim()) return setError('El nombre y la identificación son obligatorios.')
    setError('')
    setBusy(true)
    try {
      await onCreate(form)
      setForm(EMPTY)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el cliente.')
    }
    setBusy(false)
  }

  useEffect(() => {
    if (createTrigger > 0) {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      window.setTimeout(() => nameRef.current?.focus(), 250)
    }
  }, [createTrigger])

  return (
    <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(300px,.65fr)] items-start gap-[15px] max-lg:grid-cols-1">
      <main>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-[11px]">
              <thead>
                <tr>
                  <SalesFilterHeader label="Nombre" value={nameFilter} options={clients.map(c => c.nombre)} onChange={setNameFilter} />
                  <SalesFilterHeader label="Identificación" value={idFilter} options={clients.map(c => c.identificacion)} onChange={setIdFilter} />
                  <th className={TH}>Teléfono</th><th className={TH}>Correo</th><th className={TH}>Compras</th><th className={TH}>Saldo pendiente</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td className={TD}><button className={linkBtn}>{c.nombre}</button></td>
                    <td className={TD}>{c.tipoId} {c.identificacion}</td>
                    <td className={TD}>{c.telefono}</td>
                    <td className={TD}>{c.correo}</td>
                    <td className={`${TD} text-right`}>{c.compras}</td>
                    <td className={`${TD} text-right`}>{money(c.saldoPendiente)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>

      {canCreate && (
        <div ref={cardRef}>
          <Card className="p-[18px]">
            <SectionTitle title="Nuevo cliente" />
            <div className="grid gap-3">
              <FormField label="Nombre" required><input ref={nameRef} value={form.nombre} onChange={set('nombre')} className={control} /></FormField>
              <FormField label="Identificación" required><input value={form.identificacion} onChange={set('identificacion')} placeholder="NIT o cédula" className={control} /></FormField>
              <FormField label="Teléfono"><input value={form.telefono} onChange={set('telefono')} className={control} /></FormField>
              <FormField label="Correo electrónico"><input value={form.correo} onChange={set('correo')} className={control} /></FormField>
              <FormField label="Dirección"><input value={form.direccion} onChange={set('direccion')} className={control} /></FormField>
              <FormField label="Notas"><textarea value={form.notas} onChange={set('notas')} className={textareaCls} /></FormField>
              {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</div>}
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button onClick={() => { setForm(EMPTY); setError('') }} className={secondaryBtn}>Cancelar</button>
                <button onClick={save} disabled={busy} className={`${primaryBtn} disabled:opacity-60`}>{busy ? 'Guardando...' : 'Guardar cliente'}</button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
